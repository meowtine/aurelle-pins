/* Planning views: Today, Year, Month, Week, Day, Tasks, Inbox, Projects, Search */
'use strict';
const ACT = {};
const INPUT = {}; // live input handlers: data-in="name"

/* ---------- data helpers ---------- */
function dayData(d, create = true) {
  if (!S.days[d] && !create) return null;
  return (S.days[d] = deepMerge({ top3: ['', '', ''], top3done: [false, false, false], blocks: {}, notes: '', gratitude: ['', '', ''], mood: '', energy: 0, water: 0, meals: { b: '', l: '', d: '', s: '' }, reflection: '', wins: '', sleep: '' }, S.days[d] || {}));
}
function occurs(e, d) {
  if (!e.date) return false;
  if (e.date === d) return true;
  if (!e.repeat || e.repeat === 'none' || d < e.date) return false;
  if (e.until && d > e.until) return false;
  const a = parse(e.date), b = parse(d);
  if (e.repeat === 'daily') return true;
  if (e.repeat === 'weekly') return a.getDay() === b.getDay();
  if (e.repeat === 'monthly') return a.getDate() === b.getDate();
  if (e.repeat === 'yearly') return a.getDate() === b.getDate() && a.getMonth() === b.getMonth();
  return false;
}
function itemsOn(d) {
  const out = [];
  const md = d.slice(5);
  holidayOf(d).forEach(h => out.push({ kind: 'hol', title: h }));
  S.events.filter(e => occurs(e, d)).sort((a, b) => (a.time || '').localeCompare(b.time || '')).forEach(e => out.push({ kind: 'event', id: e.id, title: e.title, time: e.time, color: e.color, ref: e }));
  S.dates.filter(x => x.date && x.date.slice(5) === md).forEach(x => out.push({ kind: 'date', id: x.id, title: (x.type === 'birthday' ? '🎂 ' : '💗 ') + x.title, ref: x }));
  if (S.settings.modules.budget) S.budget.bills.forEach(b => { const dt = parse(d); const last = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate(); if (Math.min(b.day, last) === dt.getDate()) out.push({ kind: 'bill', id: b.id, title: `💸 ${b.name} ${money(b.amount)}`, ref: b, paid: !!(b.paid || {})[ym(dt)] }); });
  if (S.settings.modules.projects) S.projects.forEach(p => (p.milestones || []).forEach(m => { if (m.date === d) out.push({ kind: 'ms', id: p.id, title: `◆ ${m.title}`, ref: p }); }));
  if (S.settings.modules.travel) S.trips.forEach(t => { if (t.start && t.end && d >= t.start && d <= t.end) out.push({ kind: 'trip', id: t.id, title: `✈️ ${t.name}`, ref: t }); });
  S.tasks.filter(t => t.date === d).sort(taskSort).forEach(t => out.push({ kind: 'task', id: t.id, title: t.title, time: t.time, done: t.done, ref: t }));
  return out;
}
const PR = { high: 0, med: 1, low: 2, '': 3 };
const taskSort = (a, b) => (a.done - b.done) || ((a.time || '99') .localeCompare(b.time || '99')) || (PR[a.priority || ''] - PR[b.priority || '']) || (a.order || 0) - (b.order || 0);
function overdue() { const t = today(); return S.tasks.filter(x => !x.done && x.date && x.date < t).sort((a, b) => a.date.localeCompare(b.date)); }

/* ---------- shared renderers ---------- */
function taskRow(t, opts = {}) {
  const proj = t.projectId ? S.projects.find(p => p.id === t.projectId) : null;
  const goal = t.goalId ? S.goals.find(g => g.id === t.goalId) : null;
  const meta = [opts.showDate && t.date ? fmtDate(t.date) : '', t.time ? fmtTime(t.time) : '', proj ? '📁 ' + esc(proj.name) : '', goal ? '🎯 ' + esc(goal.title) : '', t.repeat && t.repeat !== 'none' ? '🔁 ' + t.repeat : '', t.remind ? '🔔' : ''].filter(Boolean).join(' · ');
  return `<div class="check ${t.done ? 'done' : ''}" data-task="${t.id}"><input type="checkbox" ${t.done ? 'checked' : ''} data-act="toggleTask" data-id="${t.id}" aria-label="Done">
    <div class="t" data-act="editTask" data-id="${t.id}" style="cursor:pointer">${esc(t.title)} ${t.priority ? `<span class="pill prio-${t.priority}">${t.priority}</span>` : ''}${meta ? `<div class="meta">${meta}</div>` : ''}</div>
    ${opts.noDel ? '' : `<button class="iconbtn" title="Delete" data-act="delTask" data-id="${t.id}">✕</button>`}</div>`;
}
function quickAdd(placeholder, act, data = '') { return `<form class="addline" data-form="${act}" ${data}><input type="text" name="q" placeholder="${esc(placeholder)}" autocomplete="off"><button class="btn sm primary">Add</button></form>`; }
function emptyMsg(t) { return `<div class="empty">${esc(t)}</div>`; }
function chips(items, max = 4) {
  const vis = items.slice(0, max);
  return vis.map(i => i.kind === 'hol' ? `<div class="hol">${esc(i.title)}</div>` :
    `<span class="chip ${i.kind === 'task' ? 'task' : i.kind} ${i.done || i.paid ? 'done' : ''}" ${i.kind === 'event' && i.color ? `style="background:${i.color}"` : ''}>${i.time ? fmtTime(i.time) + ' ' : ''}${esc(i.title)}</span>`).join('') + (items.length > max ? `<div class="more">+${items.length - max} more</div>` : '');
}

