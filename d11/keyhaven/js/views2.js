/* ================= Keyhaven: generator, security check, folders, import/export, emergency kit ================= */
'use strict';
let GEN = '';
route('generator', () => { const g = V.gen; if (!GEN) GEN = generate(g);
  return `${pageHead('Password generator', 'Truly random, made on your device')}
  <div class="grid g2 top-start"><div class="card hero gen"><div class="orb o1"></div><div class="orb o2"></div><div style="position:relative;z-index:1"><div class="genout big mono" id="genout">${esc(GEN)}</div><div id="genm">${meter(GEN)}</div>
    <div class="row" style="margin-top:14px"><button class="btn" data-act="regen">${ic('shuffle', 15)} New</button><button class="btn primary" data-act="gcopy">Copy</button><button class="btn" data-act="gsave">Save as login</button></div></div></div>
  <div class="card"><div class="seg2">${[['chars', 'Random characters'], ['words', 'Passphrase']].map(([k, l]) => `<button class="${g.mode === k ? 'on' : ''}" data-act="gmode" data-v="${k}">${l}</button>`).join('')}</div>
    ${g.mode === 'words' ? `<label class="f">Words · <b>${g.words}</b></label><input type="range" min="3" max="10" value="${g.words}" data-change="gnum" data-k="words">
      <label class="f">Separator</label><div class="pick">${['-', '.', '_', ' ', ''].map(s => `<label><input type="radio" name="sep" ${g.sep === s ? 'checked' : ''} data-change="gsep" value="${s}"><span>${s === ' ' ? 'space' : s || 'none'}</span></label>`).join('')}</div>
      <label class="row" style="margin-top:12px"><input type="checkbox" data-change="gopt" data-k="cap" ${g.cap ? 'checked' : ''}> Capitalize words</label><label class="row"><input type="checkbox" data-change="gopt" data-k="numw" ${g.numw ? 'checked' : ''}> Add a number</label>`
    : `<label class="f">Length · <b>${g.len}</b></label><input type="range" min="8" max="64" value="${g.len}" data-change="gnum" data-k="len">
      ${[['up', 'Uppercase A–Z'], ['low', 'Lowercase a–z'], ['dig', 'Numbers 0–9'], ['sym', 'Symbols !@#$'], ['amb', 'Avoid look-alikes (l, 1, O, 0)']].map(([k, l]) => `<label class="row"><input type="checkbox" data-change="gopt" data-k="${k}" ${g[k] ? 'checked' : ''}> ${l}</label>`).join('')}`}
    <div class="small muted" style="margin-top:12px">Passphrases are easier to type on a TV or phone. Random characters are best for logins you save here.</div></div></div>`; });
const regen = () => { GEN = generate(V.gen); const o = $('#genout'); if (o) { o.textContent = GEN; $('#genm').innerHTML = meter(GEN); } };
ACT.regen = regen; ACT.gcopy = () => copyText(GEN, 'Password copied');
ACT.gsave = () => { newItem('login'); setTimeout(() => { const i = $('#modal-root [name=pass]'); if (i) { i.value = GEN; i.type = 'text'; $('#pwm').innerHTML = meter(GEN); } }, 30); };
ACT.gmode = el => { V.gen.mode = el.dataset.v; GEN = generate(V.gen); vsave(); };
CHANGE.gnum = el => { V.gen[el.dataset.k] = +el.value; GEN = generate(V.gen); vsave(); };
CHANGE.gsep = el => { V.gen.sep = el.value; GEN = generate(V.gen); vsave(); };
CHANGE.gopt = el => { V.gen[el.dataset.k] = el.checked; GEN = generate(V.gen); vsave(); };

/* ---------- security check ---------- */
route('security', () => { const A = audit(), pw = V.pwned;
  const sec = (e, t, d, L, extra = it => '') => `<div class="card"><div class="spread"><h3 style="margin:0">${e} ${t} <span class="tag">${L.length}</span></h3></div><div class="small muted" style="margin:4px 0 6px">${d}</div>${L.length ? L.map(it => `<div class="irow" data-act="openItem" data-id="${it.id}">${avatar(it, 36)}<div class="t"><b>${esc(it.title)}</b><small>${esc(subOf(it))}${extra(it)}</small></div>${ic('right', 14)}</div>`).join('') : '<div class="okmsg">✓ All clear</div>'}</div>`;
  return `${pageHead('Security check', `${A.total} passwords checked`)}
  <div class="card hero"><div class="orb o1"></div><div class="orb o2"></div><div class="heroin">${ring(A.score / 100, 130, A.score, 'out of 100')}<div style="flex:1;min-width:220px"><h3>${A.score >= 90 ? 'Your vault is in great shape' : 'Fix these to raise your score'}</h3>
    <div class="small">Leaked password check sends only the first 5 characters of a scrambled hash of each password to Have I Been Pwned. Your passwords never leave this device.</div>
    <button class="btn primary sm" style="margin-top:10px" data-act="pwnCheck" id="pwnbtn">${V.pwnedAt ? 'Check again' : 'Check for leaked passwords'}</button>${V.pwnedAt ? `<div class="small muted" style="margin-top:6px">Last checked ${new Date(V.pwnedAt).toLocaleString()}</div>` : ''}</div></div></div>
  <div class="grid g2 top-start" style="margin-top:16px">
    ${V.pwnedAt ? sec('🚨', 'Leaked', 'Seen in data breaches. Change these first.', A.leaked, it => ` · seen ${num(pw[it.id]).toLocaleString()}×`) : ''}
    ${sec('🔁', 'Reused', 'One leak unlocks every account that shares it.', A.reused)}
    ${sec('🪫', 'Weak', 'Too short or too easy to guess.', A.weak, it => ' · ' + strength(it.pass).label)}
    ${sec('⏳', 'Old', 'Not changed in over a year.', A.old)}
    ${sec('📅', 'Expiring soon', 'Documents and licenses expiring within 90 days.', A.exp, it => ' · ' + fmtDate(it.expires, { month: 'short', day: 'numeric', year: 'numeric' }))}
    ${sec('🛡️', 'No 2-step login saved', 'Turn on 2FA at the site and add its key here for live codes.', A.no2fa)}
  </div>`; });
