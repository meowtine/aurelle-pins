/* Tulip Days — dates, lists, someday, search, print, settings, guide, onboarding */
'use strict';
/* ---------- DATES & BIRTHDAYS ---------- */
function nextOcc(e, from = today()) { if (!e.yearly) return e.date; let d = `${parse(from).getFullYear()}-${e.date.slice(5)}`; if (d < from) d = `${parse(from).getFullYear() + 1}-${e.date.slice(5)}`; return d; }
route('dates', () => {
  const t = today(), up = S.events.map(e => ({ e, d: nextOcc(e) })).filter(o => o.d >= t).sort((a, b) => a.d.localeCompare(b.d) || (a.e.time || '').localeCompare(b.e.time || ''));
  const past = S.events.filter(e => !e.yearly && e.date < t).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
  const row = (e, d) => { const n = daysBetween(t, d); return `<a class="lrow clickrow" data-act="editEvent" data-id="${e.id}" href="#"><span class="evemo">${esc(e.emoji || '📌')}</span><span class="t"><b>${esc(e.title)}</b>${e.yearly && yearsSince(e, d) > 0 ? ` <span class="tag">turns ${yearsSince(e, d)}</span>` : ''}<br><span class="small muted">${fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}${e.time ? ' · ' + fmtTime(e.time) : ''}${e.yearly ? ' · every year' : ''}</span></span><span class="pill">${n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + 'd'}</span></a>`; };
  return `${pageHead('Dates & birthdays', 'Appointments, birthdays and anniversaries show up on your day pages', `<button class="btn" data-act="icsAll">${ic('download', 15)} Calendar file</button><button class="btn primary" data-act="addEvent">${ic('plus', 15)} Add date</button>`)}
  <div class="grid g2 top-start"><div class="card"><h3>🗓️ Coming up</h3>${up.length ? up.slice(0, 40).map(o => row(o.e, o.d)).join('') : emptyMsg('Nothing coming up. Add birthdays and appointments.')}</div>
  <div class="card"><h3>🎂 Birthdays & yearly dates</h3>${S.events.filter(e => e.yearly).sort((a, b) => a.date.slice(5).localeCompare(b.date.slice(5))).map(e => `<a class="lrow clickrow" data-act="editEvent" data-id="${e.id}" href="#"><span class="evemo">${esc(e.emoji || '🎂')}</span><span class="t">${esc(e.title)}</span><span class="small muted">${fmtDate(e.date, { month: 'short', day: 'numeric' })}</span></a>`).join('') || emptyMsg('None yet.')}
  ${past.length ? `<h3 style="margin-top:18px">🕰️ Past</h3>${past.map(e => `<a class="lrow clickrow" data-act="editEvent" data-id="${e.id}" href="#"><span class="evemo">${esc(e.emoji || '📌')}</span><span class="t muted">${esc(e.title)}</span><span class="small muted">${fmtDate(e.date)}</span></a>`).join('')}` : ''}</div></div>`;
});
function eventForm(e, isNew) {
  formModal(isNew ? 'Add a date' : 'Edit date', [{ name: 'title', label: 'What', value: e.title, required: true, placeholder: 'Mom’s birthday, dentist…' }, { name: 'emoji', label: 'Emoji', value: e.emoji, half: true }, { name: 'date', type: 'date', label: 'Date', value: e.date, half: true, required: true },
    { name: 'time', type: 'time', label: 'Time (optional)', value: e.time, half: true }, { type: 'html', html: '' }, { type: 'checkbox', name: 'yearly', label: 'Repeats every year (birthday, anniversary)', value: e.yearly }],
  d => { Object.assign(e, { title: d.title, emoji: d.emoji || (d.yearly ? '🎂' : '📌'), date: d.date, time: d.time, yearly: d.yearly }); if (isNew) S.events.push(e); save(); toast('Saved ✓'); },
  { del: isNew ? null : { msg: 'Delete this date?', fn: () => { S.events = S.events.filter(x => x.id !== e.id); save(); } } });
}
ACT.addEvent = el => eventForm({ id: 'e' + uid(), title: '', emoji: '', date: (el && el.dataset.d) || today(), time: '', yearly: false }, true);
ACT.editEvent = (el, ev) => { ev && ev.preventDefault(); const e = S.events.find(e => e.id === el.dataset.id); e && eventForm(e, false); };
ACT.icsAll = () => { const items = S.events.map(e => ({ uid: e.id, title: `${e.emoji || ''} ${e.title}`.trim(), date: e.date, rrule: e.yearly ? 'FREQ=YEARLY' : '', desc: e.time ? 'Time: ' + fmtTime(e.time) : '' })); if (!items.length) { toast('No dates to export yet'); return; } download('tulip-days.ics', buildICS(items), 'text/calendar'); };

