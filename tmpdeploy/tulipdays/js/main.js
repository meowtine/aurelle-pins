/* Tulip Days — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Today'], ['week', 'week', 'Week'], ['month', 'cal', 'Month'], ['year', 'grid', 'Year']]],
  ['Pages', [['habits', 'check', 'Habits'], ['dates', 'star', 'Dates & birthdays'], ['lists', 'list', 'Lists'], ['someday', 'layers', 'Someday'], ['search', 'search', 'Search']]],
  ['', [['print', 'print', 'Print'], ['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Today'], ['week', 'week', 'Week'], ['month', 'cal', 'Month'], ['habits', 'check', 'Habits']];
const LOGO = `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="7" fill="#fbfcf6" stroke="#3b4a3a" stroke-width="2"/><path d="M4 13h32M4 22h32M4 31h32M13 4v32M22 4v32M31 4v32" stroke="#dfe8cf" stroke-width="1"/><path d="M20 33q-1-8 0-14" stroke="#6fae8f" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M20 30q-6-1-8-7q6 1 8 7z" fill="#9cc36b"/><path d="M13 10q0 9 7 10q7-1 7-10l-3.5 3.5L20 8l-3.5 5.5z" fill="#f08aa6" stroke="#3b4a3a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Tulip Days</b><small>a page a day · ${esc(S.settings.year)}</small></div></div>`, { day: 'home' }); }
const curDay = () => { const r = currentRoute(); return r.name === 'day' && validDate(r.args[0]) ? r.args[0] : today(); };
const KEYS = { t: '/home', w: '/week', m: '/month', y: '/year', h: '/habits', arrowleft: () => { const r = currentRoute().name; if (r === 'day' || r === 'home') go('/day/' + shift(curDay(), -1)); }, arrowright: () => { const r = currentRoute().name; if (r === 'day' || r === 'home') go('/day/' + shift(curDay(), 1)); } };
/* events, PWA, boot */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) { if (document.body.classList.contains('navopen') && !e.target.closest('#sidebar')) document.body.classList.remove('navopen'); return; }
  const fn = ACT[el.dataset.act];
  if (fn) { if (el.tagName === 'A' || el.tagName === 'BUTTON' && el.closest('a')) e.preventDefault(); e.stopPropagation(); fn(el, e); }
});
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const fn = FORMS[f.dataset.form]; fn && fn(f, formData(f)); });
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (!el || el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio' && el.dataset.in !== 'theme') return; INPUT[el.dataset.in] && INPUT[el.dataset.in](el); });
document.addEventListener('change', e => { const el = e.target; if (el.dataset.change && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el); });
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'Escape') closeModal(); return; }
  if ($('#modal-root .ov')) { if (e.key === 'Escape') closeModal(); return; }
  if ((!S.onboarded && !IS_DEMO) || $('#gate')) return;
  const r = KEYS[e.key.toLowerCase()]; if (r) { typeof r === 'function' ? r() : go(r); }
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window._installPrompt = e; });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
(async () => {
  window.addEventListener('hashchange', () => { closeModal(); render(); });
  await load();
  if (S.onboarded && S.settings.lastOpen !== today()) { S.settings.lastOpen = today(); save(false); }
  render();
  SYNC.init();
  let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); if (!$('#modal-root .ov')) render(); } }, 60000);
})();
