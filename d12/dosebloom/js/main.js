/* Dose & Bloom — navigation, boot */
'use strict';
const NAV = [['', [['home', 'home', 'Today'], ['shots', 'target', 'Shot log'], ['weight', 'chart', 'Weight'], ['food', 'heart', 'Food & habits']]], ['', [['effects', 'flag', 'Side effects'], ['body', 'ruler', 'Body & photos'], ['plan', 'list', 'My plan'], ['visits', 'cal', 'Doctor visits']]], ['', [['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]];
const BOTTOM = [['home', 'home', 'Today'], ['shots', 'target', 'Shots'], ['weight', 'chart', 'Weight'], ['food', 'heart', 'Food']];
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Dose &amp; Bloom</b><small>GLP-1 tracker</small></div></div>`, { report: 'visits' }); }
const KEYS = { t: '/home', s: '/shots', w: '/weight', f: '/food', e: '/effects', l: () => ACT.logShot() };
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
  const r = KEYS[e.key.toLowerCase()]; if (r) { e.preventDefault(); typeof r === 'function' ? r() : go(r); }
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