/* ---------- TODAY ---------- */
route('today', () => {
  const d = today(), dd = dayData(d, false) || dayData(d);
  const now = new Date();
  const hr = now.getHours();
  const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const items = itemsOn(d);
  const tasks = S.tasks.filter(t => t.date === d).sort(taskSort);
  const od = overdue();
  const sched = items.filter(i => i.kind === 'event' || i.kind === 'ms' || i.kind === 'trip' || i.kind === 'date' || i.kind === 'bill' || i.kind === 'hol');
  const habitsToday = S.habits.filter(h => !h.archived && habitDueOn(h, d));
  const upcoming = upcomingDates(5);
  const wk = weekDays(now); const wTasks = S.tasks.filter(t => t.date >= ymd(wk[0]) && t.date <= ymd(wk[6]));
  const wPct = wTasks.length ? Math.round(wTasks.filter(t => t.done).length / wTasks.length * 100) : 0;
  const yStart = new Date(now.getFullYear(), 0, 1), yEnd = new Date(now.getFullYear() + 1, 0, 1);
  const yPct = Math.round((now - yStart) / (yEnd - yStart) * 100);
  const toNY = daysBetween(d, `${APP.year}-01-01`);
  const bills = S.settings.modules.budget ? billsDueSoon(7) : [];
  return `<div class="page-head"><div><div class="page-title">${hello}${S.settings.name ? ', <span class="tape">' + esc(S.settings.name) + '</span>' : ''} 🌷</div>
    <div class="sub">${fmtLong(d)} · Week ${isoWeek(now)}${toNY > 0 ? ` · <b>${toNY} days until ${APP.year}</b>` : ''}</div></div>
    <div class="row noprint"><button class="btn" data-act="newTask" data-date="${d}">＋ Task</button><button class="btn" data-act="newEvent" data-date="${d}">＋ Event</button><a class="btn primary" href="#/day/${d}">Open today's page →</a></div></div>
  <div class="grid g3">
    <div class="card" style="grid-column:span 2"><h3><span class="hand">Today's top 3</span><span class="muted small">the things that matter most</span></h3>
      ${[0, 1, 2].map(i => `<div class="check ${dd.top3done[i] ? 'done' : ''}"><input type="checkbox" ${dd.top3done[i] ? 'checked' : ''} data-act="top3done" data-d="${d}" data-i="${i}"><input class="t" type="text" data-fid="top3-${i}" data-in="top3" data-d="${d}" data-i="${i}" value="${esc(dd.top3[i])}" placeholder="Priority ${i + 1}" style="border:none;background:transparent;padding:0;font-weight:700"></div>`).join('')}
      <h3 style="margin-top:16px">Tasks today <span class="tag">${tasks.filter(t => t.done).length}/${tasks.length}</span></h3>
      ${tasks.length ? tasks.map(t => taskRow(t)).join('') : emptyMsg('Nothing scheduled — enjoy the space or add one below.')}
      ${quickAdd('Add a task for today…', 'addTaskDate', `data-date="${d}"`)}
      ${od.length ? `<h3 style="margin-top:16px;color:var(--accent-ink)">Overdue <span class="row"><button class="btn sm" data-act="rollOver">Move all to today</button></span></h3>${od.slice(0, 8).map(t => taskRow(t, { showDate: true })).join('')}` : ''}
    </div>
    <div class="grid" style="align-content:start">
      <div class="card" style="background:var(--mc);border-color:transparent"><div class="quote">“${esc(quoteFor(d))}”</div>${S.year.word ? `<div class="small" style="margin-top:8px;font-weight:800">My word for ${APP.year}: ${esc(S.year.word)}</div>` : ''}</div>
      <div class="card"><h3>How are you feeling?</h3>${moodPicker(d, dd)}
        <h3 style="margin-top:12px">Water <span class="muted small">${dd.water}/${S.settings.waterGoal}</span></h3>${waterPicker(d, dd)}</div>
    </div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3>Schedule</h3>${sched.length ? sched.map(i => `<div class="check" ${i.kind === 'event' ? `data-act="editEvent" data-id="${i.id}" style="cursor:pointer"` : ''}><span style="width:54px" class="small muted">${i.time ? fmtTime(i.time) : 'all day'}</span><div class="t">${esc(i.title)}</div></div>`).join('') : emptyMsg('No events today.')}</div>
    <div class="card"><h3>Habits <a class="small muted" href="#/habits">all →</a></h3>${habitsToday.length ? habitsToday.map(h => `<div class="check ${habitDone(h, d) ? 'done' : ''}"><input type="checkbox" ${habitDone(h, d) ? 'checked' : ''} data-act="toggleHabit" data-id="${h.id}" data-d="${d}"><div class="t">${esc(h.icon || '')} ${esc(h.name)}<div class="meta">🔥 ${habitStreak(h)} day streak</div></div></div>`).join('') : emptyMsg('No habits yet.') + '<a class="btn sm" href="#/habits">Add a habit</a>'}</div>
    <div class="card"><h3>Progress</h3>
      <div class="row" style="gap:18px"><div class="ring" style="--p:${wPct}"><b>${wPct}%</b></div><div><b>This week</b><div class="small muted">${wTasks.filter(t => t.done).length} of ${wTasks.length} tasks done</div></div></div>
      <div style="margin-top:14px" class="small"><b>${now.getFullYear()}</b> is ${yPct}% complete</div><div class="progress"><i style="width:${yPct}%"></i></div>
      ${S.goals.length ? `<div style="margin-top:14px" class="small"><b>Goals</b></div>${S.goals.slice(0, 3).map(g => `<div class="bar"><span class="lab">${esc(g.title)}</span><span class="tr"><i style="width:${goalPct(g)}%;background:var(--mc)"></i></span><b>${goalPct(g)}%</b></div>`).join('')}` : ''}
    </div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3>Coming up</h3>${upcoming.length ? upcoming.map(u => `<div class="check"><div class="t">${esc(u.title)}<div class="meta">${fmtDate(u.date, { weekday: 'short', month: 'short', day: 'numeric' })}</div></div><b>${u.days === 0 ? 'today' : u.days + 'd'}</b></div>`).join('') : emptyMsg('Add birthdays & important dates to see countdowns.')}</div>
    ${S.settings.modules.budget ? `<div class="card"><h3>Bills due this week <a class="small muted" href="#/budget">budget →</a></h3>${bills.length ? bills.map(b => `<div class="check ${b.paid ? 'done' : ''}"><input type="checkbox" ${b.paid ? 'checked' : ''} data-act="payBill" data-id="${b.id}" data-m="${b.m}"><div class="t">${esc(b.name)}<div class="meta">${fmtDate(b.date)}</div></div><span class="money">${money(b.amount)}</span></div>`).join('') : emptyMsg('No bills due in the next 7 days.')}</div>` : ''}
    <div class="card"><h3>Brain dump <a class="small muted" href="#/inbox">inbox →</a></h3><div class="small muted">Get it out of your head. Sort it later.</div>
      ${S.inbox.slice(-4).reverse().map(i => `<div class="check"><div class="t">${esc(i.text)}</div><button class="iconbtn" data-act="inboxToToday" data-id="${i.id}" title="Do today">→ today</button></div>`).join('')}
      ${quickAdd('Dump a thought… (press D anywhere)', 'addInbox')}</div>
  </div>`;
});
function moodPicker(d, dd) { const M = ['😄', '🙂', '😐', '😔', '😣', '😴']; return `<div class="moods">${M.map(m => `<button class="${dd.mood === m ? 'on' : ''}" data-act="setMood" data-d="${d}" data-v="${m}" aria-label="mood">${m}</button>`).join('')}</div><div class="row small" style="margin-top:8px">Energy ${[1, 2, 3, 4, 5].map(n => `<button class="btn sm ${dd.energy >= n ? 'primary' : ''}" style="padding:2px 8px" data-act="setEnergy" data-d="${d}" data-v="${n}">⚡</button>`).join('')}</div>`; }
function waterPicker(d, dd) { return `<div class="water">${[...Array(S.settings.waterGoal)].map((_, i) => `<button class="${i < dd.water ? 'on' : ''}" data-act="setWater" data-d="${d}" data-v="${i + 1}" aria-label="glass ${i + 1}"></button>`).join('')}</div>`; }
function upcomingDates(n) {
  const t = today(), out = [];
  for (let i = 0; i < 120 && out.length < n; i++) {
    const d = ymd(addDays(parse(t), i));
    itemsOn(d).filter(x => ['date', 'event', 'trip', 'ms', 'hol'].includes(x.kind)).forEach(x => { if (out.length < n && !(x.kind === 'trip' && x.ref.start !== d)) out.push({ title: x.title, date: d, days: i }); });
  }
  return out;
}

