/* ================= Keyhaven: vault home, items, item view/edit ================= */
'use strict';
const ITEMS = () => (V ? V.items : []);
const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const host = u => String(u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
const avatar = (it, sz = 42) => `<span class="av" style="width:${sz}px;height:${sz}px;--h:${hue(it.title || it.type)}">${it.type === 'login' ? esc((it.title || host(it.url) || '?').trim()[0] || '?').toUpperCase() : TYPES[it.type][0]}</span>`;
const subOf = it => it.type === 'login' ? (it.user || host(it.url)) : it.type === 'card' ? (it.num ? '•••• ' + String(it.num).replace(/\D/g, '').slice(-4) : 'Card') : it.type === 'bank' ? (it.bank || 'Bank') + (it.acct ? ' · ••' + String(it.acct).slice(-4) : '') : it.type === 'id' ? (it.expires ? 'Expires ' + fmtDate(it.expires, { month: 'short', year: 'numeric' }) : 'ID') : it.type === 'wifi' ? (it.sec || 'Wi-Fi') : it.type === 'license' ? (it.user || 'License') : 'Secure note';
const SHIELD = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ea2ff"/><stop offset=".55" stop-color="#b99cff"/><stop offset="1" stop-color="#ffb3d1"/></linearGradient></defs><path d="M32 4l22 8v17c0 15-10 26-22 31C20 55 10 44 10 29V12z" fill="url(#sg)"/><rect x="23" y="29" width="18" height="14" rx="3" fill="#fff"/><path d="M27 29v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#fff" stroke-width="3"/></svg>`;
function itemRow(it) { return `<div class="irow" data-act="openItem" data-id="${it.id}">${avatar(it)}<div class="t"><b>${esc(it.title || 'Untitled')}${it.fav ? ' <span class="star">★</span>' : ''}</b><small>${esc(subOf(it))}</small></div>
  <div class="row noprint qa">${it.user ? `<button class="iconbtn" data-act="copyF" data-id="${it.id}" data-f="user" title="Copy username">${ic('users', 16)}</button>` : ''}${secretField(it) ? `<button class="iconbtn" data-act="copyF" data-id="${it.id}" data-f="${secretField(it)}" title="Copy ${secretField(it) === 'pass' ? 'password' : 'secret'}">${ic('key', 16)}</button>` : ''}</div></div>`; }
const secretField = it => ({ login: 'pass', wifi: 'pass', card: 'num', bank: 'acct', id: 'num', license: 'key', note: '' })[it.type];

/* ---------- security analysis ---------- */
function audit() {
  const L = ITEMS().filter(i => i.pass), by = {}; L.forEach(i => (by[i.pass] = by[i.pass] || []).push(i));
  const weak = L.filter(i => strength(i.pass).score <= 1), reused = L.filter(i => by[i.pass].length > 1), old = L.filter(i => Date.now() - (i.pupd || i.upd || i.created) > 365 * DAY);
  const no2fa = ITEMS().filter(i => i.type === 'login' && !i.totp), pw = V ? V.pwned : {}, leaked = L.filter(i => pw[i.id] > 0);
  const exp = ITEMS().filter(i => i.expires && daysBetween(today(), i.expires) <= 90);
  const bad = new Set([...weak, ...reused, ...old, ...leaked].map(i => i.id)).size;
  const score = L.length ? Math.round(100 * (1 - bad / L.length) * (leaked.length ? .9 : 1)) : 100;
  return { weak, reused, old, no2fa, leaked, exp, score, total: L.length, groups: Object.values(by).filter(g => g.length > 1) };
}

/* ---------- home ---------- */
route('home', () => { const A = audit(), it = ITEMS(), fav = it.filter(i => i.fav), recent = [...it].sort((a, b) => (b.used || 0) - (a.used || 0)).slice(0, 6), cnt = t => it.filter(i => i.type === t).length;
  return `<div class="hello"><div><div class="kicker">${greeting()}${S.settings.name ? ', ' + esc(S.settings.name) : ''}</div><h1 class="page-title">Your vault</h1></div><div class="row noprint"><button class="btn" data-act="lockNow">${ic('key', 15)} Lock</button><button class="btn primary" data-act="newItem">${ic('plus', 15)} Add item</button></div></div>
  <div class="srch noprint"><span>${ic('search', 18)}</span><input type="search" placeholder="Search ${plural(it.length, 'item')}…" data-in="q" data-fid="q" value="${esc(Q)}"></div>
  ${Q ? `<div class="card" style="margin-top:14px">${filtered('all').map(itemRow).join('') || emptyMsg('Nothing matches.')}</div>` : `
  <div class="grid home-grid" style="margin-top:16px"><div class="stack">
    <a class="card hero linkcard" href="#/security"><div class="orb o1"></div><div class="orb o2"></div><div class="heroin">${ring(A.score / 100, 118, A.score, 'security score')}<div><h3 style="margin:0 0 4px">${A.score >= 90 ? 'Looking great ✨' : A.score >= 70 ? 'A few things to fix' : 'Let’s make you safer'}</h3>
      <div class="hchips"><span class="${A.weak.length ? 'warn' : ''}">${A.weak.length} weak</span><span class="${A.reused.length ? 'warn' : ''}">${A.reused.length} reused</span><span class="${A.old.length ? 'warn' : ''}">${A.old.length} old</span>${A.leaked.length ? `<span class="warn">${A.leaked.length} leaked</span>` : ''}</div><div class="small muted" style="margin-top:6px">Open the security check ${ic('right', 12)}</div></div></div></a>
    <div class="card"><div class="spread"><h3 style="margin:0">★ Favorites</h3><a class="btn sm" href="#/items/fav">All</a></div>${fav.length ? `<div class="favgrid">${fav.slice(0, 8).map(i => `<button class="fav" data-act="openItem" data-id="${i.id}">${avatar(i, 48)}<b>${esc(i.title)}</b><small>${esc(subOf(i))}</small></button>`).join('')}</div>` : emptyMsg('Star the items you use most.')}</div>
    <div class="card"><div class="spread"><h3 style="margin:0">🕘 Recently used</h3><a class="btn sm" href="#/items">All items</a></div>${recent.map(itemRow).join('') || emptyMsg('Your vault is empty. Add your first login.')}</div>
  </div><div class="stack">
    <div class="card"><h3>📂 Categories</h3><div class="cats">${Object.entries(TYPES).map(([k, [e, l]]) => `<a class="cat" href="#/items/${k}"><span>${e}</span><b>${l}</b><small>${cnt(k)}</small></a>`).join('')}</div></div>
    <div class="card"><h3>🗂️ Folders</h3>${V.folders.map(f => `<a class="lrow" href="#/items/f:${encodeURIComponent(f)}"><span>${FOLDER_EMO[f] || '📁'}</span><span class="t">${esc(f)}</span><span class="tag">${it.filter(i => i.folder === f).length}</span></a>`).join('')}</div>
    <div class="card gencard"><h3>⚡ Quick password</h3><div class="genout small" id="qgen">${esc(generate())}</div><div class="row" style="margin-top:10px"><button class="btn sm" data-act="qgen">${ic('shuffle', 14)} New</button><button class="btn sm primary" data-act="qcopy">Copy</button><a class="btn sm" href="#/generator">More options</a></div></div>
  </div></div>`}`; });
let Q = '';
INPUT.q = el => { Q = el.value; render(); };
ACT.qgen = () => { $('#qgen').textContent = generate(); };
ACT.qcopy = () => copyText($('#qgen').textContent, 'Password copied');
ACT.lockNow = () => lock('Vault locked 🔒');

/* ---------- item list ---------- */
let SORT = 'name';
function filtered(f) { const q = Q.trim().toLowerCase(); let L = ITEMS();
  if (f === 'fav') L = L.filter(i => i.fav); else if (f && f.startsWith('f:')) L = L.filter(i => i.folder === f.slice(2)); else if (TYPES[f]) L = L.filter(i => i.type === f);
  if (q) L = L.filter(i => [i.title, i.url, i.user, i.notes, i.folder, i.bank, i.holder, i.who].some(x => String(x || '').toLowerCase().includes(q)));
  return [...L].sort(SORT === 'recent' ? (a, b) => (b.used || 0) - (a.used || 0) : SORT === 'new' ? (a, b) => b.created - a.created : (a, b) => String(a.title).localeCompare(String(b.title))); }
route('items', (f = 'all') => { const L = filtered(f), title = f === 'all' ? 'All items' : f === 'fav' ? 'Favorites' : f.startsWith('f:') ? f.slice(2) : TYPES[f] ? TYPES[f][1] + 's' : 'Items';
  return `${pageHead(esc(title), plural(L.length, 'item'), `<button class="btn primary" data-act="newItem" data-t="${TYPES[f] ? f : 'login'}">${ic('plus', 15)} Add</button>`)}
  <div class="srch noprint"><span>${ic('search', 18)}</span><input type="search" placeholder="Search…" data-in="q" data-fid="q2" value="${esc(Q)}"></div>
  <div class="chips scrollx" style="margin-top:12px">${[['all', 'All'], ['fav', '★ Favorites'], ...Object.entries(TYPES).map(([k, v]) => [k, v[0] + ' ' + v[1]])].map(([k, l]) => `<a class="chip ${f === k ? 'on' : ''}" href="#/items/${k}">${l}</a>`).join('')}
  <select data-change="sort" style="width:auto;margin-left:auto">${[['name', 'A to Z'], ['recent', 'Recently used'], ['new', 'Newest']].map(([k, l]) => `<option value="${k}" ${SORT === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  <div class="card">${L.map(itemRow).join('') || emptyMsg(Q ? 'Nothing matches your search.' : 'Nothing here yet.')}</div>`; });
CHANGE.sort = el => { SORT = el.value; render(); };

/* ---------- item view ---------- */
const mask = v => '•'.repeat(Math.min(12, String(v).length || 8));
function fieldView(it, [k, label, type]) { const v = it[k]; if (!v && k !== 'title') return ''; if (k === 'title') return '';
  if (type === 'textarea') return `<div class="fv"><label>${label}</label><div class="note">${esc(v)}</div></div>`;
  if (type === 'secretOpt' && k === 'totp') return `<div class="fv"><label>One-time code</label><div class="totp" data-totp="${it.id}" style="--t:1"><b>——</b><small></small></div><div class="fbtn"><button class="iconbtn" data-act="copyTotp" data-id="${it.id}" title="Copy code">${ic('clip', 16)}</button></div></div>`;
  const secret = /^secret/.test(type);
  return `<div class="fv"><label>${label}</label><div class="${secret ? 'sec' : ''} ${type === 'secretArea' ? 'note' : ''}" ${secret ? `data-sec="${k}"` : ''}>${type === 'url' ? `<a href="${/^https?:/.test(v) ? esc(v) : 'https://' + esc(v)}" target="_blank" rel="noopener noreferrer">${esc(v)}</a>` : type === 'date' ? fmtDate(v, { month: 'long', day: 'numeric', year: 'numeric' }) : secret ? mask(v) : esc(v)}</div>
    <div class="fbtn">${secret ? `<button class="iconbtn" data-act="reveal" data-id="${it.id}" data-k="${k}" title="Show">${ic('search', 16)}</button>` : ''}<button class="iconbtn" data-act="copyF" data-id="${it.id}" data-f="${k}" title="Copy">${ic('clip', 16)}</button></div>${k === 'pass' ? `<div class="vm">${meter(v)}</div>` : ''}</div>`; }
function openItem(id) { const it = ITEMS().find(i => i.id === id); if (!it) return; it.used = Date.now(); commit();
  const [e, tl, F] = TYPES[it.type];
  const m = modal(`<div class="ihead">${avatar(it, 56)}<div><h2>${esc(it.title || 'Untitled')}</h2><div class="small muted">${tl} · ${esc(it.folder || '')}</div></div><button class="iconbtn favbtn ${it.fav ? 'on' : ''}" data-x="fav" title="Favorite">★</button></div>
    <div class="fvs">${F.map(f => fieldView(it, f)).join('')}</div>
    ${(it.hist || []).length ? `<details class="hist"><summary class="small">Password history (${it.hist.length})</summary>${it.hist.map(h => `<div class="kv small"><span class="mono">${esc(h.v)}</span><span class="muted">until ${fmtDate(ymd(new Date(h.t)), { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>`).join('')}</details>` : ''}
    <div class="small muted" style="margin-top:12px">Created ${fmtDate(ymd(new Date(it.created)), { month: 'short', day: 'numeric', year: 'numeric' })} · updated ${fmtDate(ymd(new Date(it.upd)), { month: 'short', day: 'numeric', year: 'numeric' })}</div>
    <div class="actions"><button class="btn danger" data-x="del" style="margin-right:auto">Delete</button><button class="btn" data-x="close">Close</button><button class="btn primary" data-x="edit">Edit</button></div>`, { wide: false });
  m.addEventListener('click', async ev => { const x = ev.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'close') closeModal();
    if (x.dataset.x === 'fav') { it.fav = !it.fav; x.classList.toggle('on'); vsave(); openItem(id); }
    if (x.dataset.x === 'edit') editItem(it, false);
    if (x.dataset.x === 'del' && await confirmBox(`Delete “${it.title}”? This can’t be undone.`, 'Delete')) { V.items = V.items.filter(i => i.id !== id); delete V.pwned[id]; vsave(); toast('Deleted'); } });
}
ACT.openItem = el => openItem(el.dataset.id);
ACT.reveal = el => { const box = el.closest('.fv').querySelector('[data-sec]'), item = ITEMS().find(i => i.id === el.dataset.id); if (!item) return; const shown = box.classList.toggle('shown'); box.textContent = shown ? item[el.dataset.k] : mask(item[el.dataset.k]); };
ACT.copyF = el => { const it = ITEMS().find(i => i.id === el.dataset.id); const f = el.dataset.f; if (!it || !it[f]) return; it.used = Date.now(); commit(); copyText(String(it[f]), f === 'user' ? 'Username copied' : f === 'pass' ? 'Password copied' : 'Copied'); };
ACT.copyTotp = async el => { const it = ITEMS().find(i => i.id === el.dataset.id); copyText(await totp(it.totp), 'Code copied'); };

/* ---------- add / edit ---------- */
function typePicker() { const m = modal(`<h2>Add to your vault</h2><div class="cats" style="margin-top:12px">${Object.entries(TYPES).map(([k, [e, l]]) => `<button class="cat" data-x="${k}"><span>${e}</span><b>${l}</b></button>`).join('')}</div><div class="actions"><button class="btn" data-x="close">Cancel</button></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'close') return closeModal(); newItem(x.dataset.x); }); }
function newItem(type) { editItem({ id: 'i' + uid(), type, folder: (V.folders.includes('Personal') ? 'Personal' : V.folders[0]) || '', fav: false, created: Date.now(), upd: Date.now(), hist: [] }, true); }
ACT.newItem = el => el && el.dataset.t && el.closest('.page-head') && el.dataset.t !== 'login' ? newItem(el.dataset.t) : typePicker();
function editItem(it, isNew) {
  const [, tl, F] = TYPES[it.type];
  const fields = F.map(([k, label, type, ph, opts]) => {
    if (type === 'select') return { name: k, label, type: 'select', value: it[k] || ph, options: opts };
    if (type === 'textarea' || type === 'secretArea') return { name: k, label, type: 'textarea', value: it[k], placeholder: ph, rows: type === 'secretArea' ? 6 : 3 };
    if (type === 'secret' || type === 'secretOpt') return { type: 'html', html: `<label class="f">${esc(label)}</label><div class="pwf"><input type="password" name="${k}" value="${esc(it[k] || '')}" placeholder="${esc(ph || '')}" autocomplete="off" spellcheck="false" ${k === 'pass' ? 'data-in="pwm"' : ''}><button type="button" class="iconbtn" data-x="show" title="Show">${ic('search', 16)}</button>${k === 'pass' ? `<button type="button" class="iconbtn" data-x="gen" title="Generate">${ic('shuffle', 16)}</button>` : ''}</div>${k === 'pass' ? `<div id="pwm">${meter(it[k])}</div>` : ''}` };
    return { name: k, label, type: type === 'url' ? 'text' : type, value: it[k], placeholder: ph, required: k === 'title' };
  });
  fields.splice(1, 0, { name: 'folder', type: 'select', label: 'Folder', value: it.folder, options: ['', ...V.folders].map(f => [f, f || 'No folder']) });
  const m = formModal(isNew ? 'New ' + tl.toLowerCase() : 'Edit ' + tl.toLowerCase(), fields, d => {
    if (it.type === 'login' && d.totp && b32(d.totp).length < 5) { toast('That 2FA key doesn’t look right'); return false; }
    if (!isNew && it.pass && d.pass !== undefined && d.pass !== it.pass) { it.hist = [{ v: it.pass, t: Date.now() }, ...(it.hist || [])].slice(0, 10); it.pupd = Date.now(); delete V.pwned[it.id]; }
    for (const [k] of F) if (d[k] !== undefined) it[k] = d[k]; it.folder = d.folder; it.upd = Date.now(); if (isNew) { it.pupd = Date.now(); V.items.push(it); }
    vsave(); toast(isNew ? 'Saved to your vault 🔒' : 'Updated ✓');
  }, { wide: true });
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; const inp = x.parentElement.querySelector('input');
    if (x.dataset.x === 'show') inp.type = inp.type === 'password' ? 'text' : 'password';
    if (x.dataset.x === 'gen') { inp.value = generate(); inp.type = 'text'; $('#pwm', m).innerHTML = meter(inp.value); } });
}
INPUT.pwm = el => { const b = $('#pwm'); if (b) b.innerHTML = meter(el.value); };
ACT.reset = async () => { if (await confirmBox('Erase this vault from this device? If sync is on, sign out first or it will come back.', 'Erase')) { VKEY = null; V = null; VCT = ''; S = defaultState(); if (IS_DEMO) seedDemo(); await DB.set('kv', STKEY(), S); location.reload(); } };
const STKEY = () => (IS_DEMO ? 'demo' : 'state');
