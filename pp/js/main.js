/* Pew & Page — navigation, boot */
'use strict';
const NAV = [
  ['', [['home', 'home', 'This week'], ['notes', 'clip', 'Sermon notes'], ['series', 'layers', 'Series'], ['apply', 'check', 'Living it out']]],
  ['Word', [['verses', 'list', 'Scripture index'], ['bible', 'book', 'Bible'], ['sundays', 'grid', '52 Sundays']]],
  ['', [['print', 'print', 'Print pages'], ['help', 'help', 'Guide'], ['settings', 'gear', 'Settings']]]
];
const BOTTOM = [['home', 'home', 'Home'], ['notes', 'clip', 'Notes'], ['apply', 'check', 'Live it'], ['bible', 'book', 'Bible']];
function renderNav(active) { navHTML(active, `<div class="brand">${MARK}<div><b>Pew &amp; Page</b><small>sermon notes</small></div></div>`, { note: 'notes' }); }
const KEYS = { h: '/home', n: () => ACT.newNote({ dataset: { tpl: S.settings.defTpl } }), l: '/notes', s: '/series', a: '/apply', b: '/bible', v: '/verses' };
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) { if (document.body.classList.contains('navopen') && !e.target.closest('#sidebar')) document.body.classList.remove('navopen'); return; }
  const fn = ACT[el.dataset.act];
  if (fn) { if (el.tagName === 'A' || el.tagName === 'BUTTON' && el.closest('a')) e.preventDefault(); e.stopPropagation(); fn(el, e); }
});
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const fn = FORMS[f.dataset.form]; fn && fn(f, formData(f)); });
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (!el || el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio' && el.dataset.in !== 'theme') return; INPUT[el.dataset.in] && INPUT[el.dataset.in](el); });
document.addEventListener('change', e => { const el = e.target; if (el.dataset.change && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el); else if (el.dataset.in && CHANGE[el.dataset.in]) CHANGE[el.dataset.in](el); });
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'Escape') closeModal(); return; }
  if ($('#modal-root .ov')) { if (e.key === 'Escape') closeModal(); return; }
  if ((!S.onboarded && !IS_DEMO) || $('#gate')) return;
  const r = KEYS[e.key.toLowerCase()]; if (r) { typeof r === 'function' ? r() : go(r); }
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window._installPrompt = e; });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
function growAll() { $$('textarea.grow').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }); }
const _render = render; render = function () { _render(); growAll(); };
(async () => {
  window.addEventListener('hashchange', () => { closeModal(); render(); });
  try { BOOKS = await fetch('bible/meta.json').then(r => r.json()); } catch { $('#view').innerHTML = '<div class="onb card"><p>Pew &amp; Page needs the internet the very first time it opens. Connect and reload.</p></div>'; return; }
  await load();
  if (S.onboarded && S.settings.lastOpen !== today()) { S.settings.lastOpen = today(); save(false); }
  render();
  SYNC.init();
})();