ACT.pwnCheck = async el => { const L = ITEMS().filter(i => i.pass); el.disabled = true; let n = 0;
  try { for (const it of L) { el.textContent = `Checking ${++n} of ${L.length}…`; V.pwned[it.id] = await pwnedCount(it.pass); } V.pwnedAt = Date.now(); vsave(); const bad = L.filter(i => V.pwned[i.id] > 0).length; toast(bad ? `${plural(bad, 'password')} found in breaches` : 'No leaked passwords found ✓'); }
  catch { el.disabled = false; el.textContent = 'Check for leaked passwords'; toast('Could not reach the breach service. Check your connection.'); } };

/* ---------- folders ---------- */
route('folders', () => `${pageHead('Folders', 'Group items your way', `<button class="btn primary" data-act="newFolder">${ic('plus', 15)} Folder</button>`)}
  <div class="grid g3">${V.folders.map((f, i) => `<div class="card folder"><div class="spread"><a href="#/items/f:${encodeURIComponent(f)}" class="fl"><span>${FOLDER_EMO[f] || '📁'}</span><b>${esc(f)}</b></a><button class="x" data-act="editFolder" data-i="${i}">✎</button></div><div class="small muted">${plural(ITEMS().filter(it => it.folder === f).length, 'item')}</div></div>`).join('')}</div>`);
ACT.newFolder = () => formModal('New folder', [{ name: 'n', label: 'Name', required: true, placeholder: 'Kids' }], d => { if (V.folders.includes(d.n)) { toast('That folder exists'); return false; } V.folders.push(d.n); vsave(); });
ACT.editFolder = el => { const i = +el.dataset.i, old = V.folders[i]; formModal('Rename folder', [{ name: 'n', label: 'Name', value: old, required: true }], d => { V.folders[i] = d.n; V.items.forEach(it => { if (it.folder === old) it.folder = d.n; }); vsave(); }, { del: { msg: 'Items in it stay in your vault without a folder.', fn: () => { V.folders.splice(i, 1); V.items.forEach(it => { if (it.folder === old) it.folder = ''; }); vsave(); } } }); };

/* ---------- import / export ---------- */
route('transfer', () => `${pageHead('Import & export', 'Move in from your browser or another manager')}
  <div class="grid g2 top-start"><div class="card"><h3>📥 Import a CSV</h3><div class="small">Works with exports from Chrome, Safari, Edge, Firefox, Bitwarden, 1Password, LastPass and Dashlane. Columns like name, url, username, password and notes are found automatically.</div>
    <button class="btn primary" style="margin-top:12px" data-act="csvIn">Choose CSV file</button><div class="small muted" style="margin-top:10px">After importing, delete the CSV file from your computer. It is not encrypted.</div></div>
  <div class="card"><h3>📤 Export</h3><div class="small"><b>Encrypted backup</b>: a file only your master password can open.</div><button class="btn" style="margin-top:8px" data-act="backup">Download encrypted backup</button>
    <div class="small" style="margin-top:14px"><b>Plain CSV</b>: readable by anyone who gets the file. Use it only to move to another app.</div><button class="btn danger" style="margin-top:8px" data-act="csvOut">Export plain CSV</button></div></div>`);
