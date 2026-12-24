/* Peach Day — ADHD life planner. Core: state, storage, utils, router, modal */
'use strict';
const APP = { version: '1.0.1', name: 'Peach Day', id: 'peachday' };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((x, y) => x + (Number(y) || 0), 0);
const r2 = v => Math.round((Number(v) || 0) * 100) / 100;

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const today = () => ymd(new Date());
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fmtDate = (s, o = { month: 'short', day: 'numeric' }) => parse(s).toLocaleDateString('en-US', o);
const fmtLong = s => parse(s).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const monthName = k => { const d = parse(k + '-01'); return MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
const weekStart = d => { const x = new Date(d); const diff = (x.getDay() - S.settings.weekStart + 7) % 7; return addDays(x, -diff); };
const lastDayOf = (y, m) => new Date(y, m + 1, 0).getDate();

/* ---------- time ---------- */
const toMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const fromMin = m => { m = clamp(Math.round(m), 0, 24 * 60 - 1); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
function fmtTime(t) { if (!t) return ''; const [h, m] = t.split(':').map(Number); if (S.settings.clock24) return `${pad(h)}:${pad(m)}`; return `${(h % 12) || 12}${m ? ':' + pad(m) : ''}${h < 12 ? 'am' : 'pm'}`; }
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const fmtDur = m => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m}m`;

/* ---------- state ---------- */
const CAT_COLORS = ['#ff9b85', '#ffc9a8', '#bfe3c6', '#bcdcf5', '#ddd0f6', '#ffe39e'];
const DEFAULT_CATS = [['Work', '💼'], ['Home', '🏠'], ['Self-care', '🌿'], ['Errands', '🛒'], ['People', '💬'], ['Fun', '🎈']];
const ENERGY = { low: ['🌙', 'Low energy', 1], med: ['☀️', 'Medium', 2], high: ['⚡', 'High energy', 3] };
function defaultState() {
  return {
    v: 1, created: Date.now(), onboarded: false,
    settings: { name: '', theme: 'peach', dayStart: 8, dayEnd: 22, capacity: 10, peak: 'morning', clock24: false, weekStart: 1, simple: false, calm: false, focusLen: 25, breakLen: 5, sound: true, notify: false, lastBackup: 0, lastOpen: '', prevOpen: '' },
    cats: DEFAULT_CATS.map(([name, emoji], i) => ({ id: 'c' + i, name, emoji, color: CAT_COLORS[i] })),
    tasks: [],    // {id,title,date('' = someday),start('HH:MM'|''),dur,energy,cat,one,done,doneAt,steps:[{id,t,done}],notes,repeat,remind}
    dump: [],     // {id,text,at}
    energy: {},   // date -> {lvl:1-5, mood, at}
    routines: [], // {id,name,icon,when,anchor,steps:[{id,t,min}]}
    routineLog: {}, // date -> {routineId: [stepIds]}
    habits: [],   // {id,name,icon,anchor}
    habitLog: {}, // date -> {habitId: true}
    focus: [],    // {id,date,at,mins,task,kind}
    menu: { starters: [], mains: [], sides: [], desserts: [] },
    wins: [],     // {id,date,text,auto}
    shutdown: {}, // date -> {at, one}
    resets: 0
  };
}
let S = defaultState();
const IS_DEMO = /[?&]demo\b/.test(location.search);
const DB = {
  db: null,
  open() { return new Promise(res => { try { const r = indexedDB.open(APP.id, 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('img'); }; r.onsuccess = () => { this.db = r.result; res(true); }; r.onerror = () => res(false); } catch { res(false); } }); },
  tx(store, mode, fn) { return new Promise((res, rej) => { const t = this.db.transaction(store, mode); const s = t.objectStore(store); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  get(store, k) { if (!this.db) return Promise.resolve(store === 'kv' ? JSON.parse(localStorage.getItem('pd_' + k) || 'null') : localStorage.getItem('pdimg_' + k)); return this.tx(store, 'readonly', s => s.get(k)); },
  set(store, k, v) { if (!this.db) { try { localStorage.setItem((store === 'kv' ? 'pd_' : 'pdimg_') + k, store === 'kv' ? JSON.stringify(v) : v); } catch (e) { toast('Storage is full. Download a backup.'); } return Promise.resolve(); } return this.tx(store, 'readwrite', s => s.put(v, k)); },
  del(store, k) { if (!this.db) { localStorage.removeItem((store === 'kv' ? 'pd_' : 'pdimg_') + k); return Promise.resolve(); } return this.tx(store, 'readwrite', s => s.delete(k)); },
  keys(store) { if (!this.db) return Promise.resolve(Object.keys(localStorage).filter(k => k.startsWith('pdimg_')).map(k => k.slice(6))); return this.tx(store, 'readonly', s => s.getAllKeys()); }
};
let _saveT = null;
const KEY = () => (IS_DEMO ? 'demo' : 'state');
function save(rerender = true) {
  clearTimeout(_saveT);
  _saveT = setTimeout(() => { _saveT = null; DB.set('kv', KEY(), S); }, 250);
  if (rerender) render();
}
addEventListener('pagehide', () => { if (_saveT) { clearTimeout(_saveT); _saveT = null; DB.set('kv', KEY(), S); } });
function deepMerge(base, add) { for (const k in add) { if (add[k] && typeof add[k] === 'object' && !Array.isArray(add[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) deepMerge(base[k], add[k]); else base[k] = add[k]; } return base; }
async function load() {
  await DB.open();
  const d = IS_DEMO ? null : await DB.get('kv', KEY());
  S = d ? deepMerge(defaultState(), d) : defaultState();
  if (IS_DEMO && !d) { seedDemo(); await DB.set('kv', KEY(), S); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

/* images */
function fileToImage(file, max = 1200, q = .8) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => { const r = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; im.onerror = rej; im.src = fr.result; };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}
const imgCache = {};
async function imgURL(id) { if (!id) return ''; if (imgCache[id]) return imgCache[id]; const v = await DB.get('img', id); return (imgCache[id] = v || ''); }
async function putImg(dataURL) { const id = 'i' + uid(); await DB.set('img', id, dataURL); imgCache[id] = dataURL; return id; }
function hydrateImages(root = document) { $$('img[data-img]', root).forEach(async el => { const u = await imgURL(el.dataset.img); if (u) el.src = u; }); }

/* ---------- UI helpers ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), Math.max(2200, msg.length * 55)); }
function modal(html, { wide = false, onMount } = {}) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="ov"><div class="md ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  const ov = $('.ov', root);
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(); });
  const f = $('input:not([type=checkbox]):not([type=file]):not([type=radio]),textarea,select', root); if (f) setTimeout(() => { if (!$('.md', root) || !$('.md', root).contains(document.activeElement)) f.focus(); }, 30);
  onMount && onMount($('.md', root));
  return $('.md', root);
}
function closeModal() { $('#modal-root').innerHTML = ''; }
function confirmBox(msg, yes = 'Yes') { return new Promise(res => { const m = modal(`<h2>Are you sure?</h2><p>${esc(msg)}</p><div class="actions"><button class="btn" data-x="no">Cancel</button><button class="btn primary" data-x="yes">${esc(yes)}</button></div>`); m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; closeModal(); res(x.dataset.x === 'yes'); }); }); }
function formData(el) { const o = {}; $$('[name]', el).forEach(i => { if (i.type === 'checkbox') o[i.name] = i.checked; else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; } else if (i.type === 'number') o[i.name] = i.value === '' ? '' : Number(i.value); else if (i.type !== 'file') o[i.name] = i.value.trim(); }); return o; }
function formModal(title, fields, onSave, { del, wide, extra = '', intro = '' } = {}) {
  const fh = fields.map(f => {
    const v = f.value ?? '';
    let inp;
    if (f.type === 'select') inp = `<select name="${f.name}">${f.options.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
    else if (f.type === 'textarea') inp = `<textarea name="${f.name}" placeholder="${esc(f.placeholder || '')}" rows="${f.rows || 3}">${esc(v)}</textarea>`;
    else if (f.type === 'checkbox') return `<label class="row" style="margin-top:12px"><input type="checkbox" name="${f.name}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
    else if (f.type === 'file') inp = `<input type="file" name="${f.name}" accept="${f.accept || 'image/*'}">`;
    else inp = `<input type="${f.type || 'text'}" name="${f.name}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}" ${f.step ? `step="${f.step}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.type === 'number' ? 'inputmode="decimal"' : ''} ${f.required ? 'required' : ''}>`;
    return `<label class="f">${esc(f.label)}${f.hint ? ` <span class="muted" style="font-weight:600">· ${esc(f.hint)}</span>` : ''}</label>${inp}`;
  }).join('');
  const m = modal(`<h2>${esc(title)}</h2>${intro}<form>${fh}${extra}<div class="actions">${del ? '<button type="button" class="btn danger" data-x="del" style="margin-right:auto">Delete</button>' : ''}<button type="button" class="btn" data-x="cancel">Cancel</button><button class="btn primary" type="submit">Save</button></div></form>`, { wide });
  const form = $('form', m);
  form.addEventListener('submit', async e => { e.preventDefault(); const d = formData(form); const btn = $('button[type=submit]', form); btn.disabled = true; try { if ((await onSave(d, form)) !== false) closeModal(); } finally { btn.disabled = false; } });
  m.addEventListener('click', async e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'cancel') closeModal(); if (x.dataset.x === 'del' && await confirmBox('This will be deleted.', 'Delete')) { del(); closeModal(); } });
  return m;
}
function download(name, text, type = 'text/plain') { const b = new Blob([text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function exportCSV(name, rows) { download(name, rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'); }
const emptyMsg = t => `<div class="empty">${t}</div>`;

/* ---------- router ---------- */
const routes = {}, ACT = {}, INPUT = {}, CHANGE = {}, MOUNTS = {};
function route(name, fn) { routes[name] = fn; }
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
function currentRoute() { const h = location.hash.slice(1) || '/today'; const [, name, ...args] = h.split('/'); return { name: name || 'today', args: args.map(decodeURIComponent) }; }
let _scrollKey = '';
function bodyClass() { return `theme-${S.settings.theme}${S.settings.calm ? ' calm' : ''}${S.settings.simple ? ' simple' : ''}`; }
function render() {
  if (!IS_DEMO && typeof SYNC !== 'undefined' && SYNC.enabled() && !SYNC.hasLic()) { renderGate(); return; }
  if (!S.onboarded && !IS_DEMO) { renderOnboarding(); return; }
  document.body.className = bodyClass();
  const { name, args } = currentRoute();
  const fn = routes[name] || routes.today;
  const keepScroll = _scrollKey === location.hash; const sy = window.scrollY;
  const view = $('#view');
  const ae = document.activeElement; const focusId = ae && ae.dataset && ae.dataset.fid; const selS = ae && ae.selectionStart;
  view.innerHTML = (IS_DEMO ? `<div class="demo-banner noprint"><span>✨ You're exploring the demo with sample data. It resets when you reload.</span><a class="btn sm" style="background:#222;color:#fff;border-color:#222" href="https://www.etsy.com/listing/4636051057" target="_blank" rel="noopener">Get it on Etsy</a><a class="btn sm" href="./">Open my own planner</a></div>` : '') + fn(...args);
  renderNav(name);
  hydrateImages(view);
  $$('[data-mount]', view).forEach(el => { const f = MOUNTS[el.dataset.mount]; f && f(el); });
  if (keepScroll) window.scrollTo(0, sy); else window.scrollTo(0, 0);
  _scrollKey = location.hash;
  if (focusId) { const el = $(`[data-fid="${focusId}"]`); if (el) { el.focus(); try { el.setSelectionRange(selS, selS); } catch { } } }
  document.body.classList.remove('navopen');
}

/* ---------- backup ---------- */
async function exportBackup() {
  const keys = await DB.keys('img'); const images = {};
  for (const k of keys) images[k] = await DB.get('img', k);
  download(`peach-day-backup-${today()}.json`, JSON.stringify({ app: APP.id, v: APP.version, at: new Date().toISOString(), state: S, images }), 'application/json');
  S.settings.lastBackup = Date.now(); save(false); toast('Backup downloaded ✓');
}
async function importBackup(file) {
  try {
    const d = JSON.parse(await file.text());
    if (d.app !== APP.id || !d.state) throw new Error('bad');
    S = deepMerge(defaultState(), d.state);
    for (const k in (d.images || {})) await DB.set('img', k, d.images[k]);
    Object.keys(imgCache).forEach(k => delete imgCache[k]);
    await DB.set('kv', KEY(), S); toast('Backup restored ✓'); render();
  } catch { toast("That file isn't a Peach Day backup"); }
}

/* ---------- calendar export ---------- */
function icsEscape(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function buildICS(items) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Peach Day//Planner//EN', 'CALSCALE:GREGORIAN'];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  items.forEach(it => {
    L.push('BEGIN:VEVENT', `UID:${it.uid}@peachday`, `DTSTAMP:${stamp}`, `SUMMARY:${icsEscape(it.title)}`);
    if (it.time) { const d = it.date.replace(/-/g, ''); const e = fromMin(toMin(it.time) + (it.dur || 30)); L.push(`DTSTART:${d}T${it.time.replace(':', '')}00`, `DTEND:${d}T${e.replace(':', '')}00`); }
    else L.push(`DTSTART;VALUE=DATE:${it.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${ymd(addDays(parse(it.date), 1)).replace(/-/g, '')}`);
    if (it.rrule) L.push('RRULE:' + it.rrule);
    if (it.desc) L.push('DESCRIPTION:' + icsEscape(it.desc));
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', it.time ? 'TRIGGER:-PT5M' : 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
