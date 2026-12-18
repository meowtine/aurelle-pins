/* shared helpers */
const FORMS = {};
function pickFile(accept, fn) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => { if (i.files[0]) fn(i.files[0]); }; i.click(); }
const IC = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z', cal: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4', week: 'M3 5h18v15H3zM3 10h18M8 5v15M13 5v15M18 5v15',
  check: 'M4 5h16v16H4zM8 12l3 3 5-6', flag: 'M5 21V4M5 4h11l-2 4 2 4H5', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14L7 22l5-3 5 3-1.5-8',
  book: 'M4 4.5A1.5 1.5 0 0 1 5.5 3H20v16H5.5A1.5 1.5 0 0 0 4 20.5zM4 20.5A1.5 1.5 0 0 0 5.5 22H20v-3', print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.5-1.5L17 5l-3-1-1 2h-2l-1-2-3 1 .5 1.8L6 8.3 4 8l-1 3 2 1-2 1 1 3 2-.3 1.5 1.5L7 19l3 1 1-2h2l1 2 3-1-.5-1.8 1.5-1.5 2 .3 1-3z', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', download: 'M4 16v4h16v-4M12 4v12M7 11l5 5 5-5', upload: 'M4 16v4h16v-4M12 4v12M7 9l5-5 5 5', star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', phone: 'M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01', layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', clip: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', truck: 'M2 6h12v10H2zM14 9h4l3 4v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', mail: 'M3 5h18v14H3zM3 6l9 7 9-7', money: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01',
  key: 'M8 14a4 4 0 1 1 3.5-6H21v3h-2v2h-3v-2h-4.5A4 4 0 0 1 8 14z', ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5', heart: 'M12 20s-7-4.5-9-9a4.5 4.5 0 0 1 9-3 4.5 4.5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', camera: 'M4 7h4l2-3h4l2 3h4v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3', smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01'
};
const ic = (k, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k] || IC.star}"/></svg>`;
const pageHead = (title, sub = '', actions = '') => `<div class="page-head"><div><h1 class="page-title">${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${actions ? `<div class="row noprint">${actions}</div>` : ''}</div>`;
const shift = (s, n) => ymd(addDays(parse(s), n));
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const weekStartOf = d => { const x = parse(d); return ymd(addDays(x, -((x.getDay() - (S.settings.weekStart ?? 1) + 7) % 7))); };
const weekDays = ws => [...Array(7)].map((_, i) => shift(ws, i));
const longDate = d => fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' });
const fmtTime = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); if (S.settings.clock24) return t; return `${(h % 12) || 12}${m ? ':' + pad(m) : ''}${h >= 12 ? 'pm' : 'am'}`; };
function confetti() { if (S.settings.calm) return; const c = document.createElement('div'); c.className = 'confetti'; c.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${PALETTE[i % PALETTE.length]};animation-delay:${Math.random() * .6}s"></i>`).join(''); document.body.appendChild(c); setTimeout(() => c.remove(), 2600); }
function ring(pct, size = 92, label = '', sub = '') { const r = size / 2 - 7, c = 2 * Math.PI * r; return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rb"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rf" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamp(pct, 0, 1))}"/></svg><div><b>${label}</b><small>${sub}</small></div></div>`; }
function greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
function themePicker(cur) { return `<div class="palette">${THEMES.map(([k, l, c]) => `<label><input type="radio" name="theme" value="${k}" data-in="theme" ${cur === k ? 'checked' : ''}><span class="swatches">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${l}</label>`).join('')}</div>`; }
INPUT.theme = el => { S.settings.theme = el.value; save(); };
INPUT.set = el => { S.settings[el.dataset.k] = el.value; save(false); };
CHANGE.set = el => { S.settings[el.dataset.k] = el.value; save(); };
CHANGE.setn = el => { S.settings[el.dataset.k] = +el.value || 0; save(); };
CHANGE.setb = el => { S.settings[el.dataset.k] = el.checked; save(); };
CHANGE.setb2 = el => { S.settings[el.dataset.k] = el.value === '1'; save(); };
ACT.install = () => { window._installPrompt && window._installPrompt.prompt(); };
ACT.backup = () => exportBackup();
ACT.restore = () => pickFile('.json,application/json', f => importBackup(f));
ACT.doPrint = () => window.print();
function lookCard() { const s = S.settings; return `<div class="card"><h3>🎨 Look</h3>${themePicker(s.theme)}<label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="calm" ${s.calm ? 'checked' : ''}> Calm mode (no confetti)</label><label class="row"><input type="checkbox" data-change="setb" data-k="bigText" ${s.bigText ? 'checked' : ''}> Bigger text</label></div>`; }
function backupCard() { return `<div class="card"><h3>💾 Backup</h3><div class="small muted">Save everything to a file, or open a backup on another device.</div><div class="row" style="margin-top:10px"><button class="btn" data-act="backup">Download backup</button><button class="btn" data-act="restore">Restore backup</button></div>
    <div class="row" style="margin-top:14px"><button class="btn danger" data-act="reset">Erase everything</button></div><div class="small muted" style="margin-top:10px">${esc(APP.name)} v${APP.version}</div></div>`; }
