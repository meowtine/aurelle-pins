/* Clean Enough — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Today'], ['plan', 'target', 'Make my plan'], ['rooms', 'grid', 'Rooms'], ['zones', 'layers', 'Zones']]],
  ['Helpers', [['laundry', 'box', 'Laundry'], ['declutter', 'check', '30-day declutter'], ['supplies', 'list', 'Supplies'], ['family', 'users', 'Household']]],
  ['Wins', [['rewards', 'award', 'Rewards'], ['stats', 'chart', 'Stats']]],
  ['', [['print', 'print', 'Printables'], ['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Today'], ['plan', 'target', 'Plan'], ['rooms', 'grid', 'Rooms'], ['laundry', 'box', 'Laundry']];
const LOGO = `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="3" y="3" width="34" height="34" rx="10" fill="#f6ece4" stroke="#4a2e2a" stroke-width="2"/><path d="M13 27.5l4.2 4 9.8-11" fill="none" stroke="#c98b8b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 7.5l1.5 3.8 3.8 1.5-3.8 1.5L27 18l-1.5-3.7-3.8-1.5 3.8-1.5z" fill="#d9a45b"/><path d="M12 10l.9 2.1 2.1.9-2.1.9L12 16l-.9-2.1L9 13l2.1-.9z" fill="#4a2e2a"/></svg>`;
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Clean Enough</b><small>ADHD cleaning planner</small></div></div>`, { room: 'rooms', reset: 'rooms', go: 'plan' }); }
const KEYS = { h: '/home', p: '/plan', r: '/rooms', l: '/laundry', n: () => ACT.newTask() };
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