/* ---------- YEAR ---------- */
route('year', (y) => {
  y = Number(y) || APP.year;
  const t = today();
  const months = [...Array(12)].map((_, m) => {
    const first = new Date(y, m, 1); const off = (first.getDay() - S.settings.weekStart + 7) % 7; const n = new Date(y, m + 1, 0).getDate();
    const cells = [...Array(off)].map(() => '<span></span>').concat([...Array(n)].map((_, i) => { const d = ymd(new Date(y, m, i + 1)); const has = itemsOn(d).some(x => x.kind !== 'hol'); return `<span class="${has ? 'has' : ''} ${d === t ? 'td' : ''}">${i + 1}</span>`; }));
    const mg = (S.months[ym(first)] || {}).goals || [];
    return `<a class="minimonth" href="#/month/${ym(first)}" style="text-decoration:none"><span class="mh" style="background:var(--m${m + 1})">${MONTHS[m]}</span>
      <div class="mg">${dowOrder().map(i => `<b class="muted">${DOW[i][0]}</b>`).join('')}${cells.join('')}</div>${mg.filter(Boolean).length ? `<div class="small muted" style="margin-top:6px">🎯 ${esc(mg.filter(Boolean)[0])}</div>` : ''}</a>`;
  });
  return `<div class="page-head"><div><div class="page-title"><span class="tape">${y}</span> at a glance</div><div class="sub">Tap a month to plan it. Underlined days have plans.</div></div>
    <div class="row noprint"><a class="btn" href="#/year/${y - 1}">← ${y - 1}</a><a class="btn" href="#/year/${y + 1}">${y + 1} →</a><button class="btn" data-act="print">🖨️ Print</button><button class="btn primary" data-act="printCalendar">🗓️ Printable calendar</button></div></div>
    <div class="grid yeartop" style="margin-bottom:16px">
      <div class="ystack"><div class="card"><h3><span class="hand">Word of the year</span><button class="btn sm" data-act="editYear">Edit</button></h3><div class="bigword">${esc(S.year.word || '—')}</div><div class="muted">${esc(S.year.intention || 'Set an intention for the year in the New Year Reset.')}</div></div>
      <div class="card"><h3><span class="hand">${y} goals</span><a class="btn sm" href="#/goals">Goals →</a></h3>${S.goals.length ? S.goals.slice(0, 5).map(g => `<div class="bar"><span class="lab">${esc(g.title)}</span><span class="tr"><i style="width:${goalPct(g)}%;background:var(--m${(S.goals.indexOf(g) % 12) + 1})"></i></span><b>${goalPct(g)}%</b></div>`).join('') : emptyMsg('No goals yet.')}</div></div>
      <div class="card"><h3><span class="hand">Year in pixels</span><span class="small muted">mood</span></h3>${yearPixels(y)}</div>
    </div>
    <div class="yeargrid">${months.join('')}</div>`;
});
function yearPixels(y) {
  const col = { '😄': '#9fd8b0', '🙂': '#c8e6a8', '😐': '#f6e3a3', '😔': '#bcd0ee', '😣': '#f1b2b2', '😴': '#d6c8ef' };
  let h = `<div class="pixels"><span class="lbl"></span>`;
  for (let d = 1; d <= 31; d++) h += `<span class="lbl">${d === 1 || d % 5 === 0 ? d : ''}</span>`;
  for (let m = 0; m < 12; m++) { h += `<span class="lbl ml">${MONTHS[m][0]}</span>`; for (let d = 1; d <= 31; d++) { const dt = new Date(y, m, d); if (dt.getMonth() !== m) { h += '<span style="visibility:hidden"></span>'; continue; } const k = ymd(dt); const md = S.days[k]?.mood; h += `<span title="${k}" style="${md ? `background:${col[md]};border-color:transparent` : ''}"></span>`; } }
  return h + `</div><div class="small muted" style="margin-top:6px">${Object.entries(col).map(([e, c]) => `<span style="display:inline-block;width:10px;height:10px;background:${c};border-radius:3px"></span> ${e}`).join(' &nbsp;')}</div>`;
}

/* ---------- MONTH ---------- */
route('month', (key) => {
  key = key || ym(new Date());
  const first = parse(key + '-01'); const m = first.getMonth(), y = first.getFullYear();
  const start = weekStart(first); const t = today();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const dt = addDays(start, i); const d = ymd(dt);
    if (i >= 35 && dt.getMonth() !== m) break;
    cells.push(`<div class="cell ${dt.getMonth() !== m ? 'out' : ''} ${d === t ? 'today' : ''}" data-act="openDay" data-d="${d}" ondragover="event.preventDefault()" data-drop="${d}"><div class="spread"><span class="dn">${dt.getDate()}</span>${S.days[d]?.mood ? `<span>${S.days[d].mood}</span>` : ''}</div>${chips(itemsOn(d))}</div>`);
  }
  const md = S.months[key] = deepMerge({ goals: ['', '', ''], focus: '', reflection: '', notes: '' }, S.months[key] || {});
  const mt = S.tasks.filter(x => x.date && x.date.startsWith(key));
  const prev = ym(addMonths(first, -1)), next = ym(addMonths(first, 1));
  return `<div class="page-head"><div><div class="page-title"><span class="tape">${MONTHS[m]}</span> ${y}</div><div class="sub">${mt.filter(x => x.done).length}/${mt.length} tasks done this month · tap a day to open it</div></div>
    <div class="row noprint"><a class="btn" href="#/month/${prev}">←</a><a class="btn" href="#/month/${ym(new Date())}">This month</a><a class="btn" href="#/month/${next}">→</a><button class="btn" data-act="newEvent" data-date="${key}-01">＋ Event</button><button class="btn" data-act="print">🖨️</button><button class="btn" data-act="printCalendar" title="Printable calendar">🗓️ Printable</button></div></div>
    <div class="cal">${dowOrder().map(i => `<div class="dow">${DOW[i]}</div>`).join('')}${cells.join('')}</div>
    <div class="grid g3" style="margin-top:16px">
      <div class="card"><h3><span class="hand">Monthly goals</span></h3>${md.goals.map((g, i) => `<div class="check"><span>🎯</span><input class="t" type="text" data-fid="mg${i}" data-in="monthGoal" data-k="${key}" data-i="${i}" value="${esc(g)}" placeholder="Goal ${i + 1}" style="border:none;background:transparent;padding:0"></div>`).join('')}
        <label class="f">Focus for the month</label><input type="text" data-fid="mfocus" data-in="monthField" data-k="${key}" data-f="focus" value="${esc(md.focus)}" placeholder="e.g. Rest & reset"></div>
      <div class="card"><h3><span class="hand">Notes</span></h3><textarea class="lined" data-fid="mnotes" data-in="monthField" data-k="${key}" data-f="notes" placeholder="Ideas, reminders…">${esc(md.notes)}</textarea></div>
      <div class="card"><h3><span class="hand">Month in review</span></h3><div class="small muted">What went well? What will you change next month?</div><textarea class="lined" data-fid="mrefl" data-in="monthField" data-k="${key}" data-f="reflection">${esc(md.reflection)}</textarea></div>
    </div>
    <div class="card" style="margin-top:16px"><h3><span class="hand">Weeks</span></h3><div class="row">${[...new Set([...Array(new Date(y, m + 1, 0).getDate())].map((_, i) => ymd(weekStart(new Date(y, m, i + 1)))))].map(w => `<a class="btn sm" href="#/week/${w}">Week of ${fmtDate(w)}</a>`).join('')}</div></div>`;
});

