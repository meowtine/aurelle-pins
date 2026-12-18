/* Paycheck Path — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Today'], ['checks', 'list', 'Paychecks'], ['calendar', 'cal', 'Bill calendar'], ['spend', 'money', 'Spending']]],
  ['Set up', [['bills', 'clip', 'Bills'], ['income', 'chart', 'Income'], ['funds', 'layers', 'Sinking funds']]],
  ['Get ahead', [['ahead', 'target', 'One paycheck ahead'], ['wait', 'heart', 'Cool-off cart'], ['tax', 'flag', 'ADHD tax'], ['report', 'chart', 'Report']]],
  ['', [['print', 'print', 'Printables'], ['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Today'], ['checks', 'list', 'Paychecks'], ['calendar', 'cal', 'Calendar'], ['spend', 'money', 'Spend']];
const LOGO = `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="3" y="3" width="34" height="34" rx="10" fill="#fff" stroke="#2f3640" stroke-width="2"/><path d="M11 9v22" stroke="#8fb6b8" stroke-width="2"/><rect x="8" y="8" width="6" height="6" rx="1.5" fill="#a8dcdc" stroke="#2f3640" stroke-width="1.4"/><rect x="8" y="17" width="6" height="6" rx="1.5" fill="#f6e3a1" stroke="#2f3640" stroke-width="1.4"/><rect x="8" y="26" width="6" height="6" rx="1.5" fill="#f7c3d2" stroke="#2f3640" stroke-width="1.4"/><rect x="17" y="8.5" width="15" height="5" rx="2.5" fill="#a8dcdc"/><rect x="17" y="17.5" width="12" height="5" rx="2.5" fill="#f6e3a1"/><rect x="17" y="26.5" width="14" height="5" rx="2.5" fill="#f7c3d2"/></svg>`;
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Paycheck Path</b><small>ADHD paycheck budget</small></div></div>`, { pay: 'checks' }); }
const KEYS = { h: '/home', p: '/checks', c: '/calendar', b: '/bills', s: () => ACT.newSpend() };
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
