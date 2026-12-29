/* Navigation, event wiring, PWA */
'use strict';
const NAV = window.V_NAV || [
  ['Plan', [['today', '💼', 'Today'], ['year', '🗓️', 'Year'], ['month', '📆', 'Month'], ['week', '🗒️', 'Week'], ['day', '📄', 'Day'], ['tasks', '☑️', 'Tasks'], ['inbox', '🧠', 'Brain dump'], ['projects', '📁', 'Projects', 'projects']]],
  ['Grow', [['goals', '🎯', 'Goals'], ['habits', '🔁', 'Habits'], ['vision', '🖼️', 'Vision board', 'vision'], ['journal', '✍️', 'Journal', 'journal'], ['wishes', '⭐', 'Wishes', 'wishes']]],
  ['Life', [['budget', '💸', 'Budget', 'budget'], ['meals', '🍲', 'Meals', 'meals'], ['fitness', '💪', 'Fitness', 'fitness'], ['travel', '✈️', 'Travel', 'travel'], ['dates', '🎂', 'Important dates'], ['notes', '🗒️', 'Notes', 'notes']]],
  ['', [['search', '🔍', 'Search'], ['help', '💡', 'Guide'], ['settings', '⚙️', 'Settings']]]
];
function renderNav(active) {
  const m = S.settings.modules;
  $('#sidebar').innerHTML = `${window.V_BRAND ? V_BRAND() : `<div class="brand">${BRAND.logo(`<div class="logo">${String(APP.year).slice(2)}</div>`)}<div><b>${esc(BRAND.title('She Means Business'))}</b><small>${esc(BRAND.sub(APP.year + ' planner'))}</small></div></div>`}
    ${syncChip()}<input class="searchbox" type="search" placeholder="Search…  /" id="navsearch">
    ${NAV.map(([sec, items]) => `${sec ? `<div class="navsec">${sec}</div>` : '<div style="height:12px"></div>'}${items.filter(i => !i[3] || m[i[3]]).map(([k, ic, l]) => `<a class="navlink ${active === k ? 'active' : ''}" href="#/${k}"><span class="ic">${ic}</span>${l}${k === 'inbox' && S.inbox.length ? ` <span class="pill" style="margin-left:auto">${S.inbox.length}</span>` : ''}${k === 'tasks' && overdue().length ? ` <span class="pill prio-high" style="margin-left:auto">${overdue().length}</span>` : ''}</a>`).join('')}`).join('')}
    ${backupNudge()}`;
  $('#bottomnav').innerHTML = (window.V_BOTTOM || [['today', '💼', 'Today'], ['week', '🗒️', 'Week'], ['month', '📆', 'Month'], ['tasks', '☑️', 'Tasks']]).map(([k, ic, l]) => `<a class="${active === k ? 'active' : ''}" href="#/${k}"><span class="ic">${ic}</span>${l}</a>`).join('') + `<button data-act="menu"><span class="ic">☰</span>More</button>`;
  $('#navsearch').addEventListener('keydown', e => { if (e.key === 'Enter') go('/search/' + encodeURIComponent(e.target.value)); });
}
function backupNudge() {
  if (IS_DEMO) return '';
  const days = (Date.now() - (S.settings.lastBackup || S.created)) / 864e5;
  return days > 14 ? `<div class="card small" style="margin-top:14px;padding:10px">💾 It’s been a while since your last backup.<br><button class="btn sm primary" style="margin-top:6px" data-act="backup">Back up now</button></div>` : '';
}
ACT.menu = () => document.body.classList.toggle('navopen');

/* ---------- event delegation ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) { if (document.body.classList.contains('navopen') && !e.target.closest('#sidebar')) document.body.classList.remove('navopen'); return; }
  const fn = ACT[el.dataset.act];
  if (fn) { if (el.tagName === 'A') e.preventDefault(); fn(el, e); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const q = (f.q.value || '').trim(); if (!q) return;
  FORMS[f.dataset.form](f, q); save();
  setTimeout(() => { const nf = $(`[data-form="${f.dataset.form}"]${f.dataset.date !== undefined ? `[data-date="${f.dataset.date}"]` : ''} input`); nf && nf.focus(); }, 0);
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (!el || el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio') return; INPUT[el.dataset.in] && INPUT[el.dataset.in](el); });
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.change && CHANGE[el.dataset.change]) { CHANGE[el.dataset.change](el); return; }
  if (el.dataset.in && (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio')) INPUT[el.dataset.in] && INPUT[el.dataset.in](el);
});
/* drag & drop tasks on week / month */
document.addEventListener('dragstart', e => { const t = e.target.closest('[data-drag]'); if (t) { e.dataTransfer.setData('text/plain', t.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); $$('.dragover').forEach(x => x !== d && x.classList.remove('dragover')); d.classList.add('dragover'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest('[data-drop]'); if (d && !d.contains(e.relatedTarget)) d.classList.remove('dragover'); });
document.addEventListener('drop', e => { const d = e.target.closest('[data-drop]'); if (!d) return; e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); const t = S.tasks.find(x => x.id === id); if (t) { t.date = d.dataset.drop; save(); toast('Moved to ' + fmtDate(t.date)); } });

/* keyboard shortcuts */
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'Escape') closeModal(); return; }
  if ($('#modal-root .ov')) { if (e.key === 'Escape') closeModal(); return; }
  const { name, args } = currentRoute();
  if (e.key === 'd' || e.key === 'D') { e.preventDefault(); formModal('Brain dump', [{ name: 'q', label: 'What’s on your mind?' }], d => { if (!d.q) return false; S.inbox.push({ id: uid(), text: d.q, at: Date.now() }); save(); toast('Captured ✓'); }); }
  else if (e.key === 'n') { e.preventDefault(); taskForm({ date: name === 'day' && args[0] ? args[0] : today() }); }
  else if (e.key === 't') go('/today');
  else if (e.key === '/') { e.preventDefault(); go('/search'); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    if (name === 'day') go('/day/' + ymd(addDays(parse(args[0] || today()), dir)));
    else if (name === 'week') go('/week/' + ymd(addDays(weekStart(args[0] ? parse(args[0]) : new Date()), 7 * dir)));
    else if (name === 'month') go('/month/' + ym(addMonths(parse((args[0] || ym(new Date())) + '-01'), dir)));
  }
});

/* ---------- PWA ---------- */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window._installPrompt = e; });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- boot ---------- */
window.addEventListener('hashchange', render);
(async () => {
  await load();
  render();
  SYNC.init();
  checkReminders(); setInterval(checkReminders, 30000);
  let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); if (!$('#modal-root .ov')) render(); } }, 60000);
})();