/* ---------- LISTS ---------- */
const LIST_IDEAS = [['📚', 'Books to read'], ['🎬', 'Movies & shows'], ['🎁', 'Gift ideas'], ['📍', 'Places to go'], ['🍳', 'Recipes to try'], ['🌈', 'Bucket list'], ['🛒', 'Wish list'], ['💡', 'Ideas']];
route('lists', id => {
  const L = S.lists.find(l => l.id === id) || S.lists[0];
  return `${pageHead('Lists', 'The pages at the back of your planner', `<button class="btn primary" data-act="newList">${ic('plus', 15)} New list</button>`)}
  ${S.lists.length ? `<div class="chips">${S.lists.map(l => `<a class="chip ${L && l.id === L.id ? 'on' : ''}" href="#/lists/${l.id}">${l.emoji} ${esc(l.name)} <small>${l.items.filter(i => !i.done).length}</small></a>`).join('')}</div>
  <div class="card listpage"><div class="spread"><h3 style="margin:0">${L.emoji} ${esc(L.name)}</h3><div class="row"><button class="btn sm" data-act="editList" data-id="${L.id}">Rename</button><button class="btn sm" data-act="clearDone" data-id="${L.id}">Clear done</button></div></div><div style="margin-top:10px">${checklist('litem', L.items, L.id)}</div></div>`
  : `<div class="card">${emptyMsg('No lists yet. Start one:')}<div class="libgrid">${LIST_IDEAS.map(([e, n]) => `<button data-act="quickList" data-e="${e}" data-n="${esc(n)}"><span>${e}</span>${esc(n)}</button>`).join('')}</div></div>`}`;
});
function listForm(l, isNew) { formModal(isNew ? 'New list' : 'Rename list', [{ name: 'name', label: 'Name', value: l.name, required: true }, { name: 'emoji', label: 'Emoji', value: l.emoji }], d => { l.name = d.name; l.emoji = d.emoji || '📝'; if (isNew) S.lists.push(l); save(false); go('/lists/' + l.id); }, { del: isNew ? null : { msg: 'Delete this list?', fn: () => { S.lists = S.lists.filter(x => x.id !== l.id); save(false); go('/lists'); } } }); }
ACT.newList = () => listForm({ id: 'L' + uid(), name: '', emoji: '📝', items: [] }, true);
ACT.editList = el => listForm(S.lists.find(l => l.id === el.dataset.id), false);
ACT.quickList = el => { const l = { id: 'L' + uid(), name: el.dataset.n, emoji: el.dataset.e, items: [] }; S.lists.push(l); save(false); go('/lists/' + l.id); };
ACT.clearDone = el => { const l = S.lists.find(l => l.id === el.dataset.id); l.items = l.items.filter(i => !i.done); save(); };

