/* Cross-device + partner sync: Firebase Auth + Firestore.
   Kitchen Table: the budget lives in households/{hid}/data. hid is the invite code. Each partner signs in
   with their own account; members/{uid} points a login at its household. Edits from both partners are
   merged item by item (u = last edit time, _del = deleted ids) so nobody's change gets lost.
   Local IndexedDB stays the source of truth (works offline). Every local write marks the key dirty;
   dirty keys are pushed to users/{uid}/{APP_ID}/{docId}. A realtime listener pulls changes from other devices.
   Large values are split into chunks so no Firestore document goes over the 1 MiB limit. */
'use strict';
const SYNC = {
  APP_ID: 'kitchentable',
  SDK: new URL('vendor/firebase/', document.baseURI).href,
  CHUNK: 300000,
  fb: null, user: null, ready: false, status: 'off', err: '',
  dev: localStorage.getItem('kt_dev') || (() => { const d = Math.random().toString(36).slice(2, 10); localStorage.setItem('kt_dev', d); return d; })(),
  dirty: JSON.parse(localStorage.getItem('kt_dirty') || '{}'),  // key -> local edit time
  remoteN: {},   // docBase -> number of chunks currently in the cloud
  seen: JSON.parse(localStorage.getItem('kt_seen') || '{}'),     // docBase -> version applied/sent
  unsub: null, timer: null, flushing: false,
  hid: localStorage.getItem('kt_hid') || '', hh: null, hhUnsub: null,

  gate: null, // null | 'checking' | 'code' | 'error'
  hasLic() { return !!localStorage.getItem('kt_lic'); },
  licRef() { return this.fb.fs.doc(this.fb.D, 'licenses', this.user.uid, 'apps', this.APP_ID); },
  async redeem(raw) {
    const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 6) return 'Type the access code from your PDF guide.';
    try { await this.fb.fs.setDoc(this.licRef(), { code, t: Date.now() }); }
    catch (e) { return e.code === 'permission-denied' ? "That code doesn't match. Check page 1 of your PDF guide." : authMsg(e); }
    try { await this.createHH(); } catch (e) { console.warn(e); return 'Unlocked, but we could not set up your household. Check your connection and try again.'; }
    localStorage.setItem('kt_lic', this.user.uid); this.gate = null; this.justIn = false;
    toast('Unlocked ✓ Welcome to Kitchen Table'); render(); this.onUser(this.user); return true;
  },
  enabled() { return !IS_DEMO && !!window.FIREBASE_CONFIG; },
  persist() { localStorage.setItem('kt_dirty', JSON.stringify(this.dirty)); localStorage.setItem('kt_seen', JSON.stringify(this.seen)); },
  docBase(store, key) { return store === 'kv' ? 's_state' : 'i_' + key.replace(/\//g, '∕'); },
  fromBase(base) { return base === 's_state' ? ['kv', 'state'] : ['img', base.slice(2).replace(/∕/g, '/')]; },
  setStatus(st, err = '') { this.status = st; this.err = err; for (const [id, f] of [['syncchip', syncChip], ['synccard', syncCard], ['onbsync', onbSyncNote]]) { const el = document.getElementById(id); if (el) el.outerHTML = f(); } },

  async init() {
    if (!this.enabled()) return;
    try {
      const [app, auth, fs] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => import(this.SDK + f)));
      const cfg = { ...window.FIREBASE_CONFIG };
      // same-origin auth handler (proxied by Netlify _redirects) so sign-in works in Safari / iOS / installed app
      if (/\.netlify\.app$/.test(location.hostname)) cfg.authDomain = location.host;
      const a = app.initializeApp(cfg);
      this.fb = { auth, fs, A: auth.getAuth(a), D: fs.getFirestore(a) };
      if (/[?&]emu\b/.test(location.search) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { auth.connectAuthEmulator(this.fb.A, 'http://127.0.0.1:9099', { disableWarnings: true }); fs.connectFirestoreEmulator(this.fb.D, '127.0.0.1', 8089); }
      this.fb.A.useDeviceLanguage();
      const rr = await auth.getRedirectResult(this.fb.A).catch(e => { toast(authMsg(e)); return null; });
      if (rr && rr.user) this.justIn = true;
      auth.onAuthStateChanged(this.fb.A, u => this.onUser(u));
      this.ready = true;
      if (document.getElementById('gate')) render();
      window.addEventListener('online', () => this.schedule(100));
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.flush(); });
    } catch (e) { console.warn('sync init failed', e); this.setStatus('error', 'Could not load sync (offline?)'); }
  },
  col() { return this.fb.fs.collection(this.fb.D, 'households', this.hid, 'data'); },
  hhRef(h = this.hid) { return this.fb.fs.doc(this.fb.D, 'households', h); },
  memRef() { return this.fb.fs.doc(this.fb.D, 'members', this.user.uid); },
  newCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12)); return [...r].map(x => A[x % 32]).join(''); },
  setHid(h) { this.hid = h; localStorage.setItem('kt_hid', h); },
  async createHH() {
    const { fs } = this.fb, h = this.newCode(), b = fs.writeBatch(this.fb.D);
    b.set(this.hhRef(h), { owner: this.user.uid, members: [this.user.uid], t: Date.now() });
    b.set(this.memRef(), { hid: h });
    await b.commit(); this.setHid(h);
  },
  // find this login's household (null if none or removed)
  async findHH() {
    const m = await this.fb.fs.getDoc(this.memRef()); const h = m.exists() && m.data().hid;
    if (!h) return null;
    try { const d = await this.fb.fs.getDoc(this.hhRef(h)); return d.exists() && (d.data().members || []).includes(this.user.uid) ? h : null; } catch (e) { if (e.code === 'permission-denied') return null; throw e; }
  },
  async join(raw, fromApp) {
    const h = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (h.length !== 12) return 'Type the 12-letter invite code your partner sent you.';
    if (h === this.hid) return 'You are already in this household.';
    try { await this.fb.fs.updateDoc(this.hhRef(h), { members: this.fb.fs.arrayUnion(this.user.uid) }); await this.fb.fs.setDoc(this.memRef(), { hid: h }); }
    catch (e) { console.warn(e); return e.code === 'not-found' || e.code === 'permission-denied' ? "That invite code doesn't match. Ask your partner to copy it again from Our household." : authMsg(e); }
    this.setHid(h); localStorage.setItem('kt_lic', this.user.uid); localStorage.removeItem('kt_seenhid'); this.forceCloud = true; this.gate = null;
    toast('Joined ✓ Loading your shared budget…'); if (fromApp) { S = defaultState(); await DB.set('kv', 'state', S); this.dirty = {}; this.persist(); } render(); this.onUser(this.user); return true;
  },
  async kick(u) {
    try { await this.fb.fs.updateDoc(this.hhRef(), { members: this.fb.fs.arrayRemove(u) }); S.people.forEach(p => { if (p.uid === u) p.uid = ''; }); save(); toast('Removed'); }
    catch (e) { toast(authMsg(e)); }
  },
  watchHH() {
    if (this.hhUnsub) this.hhUnsub();
    this.hhUnsub = this.fb.fs.onSnapshot(this.hhRef(), d => { this.hh = d.exists() ? d.data() : null; if (currentRoute().name === 'household' && !$('#modal-root .ov')) render(); }, () => { this.hh = null; });
  },

  async onUser(u) {
    if (this.unsub) { this.unsub(); this.unsub = null; }
    if (this.hhUnsub) { this.hhUnsub(); this.hhUnsub = null; }
    this.user = u;
    if (!u) { this.setStatus('off'); if (document.getElementById('gate')) render(); return; }
    if (!this.hasLic() || !this.hid || localStorage.getItem('kt_lic') !== u.uid) {
      this.gate = 'checking'; render();
      try {
        let h = await this.findHH();
        if (!h) {
          const d = await this.fb.fs.getDoc(this.licRef());
          if (!d.exists()) { localStorage.removeItem('kt_lic'); this.gate = 'code'; this.justIn = false; render(); return; }
          await this.createHH(); h = this.hid;
        }
        this.setHid(h); localStorage.setItem('kt_lic', u.uid); this.gate = null; render();
      } catch (e) { console.warn(e); this.gate = 'error'; render(); return; }
    }
    this.watchHH();
    this.setStatus('syncing');
    if (this.justIn) toast('Signed in. Loading your budget…');
    const prevUid = localStorage.getItem('kt_seenhid');
    try {
      const snap = await this.fb.fs.getDocs(this.col());
      const remote = this.collect(snap.docs);
      const hasRemote = !!remote.s_state;
      if (prevUid !== this.hid) {
        // first time this device meets this account
        this.seen = {}; this.remoteN = {};
        const localHasData = S.onboarded;
        let useCloud = hasRemote;
        if (hasRemote && localHasData && !this.forceCloud) useCloud = await syncChoice();
        this.forceCloud = false;
        localStorage.setItem('kt_seenhid', this.hid);
        if (useCloud) { this.dirty = {}; await this.applyRemote(remote, true); }
        else { await this.markAllDirty(); }
      } else {
        await this.applyRemote(remote, false);
      }
      this.persist();
      if (this.justIn) {
        this.justIn = false;
        const who = u.email || u.displayName || 'your account';
        if (!hasRemote) toast(S.onboarded ? `Signed in as ${who}. Your budget is now syncing ✓` : `Signed in as ${who} ✓ No budget saved in this account yet. Finish setup and it will sync.`);
        else toast(`Signed in as ${who}. Your budget is synced ✓`);
      }
      await this.flush();
      this.listen();
      setTimeout(whoAreYou, 400);
    } catch (e) { console.warn(e);
      if (e.code === 'permission-denied' && !this._retried) { this._retried = true; localStorage.removeItem('kt_lic'); localStorage.removeItem('kt_hid'); this.hid = ''; return this.onUser(u); }
      this.setStatus('error', e.code === 'permission-denied' ? 'Permission denied' : 'Sync failed, will retry'); setTimeout(() => this.user && this.onUser(this.user), 15000); }
  },
  async markAllDirty() {
    const t = Date.now(); this.dirty['kv|state'] = t;
    for (const k of await DB.keys('img')) this.dirty['img|' + k] = t;
    this.persist();
  },
  // group chunk docs into whole values: base -> {v, t, dev, n, d}
  collect(docs) {
    const parts = {};
    docs.forEach(doc => { const x = doc.data(); const base = x.b; if (!base) return; (parts[base] = parts[base] || []).push(x); });
    const out = {};
    for (const base in parts) {
      const arr = parts[base]; const head = arr.find(p => p.p === 0); if (!head) continue;
      this.remoteN[base] = head.n;
      if (head.del) { out[base] = { ...head, d: null }; continue; }
      const same = arr.filter(p => p.v === head.v).sort((a, b) => a.p - b.p);
      if (same.length !== head.n) continue; // chunks still arriving
      out[base] = { v: head.v, t: head.t, dev: head.dev, n: head.n, d: same.map(p => p.d).join('') };
    }
    return out;
  },
  async applyRemote(remote, force) {
    let changed = false;
    for (const base in remote) {
      const r = remote[base]; const [store, key] = this.fromBase(base);
      if (!force && this.seen[base] === r.v) continue;
      const dk = store + '|' + key;
      if (store === 'kv' && r.d) { // merge the two partners' edits item by item
        const d = JSON.parse(r.d); let push = false;
        if (force || !S.onboarded) S = deepMerge(defaultState(), d);
        else { const mg = mergeState(d); S = deepMerge(defaultState(), mg.state); push = mg.localWins; }
        rebaseSnap(); await DB.set('kv', 'state', S);
        if (push) { this.dirty[dk] = Date.now(); this.schedule(1500); } else delete this.dirty[dk];
        this.seen[base] = r.v; changed = true; continue;
      }
      if (!force && this.dirty[dk] && this.dirty[dk] > r.t) continue; // our newer edit wins, it will be pushed
      if (r.d === null) { await DB.del(store, key); if (store === 'img') delete imgCache[key]; }
      else { await DB.set('img', key, r.d); delete imgCache[key]; }
      delete this.dirty[dk]; this.seen[base] = r.v; changed = true;
    }
    this.persist();
    if (changed && !$('#modal-root .ov')) { if (!S.onboarded && remote.s_state) S.onboarded = true; render(); }
    else if (changed && !S.onboarded && remote.s_state) S.onboarded = true;
  },
  listen() {
    this.unsub = this.fb.fs.onSnapshot(this.col(), snap => {
      const changedBases = new Set(snap.docChanges().filter(c => c.type !== 'removed').map(c => c.doc.data().b));
      if (!changedBases.size) return;
      const all = this.collect(snap.docs); const remote = {};
      changedBases.forEach(b => { if (all[b] && all[b].dev !== this.dev) remote[b] = all[b]; });
      if (Object.keys(remote).length) this.applyRemote(remote, false);
      this.setStatus(Object.keys(this.dirty).length ? 'pending' : 'synced');
    }, e => { console.warn(e); if (e.code === 'permission-denied') { this._retried = false; return this.onUser(this.user); } this.setStatus('error', 'Lost connection, retrying'); setTimeout(() => this.user && this.listen(), 20000); });
    this.setStatus(Object.keys(this.dirty).length ? 'pending' : 'synced');
  },
  // called from DB.set / DB.del
  touch(store, key) {
    if (!this.enabled() || (store === 'kv' && key !== 'state')) return;
    this.dirty[store + '|' + key] = Date.now(); this.persist();
    if (this.user) { if (this.status !== 'syncing') this.setStatus('pending'); this.schedule(); }
  },
  schedule(ms = 4000) { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), ms); },
  async flush() {
    if (!this.user || this.flushing || !Object.keys(this.dirty).length) return;
    if (!navigator.onLine) { this.setStatus('offline'); return; }
    this.flushing = true; this.setStatus('syncing');
    const { fs } = this.fb;
    try {
      for (const dk of Object.keys(this.dirty)) {
        const t = this.dirty[dk]; const i = dk.indexOf('|'); const store = dk.slice(0, i), key = dk.slice(i + 1);
        const base = this.docBase(store, key);
        let val = await DB.get(store, key);
        if (store === 'kv' && val) val = JSON.stringify(val);
        const v = this.dev + '-' + t;
        const batch = fs.writeBatch(this.fb.D);
        const chunks = val ? (val.match(new RegExp('[\\s\\S]{1,' + this.CHUNK + '}', 'g')) || ['']) : [];
        const n = Math.max(1, chunks.length);
        for (let p = 0; p < n; p++) batch.set(fs.doc(this.col(), base + (p ? '~' + p : '')), { b: base, p, n, v, t, dev: this.dev, d: val ? chunks[p] : '', ...(val ? {} : { del: true }) });
        for (let p = n; p < (this.remoteN[base] || 0); p++) batch.delete(fs.doc(this.col(), base + '~' + p));
        await batch.commit();
        this.remoteN[base] = n; this.seen[base] = v;
        if (this.dirty[dk] === t) delete this.dirty[dk];
        this.persist();
      }
      S.settings.lastSync = Date.now();
      this.setStatus(Object.keys(this.dirty).length ? 'pending' : 'synced');
    } catch (e) { console.warn(e); this.setStatus('error', 'Sync failed, will retry'); this.schedule(20000); }
    this.flushing = false;
    if (Object.keys(this.dirty).length && this.status !== 'error') this.schedule(1500);
  },

  /* auth actions */
  async google() {
    const { auth, A } = this.fb; const p = new auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    this.justIn = true;
    // installed app (home screen) can't use popups reliably: use a full-page redirect there
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (standalone && /\.netlify\.app$/.test(location.hostname)) return auth.signInWithRedirect(A, p);
    try { await auth.signInWithPopup(A, p); closeModal(); }
    catch (e) { this.justIn = e.code === 'auth/popup-blocked'; if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return auth.signInWithRedirect(A, p); if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') toast(authMsg(e)); }
  },
  async email(mode, email, pw) {
    const { auth, A } = this.fb;
    try {
      this.justIn = true;
      if (mode === 'up') await auth.createUserWithEmailAndPassword(A, email, pw);
      else await auth.signInWithEmailAndPassword(A, email, pw);
      return true;
    } catch (e) { this.justIn = false; return authMsg(e); }
  },
  async reset(email) { try { await this.fb.auth.sendPasswordResetEmail(this.fb.A, email); return true; } catch (e) { return authMsg(e); } },
  async signOut() { await this.flush(); await this.fb.auth.signOut(this.fb.A); localStorage.removeItem('kt_seenhid'); localStorage.removeItem('kt_lic'); localStorage.removeItem('kt_hid'); this.hid = ''; this.hh = null; this.dirty = {}; this.seen = {}; this.persist(); toast('Signed out. Your budget stays on this device.'); render(); }
};

