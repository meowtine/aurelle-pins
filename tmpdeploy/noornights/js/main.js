/* Noor Nights — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Today'], ['tracker', 'grid', '30-day tracker'], ['prayers', 'cal', 'Prayer times'], ['quran', 'book', 'Quran plan']]],
  ['Worship', [['dhikr', 'star', 'Tasbih & dhikr'], ['duas', 'heart', 'Duas'], ['nights', 'award', 'Last ten nights'], ['deeds', 'smile', 'Good deeds & sadaqah']]],
  ['Plan', [['goals', 'target', 'My goals'], ['meals', 'list', 'Suhoor & iftar'], ['zakat', 'money', 'Zakat'], ['eid', 'flag', 'Eid prep'], ['qada', 'check', 'Make-up fasts'], ['journal', 'clip', 'Journal'], ['print', 'print', 'Print']]],
  ['', [['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Today'], ['tracker', 'grid', 'Tracker'], ['prayers', 'cal', 'Prayers'], ['quran', 'book', 'Quran']];
const LOGO = `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#4b3f7a"/><path d="M24 8a12.5 12.5 0 1 0 8 19.5A10.5 10.5 0 1 1 24 8z" fill="#f6e7b0"/><circle cx="29" cy="12.5" r="1.6" fill="#fff"/><circle cx="32" cy="18" r="1" fill="#b9aef0"/><circle cx="25.5" cy="16" r="1.1" fill="#9fdcc0"/></svg>`;
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Noor Nights</b><small>Ramadan ${S.settings.start.slice(0, 4)} planner</small></div></div>`, { day: 'home' }); }
const KEYS = { t: '/home', r: '/tracker', p: '/prayers', q: '/quran', d: '/dhikr', g: '/goals', j: '/journal' };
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