/* ---------- WEEK ---------- */
route('week', (key) => {
  const base = key ? parse(key) : new Date();
  const days = weekDays(base); const ws = ymd(days[0]); const t = today();
  const wd = S.weeks[ws] = deepMerge({ focus: '', notes: '', wins: '', next: '' }, S.weeks[ws] || {});
  const habits = S.habits.filter(h => !h.archived);
  return `<div class="page-head"><div><div class="page-title">Week of <span class="tape">${fmtDate(ws, { month: 'long', day: 'numeric' })}</span></div><div class="sub">Week ${isoWeek(days[3])} · drag tasks between days</div></div>
    <div class="row noprint"><a class="btn" href="#/week/${ymd(addDays(days[0], -7))}">←</a><a class="btn" href="#/week/${ymd(weekStart(new Date()))}">This week</a><a class="btn" href="#/week/${ymd(addDays(days[0], 7))}">→</a><button class="btn" data-act="print">🖨️</button></div></div>
    <div class="card" style="margin-bottom:14px"><div class="row"><b>Weekly focus:</b><input type="text" style="flex:1;min-width:200px" data-fid="wfocus" data-in="weekField" data-k="${ws}" data-f="focus" value="${esc(wd.focus)}" placeholder="What would make this week a win?"></div></div>
    <div class="week">${days.map(dt => { const d = ymd(dt); const it = itemsOn(d); const tasks = it.filter(i => i.kind === 'task'); const other = it.filter(i => i.kind !== 'task');
      return `<div class="wcol ${d === t ? 'today' : ''}" data-drop="${d}"><div class="wh" data-act="openDay" data-d="${d}" style="border-color:var(--m${dt.getMonth() + 1})"><b>${DOWL[dt.getDay()].slice(0, 3)}</b><span class="muted">${dt.getDate()} ${MONTHS[dt.getMonth()].slice(0, 3)}</span></div>
        ${other.map(i => i.kind === 'hol' ? `<div class="hol small" style="color:var(--accent-ink);font-weight:700">${esc(i.title)}</div>` : `<span class="chip ${i.kind}" ${i.kind === 'event' ? `data-act="editEvent" data-id="${i.id}" style="cursor:pointer;${i.color ? 'background:' + i.color : ''}"` : ''}>${i.time ? fmtTime(i.time) + ' ' : ''}${esc(i.title)}</span>`).join('')}
        <div style="flex:1">${tasks.map(i => `<div class="wtask ${i.done ? 'done' : ''}" draggable="true" data-drag="${i.id}"><input type="checkbox" ${i.done ? 'checked' : ''} data-act="toggleTask" data-id="${i.id}"><span data-act="editTask" data-id="${i.id}" style="flex:1;cursor:pointer">${i.time ? `<b>${fmtTime(i.time)}</b> ` : ''}${esc(i.title)}</span></div>`).join('')}</div>
        ${quickAdd('+ add', 'addTaskDate', `data-date="${d}"`)}</div>`; }).join('')}</div>
    <div class="grid g3" style="margin-top:16px">
      <div class="card"><h3><span class="hand">Habit tracker</span></h3>${habits.length ? `<div class="habitgrid"><table><tr><th></th>${days.map(d => `<th>${DOW[d.getDay()][0]}</th>`).join('')}</tr>${habits.map(h => `<tr><td class="name">${esc(h.icon || '')} ${esc(h.name)}</td>${days.map(d => { const k = ymd(d); return `<td class="c ${habitDone(h, k) ? 'on' : ''}" style="--hc:${h.color || 'var(--mc)'}" data-act="toggleHabit" data-id="${h.id}" data-d="${k}"></td>`; }).join('')}</tr>`).join('')}</table></div>` : emptyMsg('Add habits on the Habits page.')}</div>
      <div class="card"><h3><span class="hand">Wins this week</span></h3><textarea class="lined" data-fid="wwins" data-in="weekField" data-k="${ws}" data-f="wins">${esc(wd.wins)}</textarea></div>
      <div class="card"><h3><span class="hand">Next week</span></h3><textarea class="lined" data-fid="wnext" data-in="weekField" data-k="${ws}" data-f="next" placeholder="Carry over, prepare, remember…">${esc(wd.next)}</textarea></div>
    </div>`;
});