function authMsg(e) {
  const m = { 'auth/invalid-credential': 'Email or password is incorrect.', 'auth/wrong-password': 'Email or password is incorrect.', 'auth/user-not-found': 'No account with that email. Create one instead?', 'auth/email-already-in-use': 'That email already has an account. Sign in instead.', 'auth/weak-password': 'Use at least 6 characters for your password.', 'auth/invalid-email': 'That email address looks wrong.', 'auth/too-many-requests': 'Too many tries. Please wait a minute.', 'auth/network-request-failed': 'You seem to be offline.', 'auth/unauthorized-domain': 'This web address is not allowed to sign in yet.' };
  return m[e.code] || 'Something went wrong (' + (e.code || e.message) + ')';
}
function syncChoice() {
  return new Promise(res => {
    const m = modal(`<h2>☁️ Your account already has a budget</h2><p>This device also has planner data. Which one do you want to keep?</p>
      <div class="grid" style="gap:10px;margin-top:12px"><button class="btn primary" data-x="cloud">Use my synced planner<br><span class="small">(replaces what's on this device)</span></button>
      <button class="btn" data-x="local">Keep this device's plan<br><span class="small">(replaces what's in your account)</span></button></div>`);
    m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; closeModal(); res(x.dataset.x === 'cloud'); });
  });
}
const SYNC_LABEL = { off: ['☁️', 'Turn on sync'], syncing: ['🔄', 'Syncing…'], synced: ['✅', 'Synced'], pending: ['🔄', 'Saving…'], offline: ['📴', 'Offline, will sync'], error: ['⚠️', 'Sync paused'] };
function syncChip() {
  if (!SYNC.enabled()) return '';
  const [ic, l] = SYNC_LABEL[SYNC.user ? SYNC.status : 'off'];
  return `<a id="syncchip" class="syncchip ${SYNC.user ? 'on' : ''}" href="#/settings" data-act="${SYNC.user ? '' : 'syncLogin'}" title="${esc(SYNC.err || '')}">${ic} ${l}</a>`;
}
function syncCard() {
  if (IS_DEMO) return `<div class="card" id="synccard"><h3>☁️ Sync across devices</h3><div class="small muted">Sync is turned off in the demo. Open your own planner to sign in.</div></div>`;
  if (!SYNC.enabled()) return '';
  if (!SYNC.user) return `<div class="card" id="synccard"><h3>☁️ Sync across devices</h3><div class="small muted">Sign in to keep your budget in sync on your phone, tablet and computer. Your budget keeps working offline either way.</div>
    <div class="row" style="margin-top:10px"><button class="btn primary" data-act="syncLogin">Sign in or create account</button></div></div>`;
  const [ic, l] = SYNC_LABEL[SYNC.status]; const last = S.settings.lastSync ? new Date(S.settings.lastSync).toLocaleString() : '—';
  return `<div class="card" id="synccard"><h3>☁️ Sync across devices</h3><div class="small">Signed in as <b>${esc(SYNC.user.email || SYNC.user.displayName || 'you')}</b></div>
    <div class="small" style="margin-top:6px">${ic} ${l}${SYNC.err ? ' · ' + esc(SYNC.err) : ''} <span class="muted">· last synced ${last}</span></div>
    <div class="small muted" style="margin-top:6px">Sign in with the same account on your other devices and everything appears there.</div>
    <div class="row" style="margin-top:10px"><button class="btn" data-act="syncNow">Sync now</button><button class="btn" data-act="syncOut">Sign out</button></div></div>`;
}
function renderGate() {
  document.body.className = 'theme-' + (S.settings.theme || 'ink') + ' onbmode';
  $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const u = SYNC.user, who = u ? esc(u.email || u.displayName || 'your account') : '';
  let body;
  if (!SYNC.ready) body = SYNC.status === 'error'
    ? `<p class="sub">We couldn't reach the sync service. Check your internet connection and reload.</p><div class="actions"><button class="btn primary" onclick="location.reload()">Reload</button></div>`
    : `<p class="sub">Loading…</p>`;
  else if (!u) body = `<p class="sub">Sign in to open your budget. Your account keeps it safe and in sync on your phone, tablet and computer.</p>
      <div class="actions"><a class="btn" href="./?demo">Try the demo</a><button class="btn primary" data-act="syncLogin">Sign in or create account</button></div>`;
  else if (SYNC.gate === 'code') body = `<p class="sub">Signed in as <b>${who}</b>. Enter the access code from page 1 of your PDF guide. You only need to do this once per account.</p>
      <form id="gateform"><label class="f">Access code</label><input type="text" name="code" placeholder="HOME-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" required>
      <div class="small" id="gatemsg" style="color:#c0506e;min-height:18px;margin-top:6px"></div>
      <div class="actions"><button type="button" class="btn" data-act="gateOut">Use a different account</button><button class="btn primary" type="submit">Unlock our budget</button></div></form>
      <form id="joinform" class="joinbox"><b>💌 My partner invited me</b><div class="small muted">Your partner already set up Kitchen Table? Type the invite code from their Our household page.</div>
      <input type="text" name="code" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" required>
      <div class="small" id="joinmsg" style="color:#c0506e;min-height:18px;margin-top:6px"></div><div class="actions"><button class="btn primary" type="submit">Join my partner</button></div></form>`;
  else if (SYNC.gate === 'error') body = `<p class="sub">Signed in as <b>${who}</b>, but we couldn't check your access. Check your connection and try again.</p>
      <div class="actions"><button type="button" class="btn" data-act="gateOut">Use a different account</button><button class="btn primary" onclick="SYNC.onUser(SYNC.user)">Try again</button></div>`;
  else body = `<p class="sub">Signed in as <b>${who}</b>. Checking your access…</p>`;
  $('#view').innerHTML = `<div class="onb card" id="gate"><div class="page-title" style="font-size:44px">Kitchen Table</div>${body}</div>`;
  const jf = $('#joinform');
  if (jf) jf.addEventListener('submit', async e => { e.preventDefault(); const b = $('button[type=submit]', jf); b.disabled = true; const r = await SYNC.join(jf.code.value); if (r !== true) { b.disabled = false; $('#joinmsg').textContent = r; } });
  const f = $('#gateform');
  if (f) f.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('button[type=submit]', f); b.disabled = true;
    const r = await SYNC.redeem(f.code.value); if (r !== true) { b.disabled = false; $('#gatemsg').textContent = r; }
  });
}
ACT.gateOut = () => { SYNC.gate = null; SYNC.fb.auth.signOut(SYNC.fb.A); };
function onbSyncNote() {
  if (!SYNC.enabled()) return '';
  if (!SYNC.user) return `<p class="small" id="onbsync" style="margin-top:16px">Already using it on another device? <a href="#" data-act="syncLogin"><b>Sign in to sync →</b></a></p>`;
  const who = esc(SYNC.user.email || SYNC.user.displayName || 'your account');
  if (SYNC.status === 'syncing') return `<p class="small" id="onbsync" style="margin-top:16px">🔄 Signed in as <b>${who}</b>. Loading your budget…</p>`;
  return `<p class="small" id="onbsync" style="margin-top:16px">✅ Signed in as <b>${who}</b>. Everything you set up here syncs to your other devices.</p>`;
}
function syncLoginModal(mode = 'in') {
  if (!SYNC.ready) { toast(SYNC.err || 'Sync is still loading. Check your connection.'); return; }
  const m = modal(`<h2>${mode === 'up' ? 'Create your account' : 'Sign in to sync'}</h2>
    <button class="btn" style="width:100%;justify-content:center;margin:6px 0 14px" data-x="google"><svg width="18" height="18" viewBox="0 0 48 48" style="margin-right:8px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>
    <div class="small muted" style="text-align:center">or use email</div>
    <form id="syncform"><label class="f">Email</label><input type="email" name="email" required autocomplete="email">
    <label class="f">Password</label><input type="password" name="pw" required minlength="6" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}">
    <div class="small" id="syncmsg" style="color:#c0506e;min-height:18px;margin-top:6px"></div>
    <div class="actions"><button type="button" class="btn" data-x="switch">${mode === 'up' ? 'I have an account' : 'Create account'}</button><button class="btn primary" type="submit">${mode === 'up' ? 'Create account' : 'Sign in'}</button></div>
    ${mode === 'in' ? '<button type="button" class="btn sm" style="margin-top:8px" data-x="reset">Forgot password?</button>' : ''}</form>`);
  const msg = $('#syncmsg', m), form = $('#syncform', m);
  m.addEventListener('click', async e => {
    const x = e.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'google') SYNC.google();
    if (x.dataset.x === 'switch') syncLoginModal(mode === 'up' ? 'in' : 'up');
    if (x.dataset.x === 'reset') { const em = form.email.value.trim(); if (!em) { msg.textContent = 'Type your email first.'; return; } const r = await SYNC.reset(em); msg.textContent = r === true ? 'Check your inbox for a reset link.' : r; }
  });
  form.addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation(); msg.textContent = '';
    const b = $('button[type=submit]', form); b.disabled = true;
    const r = await SYNC.email(mode, form.email.value.trim(), form.pw.value); b.disabled = false;
    if (r === true) closeModal(); else msg.textContent = r;
  });
}
ACT.syncLogin = (el, e) => { if (e) e.preventDefault(); syncLoginModal(); };
ACT.syncNow = () => { SYNC.markAllDirty().then(() => SYNC.flush()); };
ACT.syncOut = async () => { if (await confirmBox('Sign out of sync on this device? Your budget stays here; it just stops syncing.')) SYNC.signOut(); };