/* ---------- SOMEDAY (brain dump) ---------- */
route('someday', () => `${pageHead('Someday', 'Brain dump. Give a task a day when you’re ready.')}
  <div class="card"><div class="clist">${S.inbox.map((t, i) => `<div class="todo ${t.done ? 'isdone' : ''}"><input type="checkbox" data-change="clChk" data-kind="inbox" data-key="x" data-i="${i}" ${t.done ? 'checked' : ''}><input type="text" class="tt" data-in="clT" data-kind="inbox" data-key="x" data-i="${i}" data-fid="ib${t.id}" value="${esc(t.t)}"><input type="date" class="mini noprint" data-change="sched" data-i="${i}" title="Schedule on a day" aria-label="Schedule"><button class="x noprint" data-act="clDel" data-kind="inbox" data-key="x" data-i="${i}">✕</button></div>`).join('') || emptyMsg('Nothing here. Empty your head!')}</div>
  <form class="addrow noprint" data-form="clAdd" data-kind="inbox" data-key="x"><input type="text" name="t" placeholder="Anything on your mind… press Enter" autocomplete="off" data-fid="addinboxx"><button class="btn sm" type="submit">Add</button></form>
  <div class="small muted" style="margin-top:10px">Pick a date next to a task to move it onto that day’s to-do list.</div></div>`);
CHANGE.sched = el => { const t = S.inbox[+el.dataset.i]; if (!t || !validDate(el.value)) return; dayW(el.value).todos.push({ id: 't' + uid(), t: t.t, done: false }); S.inbox.splice(+el.dataset.i, 1); save(); toast(`Scheduled for ${fmtDate(el.value)} ✓`); };