/* ---------- DAY ---------- */
route('day', (d) => {
  d = d || today(); const dt = parse(d); const dd = dayData(d);
  const items = itemsOn(d); const tasks = items.filter(i => i.kind === 'task').map(i => i.ref); const other = items.filter(i => i.kind !== 'task');
  const hours = []; for (let h = S.settings.dayStart; h <= S.settings.dayEnd; h++) hours.push(h);
  const nowH = new Date().getHours(); const isT = d === today();
  const habits = S.habits.filter(h => !h.archived && habitDueOn(h, d));
  return `<div class="page-head"><div><div class="page-title"><span class="tape">${DOWL[dt.getDay()]}</span> ${MONTHS[dt.getMonth()]} ${dt.getDate()}</div><div class="sub">${dt.getFullYear()} · Day ${daysBetween(`${dt.getFullYear()}-01-01`, d) + 1} · Week ${isoWeek(dt)} ${holidayOf(d).map(h => `· <b style="color:var(--accent-ink)">${esc(h)}</b>`).join('')}</div></div>
    <div class="row noprint"><a class="btn" href="#/day/${ymd(addDays(dt, -1))}">←</a><a class="btn" href="#/day/${today()}">Today</a><a class="btn" href="#/day/${ymd(addDays(dt, 1))}">→</a><a class="btn" href="#/week/${ymd(weekStart(dt))}">Week</a><a class="btn" href="#/month/${ym(dt)}">Month</a></div></div>
  <div class="tabs noprint"><button class="on" data-act="dayTab" data-t="app">📱 App view</button><button data-act="dayTab" data-t="paper">✍️ Paper view (handwriting)</button></div>
  <div id="day-app">
  <div class="grid g3">
    <div class="card"><h3><span class="hand">Top 3</span></h3>${[0, 1, 2].map(i => `<div class="check ${dd.top3done[i] ? 'done' : ''}"><input type="checkbox" ${dd.top3done[i] ? 'checked' : ''} data-act="top3done" data-d="${d}" data-i="${i}"><input class="t" type="text" data-fid="dtop${i}" data-in="top3" data-d="${d}" data-i="${i}" value="${esc(dd.top3[i])}" placeholder="Priority ${i + 1}" style="border:none;background:transparent;padding:0;font-weight:700"></div>`).join('')}
      <h3 style="margin-top:14px">To-do <span class="tag">${tasks.filter(t => t.done).length}/${tasks.length}</span></h3>${tasks.length ? tasks.map(t => taskRow(t)).join('') : emptyMsg('No tasks.')}${quickAdd('Add a task…', 'addTaskDate', `data-date="${d}"`)}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="newTask" data-date="${d}">＋ Detailed task</button><button class="btn sm" data-act="newEvent" data-date="${d}">＋ Event</button></div></div>
    <div class="card"><h3><span class="hand">Schedule</span><span class="small muted">time blocks</span></h3>
      ${other.length ? other.map(i => i.kind === 'hol' ? '' : `<span class="chip ${i.kind}" ${i.kind === 'event' ? `data-act="editEvent" data-id="${i.id}" style="cursor:pointer;${i.color ? 'background:' + i.color : ''}"` : ''}>${i.time ? fmtTime(i.time) + ' · ' : ''}${esc(i.title)}</span>`).join('') : ''}
      <div class="timeblocks" style="margin-top:8px">${hours.map(h => { const tt = tasks.filter(t => t.time && Number(t.time.slice(0, 2)) === h).map(t => t.title); const ee = other.filter(i => i.time && Number(i.time.slice(0, 2)) === h).map(i => i.title); return `<div class="tb ${isT && h === nowH ? 'now' : ''}"><span class="h">${fmtTime(pad(h) + ':00')}</span><input type="text" data-fid="blk${h}" data-in="block" data-d="${d}" data-h="${h}" value="${esc(dd.blocks[h] || '')}" placeholder="${esc([...ee, ...tt].join(', '))}"></div>`; }).join('')}</div></div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3>Mood & energy</h3>${moodPicker(d, dd)}<h3 style="margin-top:12px">Water <span class="muted small">${dd.water}/${S.settings.waterGoal}</span></h3>${waterPicker(d, dd)}
        <label class="f">Sleep (hours)</label><input type="number" step="0.5" min="0" max="24" data-fid="sleep" data-in="dayField" data-d="${d}" data-f="sleep" value="${esc(dd.sleep)}"></div>
      <div class="card"><h3>Habits</h3>${habits.length ? habits.map(h => `<div class="check ${habitDone(h, d) ? 'done' : ''}"><input type="checkbox" ${habitDone(h, d) ? 'checked' : ''} data-act="toggleHabit" data-id="${h.id}" data-d="${d}"><div class="t">${esc(h.icon || '')} ${esc(h.name)}</div></div>`).join('') : emptyMsg('No habits due.')}</div>
    </div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3><span class="hand">Meals</span></h3>${[['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snacks']].map(([k, l]) => { const planned = (S.mealPlan[d] || {})[k]; return `<label class="f">${l}${planned ? ` <span class="pill">planned: ${esc(recipeName(planned))}</span>` : ''}</label><input type="text" data-fid="meal${k}" data-in="meal" data-d="${d}" data-k="${k}" value="${esc(dd.meals[k])}">`; }).join('')}</div>
    <div class="card"><h3><span class="hand">Grateful for</span></h3>${[0, 1, 2].map(i => `<div class="check"><span>💗</span><input class="t" type="text" data-fid="gr${i}" data-in="grat" data-d="${d}" data-i="${i}" value="${esc(dd.gratitude[i])}" style="border:none;background:transparent;padding:0"></div>`).join('')}
      <h3 style="margin-top:12px"><span class="hand">Notes</span></h3><textarea class="lined" data-fid="dnotes" data-in="dayField" data-d="${d}" data-f="notes">${esc(dd.notes)}</textarea></div>
    <div class="card"><h3><span class="hand">End of day</span></h3><div class="small muted">${esc(promptFor(d))}</div><textarea class="lined" data-fid="drefl" data-in="dayField" data-d="${d}" data-f="reflection">${esc(dd.reflection)}</textarea>
      <label class="f">Today's win 🏆</label><input type="text" data-fid="dwin" data-in="dayField" data-d="${d}" data-f="wins" value="${esc(dd.wins)}"></div>
  </div></div>
  <div id="day-paper" class="hide"><div class="card"><h3><span class="hand">Paper page · ${fmtDate(d, { month: 'long', day: 'numeric' })}</span><span class="small muted">Write with your stylus, finger or mouse. Saved automatically.</span></h3><div data-mount="ink" data-key="day:${d}" data-h="900"></div></div></div>`;
});
function recipeName(id) { const r = S.recipes.find(x => x.id === id); return r ? r.name : id; }