/* hook local storage writes */
(() => {
  const set = DB.set.bind(DB), del = DB.del.bind(DB);
  DB.set = (store, k, v) => { const r = set(store, k, v); if (!SYNC._applying) SYNC.touch(store, k); return r; };
  DB.del = (store, k) => { const r = del(store, k); if (!SYNC._applying) SYNC.touch(store, k); return r; };
  const apply = SYNC.applyRemote.bind(SYNC);
  SYNC.applyRemote = async (...a) => { SYNC._applying = true; try { return await apply(...a); } finally { SYNC._applying = false; } };
})();

/* ---------- partner merge: stamp every changed item with u, deleted ids go in _del ---------- */
const COLS = ['people', 'envs', 'txs', 'incomes', 'bills', 'goals', 'debts', 'accounts', 'wishes', 'dates'];
let _snap = null;
function stampState() {
  const now = Date.now(), prev = _snap, next = {}; S._del = S._del || {};
  for (const c of COLS) for (const x of (S[c] || [])) { const { u, ...rest } = x; const j = JSON.stringify(rest); next[x.id] = j; if ((prev && prev[x.id] !== j) || !x.u) x.u = now; }
  if (prev) for (const id in prev) if (id !== '§set' && !(id in next)) S._del[id] = now;
  const { _u, lastSync, lastOpen, ...st } = S.settings; const sj = JSON.stringify(st); if (prev && prev['§set'] !== sj) S.settings._u = now; next['§set'] = sj;
  for (const id in S._del) if (now - S._del[id] > 180 * 864e5) delete S._del[id];
  _snap = next;
}
function rebaseSnap() { _snap = null; stampState(); }
function mergeState(remote) {
  let localWins = false; const out = { ...remote }, rdel = remote._del || {}, del = { ...rdel };
  for (const id in (S._del || {})) if (!(del[id] >= S._del[id])) { del[id] = S._del[id]; localWins = true; }
  out._del = del;
  for (const c of COLS) {
    const m = new Map(); (remote[c] || []).forEach(x => m.set(x.id, x));
    (S[c] || []).forEach(x => { const r = m.get(x.id); if (!r ? !(rdel[x.id] >= (x.u || 0)) : (x.u || 0) > (r.u || 0)) { m.set(x.id, x); localWins = true; } });
    out[c] = [...m.values()].filter(x => !(del[x.id] >= (x.u || 0)));
    if (out[c].length !== (remote[c] || []).length) localWins = true;
  }
  if ((S.settings._u || 0) > ((remote.settings || {})._u || 0)) { out.settings = { ...S.settings }; localWins = true; }
  out.onboarded = remote.onboarded || S.onboarded;
  return { state: out, localWins };
}
(() => { const _save = save; save = function (rerender = true) { stampState(); return _save(rerender); }; const _load = load; load = async function () { await _load(); rebaseSnap(); }; })();