const installCard = () => `<div class="card"><h3>📲 Install the app</h3><div class="small">iPhone/iPad: Safari → Share → <b>Add to Home Screen</b>. Android: Chrome menu → <b>Install app</b>. Computer: the install icon in the address bar.</div>${window._installPrompt ? '<button class="btn sm" style="margin-top:8px" data-act="install">Install now</button>' : ''}</div>`;
ACT.reset = async () => { if (await confirmBox('Erase everything on this device?', 'Erase')) { S = defaultState(); if (IS_DEMO) seedDemo(); else S.onboarded = false; await DB.set('kv', KEY(), S); render(); toast('Erased'); } };
function tourModal(T, i = 0) { const t = T[i]; const m = modal(`<div class="center"><div class="touric">${t[0]}</div><h2>${t[1]}</h2><p>${t[2]}</p><div class="steps">${T.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><div class="actions" style="justify-content:center"><button class="btn" data-x="close">Skip</button><button class="btn primary" data-x="next">${i < T.length - 1 ? 'Next' : 'Let’s go'}</button></div></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'next' && i < T.length - 1) tourModal(T, i + 1); else closeModal(); }); }
function guidePage(sub, G) { return `${pageHead('Guide', sub, `<button class="btn" data-act="tour">Take the tour</button>`)}<div class="grid g2">${G.map(([t, d]) => `<div class="card"><h3>${esc(t)}</h3><p class="small" style="margin:0">${esc(d)}</p></div>`).join('')}</div>`; }
/* generic nav renderer: NAV = [[section,[[route,icon,label]...]]], BOTTOM = [[route,icon,label]...] */
function navHTML(active, brand, alias = {}) {
  const a = alias[active] || active;
  $('#sidebar').innerHTML = `${brand}${syncChip()}${NAV.map(([sec, items]) => `${sec ? `<div class="navsec">${sec}</div>` : '<div style="height:6px"></div>'}${items.map(([k, i, l]) => `<a class="navlink ${a === k ? 'active' : ''}" href="#/${k}">${ic(i)}${l}</a>`).join('')}`).join('')}${backupNudge()}`;
  $('#bottomnav').innerHTML = BOTTOM.map(([k, i, l]) => `<a class="${a === k ? 'active' : ''}" href="#/${k}">${ic(i, 20)}${l}</a>`).join('') + `<button data-act="menu">${ic('list', 20)}More</button>`;
}
function backupNudge() {
  if (IS_DEMO || (typeof SYNC !== 'undefined' && SYNC.user)) return '';
  const days = (Date.now() - (S.settings.lastBackup || S.created)) / 864e5;
  return days > 14 ? `<div class="card small" style="margin-top:14px;padding:10px">It's been a while since your last backup.<br><button class="btn sm primary" style="margin-top:6px" data-act="backup">Back up now</button></div>` : '';
}
ACT.menu = () => document.body.classList.toggle('navopen');
/* ===== Ta-Da List views ===== */
const UI = { en: 2, mins: 15 };
const listTag = id => { const l = LST(id); return l ? `<span class="ltag" style="--c:${l.color}">${l.emoji} ${esc(l.name)}</span>` : ''; };
const dueTag = t => !t.due ? '' : `<span class="dtag ${t.due < today() ? 'old' : t.due === today() ? 'now' : ''}">${t.due === today() ? 'today' : t.due === shift(today(), 1) ? 'tomorrow' : fmtDate(t.due, { weekday: 'short', month: 'short', day: 'numeric' })}</span>`;
function row(t, { quick = false, drag = false } = {}) {
  const sp = t.steps.length ? `<span class="stag2">${t.steps.filter(s => s.done).length}/${t.steps.length} steps</span>` : '';
  const nxt = t.steps.find(s => !s.done);
  return `<div class="trow ${t.done ? 'isdone' : ''} ${t.must ? 'must' : ''}" data-id="${t.id}">
    <button class="tick" data-act="${t.done ? 'undone' : 'tada'}" data-id="${t.id}" aria-label="${t.done ? 'Undo' : 'Done'}">${t.done ? '✓' : ''}</button>
    <div class="t clickrow" data-act="openTask" data-id="${t.id}"><b>${esc(t.title)}</b>${nxt && !t.done ? `<div class="nextstep">→ ${esc(nxt.t)}</div>` : ''}<div class="meta">${t.must ? '<span class="mtag">must</span>' : ''}${listTag(t.list)}${dueTag(t)}${num(t.est) ? `<span class="etag">${t.est}m</span>` : ''}${t.rep ? '<span class="etag">↻</span>' : ''}${sp}${!t.done && isToday(t) && fromBefore(t) ? '<span class="dtag old">from before</span>' : ''}</div></div>
    ${quick && !t.done ? `<button class="x" data-act="toMust" data-id="${t.id}" title="${t.must ? 'Not a must' : 'Make it a must'}">${t.must ? '★' : '☆'}</button><button class="play" data-act="focusTask" data-id="${t.id}" title="Focus timer">▶</button>` : ''}
  </div>`;
}
/* ---------- today ---------- */
route('home', () => {
  const s = S.settings, L = todayTasks(), must = L.filter(t => t.must), could = L.filter(t => !t.must), D = doneOn(today()), R = guessRatio();
  const plan = Math.round(sum(L.map(estOf)) * R), cap = (+s.freeHours || 4) * 60, inbox = S.tasks.filter(t => !t.done && t.bucket === 'inbox').length, W = S.weeks[weekStartOf(today())];
  const old = L.filter(fromBefore);
  return `<div class="hello"><div><div class="kicker">${greeting()}${s.name ? ', ' + esc(s.name) : ''} · ${longDate(today())}</div><h1 class="page-title big">More <em>done</em>,<br>less <em>dread</em>.</h1></div>
    <div class="row noprint"><button class="btn" data-act="pickForMe">🎲 Pick for me</button><a class="btn primary" href="#/dump">🧠 Brain dump</a></div></div>
  <form class="qadd card" data-form="qadd"><input type="text" name="q" placeholder="Add a task… try “email Sam 10m #work @tomorrow !”" data-fid="qadd" autocomplete="off"><button class="btn primary">Add to today</button></form>
  <div class="grid home-grid"><div class="stack">
    ${old.length ? `<div class="card oldcard"><b>👋 ${plural(old.length, 'task')} from before.</b> No guilt. Keep it today, move it, or let it go.<div class="row" style="margin-top:8px"><button class="btn sm" data-act="oldKeep">Keep all today</button><button class="btn sm" data-act="oldLater">Move to this week</button></div></div>` : ''}
    <div class="card mustcard"><div class="spread"><h3>⭐ Must do <small>(${must.length}/${s.mustMax})</small></h3><span class="small muted">just these, and today is a win</span></div>${must.map(t => row(t, { quick: true })).join('') || emptyMsg('Star up to ' + s.mustMax + ' tasks that matter most today.')}</div>
    <div class="card"><div class="spread"><h3>Could do</h3><span class="small muted">${could.length} · bonus points</span></div>${could.map(t => row(t, { quick: true })).join('') || emptyMsg('Nothing else. Enjoy it.')}</div>
  </div><div class="stack">
    <div class="card tadacard center"><div class="lbl">Ta-da today</div><div class="bignum">${D.length}</div><div class="hand">${D.length ? ['Look at you go!', 'That counts!', 'Brain: 1, chaos: 0', 'On fire 🔥'][Math.min(3, D.length - 1)] : 'Your first one is the hardest'}</div><a class="btn sm" href="#/tada" style="margin-top:8px">See the ta-da list</a></div>
    <div class="card"><h3>⏳ Time check</h3><div class="spread small"><span>Planned (real-life time)</span><b>${hm(plan)}</b></div><div class="pbar ${plan > cap ? 'over' : ''}"><i style="width:${clamp(plan / cap * 100, 0, 100)}%"></i></div><div class="spread small"><span>Free time today</span><b>${hm(cap)}</b></div>
      ${R !== 1 ? `<div class="small muted" style="margin-top:6px">Your guesses usually take ${R}× longer, so we adjusted.</div>` : ''}${plan > cap ? `<div class="warn">That’s more than today can hold. <button class="btn sm" data-act="trim">Move extras to this week</button></div>` : ''}
      <div class="row" style="margin-top:8px"><span class="small">Free hours today</span><select data-change="setn" data-k="freeHours" style="max-width:90px">${[1, 2, 3, 4, 5, 6, 8, 10].map(h => `<option ${+s.freeHours === h ? 'selected' : ''}>${h}</option>`).join('')}</select></div></div>
    ${W && W.wins.length ? `<a class="card linkcard" href="#/reset"><h3>🏆 This week’s wins</h3>${W.wins.map((w, i) => `<div class="small ${W.done[i] ? 'strike' : ''}">${W.done[i] ? '✅' : '◻️'} ${esc(w)}</div>`).join('')}</a>` : `<a class="card linkcard" href="#/reset"><h3>🔄 Weekly reset</h3><div class="small muted">10 minutes on Sunday: empty the brain dump and pick 3 wins for the week.</div></a>`}
    ${inbox ? `<a class="card linkcard dumpcard" href="#/sort"><b>🧠 ${inbox} in your brain dump</b><div class="small">Sort them one at a time →</div></a>` : ''}
  </div></div>`;
});
const hm = m => m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}`;
FORMS.qadd = f => { const v = f.q.value.trim(); if (!v) return; const o = parseQuick(v); if (!o.title) return; const x = newTask(Object.assign({ bucket: 'today', tday: today() }, o)); if (x.must && todayTasks().filter(t => t.must).length >= S.settings.mustMax) { x.must = false; toast(`Musts are full (${S.settings.mustMax}). Added as a could-do.`); } S.tasks.push(x); save(); setTimeout(() => { const i = $('[data-fid=qadd]'); i && i.focus(); }, 20); };
ACT.tada = el => { const t = T(el.dataset.id); completeTask(t); save(); pop(el, t.must ? '+3 ta-da!' : '+1'); if (!todayTasks().filter(x => x.must).length && t.must) confetti(); };
ACT.undone = el => { const t = T(el.dataset.id); t.done = ''; t.doneAt = 0; if (t.rep) { const n = S.tasks.filter(x => !x.done && x.rep && x.title === t.title && x.id !== t.id).pop(); if (n) S.tasks = S.tasks.filter(x => x !== n); } save(); };
ACT.toMust = el => { const t = T(el.dataset.id); if (!t.must && todayTasks().filter(x => x.must).length >= S.settings.mustMax) { toast(`Only ${S.settings.mustMax} musts. Un-star one first.`); return; } t.must = !t.must; if (t.must && !isToday(t)) { t.bucket = 'today'; t.tday = today(); } save(); };
ACT.oldKeep = () => { todayTasks().filter(fromBefore).forEach(t => { t.bucket = 'today'; t.tday = today(); if (t.due && t.due < today()) t.due = today(); }); save(); toast('Fresh start ✓'); };
ACT.oldLater = () => { todayTasks().filter(fromBefore).forEach(t => { t.bucket = 'week'; t.must = false; t.tday = ''; if (t.due && t.due < today()) t.due = ''; }); save(); toast('Moved to this week ✓'); };
ACT.trim = () => { const cap = (+S.settings.freeHours || 4) * 60, R = guessRatio(); let used = sum(todayTasks().filter(t => t.must).map(estOf)) * R; let n = 0; todayTasks().filter(t => !t.must).forEach(t => { used += estOf(t) * R; if (used > cap && !(t.due && t.due <= today())) { t.bucket = 'week'; t.tday = ''; n++; } }); save(); toast(n ? `${plural(n, 'task')} moved to this week ✓` : 'Only dated tasks are left. Maybe let one go?'); };
function pop(el, txt) { const r = el.getBoundingClientRect(); const p = document.createElement('div'); p.className = 'ptpop'; p.textContent = txt; p.style.left = r.left + r.width / 2 + 'px'; p.style.top = r.top + 'px'; document.body.appendChild(p); setTimeout(() => p.remove(), 1100); }
/* ---------- task detail ---------- */
ACT.openTask = el => taskModal(T(el.dataset.id));
function taskModal(t, isNew = false) {
  const m = modal(`<h2>${isNew ? 'New task' : 'Task'}</h2><form data-x="form"><input type="text" name="title" value="${esc(t.title)}" placeholder="What needs doing?" required>
    <div class="two"><div><label class="f">Where</label><select name="bucket">${BUCKETS.map(([k, l, e]) => `<option value="${k}" ${t.bucket === k ? 'selected' : ''}>${e} ${l}</option>`).join('')}</select></div><div><label class="f">List</label><select name="list"><option value="">No list</option>${S.lists.map(l => `<option value="${l.id}" ${t.list === l.id ? 'selected' : ''}>${l.emoji} ${esc(l.name)}</option>`).join('')}</select></div></div>
    <div class="three"><div><label class="f">Due</label><input type="date" name="due" value="${t.due}"></div><div><label class="f">Guess (min)</label><input type="number" name="est" min="1" value="${t.est}" placeholder="15"></div><div><label class="f">Energy</label><select name="energy">${ENERGY.map(([k, l, e]) => `<option value="${k}" ${+t.energy === k ? 'selected' : ''}>${e} ${l}</option>`).join('')}</select></div></div>
    <div class="two"><div><label class="f">Repeat</label><select name="rep">${REPS.map(([k, l]) => `<option value="${k}" ${t.rep === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div><label class="row" style="margin-top:30px"><input type="checkbox" name="must" ${t.must ? 'checked' : ''}> ⭐ Must do</label></div></div>
    <label class="f">Break it down</label><div class="steplist">${t.steps.map((s, i) => `<div class="row srow"><input type="checkbox" data-x="sdone" data-k="${i}" ${s.done ? 'checked' : ''}><input type="text" class="sin" data-k="${i}" value="${esc(s.t)}"><button type="button" class="x" data-x="sdel" data-k="${i}">✕</button></div>`).join('')}</div>
    <div class="row"><input type="text" class="snew" placeholder="Add a step and press Enter" style="flex:1"><button type="button" class="btn sm" data-x="suggest">✨ Suggest steps</button></div>
    <label class="f">Notes</label><textarea name="notes" rows="2">${esc(t.notes)}</textarea>
    <div class="actions">${isNew ? '' : '<button type="button" class="btn danger" data-x="del" style="margin-right:auto">Delete</button><button type="button" class="btn" data-x="focus">▶ Focus</button>'}<button type="button" class="btn" data-x="cancel">Cancel</button><button class="btn primary" type="submit">Save</button></div></form>`, { wide: true });
  const grab = () => { $$('.sin', m).forEach(i => { const s = t.steps[+i.dataset.k]; if (s) s.t = i.value; }); };
  const redraw = (g = true) => { const f = formData($('form', m)); if (g) grab(); Object.assign(t, { title: f.title, bucket: f.bucket, list: f.list, due: f.due, est: f.est, energy: +f.energy, rep: f.rep, must: f.must, notes: f.notes }); taskModal(t, isNew); };
  $('.snew', m).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (v) { t.steps.push({ t: v, done: false }); redraw(); setTimeout(() => $('#modal-root .snew').focus(), 30); } } });
  m.addEventListener('click', async e => { const x = e.target.closest('[data-x]'); if (!x) return; const a = x.dataset.x;
    if (a === 'cancel') closeModal(); if (a === 'sdel') { grab(); t.steps.splice(+x.dataset.k, 1); redraw(false); } if (a === 'sdone') { t.steps[+x.dataset.k].done = x.checked; }
    if (a === 'suggest') { const f = formData($('form', m)); grab(); suggestSteps(f.title).forEach(s => { if (!t.steps.some(y => y.t === s)) t.steps.push({ t: s, done: false }); }); redraw(); }
    if (a === 'del' && await confirmBox('Delete this task?', 'Delete')) { S.tasks = S.tasks.filter(y => y !== t); closeModal(); save(); }
    if (a === 'focus') { closeModal(); go('/focus/' + t.id); } });
  $('form', m).addEventListener('submit', e => { e.preventDefault(); const f = formData(e.target); grab(); if (!f.title) return;
    if (f.must && !t.must && todayTasks().filter(y => y.must && y !== t).length >= S.settings.mustMax) { toast(`Only ${S.settings.mustMax} musts. Un-star one first.`); return; }
    if (f.bucket === 'today' && t.bucket !== 'today') t.tday = today();
    Object.assign(t, { title: f.title, bucket: f.bucket, list: f.list, due: f.due, est: f.est === '' ? '' : +f.est, energy: +f.energy, rep: f.rep, must: f.must, notes: f.notes }); if (t.rep && !t.due) t.due = today(); if (isNew) S.tasks.push(t); closeModal(); save(); });
}
ACT.newTask = el => taskModal(newTask({ bucket: (el && el.dataset.b) || 'today', list: (el && el.dataset.l) || '', tday: today() }), true);
/* ---------- brain dump ---------- */
route('dump', () => { const I = S.tasks.filter(t => !t.done && t.bucket === 'inbox');
  return `${pageHead('Brain dump', 'Get it all out of your head. One thing per line. Don’t sort, don’t judge. Sorting comes later.', I.length ? `<a class="btn primary" href="#/sort">Sort ${I.length} →</a>` : '')}
  <div class="grid g2 top-start"><div class="card dumpbox"><textarea id="dumpta" rows="12" placeholder="call the vet&#10;email Sam about Friday 10m #work&#10;buy dog food @sat&#10;that thing with the car insurance !"></textarea><div class="row" style="margin-top:10px"><button class="btn primary" data-act="dumpIt">Dump it</button><span class="small muted">Shortcuts: 10m = time · #list · @tomorrow / @fri / @3/14 · ! = must</span></div></div>
  <div class="card"><div class="spread"><h3>In your head right now</h3><span class="pill">${I.length}</span></div>${I.slice().reverse().map(t => row(t)).join('') || emptyMsg('Empty. Ahh, quiet.')}</div></div>`; });