const pick = (h, names) => h.findIndex(x => names.includes(x.trim().toLowerCase()));
ACT.csvIn = () => pickFile('.csv,text/csv', async f => { const rows = parseCSV(await f.text()); if (rows.length < 2) { toast('That file looks empty'); return; }
  const h = rows[0].map(x => x.toLowerCase()); const c = { t: pick(h, ['name', 'title', 'account', 'item name']), u: pick(h, ['url', 'website', 'login_uri', 'login uri', 'web site', 'origin']), n: pick(h, ['username', 'login_username', 'login', 'user name', 'email', 'login name']), p: pick(h, ['password', 'login_password', 'pass']), o: pick(h, ['notes', 'note', 'extra', 'comments']), tt: pick(h, ['otpauth', 'totp', 'login_totp', 'one-time password']), g: pick(h, ['folder', 'grouping', 'group', 'vault']) };
  if (c.p < 0) { toast('No password column found'); return; }
  let n = 0, skip = 0; for (const r of rows.slice(1)) { const pass = r[c.p] || ''; const url = c.u >= 0 ? r[c.u] : ''; const user = c.n >= 0 ? r[c.n] : ''; if (!pass && !user) continue;
    if (V.items.some(i => i.type === 'login' && i.pass === pass && i.user === user && host(i.url) === host(url))) { skip++; continue; }
    let totpk = c.tt >= 0 ? r[c.tt] || '' : ''; const m = totpk.match(/secret=([A-Z2-7]+)/i); if (m) totpk = m[1];
    const fold = c.g >= 0 && r[c.g] ? r[c.g].split(/[\/\\]/).pop() : ''; if (fold && !V.folders.includes(fold)) V.folders.push(fold);
    V.items.push({ id: 'i' + uid(), type: 'login', title: (c.t >= 0 && r[c.t]) || host(url) || user || 'Login', url, user, pass, totp: totpk, notes: c.o >= 0 ? r[c.o] : '', folder: fold || 'Personal', fav: false, created: Date.now(), upd: Date.now(), pupd: Date.now(), hist: [] }); n++; }
  vsave(); toast(`Imported ${plural(n, 'login')}${skip ? ` · skipped ${skip} duplicates` : ''}`); go('/items'); });
ACT.csvOut = async () => { if (!await confirmBox('This file will show every password in plain text. Keep it safe and delete it when you are done.', 'Export')) return;
  exportCSV(`keyhaven-export-${today()}.csv`, [['type', 'name', 'url', 'username', 'password', 'totp', 'notes', 'folder', 'extra'], ...V.items.map(i => [i.type, i.title, i.url || '', i.user || i.holder || i.who || '', i.pass || i.num || i.acct || i.key || '', i.totp || '', i.notes || i.body || '', i.folder || '', [i.exp, i.cvv, i.pin, i.route, i.bank, i.sec, i.expires].filter(Boolean).join(' | ')])]); };

/* ---------- emergency kit & printouts ---------- */
route('kit', (w = 'kit') => { const s = S.settings;
  const tabs = `<div class="chips noprint">${[['kit', 'Emergency kit'], ['list', 'Account list (no passwords)'], ['wifi', 'Wi-Fi card']].map(([k, l]) => `<a class="chip ${w === k ? 'on' : ''}" href="#/kit/${k}">${l}</a>`).join('')}<button class="btn sm primary" data-act="doPrint">${ic('print', 14)} Print</button></div>`;
  let body = '';
  if (w === 'kit') body = `<div class="psheet"><div class="ptitle">Keyhaven emergency kit <span>${esc(s.name)}</span></div><p>Keep this page somewhere safe, like a home safe or with your will. Without your master password nobody, not even us, can open your vault.</p>
    <h3>1 · Where</h3><p>Open <b>${esc(location.origin + location.pathname)}</b> on any device.</p><h3>2 · Account email</h3><span class="line"></span><h3>3 · Master password</h3><span class="line"></span><span class="line"></span>${s.hint ? `<p class="small">Your hint: ${esc(s.hint)}</p>` : ''}
    <h3>4 · Trusted person</h3><span class="line"></span><p class="small" style="margin-top:auto">Printed ${longDate(today())}</p></div>`;
  if (w === 'list') body = `<div class="psheet"><div class="ptitle">My accounts <span>${plural(ITEMS().length, 'item')}</span></div><table class="ptbl"><thead><tr><th>Name</th><th>Website</th><th>Username</th><th>Folder</th></tr></thead><tbody>${[...ITEMS()].sort((a, b) => String(a.title).localeCompare(b.title)).map(i => `<tr><td>${esc(i.title)}</td><td>${esc(host(i.url))}</td><td>${esc(i.user || '')}</td><td>${esc(i.folder || '')}</td></tr>`).join('')}</tbody></table></div>`;
  if (w === 'wifi') { const W = ITEMS().filter(i => i.type === 'wifi'); body = W.length ? W.map(i => `<div class="psheet wific"><div class="ptitle">Welcome! <span>Wi-Fi</span></div><div class="wfn">Network<b>${esc(i.title)}</b></div><div class="wfn">Password<b class="mono">${esc(i.pass)}</b></div></div>`).join('') : `<div class="card">${emptyMsg('Add a Wi-Fi item to print a guest card.')}</div>`; }
  return `${pageHead('Print', 'Paper copies for emergencies and guests')}${tabs}<div class="pwrap">${body}</div>`; });
