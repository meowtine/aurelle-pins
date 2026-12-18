/* Kitchen Table — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Home'], ['log', 'list', 'Spending'], ['budget', 'layers', 'Budget'], ['bills', 'clip', 'Bills'], ['calendar', 'cal', 'Calendar']]],
  ['Together', [['settle', 'users', 'Settle up'], ['income', 'money', 'Income & split'], ['household', 'heart', 'Our household'], ['dates', 'smile', 'Money dates']]],
  ['Goals', [['savings', 'target', 'Savings'], ['debts', 'flag', 'Debt payoff'], ['networth', 'chart', 'Net worth'], ['wishlist', 'star', 'Wish list'], ['reports', 'grid', 'Reports']]],
  ['', [['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Home'], ['log', 'list', 'Spending'], ['budget', 'layers', 'Budget'], ['settle', 'users', 'Settle']];
const LOGO = `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="3" y="3" width="34" height="34" rx="8" fill="#fffefa" stroke="#1d1d1f" stroke-width="2"/><path d="M8 22h24M11 22v9M29 22v9" stroke="#1d1d1f" stroke-width="2.2" stroke-linecap="round"/><path d="M9 25.5h22" stroke="#e0483e" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="14" r="4.2" fill="#e8a13a" stroke="#1d1d1f" stroke-width="1.6"/><circle cx="24.5" cy="14" r="4.2" fill="#3f9a6b" stroke="#1d1d1f" stroke-width="1.6"/><path d="M16 12.3v3.4M24.5 12.3v3.4" stroke="#1d1d1f" stroke-width="1.3" stroke-linecap="round"/></svg>`;
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Kitchen Table</b><small>${esc(S.settings.household)} · budget for two</small></div></div>`, {}); }
const KEYS = { h: '/home', s: '/log', b: '/budget', c: '/calendar', u: '/settle', n: () => ACT.addTx() };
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