/* ---------- TASKS ---------- */
route('tasks', (tab = 'upcoming') => {
  const t = today();
  let list, title;
  if (tab === 'upcoming') { list = S.tasks.filter(x => !x.done && x.date && x.date >= t).sort((a, b) => a.date.localeCompare(b.date) || taskSort(a, b)); title = 'Upcoming'; }
  else if (tab === 'someday') { list = S.tasks.filter(x => !x.date && !x.done); title = 'Someday (no date)'; }
  else if (tab === 'overdue') { list = overdue(); title = 'Overdue'; }
  else { list = S.tasks.filter(x => x.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)); title = 'Completed'; }
  const groups = {};
  list.forEach(x => { const k = x.date || 'none'; (groups[k] = groups[k] || []).push(x); });
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Tasks</span></div><div class="sub">Every task lives in one place and shows up on its day, week, month and project.</div></div><div class="row"><button class="btn primary" data-act="newTask">＋ New task</button></div></div>
  <div class="tabs">${[['upcoming', 'Upcoming'], ['someday', 'Someday'], ['overdue', `Overdue (${overdue().length})`], ['done', 'Completed']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="nav" data-h="/tasks/${k}">${l}</button>`).join('')}</div>
  <div class="card"><h3>${title} <span class="tag">${list.length}</span></h3>
    ${tab === 'someday' ? quickAdd('Add a someday task…', 'addTaskDate', 'data-date=""') : ''}
    ${list.length ? Object.entries(groups).map(([k, arr]) => `${k !== 'none' ? `<div class="small" style="margin-top:10px;font-weight:800;color:var(--ink2)">${fmtDate(k, { weekday: 'long', month: 'short', day: 'numeric' })}</div>` : ''}${arr.map(x => taskRow(x)).join('')}`).join('') : emptyMsg('Nothing here.')}
    ${tab === 'done' && list.length ? `<button class="btn sm" style="margin-top:10px" data-act="clearDone">Clear completed</button>` : ''}</div>`;
});

/* ---------- INBOX (brain dump) ---------- */
route('inbox', () => `<div class="page-head"><div><div class="page-title"><span class="tape">Brain dump</span></div><div class="sub">Capture everything. Then give each thought a home: do it today, schedule it, or let it go.</div></div></div>
  <div class="card">${quickAdd('What’s on your mind?', 'addInbox')}
  ${S.inbox.length ? S.inbox.slice().reverse().map(i => `<div class="check inboxrow"><div class="t">${esc(i.text)}<div class="meta">${new Date(i.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</div></div>
    <button class="btn sm" data-act="inboxToToday" data-id="${i.id}">Today</button><button class="btn sm" data-act="inboxSchedule" data-id="${i.id}">Schedule…</button><button class="btn sm" data-act="inboxNote" data-id="${i.id}">→ Note</button><button class="iconbtn" data-act="inboxDel" data-id="${i.id}">✕</button></div>`).join('') : emptyMsg('Your mind is clear ✨')}</div>`);

/* ---------- PROJECTS ---------- */
route('projects', (id) => {
  if (id) {
    const p = S.projects.find(x => x.id === id); if (!p) return emptyMsg('Project not found');
    const tasks = S.tasks.filter(t => t.projectId === id).sort(taskSort);
    const pct = tasks.length ? Math.round(tasks.filter(t => t.done).length / tasks.length * 100) : 0;
    return `<div class="page-head"><div><div class="page-title"><span class="tape" style="background:${p.color || 'var(--mc)'}">${esc(p.name)}</span></div><div class="sub">${p.due ? 'Due ' + fmtDate(p.due, { month: 'long', day: 'numeric', year: 'numeric' }) + ' · ' : ''}${pct}% complete · ${esc(p.status || 'active')}</div></div>
      <div class="row"><a class="btn" href="#/projects">← All projects</a><button class="btn" data-act="editProject" data-id="${id}">Edit</button></div></div>
      <div class="progress" style="margin-bottom:16px"><i style="width:${pct}%;background:${p.color || 'var(--mc)'}"></i></div>
      <div class="grid g2"><div class="card"><h3>Tasks</h3>${tasks.length ? tasks.map(t => taskRow(t, { showDate: true })).join('') : emptyMsg('No tasks yet.')}${quickAdd('Add a project task…', 'addProjTask', `data-pid="${id}"`)}<div class="small muted" style="margin-top:6px">Give a task a date and it appears in your calendar automatically.</div></div>
      <div class="card"><h3>Milestones <button class="btn sm" data-act="addMilestone" data-id="${id}">＋</button></h3>${(p.milestones || []).length ? p.milestones.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(m => `<div class="check ${m.done ? 'done' : ''}"><input type="checkbox" ${m.done ? 'checked' : ''} data-act="toggleMs" data-id="${id}" data-mid="${m.id}"><div class="t">◆ ${esc(m.title)}<div class="meta">${m.date ? fmtDate(m.date) : 'no date'}</div></div><button class="iconbtn" data-act="delMs" data-id="${id}" data-mid="${m.id}">✕</button></div>`).join('') : emptyMsg('Milestones show up in your calendar.')}
      <h3 style="margin-top:14px">Notes</h3><textarea class="lined" data-fid="pnotes" data-in="projNotes" data-id="${id}">${esc(p.notes || '')}</textarea></div></div>`;
  }
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Projects</span></div><div class="sub">Break big things into tasks & milestones.</div></div><button class="btn primary" data-act="editProject">＋ New project</button></div>
    <div class="grid g3">${S.projects.length ? S.projects.map(p => { const ts = S.tasks.filter(t => t.projectId === p.id); const pct = ts.length ? Math.round(ts.filter(t => t.done).length / ts.length * 100) : 0; return `<a class="card" href="#/projects/${p.id}" style="text-decoration:none;border-top:6px solid ${p.color || 'var(--mc)'}"><h3>${esc(p.name)} <span class="tag">${esc(p.status || 'active')}</span></h3><div class="small muted">${ts.length} tasks · ${(p.milestones || []).length} milestones${p.due ? ' · due ' + fmtDate(p.due) : ''}</div><div class="progress" style="margin-top:10px"><i style="width:${pct}%;background:${p.color || 'var(--mc)'}"></i></div></a>`; }).join('') : `<div class="card">${emptyMsg('No projects yet — start one!')}</div>`}</div>`;
});

/* ---------- SEARCH ---------- */
route('search', (q = '') => {
  q = decodeURIComponent(q).toLowerCase().trim();
  const res = [];
  if (q) {
    S.tasks.forEach(t => (t.title + ' ' + (t.notes || '')).toLowerCase().includes(q) && res.push({ ic: '☑️', t: t.title, s: t.date ? fmtDate(t.date) : 'Task', h: t.date ? '/day/' + t.date : '/tasks/someday' }));
    S.events.forEach(e => (e.title + ' ' + (e.notes || '') + (e.place || '')).toLowerCase().includes(q) && res.push({ ic: '📅', t: e.title, s: fmtDate(e.date), h: '/day/' + e.date }));
    Object.entries(S.days).forEach(([d, v]) => { const txt = [v.notes, v.reflection, v.wins, ...(v.top3 || []), ...(v.gratitude || []), ...Object.values(v.blocks || {})].join(' ').toLowerCase(); if (txt.includes(q)) res.push({ ic: '📓', t: 'Day page', s: fmtDate(d), h: '/day/' + d }); });
    Object.entries(S.journal).forEach(([d, v]) => (v.text || '').toLowerCase().includes(q) && res.push({ ic: '✍️', t: 'Journal', s: fmtDate(d), h: '/journal/' + d }));
    S.notes.forEach(n => (n.title + ' ' + n.body).toLowerCase().includes(q) && res.push({ ic: '🗒️', t: n.title || 'Note', s: 'Note', h: '/notes' }));
    S.goals.forEach(g => g.title.toLowerCase().includes(q) && res.push({ ic: '🎯', t: g.title, s: 'Goal', h: '/goals' }));
    S.projects.forEach(p => p.name.toLowerCase().includes(q) && res.push({ ic: '📁', t: p.name, s: 'Project', h: '/projects/' + p.id }));
    S.recipes.forEach(r => (r.name + ' ' + r.ingredients).toLowerCase().includes(q) && res.push({ ic: '🍲', t: r.name, s: 'Recipe', h: '/meals/recipes' }));
    S.dates.forEach(x => x.title.toLowerCase().includes(q) && res.push({ ic: '🎂', t: x.title, s: 'Important date', h: '/dates' }));
    S.trips.forEach(x => x.name.toLowerCase().includes(q) && res.push({ ic: '✈️', t: x.name, s: 'Trip', h: '/travel/' + x.id }));
  }
  return `<div class="page-head"><div class="page-title"><span class="tape">Search</span></div></div>
    <div class="card"><input type="text" data-fid="srch" data-in="search" value="${esc(q)}" placeholder="Search tasks, notes, journal, recipes…">
    <div class="searchres" style="margin-top:10px">${q ? (res.length ? res.map(r => `<div class="r" data-act="nav" data-h="${r.h}">${r.ic} <b>${esc(r.t)}</b> <span class="muted small">· ${esc(r.s)}</span></div>`).join('') : emptyMsg('No results.')) : emptyMsg('Type to search everything.')}</div></div>`;
});

/* ---------- forms ---------- */
function taskForm(t = {}) {
  const isNew = !t.id;
  formModal(isNew ? 'New task' : 'Edit task', [
    { name: 'title', label: 'Task', value: t.title, placeholder: 'What needs doing?' },
    { name: 'date', label: 'Date (leave empty for someday)', type: 'date', value: t.date ?? today() },
    { name: 'time', label: 'Time (optional)', type: 'time', value: t.time },
    { name: 'priority', label: 'Priority', type: 'select', value: t.priority || '', options: [['', 'None'], ['high', 'High'], ['med', 'Medium'], ['low', 'Low']] },
    { name: 'repeat', label: 'Repeat', type: 'select', value: t.repeat || 'none', options: [['none', 'Does not repeat'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']] },
    { name: 'projectId', label: 'Project', type: 'select', value: t.projectId || '', options: [['', '—'], ...S.projects.map(p => [p.id, p.name])] },
    { name: 'goalId', label: 'Goal', type: 'select', value: t.goalId || '', options: [['', '—'], ...S.goals.map(g => [g.id, g.title])] },
    { name: 'notes', label: 'Notes', type: 'textarea', value: t.notes },
    { name: 'remind', label: 'Remind me at this time (needs a date & time)', type: 'checkbox', value: t.remind }
  ], d => {
    if (!d.title) { toast('Give your task a name'); return false; }
    if (isNew) S.tasks.push({ id: uid(), done: false, created: Date.now(), ...d }); else Object.assign(t, d);
    if (d.remind) askNotify();
    save();
  }, { del: isNew ? null : () => { S.tasks = S.tasks.filter(x => x !== t); save(); }, extra: !isNew && t.date ? `<div class="row small" style="margin-top:10px"><a class="btn sm" target="_blank" rel="noopener" href="${gcalLink({ title: t.title, date: t.date, time: t.time, desc: t.notes })}">Add to Google Calendar</a></div>` : '' });
}
function eventForm(e = {}) {
  const isNew = !e.id;
  const COLORS = [['', 'Month color'], ['#f7b7c3', 'Pink'], ['#f9c9a8', 'Peach'], ['#fbe3a1', 'Butter'], ['#b8e2c8', 'Mint'], ['#afcbf0', 'Sky'], ['#c2b9f0', 'Lavender'], ['#e8cfb0', 'Sand']];
  formModal(isNew ? 'New event' : 'Edit event', [
    { name: 'title', label: 'Event', value: e.title },
    { name: 'date', label: 'Date', type: 'date', value: e.date || today() },
    { name: 'time', label: 'Start time (optional)', type: 'time', value: e.time },
    { name: 'end', label: 'End time', type: 'time', value: e.end },
    { name: 'place', label: 'Location', value: e.place },
    { name: 'repeat', label: 'Repeat', type: 'select', value: e.repeat || 'none', options: [['none', 'Does not repeat'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']] },
    { name: 'until', label: 'Repeat until (optional)', type: 'date', value: e.until },
    { name: 'color', label: 'Color', type: 'select', value: e.color || '', options: COLORS },
    { name: 'notes', label: 'Notes', type: 'textarea', value: e.notes },
    { name: 'remind', label: 'Remind me at the start time', type: 'checkbox', value: e.remind }
  ], d => {
    if (!d.title) { toast('Give your event a name'); return false; }
    if (isNew) S.events.push({ id: uid(), ...d }); else Object.assign(e, d);
    if (d.remind) askNotify();
    save();
  }, { del: isNew ? null : () => { S.events = S.events.filter(x => x !== e); save(); }, extra: !isNew ? `<div class="row small" style="margin-top:10px"><a class="btn sm" target="_blank" rel="noopener" href="${gcalLink({ title: e.title, date: e.date, time: e.time, end: e.end, place: e.place, desc: e.notes })}">Add to Google Calendar</a><button type="button" class="btn sm" data-act="icsOne" data-id="${e.id}">Download for Apple Calendar (.ics)</button></div>` : '' });
}
function askNotify() {
  if (!('Notification' in window)) { toast('Reminders are not supported on this browser'); return; }
  if (Notification.permission === 'granted') { S.settings.notify = true; return; }
  if (Notification.permission !== 'denied') Notification.requestPermission().then(p => { S.settings.notify = p === 'granted'; save(false); toast(p === 'granted' ? 'Reminders on 🔔' : 'Reminders are off'); });
}
function completeTask(t, done) {
  t.done = done; t.doneAt = done ? Date.now() : null;
  if (done && t.repeat && t.repeat !== 'none' && t.date && !t._spawned) {
    const nd = parse(t.date);
    if (t.repeat === 'daily') nd.setDate(nd.getDate() + 1); else if (t.repeat === 'weekly') nd.setDate(nd.getDate() + 7); else if (t.repeat === 'monthly') nd.setMonth(nd.getMonth() + 1); else if (t.repeat === 'yearly') nd.setFullYear(nd.getFullYear() + 1);
    S.tasks.push({ ...t, id: uid(), done: false, doneAt: null, date: ymd(nd), _spawned: false, created: Date.now() });
    t._spawned = true;
    toast('Next one scheduled for ' + fmtDate(ymd(nd)));
  }
}

/* ---------- actions ---------- */
Object.assign(ACT, {
  nav: el => go(el.dataset.h),
  openDay: (el, e) => { if (e.target.closest('[data-act]') !== el) return; go('/day/' + el.dataset.d); },
  newTask: el => taskForm({ date: el.dataset.date ?? today() }),
  editTask: el => { const t = S.tasks.find(x => x.id === el.dataset.id); t && taskForm(t); },
  toggleTask: el => { const t = S.tasks.find(x => x.id === el.dataset.id); if (t) { completeTask(t, el.checked); save(); } },
  delTask: el => { S.tasks = S.tasks.filter(x => x.id !== el.dataset.id); save(); toast('Task deleted'); },
  clearDone: async () => { if (await confirmBox('Remove all completed tasks?')) { S.tasks = S.tasks.filter(x => !x.done); save(); } },
  rollOver: () => { const t = today(); overdue().forEach(x => x.date = t); save(); toast('Moved to today'); },
  newEvent: el => eventForm({ date: el.dataset.date }),
  editEvent: el => { const e = S.events.find(x => x.id === el.dataset.id); e && eventForm(e); },
  icsOne: el => { const e = S.events.find(x => x.id === el.dataset.id); if (e) download(`${e.title}.ics`, buildICS([{ uid: e.id, title: e.title, date: e.date, time: e.time, end: e.end, place: e.place, desc: e.notes, rrule: e.repeat && e.repeat !== 'none' ? 'FREQ=' + e.repeat.toUpperCase() : '', alarm: e.remind }]), 'text/calendar'); },
  top3done: el => { const dd = dayData(el.dataset.d); dd.top3done[+el.dataset.i] = el.checked; save(); },
  setMood: el => { const dd = dayData(el.dataset.d); dd.mood = dd.mood === el.dataset.v ? '' : el.dataset.v; save(); },
  setEnergy: el => { const dd = dayData(el.dataset.d); dd.energy = dd.energy === +el.dataset.v ? 0 : +el.dataset.v; save(); },
  setWater: el => { const dd = dayData(el.dataset.d); dd.water = dd.water === +el.dataset.v ? +el.dataset.v - 1 : +el.dataset.v; save(); },
  dayTab: el => { $$('.tabs button').forEach(b => b.classList.toggle('on', b === el)); $('#day-app').classList.toggle('hide', el.dataset.t !== 'app'); $('#day-paper').classList.toggle('hide', el.dataset.t !== 'paper'); window.dispatchEvent(new Event('resize')); },
  print: () => window.print(),
  inboxToToday: el => { const i = S.inbox.find(x => x.id === el.dataset.id); if (!i) return; S.tasks.push({ id: uid(), title: i.text, date: today(), done: false, created: Date.now() }); S.inbox = S.inbox.filter(x => x !== i); save(); toast('Added to today'); },
  inboxSchedule: el => { const i = S.inbox.find(x => x.id === el.dataset.id); if (!i) return; S.inbox = S.inbox.filter(x => x !== i); taskForm({ title: i.text, date: today() }); },
  inboxNote: el => { const i = S.inbox.find(x => x.id === el.dataset.id); if (!i) return; S.notes.unshift({ id: uid(), title: '', body: i.text, color: 'var(--m3)', at: Date.now() }); S.inbox = S.inbox.filter(x => x !== i); save(); toast('Saved as a note'); },
  inboxDel: el => { S.inbox = S.inbox.filter(x => x.id !== el.dataset.id); save(); },
  editProject: el => { const p = S.projects.find(x => x.id === el.dataset.id) || {}; const isNew = !p.id;
    formModal(isNew ? 'New project' : 'Edit project', [{ name: 'name', label: 'Project name', value: p.name }, { name: 'due', label: 'Due date', type: 'date', value: p.due }, { name: 'status', label: 'Status', type: 'select', value: p.status || 'active', options: ['active', 'on hold', 'done'] }, { name: 'color', label: 'Color', type: 'select', value: p.color || '#f7b7c3', options: [['#f7b7c3', 'Pink'], ['#f9c9a8', 'Peach'], ['#fbe3a1', 'Butter'], ['#b8e2c8', 'Mint'], ['#afcbf0', 'Sky'], ['#c2b9f0', 'Lavender']] }],
      d => { if (!d.name) return false; if (isNew) { const np = { id: uid(), milestones: [], notes: '', ...d }; S.projects.push(np); save(); go('/projects/' + np.id); } else { Object.assign(p, d); save(); } },
      { del: isNew ? null : () => { S.projects = S.projects.filter(x => x !== p); S.tasks.forEach(t => { if (t.projectId === p.id) t.projectId = ''; }); save(); go('/projects'); } }); },
  addMilestone: el => { const p = S.projects.find(x => x.id === el.dataset.id); formModal('New milestone', [{ name: 'title', label: 'Milestone' }, { name: 'date', label: 'Date', type: 'date', value: p.due || today() }], d => { if (!d.title) return false; (p.milestones = p.milestones || []).push({ id: uid(), done: false, ...d }); save(); }); },
  toggleMs: el => { const p = S.projects.find(x => x.id === el.dataset.id); const m = p.milestones.find(x => x.id === el.dataset.mid); m.done = el.checked; save(); },
  delMs: el => { const p = S.projects.find(x => x.id === el.dataset.id); p.milestones = p.milestones.filter(x => x.id !== el.dataset.mid); save(); },
  editYear: () => formModal(`${APP.year} intentions`, [{ name: 'word', label: 'Word of the year', value: S.year.word }, { name: 'intention', label: 'Intention', type: 'textarea', value: S.year.intention }, { name: 'letter', label: 'Letter to my future self (read it on Dec 31)', type: 'textarea', rows: 5, value: S.year.letter }], d => { Object.assign(S.year, d); save(); })
});
const FORMS = {
  addTaskDate: (f, q) => { S.tasks.push({ id: uid(), title: q, date: f.dataset.date || '', done: false, created: Date.now() }); },
  addProjTask: (f, q) => { S.tasks.push({ id: uid(), title: q, date: '', projectId: f.dataset.pid, done: false, created: Date.now() }); },
  addInbox: (f, q) => { S.inbox.push({ id: uid(), text: q, at: Date.now() }); toast('Captured ✓'); }
};
Object.assign(INPUT, {
  top3: el => { dayData(el.dataset.d).top3[+el.dataset.i] = el.value; save(false); },
  block: el => { dayData(el.dataset.d).blocks[el.dataset.h] = el.value; save(false); },
  dayField: el => { dayData(el.dataset.d)[el.dataset.f] = el.value; save(false); },
  meal: el => { dayData(el.dataset.d).meals[el.dataset.k] = el.value; save(false); },
  grat: el => { dayData(el.dataset.d).gratitude[+el.dataset.i] = el.value; save(false); },
  monthGoal: el => { S.months[el.dataset.k].goals[+el.dataset.i] = el.value; save(false); },
  monthField: el => { S.months[el.dataset.k][el.dataset.f] = el.value; save(false); },
  weekField: el => { S.weeks[el.dataset.k][el.dataset.f] = el.value; save(false); },
  projNotes: el => { const p = S.projects.find(x => x.id === el.dataset.id); p.notes = el.value; save(false); },
  search: el => { clearTimeout(el._t); el._t = setTimeout(() => { history.replaceState(null, '', '#/search/' + encodeURIComponent(el.value)); render(); }, 250); }
});