/* ---------- SEARCH ---------- */
let QS = '';
route('search', () => { const q = QS.trim().toLowerCase(); let res = [];
  if (q.length > 1) res = Object.keys(S.days).sort().reverse().map(d => { const x = S.days[d]; const parts = [x.hl, x.notes, x.answer, ...(x.top || []), ...(x.grat || []), ...Object.values(x.sched || {}), ...(x.todos || []).map(t => t.t)].filter(Boolean); const hit = parts.find(p => p.toLowerCase().includes(q)); return hit ? { d, hit } : null; }).filter(Boolean);
  const hi = s => { const i = s.toLowerCase().indexOf(q); const a = Math.max(0, i - 40); return (a ? '…' : '') + esc(s.slice(a, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length, i + q.length + 60)); };
  return `${pageHead('Search', 'Find anything you wrote')}<div class="card"><input type="search" data-in="qs" data-fid="qs" value="${esc(QS)}" placeholder="Search notes, tasks, highlights…" autofocus>
  <div style="margin-top:12px">${q.length > 1 ? (res.length ? res.map(r => `<a class="lrow" href="${dayLink(r.d)}"><span class="tag">${fmtDate(r.d, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span class="t small">${hi(r.hit)}</span></a>`).join('') : emptyMsg('No pages match.')) : emptyMsg('Type at least 2 letters.')}</div></div>`; });
INPUT.qs = el => { QS = el.value; clearTimeout(INPUT.qs._t); INPUT.qs._t = setTimeout(render, 200); };

/* ---------- PRINT ---------- */
function printDay(d, blank) { const x = blank ? {} : DAY(d), s = S.settings; let hrs = ''; for (let h = s.hourFrom; h <= s.hourTo; h++) hrs += `<div class="phr"><span>${hourLabel(h)}</span><i>${esc((x.sched || {})[pad(h)] || '')}</i></div>`;
  return `<div class="psheet pday"><div class="ptitle">${parse(d).getDate()} ${MONTHS[parse(d).getMonth()]}<span>${parse(d).toLocaleDateString('en-US', { weekday: 'long' })} · Day ${dayOfYear(d)}</span></div><div class="pcols"><div><h4>Top 3</h4>${[0, 1, 2].map(i => `<div class="pline">${i + 1}. ${esc((x.top || [])[i] || '')}</div>`).join('')}<h4>Schedule</h4>${hrs}</div>
  <div><h4>To-do</h4>${(x.todos || []).map(t => `<div class="pline">${t.done ? '☑' : '☐'} ${esc(t.t)}</div>`).join('')}${'<div class="pline">☐</div>'.repeat(Math.max(2, 7 - (x.todos || []).length))}<h4>Habits</h4><div class="pline">${S.habits.map(h => `${(x.habits || {})[h.id] ? '☑' : '☐'} ${h.emoji} ${esc(h.name)}`).join(' &nbsp; ')}</div>
  <h4>Mood</h4><div class="pline">${MOODS.map(([e], i) => x.mood === i + 1 ? `<b style="font-size:20px">${e}</b>` : e).join(' ')} &nbsp; 💧 ${'○'.repeat(Math.max(0, (s.waterGoal || 8) - (x.water || 0)))}${'●'.repeat(x.water || 0)}</div><h4>Three good things</h4>${[0, 1, 2].map(i => `<div class="pline">🌷 ${esc((x.grat || [])[i] || '')}</div>`).join('')}
  <h4>${esc(promptFor(d))}</h4><div class="pline">${esc(x.answer || '')}</div></div></div><h4>Notes</h4><div class="pgrid">${esc(x.notes || '').replace(/\n/g, '<br>')}</div></div>`; }
route('print', (kind = 'day', arg) => {
  let body = '';
  if (kind === 'day') body = printDay(validDate(arg) ? arg : today(), false);
  if (kind === 'blank') body = printDay(validDate(arg) ? arg : today(), true);
  if (kind === 'month') { const k = /^\d{4}-\d{2}$/.test(arg || '') ? arg : thisMonth(); body = `<div class="psheet land"><div class="ptitle">${monthName(k)}<span>${esc(monthGoals(k).focus || '')}</span></div><div class="pmonth">${dowHead().map(x => `<b>${x}</b>`).join('')}${monthCells(k).map(d => d ? `<div><span>${parse(d).getDate()}</span>${holidaysOn(d).concat(eventsOn(d).map(e => e.title)).slice(0, 2).map(t => `<small>${esc(t)}</small>`).join('')}${DAY(d).hl ? `<small class="phl">${esc(DAY(d).hl)}</small>` : ''}</div>` : '<div class="pb"></div>').join('')}</div></div>`; }
  if (kind === 'year') { const y = +(arg || S.settings.year); body = `<div class="psheet land"><div class="ptitle">${y}<span>${esc(S.goals.word || '')}</span></div><div class="pyear">${MONTHS.map((mn, mi) => `<div><b>${mn}</b><div class="pym">${dowHead().map(x => `<i>${x[0]}</i>`).join('')}${monthCells(`${y}-${pad(mi + 1)}`).map(d => d ? `<span style="${DAY(d).mood ? `background:${MOODS[DAY(d).mood - 1][2]}` : ''}">${parse(d).getDate()}</span>` : '<span></span>').join('')}</div></div>`).join('')}</div></div>`; }
  const tabs = [['day', 'This day'], ['blank', 'Blank day page'], ['month', 'Month calendar'], ['year', 'Year at a glance']];
  return `${pageHead('Print', 'Print or save as PDF', `<button class="btn primary" data-act="doPrint">${ic('print', 15)} Print</button>`)}<div class="chips noprint">${tabs.map(([k, l]) => `<a class="chip ${kind === k ? 'on' : ''}" href="#/print/${k}${k === 'month' ? '/' + thisMonth() : k === 'year' ? '/' + S.settings.year : ''}">${l}</a>`).join('')}</div><div class="pwrap">${body}</div>`;
});

/* ---------- SETTINGS ---------- */
const THEMES = [['pistachio', 'Pistachio', ['#fbfcf6', '#9cc36b', '#f08aa6', '#3b4a3a']], ['tulip', 'Pink tulip', ['#fff8f9', '#f08aa6', '#9cc36b', '#5a3a44']], ['lilac', 'Lilac', ['#faf8fd', '#a99be0', '#f5b971', '#3d3651']], ['kraft', 'Kraft paper', ['#f3eadb', '#c9a27a', '#6fae8f', '#4a3b2c']], ['night', 'Night pages', ['#1f2420', '#9cc36b', '#f08aa6', '#eef2e8']]];
route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack">
  <div class="card"><h3>🌷 About you</h3><div class="two"><div><label class="f">Your name</label><input type="text" value="${esc(s.name)}" data-in="set" data-k="name"></div><div><label class="f">Planner year</label><input type="number" value="${s.year}" data-change="setn" data-k="year" min="2024" max="2040"></div></div>
    <div class="two"><div><label class="f">Week starts on</label><select data-change="setn" data-k="weekStart"><option value="0">Sunday</option><option value="1" ${s.weekStart === 1 ? 'selected' : ''}>Monday</option></select></div><div><label class="f">Clock</label><select data-change="setb2" data-k="clock24"><option value="0">12-hour</option><option value="1" ${s.clock24 ? 'selected' : ''}>24-hour</option></select></div></div></div>
  <div class="card"><h3>📄 Your day page</h3><div class="small muted">Turn sections on or off. Your writing is kept even when a section is hidden.</div><div class="secgrid">${SECTIONS.map(([k, l]) => `<label class="row"><input type="checkbox" data-change="sec" data-k="${k}" ${SEC(k) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
    <div class="three"><div><label class="f">Schedule from</label><select data-change="setn" data-k="hourFrom">${[...Array(13)].map((_, h) => `<option value="${h}" ${s.hourFrom === h ? 'selected' : ''}>${hourLabel(h)}</option>`).join('')}</select></div><div><label class="f">to</label><select data-change="setn" data-k="hourTo">${[...Array(12)].map((_, i) => i + 12).map(h => `<option value="${h}" ${s.hourTo === h ? 'selected' : ''}>${hourLabel(h)}</option>`).join('')}</select></div><div><label class="f">Water goal</label><select data-change="setn" data-k="waterGoal">${[4, 5, 6, 7, 8, 9, 10, 12].map(n => `<option ${s.waterGoal === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="holidays" ${s.holidays ? 'checked' : ''}> Show holidays (US + popular days)</label></div>
  <div class="card"><h3>📤 Export</h3><div class="small muted">Your dates as a calendar file, or every page as a spreadsheet.</div><div class="row" style="margin-top:10px"><button class="btn" data-act="icsAll">${ic('download', 15)} Calendar (.ics)</button><button class="btn" data-act="csvDays">Pages (.csv)</button></div></div>
  </div><div class="stack">${syncCard()}${lookCard()}${backupCard()}${installCard()}</div></div>`; });
CHANGE.sec = el => { S.settings.sections[el.dataset.k] = el.checked; save(); };
ACT.csvDays = () => { const rows = Object.keys(S.days).sort().filter(hasContent).map(d => { const x = S.days[d]; return [d, x.hl, x.mood ? MOODS[x.mood - 1][1] : '', x.energy || '', x.weather || '', x.water || '', x.sleep || '', (x.top || []).filter(Boolean).join(' | '), (x.todos || []).map(t => (t.done ? '[x] ' : '[ ] ') + t.t).join(' | '), S.habits.filter(h => (x.habits || {})[h.id]).map(h => h.name).join(' | '), (x.grat || []).filter(Boolean).join(' | '), x.answer || '', x.notes || '']; }); if (!rows.length) { toast('No pages written yet'); return; } exportCSV('tulip-days-pages.csv', [['Date', 'Highlight', 'Mood', 'Energy', 'Weather', 'Water', 'Sleep', 'Top 3', 'To-dos', 'Habits done', 'Good things', 'Daily question', 'Notes'], ...rows]); };

/* ---------- GUIDE ---------- */
const GUIDE = [
  ['One page for every day', 'Today opens on its own page. Use the arrows, the date box or swipe left and right on your phone to flip through 2027.'],
  ['Today in one line', 'The line under the date is your one-sentence diary. It shows on your week and month pages, so your year reads like a story.'],
  ['Top 3 and schedule', 'Write the three things that matter, then plan your hours. Appointments with a time land in the right hour automatically.'],
  ['To-dos that roll over', 'Tap → to move a task to tomorrow. Next morning, one tap brings over everything you did not finish.'],
  ['Habits', 'Pick your habits once. Tick them on any day page, week or month grid. Streaks, best streak and monthly % work themselves out.'],
  ['Mood, water, sleep', 'Tap a face, your energy, the weather and your glasses of water. Your month and year pages turn them into charts and a year in pixels.'],
  ['Doodle space', 'Draw right on the grid with your finger, Apple Pencil or mouse: 8 pens, highlighter, eraser and undo. It saves itself.'],
  ['Stickers and photos', 'Decorate each page with up to 8 stickers and add a photo of the day.'],
  ['Week, month and year', 'See the whole week, a month calendar with a habit tracker and month goals, and 2027 at a glance colored by mood, habits or pages written.'],
  ['Dates & birthdays', 'Birthdays repeat every year and show the age. Export everything to Google, Apple or Outlook calendar.'],
  ['Lists and Someday', 'Books to read, gift ideas, bucket list. Someday holds tasks without a date until you schedule them.'],
  ['Search & print', 'Search every page you wrote. Print a day, a blank page, a month or the year, or save them as PDF.'],
  ['Sync & backup', 'Sign in on your phone, tablet and computer with the same account. Everything syncs and works offline.']
];
route('help', () => guidePage('How to get the most out of Tulip Days', GUIDE));
const TOUR = [['🌷', 'Welcome to Tulip Days', 'A fresh page for every day of 2027, on your phone, tablet and computer.'], ['📄', 'Your day page', 'Top 3, schedule, to-dos, habits, mood, water, three good things and notes.'], ['🖍️', 'Doodle space', 'Draw, highlight and decorate with stickers, just like a paper planner.'], ['📅', 'Your year', 'Week, month and year pages fill in by themselves as you write.']];
ACT.tour = () => tourModal(TOUR);

/* ---------- ONBOARDING ---------- */
let OB = { step: 0, habits: {} };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center obart">🌷📖🖍️</div><div class="kicker center">a page a day for</div><h1 class="page-title center" style="font-size:56px">Tulip Days</h1><p class="sub center">Your one-page-a-day planner and journal.</p>
    <div class="two"><div><label class="f">Your name</label><input type="text" id="ob-name" value="${esc(s.name)}" placeholder="Mia"></div><div><label class="f">Week starts on</label><select id="ob-ws"><option value="1">Monday</option><option value="0" ${s.weekStart === 0 ? 'selected' : ''}>Sunday</option></select></div></div>${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="obh">What goes on your page?</h2><p class="sub">You can change this any time in Settings.</p><div class="secgrid">${SECTIONS.map(([k, l]) => `<label class="row"><input type="checkbox" class="ob-sec" data-k="${k}" ${SEC(k) ? 'checked' : ''}> ${l}</label>`).join('')}</div>`;
  if (st === 2) body = `<h2 class="obh">Pick a few habits</h2><p class="sub">Small things you want to do most days.</p><div class="libgrid">${HABIT_PICKS.map(([e, n]) => `<button class="${OB.habits[n] ? 'on' : ''}" data-act="obHab" data-n="${esc(n)}" data-e="${e}"><span>${e}</span>${esc(n)}</button>`).join('')}</div>`;
  if (st === 3) body = `<h2 class="obh">Pick your paper</h2>${themePicker(s.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 3 ? 'obNext' : 'obDone'}">${st < 3 ? 'Next' : 'Open my planner'}</button></div></div>`;
}
function obGrab() { const s = S.settings, n = $('#ob-name'); if (n) { s.name = n.value.trim(); s.weekStart = +$('#ob-ws').value; } $$('.ob-sec').forEach(c => s.sections[c.dataset.k] = c.checked); }
ACT.obHab = el => { OB.habits[el.dataset.n] = OB.habits[el.dataset.n] ? 0 : el.dataset.e; el.classList.toggle('on'); };
ACT.obNext = () => { obGrab(); OB.step++; renderOnboarding(); };
ACT.obBack = () => { obGrab(); OB.step--; renderOnboarding(); };
ACT.obDone = () => { obGrab(); for (const n in OB.habits) if (OB.habits[n] && !S.habits.some(h => h.name === n)) S.habits.push({ id: 'h' + uid(), name: n, emoji: OB.habits[n], color: PALETTE[S.habits.length % PALETTE.length], dow: [] }); S.onboarded = true; S.settings.lastOpen = today(); OB = { step: 0, habits: {} }; save(false); go('/home'); render(); setTimeout(() => tourModal(TOUR), 300); };
