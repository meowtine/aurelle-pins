/* Keyhaven — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Vault'], ['items', 'list', 'All items'], ['fav', 'star', 'Favorites'], ['generator', 'shuffle', 'Generator'], ['security', 'award', 'Security check']]],
  ['Organize', [['folders', 'layers', 'Folders'], ['transfer', 'upload', 'Import & export'], ['kit', 'print', 'Emergency kit']]],
  ['', [['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
route('fav', () => { location.replace('#/items/fav'); return ''; });
const BOTTOM = [['home', 'home', 'Vault'], ['items', 'list', 'Items'], ['generator', 'shuffle', 'Generate'], ['security', 'award', 'Security']];
function renderNav(active) { const a = active === 'items' && currentRoute().args[0] === 'fav' ? 'fav' : active; navHTML(a, `<div class="brand">${SHIELD}<div><b>Keyhaven</b><small>password vault</small></div></div>`); $('#sidebar').insertAdjacentHTML('beforeend', `<button class="btn sm" style="margin:16px 8px 0" data-act="lockNow">${ic('key', 14)} Lock now</button>`); }
const KEYS = { v: '/home', i: '/items', g: '/generator', s: '/security', n: () => typePicker(), l: () => lock('Vault locked 🔒') };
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
  if (IS_DEMO && !S.vault) await createVault(DEMO_PW, demoItems());
  if (S.onboarded && S.settings.lastOpen !== today()) { S.settings.lastOpen = today(); save(false); }
  render();
  SYNC.init();
  let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); if (!$('#modal-root .ov')) render(); } }, 60000);
})();