ACT.dumpIt = () => { const ta = $('#dumpta'); const L = ta.value.split('\n').map(x => x.trim()).filter(Boolean); if (!L.length) { toast('Type a few things first'); return; } L.forEach((ln, i) => { const o = parseQuick(ln); if (o.title) S.tasks.push(newTask(Object.assign({ bucket: 'inbox', order: Date.now() + i }, o))); }); save(); toast(`${plural(L.length, 'thing')} out of your head ✓`); };
/* ---------- sort (one card at a time) ---------- */
route('sort', () => { const I = S.tasks.filter(t => !t.done && t.bucket === 'inbox').sort((a, b) => a.order - b.order); const t = I[0];
  if (!t) return `<div class="card center finish"><div class="touric">🧘</div><h1 class="page-title">Brain dump: empty.</h1><p class="sub">Everything has a place now.</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn primary" href="#/home">Go to today</a><a class="btn" href="#/dump">Dump more</a></div></div>`;
  return `${pageHead('Sort it', `${I.length} left · one at a time`)}
  <div class="sortcard card"><div class="lbl">Where does this go?</div><h1 class="stitle">${esc(t.title)}</h1><div class="meta" style="justify-content:center">${listTag(t.list)}${dueTag(t)}${num(t.est) ? `<span class="etag">${t.est}m</span>` : ''}</div>
    <button class="btn now" data-act="sortNow" data-id="${t.id}">⚡ Takes 2 minutes? Do it now → ta-da</button>
    <div class="sortbtns">${[['today', '☀️', 'Today'], ['week', '📅', 'This week'], ['later', '🕰️', 'Later'], ['someday', '☁️', 'Someday']].map(([k, e, l]) => `<button data-act="sortTo" data-k="${k}" data-id="${t.id}"><span>${e}</span>${l}</button>`).join('')}<button data-act="sortDel" data-id="${t.id}" class="del"><span>🗑️</span>Let it go</button></div>
    <div class="row" style="justify-content:center;margin-top:12px"><select data-change="sortList" data-id="${t.id}" style="max-width:200px"><option value="">List: none</option>${S.lists.map(l => `<option value="${l.id}" ${t.list === l.id ? 'selected' : ''}>${l.emoji} ${esc(l.name)}</option>`).join('')}</select><button class="btn sm" data-act="openTask" data-id="${t.id}">Details</button></div></div>`; });
