/* Ta-Da List — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Today'], ['dump', 'layers', 'Brain dump'], ['sort', 'shuffle', 'Sort it'], ['upcoming', 'week', 'Upcoming'], ['later', 'clip', 'Later lists'], ['lists', 'list', 'Lists']]],
  ['Wins', [['tada', 'star', 'Ta-da list'], ['reset', 'target', 'Weekly reset'], ['treats', 'award', 'Dopamine menu'], ['stats', 'chart', 'Stats']]],
  ['', [['print', 'print', 'Printables'], ['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Today'], ['dump', 'layers', 'Dump'], ['upcoming', 'week', 'Week'], ['tada', 'star', 'Ta-da']];
const LOGO = `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="3" y="3" width="34" height="34" rx="11" fill="#f26a21"/><path d="M11.5 20.5l5.5 5.5 11.5-12.5" fill="none" stroke="#fff4e8" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="31" cy="9" r="2.2" fill="#ffd9bf"/><circle cx="8.5" cy="31" r="1.6" fill="#ffd9bf"/></svg>`;
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Ta-Da List</b><small>ADHD to-do list</small></div></div>`, { list: 'lists', focus: 'home' }); }
const KEYS = { h: '/home', d: '/dump', s: '/sort', u: '/upcoming', t: '/tada', n: () => ACT.newTask() };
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
