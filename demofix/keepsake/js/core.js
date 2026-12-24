/* Keepsake 2027 2027 — core: storage, utils, dates, router, modal */
'use strict';
const APP = { version: '1.0.1', year: 2027, name: 'Keepsake 2027' };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((x, y) => x + (Number(y) || 0), 0);

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const today = () => ymd(new Date());
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekStart = d => { const ws = S.settings.weekStart; const x = new Date(d); const diff = (x.getDay() - ws + 7) % 7; return addDays(x, -diff); };
const weekDays = d => { const s = weekStart(d); return [...Array(7)].map((_, i) => addDays(s, i)); };
const dowOrder = () => [...Array(7)].map((_, i) => (i + S.settings.weekStart) % 7);
const fmtDate = (s, o = { month: 'short', day: 'numeric' }) => parse(s).toLocaleDateString('en-US', o);
const fmtLong = s => parse(s).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const monthColor = m => `var(--m${m + 1})`;
const isoWeek = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 86400000 + 1) / 7); };
const fmtTime = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); if (S.settings.clock24) return t; const ap = h >= 12 ? 'pm' : 'am'; return `${(h % 12) || 12}${m ? ':' + pad(m) : ''}${ap}`; };

function nthDow(y, m, dow, n) { const f = new Date(y, m, 1); let d = 1 + ((dow - f.getDay() + 7) % 7) + (n - 1) * 7; return ymd(new Date(y, m, d)); }
function lastDow(y, m, dow) { const l = new Date(y, m + 1, 0); return ymd(addDays(l, -((l.getDay() - dow + 7) % 7))); }
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return ymd(new Date(y, mo - 1, da)); }
const _hol = {};
function holidays(y) {
  if (_hol[y]) return _hol[y];
  const H = {};
  const add = (d, n) => { (H[d] = H[d] || []).push(n); };
  add(`${y}-01-01`, "New Year's Day"); add(nthDow(y, 0, 1, 3), 'MLK Day'); add(`${y}-02-14`, "Valentine's Day");
  add(nthDow(y, 1, 1, 3), "Presidents' Day"); add(`${y}-03-17`, "St. Patrick's Day"); add(easter(y), 'Easter');
  add(nthDow(y, 4, 0, 2), "Mother's Day"); add(lastDow(y, 4, 1), 'Memorial Day'); add(`${y}-06-19`, 'Juneteenth');
  add(nthDow(y, 5, 0, 3), "Father's Day"); add(`${y}-07-04`, 'Independence Day'); add(nthDow(y, 8, 1, 1), 'Labor Day');
  add(nthDow(y, 9, 1, 2), "Indigenous Peoples' Day"); add(`${y}-10-31`, 'Halloween'); add(`${y}-11-11`, 'Veterans Day');
  add(nthDow(y, 10, 4, 4), 'Thanksgiving'); add(`${y}-12-24`, 'Christmas Eve'); add(`${y}-12-25`, 'Christmas'); add(`${y}-12-31`, "New Year's Eve");
  return (_hol[y] = H);
}
const holidayOf = s => S.settings.showHolidays ? (holidays(+s.slice(0, 4))[s] || []) : [];

/* ---------- money ---------- */
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'JPY', 'KRW', 'INR', 'SGD', 'CHF', 'SEK', 'NOK', 'DKK', 'MXN', 'BRL', 'ZAR', 'PHP', 'MYR', 'HKD', 'AED', 'PLN', 'CZK', 'IDR', 'THB', 'TRY'];
const money = v => { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: S.settings.currency, maximumFractionDigits: ['JPY', 'KRW', 'IDR'].includes(S.settings.currency) ? 0 : 2 }).format(Number(v) || 0); } catch { return (Number(v) || 0).toFixed(2); } };