ACT.sortTo = el => { const t = T(el.dataset.id); t.bucket = el.dataset.k; if (t.bucket === 'today') t.tday = today(); save(); };
ACT.sortNow = el => { const t = T(el.dataset.id); t.bucket = 'today'; completeTask(t, 0); save(); toast('Ta-da! +1 ✓'); };
ACT.sortDel = el => { S.tasks = S.tasks.filter(t => t.id !== el.dataset.id); save(); toast('Let go 🍃'); };
CHANGE.sortList = el => { T(el.dataset.id).list = el.value; save(); };
/* ---------- lists + buckets ---------- */
route('later', (b = 'week') => { const L = openTasks().filter(t => t.bucket === b && !(t.due && t.due <= today())).sort((x, y) => (x.due || '9').localeCompare(y.due || '9') || x.order - y.order);
  return `${pageHead('Later lists', 'Out of sight, not out of mind.', `<button class="btn primary" data-act="newTask" data-b="${b}">${ic('plus', 15)} Task</button>`)}
  <div class="chips">${BUCKETS.slice(2).map(([k, l, e]) => `<a class="chip ${b === k ? 'on' : ''}" href="#/later/${k}">${e} ${l} <small>${openTasks().filter(t => t.bucket === k).length}</small></a>`).join('')}</div>
  <div class="card">${L.map(t => `<div class="row lrow2">${row(t)}<button class="btn sm" data-act="bump" data-id="${t.id}">→ Today</button></div>`).join('') || emptyMsg('Nothing here.')}</div>`; });
