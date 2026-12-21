/* Just in Case — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'Home'], ['sos', 'heart', 'Emergency view']]],
  ['Family', [['people', 'users', 'Family members'], ['contacts', 'phone', 'Contacts'], ['care', 'smile', 'Caregiver notes'], ['pets', 'star', 'Pets']]],
  ['Money & home', [['money', 'money', 'Accounts'], ['bills', 'list', 'Bills'], ['insurance', 'award', 'Insurance'], ['house', 'home', 'Home info'], ['vehicles', 'truck', 'Vehicles']]],
  ['Papers & wishes', [['docs', 'clip', 'Important papers'], ['digital', 'key', 'Digital life'], ['wishes', 'mail', 'Wishes & letters']]],
  ['Be ready', [['plan', 'map', 'Plan + go-bag'], ['print', 'print', 'Print binder'], ['cards', 'layers', 'Wallet cards'], ['letter', 'book', 'Trusted-person letter']]],
  ['', [['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Home'], ['sos', 'heart', 'SOS'], ['people', 'users', 'Family'], ['plan', 'map', 'Plan']];
function renderNav(active) { navHTML(active, `<div class="brand">${LOGO}<div><b>Just in Case</b><small>family emergency binder</small></div></div>`); $('#sidebar').insertAdjacentHTML('beforeend', `<button class="btn sm" style="margin:16px 8px 0" data-act="lockNow">${ic('key', 14)} Lock now</button>`); }
const KEYS = { h: '/home', e: '/sos', f: '/people', c: '/contacts', p: '/plan', l: () => lock('Binder locked 🔒') };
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
  if (IS_DEMO && !S.vault) await createVault(DEMO_PW, demoInit());
  if (S.onboarded && S.settings.lastOpen !== today()) { S.settings.lastOpen = today(); save(false); }
  render();
  SYNC.init();
  let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); if (!$('#modal-root .ov')) render(); } }, 60000);
})();