/* ---------- state ---------- */
function defaultState() {
  return {
    v: 1, created: Date.now(), onboarded: false,
    settings: { name: '', weekStart: 1, dayStart: 7, dayEnd: 22, theme: 'cream', currency: 'USD', clock24: false, showHolidays: true, calm: false, waterGoal: 8,
      modules: { budget: true, meals: true, travel: true, fitness: true, journal: true, vision: true, notes: true, wishes: true, projects: true }, lastBackup: 0, notify: false },
    year: { word: '', intention: '', goals: [], letter: '' },
    tasks: [], events: [], projects: [], goals: [], habits: [], habitLog: {},
    days: {}, months: {}, weeks: {},
    budget: { categories: ['Housing', 'Groceries', 'Transport', 'Bills', 'Eating out', 'Shopping', 'Health', 'Fun', 'Travel', 'Savings', 'Other'], limits: {}, tx: [], bills: [], savings: [], debts: [] },
    recipes: [], mealPlan: {}, shopping: [],
    trips: [], journal: {}, vision: [], workouts: [], exercises: [], dates: [], notes: [], wishes: [], inbox: []
  };
}
let S = defaultState();
const DB = {
  db: null,
  open() { return new Promise(res => { try { const r = indexedDB.open('keepsake', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('img'); }; r.onsuccess = () => { this.db = r.result; res(true); }; r.onerror = () => res(false); } catch { res(false); } }); },
  tx(store, mode, fn) { return new Promise((res, rej) => { const t = this.db.transaction(store, mode); const s = t.objectStore(store); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  get(store, k) { if (!this.db) return Promise.resolve(store === 'kv' ? JSON.parse(localStorage.getItem('ks_' + k) || 'null') : localStorage.getItem('ksimg_' + k)); return this.tx(store, 'readonly', s => s.get(k)); },
  set(store, k, v) { if (!this.db) { try { localStorage.setItem((store === 'kv' ? 'ks_' : 'ksimg_') + k, store === 'kv' ? JSON.stringify(v) : v); } catch (e) { toast('Storage is full — export a backup'); } return Promise.resolve(); } return this.tx(store, 'readwrite', s => s.put(v, k)); },
  del(store, k) { if (!this.db) { localStorage.removeItem((store === 'kv' ? 'ks_' : 'ksimg_') + k); return Promise.resolve(); } return this.tx(store, 'readwrite', s => s.delete(k)); },
  keys(store) { if (!this.db) return Promise.resolve(Object.keys(localStorage).filter(k => k.startsWith('ksimg_')).map(k => k.slice(6))); return this.tx(store, 'readonly', s => s.getAllKeys()); }
};
let _saveT = null;
const KEY = () => (IS_DEMO ? 'demo' : 'state');
function save(rerender = true) {
  clearTimeout(_saveT);
  _saveT = setTimeout(() => { _saveT = null; DB.set('kv', KEY(), S); }, 250);
  if (rerender) render();
}
// don't lose the last edit if the tab is closed right after it
addEventListener('pagehide', () => { if (_saveT) { clearTimeout(_saveT); _saveT = null; DB.set('kv', KEY(), S); } });
function deepMerge(base, add) { for (const k in add) { if (add[k] && typeof add[k] === 'object' && !Array.isArray(add[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) deepMerge(base[k], add[k]); else base[k] = add[k]; } return base; }
async function load() {
  await DB.open();
  const d = IS_DEMO ? null : await DB.get('kv', KEY());
  S = d ? deepMerge(defaultState(), d) : defaultState();
  if (IS_DEMO && !d) { seedDemo(); await DB.set('kv', KEY(), S); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
const IS_DEMO = /[?&]demo\b/.test(location.search);

/* image helpers: compress to jpeg dataURL stored in IDB */
function fileToImage(file, max = 1400, q = .82) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => { const r = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; im.onerror = rej; im.src = fr.result; };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}
const imgCache = {};
async function imgURL(id) { if (!id) return ''; if (imgCache[id]) return imgCache[id]; const v = await DB.get('img', id); return (imgCache[id] = v || ''); }
async function putImg(dataURL) { const id = 'i' + uid(); await DB.set('img', id, dataURL); imgCache[id] = dataURL; return id; }
function hydrateImages(root = document) { $$('img[data-img]', root).forEach(async el => { const u = await imgURL(el.dataset.img); if (u) el.src = u; else if (el.dataset.fallback) el.src = el.dataset.fallback; }); }

/* ---------- UI helpers ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), Math.max(2200, msg.length * 55)); }
function modal(html, { wide = false, onMount } = {}) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="ov"><div class="md ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  const ov = $('.ov', root);
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(); });
  const f = $('input:not([type=checkbox]):not([type=file]),textarea,select', root); if (f) setTimeout(() => f.focus(), 30);
  onMount && onMount($('.md', root));
  return $('.md', root);
}
function closeModal() { $('#modal-root').innerHTML = ''; }
function confirmBox(msg) { return new Promise(res => { const m = modal(`<h2>Are you sure?</h2><p>${esc(msg)}</p><div class="actions"><button class="btn" data-x="no">Cancel</button><button class="btn primary" data-x="yes">Yes</button></div>`); m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; closeModal(); res(x.dataset.x === 'yes'); }); }); }
function formData(el) { const o = {}; $$('[name]', el).forEach(i => { if (i.type === 'checkbox') o[i.name] = i.checked; else if (i.type === 'number') o[i.name] = i.value === '' ? '' : Number(i.value); else o[i.name] = i.value.trim(); }); return o; }
/* generic form modal: fields = [{name,label,type,value,options,placeholder}] */
function formModal(title, fields, onSave, { del, wide, extra = '' } = {}) {
  const fh = fields.map(f => {
    const v = f.value ?? '';
    let inp;
    if (f.type === 'select') inp = `<select name="${f.name}">${f.options.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
    else if (f.type === 'textarea') inp = `<textarea name="${f.name}" placeholder="${esc(f.placeholder || '')}" rows="${f.rows || 3}">${esc(v)}</textarea>`;
    else if (f.type === 'checkbox') return `<label class="row" style="margin-top:12px"><input type="checkbox" name="${f.name}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
    else inp = `<input type="${f.type || 'text'}" name="${f.name}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}" ${f.step ? `step="${f.step}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''}>`;
    return `<label class="f">${esc(f.label)}</label>${inp}`;
  }).join('');
  const m = modal(`<h2>${esc(title)}</h2><form>${fh}${extra}<div class="actions">${del ? '<button type="button" class="btn danger" data-x="del" style="margin-right:auto">Delete</button>' : ''}<button type="button" class="btn" data-x="cancel">Cancel</button><button class="btn primary" type="submit">Save</button></div></form>`, { wide });
  const form = $('form', m);
  form.addEventListener('submit', async e => { e.preventDefault(); const d = formData(form); const btn = $('button[type=submit]', form); btn.disabled = true; try { if ((await onSave(d, form)) !== false) closeModal(); } finally { btn.disabled = false; } });
  m.addEventListener('click', async e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'cancel') closeModal(); if (x.dataset.x === 'del' && await confirmBox('This will be deleted.')) { del(); closeModal(); } });
  return m;
}

/* ---------- router ---------- */
const routes = {};
function route(name, fn) { routes[name] = fn; }
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
function currentRoute() { const h = location.hash.slice(1) || '/today'; const [, name, ...args] = h.split('/'); return { name: name || 'today', args }; }
let _scrollKey = '';
function render() {
  if (!IS_DEMO && typeof SYNC !== 'undefined' && SYNC.enabled() && !SYNC.hasLic()) { renderGate(); return; }
  if (!S.onboarded && !IS_DEMO) { renderOnboarding(); return; }
  document.body.className = `theme-${S.settings.theme}${S.settings.calm ? ' calm' : ''}`;
  const { name, args } = currentRoute();
  const fn = routes[name] || routes.today;
  const keepScroll = _scrollKey === location.hash; const sy = window.scrollY;
  const view = $('#view');
  const ae = document.activeElement; const focusId = ae && ae.dataset && ae.dataset.fid; const selS = ae && ae.selectionStart;
  setMonthColor(name, args);
  view.innerHTML = (IS_DEMO ? `<div class="demo-banner noprint"><span>✨ You're exploring the demo with sample data. It resets when you reload.</span><a class="btn sm" style="background:#222;color:#fff;border-color:#222" href="https://www.etsy.com/listing/4642681755" target="_blank" rel="noopener">Get it on Etsy</a><a class="btn sm" href="./">Open my own planner</a></div>` : '') + fn(...args);
  renderNav(name);
  hydrateImages(view);
  $$('[data-mount]', view).forEach(el => { const f = MOUNTS[el.dataset.mount]; f && f(el); });
  if (keepScroll) window.scrollTo(0, sy); else window.scrollTo(0, 0);
  _scrollKey = location.hash;
  if (focusId) { const el = $(`[data-fid="${focusId}"]`); if (el) { el.focus(); try { el.setSelectionRange(selS, selS); } catch { } } }
  document.body.classList.remove('navopen');
}
const MOUNTS = {};
function setMonthColor(name, args) {
  let m = new Date().getMonth();
  if (['month'].includes(name) && args[0]) m = parse(args[0] + '-01').getMonth();
  else if (['day', 'week'].includes(name) && args[0]) m = parse(args[0]).getMonth();
  document.documentElement.style.setProperty('--mc', `var(--m${m + 1})`);
}

/* ---------- reminders & calendar export ---------- */
function allReminders() {
  const out = [];
  S.tasks.forEach(t => { if (t.date && t.time && t.remind && !t.done) out.push({ id: 't' + t.id, at: `${t.date}T${t.time}`, title: t.title, body: 'Task reminder' }); });
  S.events.forEach(e => { if (e.date && e.time && e.remind) out.push({ id: 'e' + e.id, at: `${e.date}T${e.time}`, title: e.title, body: e.place || 'Event reminder' }); });
  S.budget.bills.forEach(b => { if (b.remind) { const d = new Date(); const due = new Date(d.getFullYear(), d.getMonth(), Math.min(b.day, 28)); const k = ym(d); if (!(b.paid || {})[k]) out.push({ id: 'b' + b.id + k, at: ymd(addDays(due, -1)) + 'T09:00', title: `${b.name} is due tomorrow`, body: money(b.amount) }); } });
  return out;
}
let _fired = JSON.parse(localStorage.getItem('ks_fired') || '{}');
async function checkReminders() {
  if (!S.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = Date.now();
  for (const r of allReminders()) {
    const t = new Date(r.at).getTime();
    if (t <= now && now - t < 6 * 3600e3 && !_fired[r.id + r.at]) {
      _fired[r.id + r.at] = 1;
      try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) reg.showNotification(r.title, { body: r.body, icon: 'icons/icon-192.png', tag: r.id }); else new Notification(r.title, { body: r.body }); } catch { }
    }
  }
  localStorage.setItem('ks_fired', JSON.stringify(_fired));
}
function icsEscape(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function icsDate(d, t) { return t ? d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00' : d.replace(/-/g, ''); }
function buildICS(items) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keepsake 2027//Planner 2027//EN', 'CALSCALE:GREGORIAN'];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  items.forEach(it => {
    L.push('BEGIN:VEVENT', `UID:${it.uid}@keepsake`, `DTSTAMP:${stamp}`, `SUMMARY:${icsEscape(it.title)}`);
    if (it.time) { L.push(`DTSTART:${icsDate(it.date, it.time)}`); const end = it.end || (() => { const [h, m] = it.time.split(':').map(Number); return pad(Math.min(23, h + 1)) + ':' + pad(m); })(); L.push(`DTEND:${icsDate(it.date, end)}`); }
    else { L.push(`DTSTART;VALUE=DATE:${icsDate(it.date)}`); L.push(`DTEND;VALUE=DATE:${icsDate(ymd(addDays(parse(it.date), 1)))}`); }
    if (it.rrule) L.push('RRULE:' + it.rrule);
    if (it.desc) L.push('DESCRIPTION:' + icsEscape(it.desc));
    if (it.place) L.push('LOCATION:' + icsEscape(it.place));
    if (it.alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'TRIGGER:-PT15M', 'END:VALARM');
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
function download(name, text, type = 'text/plain') { const b = new Blob([text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function gcalLink(it) {
  const dates = it.time ? `${icsDate(it.date, it.time)}/${icsDate(it.date, it.end || it.time)}` : `${icsDate(it.date)}/${icsDate(ymd(addDays(parse(it.date), 1)))}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(it.title)}&dates=${dates}&details=${encodeURIComponent(it.desc || '')}&location=${encodeURIComponent(it.place || '')}`;
}

/* ---------- backup ---------- */
async function exportBackup() {
  const keys = await DB.keys('img'); const images = {};
  for (const k of keys) images[k] = await DB.get('img', k);
  download(`keepsake-backup-${today()}.json`, JSON.stringify({ app: 'keepsake', v: APP.version, at: new Date().toISOString(), state: S, images }), 'application/json');
  S.settings.lastBackup = Date.now(); save(false); toast('Backup downloaded ✓');
}
async function importBackup(file) {
  try {
    const d = JSON.parse(await file.text());
    if (d.app !== 'keepsake' || !d.state) throw new Error('bad');
    S = deepMerge(defaultState(), d.state);
    for (const k in (d.images || {})) await DB.set('img', k, d.images[k]);
    Object.keys(imgCache).forEach(k => delete imgCache[k]);
    await DB.set('kv', KEY(), S); toast('Backup restored ✓'); render();
  } catch { toast('That file is not a Keepsake 2027 backup'); }
}
function exportCSV(name, rows) { download(name, rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'); }

/* ---------- quotes / prompts ---------- */
const QUOTES = ['Small steps every day.', 'You don’t have to do it all today.', 'Progress, not perfection.', 'Be gentle with yourself — you’re doing great.', 'One thing at a time.', 'Your future self is cheering for you.', 'Rest is productive too.', 'Done is better than perfect.', 'Make today count, softly.', 'Little by little, a little becomes a lot.', 'Start where you are.', 'Bloom at your own pace.', 'Focus on the step in front of you.', 'You are allowed to begin again.', 'Plan the work, then trust the plan.'];
const PROMPTS = ['What made you smile today?', 'What is one thing you learned?', 'What drained your energy, and what refilled it?', 'What would make tomorrow 1% better?', 'Who are you grateful for this week?', 'What are you proud of right now?', 'What can you let go of?', 'Describe today in three words.', 'What did your body need today?', 'What is a small win you almost forgot?'];
const dayHash = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
const quoteFor = s => QUOTES[dayHash(s) % QUOTES.length];
const promptFor = s => PROMPTS[dayHash(s) % PROMPTS.length];