ACT.bump = el => { const t = T(el.dataset.id); t.bucket = 'today'; t.tday = today(); save(); toast('On today ✓'); };
route('lists', () => `${pageHead('Lists', 'Group tasks by area of life.', `<button class="btn primary" data-act="newList">${ic('plus', 15)} List</button>`)}
  <div class="grid g3">${S.lists.map(l => { const O = openTasks().filter(t => t.list === l.id), D = S.tasks.filter(t => t.list === l.id && t.done); return `<a class="card linkcard lcard" href="#/list/${l.id}" style="--c:${l.color}"><span class="lemo">${l.emoji}</span><h3>${esc(l.name)}</h3><div class="small">${O.length} to do · ${D.length} done</div><div class="pbar"><i style="width:${pct(D.length, D.length + O.length)}%;background:var(--c)"></i></div></a>`; }).join('')}</div>`);
route('list', id => { const l = LST(id); if (!l) return emptyMsg('List not found'); const O = openTasks().filter(t => t.list === id).sort((a, b) => BUCKETS.findIndex(x => x[0] === a.bucket) - BUCKETS.findIndex(x => x[0] === b.bucket)), D = S.tasks.filter(t => t.list === id && t.done).sort((a, b) => b.doneAt - a.doneAt).slice(0, 10);
  return `${pageHead(`${l.emoji} ${esc(l.name)}`, `${O.length} to do`, `<button class="btn" data-act="editList" data-id="${id}">Edit</button><button class="btn primary" data-act="newTask" data-l="${id}" data-b="today">${ic('plus', 15)} Task</button>`)}
  <div class="grid g2 top-start"><div class="card">${BUCKETS.map(([k, lb, e]) => { const X = O.filter(t => t.bucket === k); return X.length ? `<div class="bhead">${e} ${lb}</div>${X.map(t => row(t)).join('')}` : ''; }).join('') || emptyMsg('All done here!')}</div><div class="card"><h3>Recently done</h3>${D.map(t => row(t)).join('') || emptyMsg('Nothing yet.')}</div></div>`; });
function listForm(l, isNew) { formModal(isNew ? 'New list' : 'Edit list', [{ name: 'name', label: 'Name', value: l.name, required: true }, { name: 'emoji', label: 'Emoji', value: l.emoji }, { name: 'color', label: 'Color', type: 'colors', value: l.color }], d => { Object.assign(l, { name: d.name, emoji: d.emoji || '📌', color: d.color || l.color }); if (isNew) S.lists.push(l); save(); }, isNew ? {} : { del: { msg: 'Delete the list? Its tasks stay, without a list.', fn: () => { S.tasks.forEach(t => { if (t.list === l.id) t.list = ''; }); S.lists = S.lists.filter(x => x !== l); save(false); go('/lists'); } } }); }
ACT.newList = () => listForm({ id: 'l' + uid(), name: '', emoji: '📌', color: PALETTE[S.lists.length % PALETTE.length] }, true);
ACT.editList = el => listForm(LST(el.dataset.id), false);
