/* Class Act — 2027 life + student planner. Variant layer on top of the planner engine:
   student dashboard, classes + weekly timetable, assignments tracker, exam countdown + topic checklist,
   grade + GPA calculator (weighted categories, "what do I need on the final"), study timer + hours per class, semester progress. */
'use strict';
APP.tagline = 'life + student planner';
window.V_NAV = [
  ['School', [['today', '🎓', 'Today'], ['classes', '🏫', 'Classes & schedule'], ['homework', '📚', 'Assignments'], ['exams', '📝', 'Exams'], ['grades', '💯', 'Grades & GPA'], ['study', '⏱️', 'Study timer']]],
  ['Life', [['week', '🗒️', 'Week'], ['month', '📆', 'Month'], ['year', '🗓️', 'Year'], ['tasks', '☑️', 'To-do'], ['habits', '🔁', 'Habits'], ['goals', '🎯', 'Goals'], ['budget', '💸', 'Student budget', 'budget'], ['meals', '🍲', 'Meals', 'meals'], ['fitness', '💪', 'Fitness', 'fitness'], ['journal', '✍️', 'Journal', 'journal']]],
  ['More', [['inbox', '🧠', 'Brain dump'], ['projects', '📁', 'Projects', 'projects'], ['vision', '🖼️', 'Vision board', 'vision'], ['wishes', '⭐', 'Wishes', 'wishes'], ['travel', '✈️', 'Travel', 'travel'], ['dates', '🎂', 'Important dates'], ['notes', '🗒️', 'Notes', 'notes']]],
  ['', [['search', '🔍', 'Search'], ['help', '💡', 'Guide'], ['settings', '⚙️', 'Settings']]]
];
window.V_BOTTOM = [['today', '🎓', 'Today'], ['homework', '📚', 'Due'], ['classes', '🏫', 'Classes'], ['grades', '💯', 'Grades']];
window.V_MODS = [['budget', 'Student budget'], ['meals', 'Meals'], ['fitness', 'Fitness'], ['journal', 'Journal'], ['projects', 'Projects'], ['vision', 'Vision board'], ['wishes', 'Wishes'], ['travel', 'Travel'], ['notes', 'Notes']];
window.V_BRAND = () => `<div class="brand"><div class="logo ca-logo">A+</div><div><b>Class Act</b><small>life + student planner</small></div></div>`;

const CA_COL = ['#ffb8c6', '#a8d8f0', '#c3e6a8', '#ffd59e', '#d4c1f5', '#9fe0d1', '#ffc2a3', '#f5b3e0', '#b9c7f7', '#e6e2a0'];
const CA_TYPES = ['Homework', 'Essay', 'Project', 'Lab', 'Reading', 'Quiz', 'Presentation', 'Other'];
const CA_LET = [[93, 'A', 4], [90, 'A-', 3.7], [87, 'B+', 3.3], [83, 'B', 3], [80, 'B-', 2.7], [77, 'C+', 2.3], [73, 'C', 2], [70, 'C-', 1.7], [67, 'D+', 1.3], [63, 'D', 1], [60, 'D-', .7], [0, 'F', 0]];
const CA_CONF = [['', '⚪', 'not started'], ['r', '🔴', 'lost'], ['y', '🟡', 'getting there'], ['g', '🟢', 'got it']];

const _caBaseState = defaultState;
defaultState = function () {
  const s = _caBaseState();
  s.settings.theme = 'strawberry';
  s.school = { term: { name: '', start: '', end: '' }, classes: [], hw: [], exams: [], study: [] };
  return s;
};
const caC = id => S.school.classes.find(c => c.id === id);
const caName = id => { const c = caC(id); return c ? c.name : 'No class'; };
const caColor = id => { const c = caC(id); return c ? c.color : 'var(--line)'; };
const caLetter = p => p === null ? ['—', null] : (CA_LET.find(x => p >= x[0]) || CA_LET.at(-1)).slice(1);
function caGrade(c) {
  const G = c.grades || []; if (!G.length) return null;
  const cats = c.cats || []; const pct = g => g.out ? g.score / g.out * 100 : 0;
  if (cats.length && cats.some(k => G.some(g => g.cat === k.id))) {
    let tot = 0, w = 0; cats.forEach(k => { const L = G.filter(g => g.cat === k.id && g.out); if (L.length) { tot += sum(L.map(g => g.score)) / sum(L.map(g => g.out)) * 100 * k.weight; w += Number(k.weight); } });
    return w ? tot / w : null;
  }
  const out = sum(G.map(g => g.out)); return out ? sum(G.map(g => g.score)) / out * 100 : null;
}
function caGPA() { let pts = 0, cr = 0; S.school.classes.forEach(c => { const p = caGrade(c); if (p === null) return; const cc = Number(c.credits) || 1; pts += caLetter(p)[1] * cc; cr += cc; }); return cr ? pts / cr : null; }
const caDue = d => { const n = daysBetween(today(), d); return n < 0 ? `${-n}d late` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n}d`; };
function caTerm() { const t = S.school.term; if (!t.start || !t.end) return null; const tot = daysBetween(t.start, t.end) + 1, gone = clamp(daysBetween(t.start, today()) + 1, 0, tot); return { pct: Math.round(gone / tot * 100), week: Math.max(1, Math.ceil(gone / 7)), weeks: Math.ceil(tot / 7), left: Math.max(0, daysBetween(today(), t.end)) }; }
const caSlotsOn = d => { const dow = parse(d).getDay(); const t = S.school.term; if (t.start && t.end && (d < t.start || d > t.end)) return []; return S.school.classes.flatMap(c => (c.slots || []).filter(s => Number(s.dow) === dow).map(s => ({ ...s, c }))).sort((a, b) => a.start.localeCompare(b.start)); };
const caClassOpts = () => [['', 'No class'], ...S.school.classes.map(c => [c.id, c.name])];

/* ---------- classes & timetable ---------- */
route('classes', () => {
  const C = S.school.classes; const t = caTerm(); const days = [1, 2, 3, 4, 5, 6, 0].filter(d => d < 6 && d > 0 || C.some(c => (c.slots || []).some(s => Number(s.dow) === d)));
  const all = C.flatMap(c => (c.slots || []).map(s => ({ ...s, c }))); const hs = all.length ? Math.min(...all.map(s => Number(s.start.slice(0, 2)))) : 8; const he = all.length ? Math.max(...all.map(s => Math.ceil(Number(s.end.slice(0, 2)) + Number(s.end.slice(3)) / 60))) : 16;
  const H = 46; const top = s => (Number(s.slice(0, 2)) + Number(s.slice(3)) / 60 - hs) * H;
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Classes & schedule</span></div><div class="sub">Add your classes once with their days and times. Your weekly timetable builds itself.</div></div>
    <div class="row"><button class="btn" data-act="caTerm">📅 ${S.school.term.name ? esc(S.school.term.name) : 'Set semester'}</button><button class="btn primary" data-act="caClassNew">＋ Class</button></div></div>
  ${t ? `<div class="card ca-term"><div class="spread"><b>${esc(S.school.term.name || 'Semester')}</b><span class="small">Week ${t.week} of ${t.weeks} · ${t.left} days left</span></div><div class="progress"><i style="width:${t.pct}%"></i></div></div>` : ''}
  <div class="card" style="margin-top:14px"><h3>Weekly timetable</h3>${all.length ? `<div class="ca-tt" style="--cols:${days.length}"><div class="ca-hrs">${[...Array(he - hs)].map((_, i) => `<div style="height:${H}px">${fmtTime(String(hs + i).padStart(2, '0') + ':00')}</div>`).join('')}</div>
    ${days.map(d => `<div class="ca-day"><div class="ca-dh">${DOW[d]}</div><div class="ca-dcol" style="height:${(he - hs) * H}px">${all.filter(s => Number(s.dow) === d).map(s => `<div class="ca-slot" data-act="caClassEdit" data-id="${s.c.id}" style="top:${top(s.start)}px;height:${Math.max(22, top(s.end) - top(s.start) - 2)}px;background:${s.c.color}"><b>${esc(s.c.name)}</b><span>${fmtTime(s.start)}${s.room || s.c.room ? ' · ' + esc(s.room || s.c.room) : ''}</span></div>`).join('')}</div></div>`).join('')}</div>` : emptyMsg('Add a class with its meeting times to see your timetable.')}</div>
  <div class="grid g3" style="margin-top:16px">${C.map(c => { const p = caGrade(c); const hw = S.school.hw.filter(h => h.classId === c.id && h.status !== 'done').length; return `<div class="card ca-class" style="--c:${c.color}" data-act="caClassEdit" data-id="${c.id}"><div class="spread"><b>${esc(c.name)}</b><span class="ca-let">${caLetter(p)[0]}</span></div>
    <div class="small muted">${[c.code, c.teacher, c.room].filter(Boolean).map(esc).join(' · ')}</div><div class="small" style="margin-top:6px">${(c.slots || []).map(s => `${DOW[s.dow]} ${fmtTime(s.start)}`).join(', ') || 'no times yet'}</div>
    <div class="small" style="margin-top:6px">📚 ${hw} open · ${c.credits || 0} credits${p !== null ? ' · ' + p.toFixed(1) + '%' : ''}</div></div>`; }).join('')}</div>`;
});
function caClassForm(c = {}) {
  const isNew = !c.id; let slots = (c.slots || []).map(s => ({ ...s }));
  const slotHTML = () => slots.map((s, i) => `<div class="row ca-srow"><select data-i="${i}" data-f="dow">${[1, 2, 3, 4, 5, 6, 0].map(d => `<option value="${d}" ${Number(s.dow) === d ? 'selected' : ''}>${DOW[d]}</option>`).join('')}</select><input type="time" data-i="${i}" data-f="start" value="${s.start}"><input type="time" data-i="${i}" data-f="end" value="${s.end}"><input type="text" data-i="${i}" data-f="room" value="${esc(s.room || '')}" placeholder="Room"><button type="button" class="iconbtn" data-x="rm" data-i="${i}" aria-label="Remove">✕</button></div>`).join('');
  const m = formModal(isNew ? 'New class' : 'Edit class', [
    { name: 'name', label: 'Class name', value: c.name, placeholder: 'e.g. Biology' }, { name: 'code', label: 'Course code', value: c.code, placeholder: 'e.g. BIO 101' },
    { name: 'teacher', label: 'Teacher / professor', value: c.teacher }, { name: 'room', label: 'Room', value: c.room }, { name: 'credits', label: 'Credits', type: 'number', min: 0, step: '0.5', value: c.credits ?? 3 }
  ], v => { if (!v.name) { toast('Give the class a name'); return false; }
    $$('.ca-srow [data-f]', m).forEach(i => { slots[i.dataset.i][i.dataset.f] = i.value; }); v.credits = Number(v.credits) || 0; v.color = $('[name=color]:checked', m) ? $('[name=color]:checked', m).value : (c.color || CA_COL[S.school.classes.length % CA_COL.length]);
    v.slots = slots.filter(s => s.start && s.end);
    if (isNew) S.school.classes.push({ id: uid(), cats: [], grades: [], ...v }); else Object.assign(c, v); save(); },
  { wide: true, del: isNew ? null : () => { S.school.classes = S.school.classes.filter(x => x !== c); save(); },
    extra: `<label class="f">Color</label><div class="ca-cols">${CA_COL.map((x, i) => `<label><input type="radio" name="color" value="${x}" ${(c.color || CA_COL[S.school.classes.length % CA_COL.length]) === x ? 'checked' : ''}><i style="background:${x}"></i></label>`).join('')}</div>
      <label class="f">Meeting times</label><div id="caSlots">${slotHTML()}</div><button type="button" class="btn sm" data-x="addslot">＋ Add a day & time</button>` });
  const box = $('#caSlots', m);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x !== 'addslot' && x.dataset.x !== 'rm') return; $$('.ca-srow [data-f]', m).forEach(i => { slots[i.dataset.i][i.dataset.f] = i.value; });
    if (x.dataset.x === 'addslot') { const l = slots.at(-1); slots.push({ dow: l ? (Number(l.dow) + 2) % 7 || 1 : 1, start: l ? l.start : '09:00', end: l ? l.end : '10:00', room: '' }); } else slots.splice(Number(x.dataset.i), 1); box.innerHTML = slotHTML(); });
}
Object.assign(ACT, {
  caClassNew: () => caClassForm(), caClassEdit: el => caClassForm(caC(el.dataset.id)),
  caTerm: () => formModal('Semester', [{ name: 'name', label: 'Name', value: S.school.term.name, placeholder: 'e.g. Spring 2027' }, { name: 'start', label: 'First day', type: 'date', value: S.school.term.start }, { name: 'end', label: 'Last day', type: 'date', value: S.school.term.end }], v => { S.school.term = v; save(); })
});

/* ---------- assignments ---------- */
function caHwRow(h, showClass = true) {
  const late = h.status !== 'done' && h.due && h.due < today();
  return `<div class="check ca-hw ${h.status === 'done' ? 'done' : ''}" style="--c:${caColor(h.classId)}"><input type="checkbox" ${h.status === 'done' ? 'checked' : ''} data-act="caHwTick" data-id="${h.id}" aria-label="Done">
    <div class="t" data-act="caHwEdit" data-id="${h.id}" style="cursor:pointer">${esc(h.title)} ${h.prio === 'high' ? '<span class="pill prio-high">!</span>' : ''}<div class="meta">${showClass ? `<span class="ca-dot"></span>${esc(caName(h.classId))} · ` : ''}${esc(h.type || 'Homework')}${h.due ? ` · <span class="${late ? 'ca-late' : ''}">${fmtDate(h.due, { weekday: 'short', month: 'short', day: 'numeric' })} (${caDue(h.due)})</span>` : ''}${h.status === 'doing' ? ' · 🔄 in progress' : ''}${h.grade ? ' · ' + esc(h.grade) : ''}</div></div>
    ${h.status === 'todo' ? `<button class="btn sm" data-act="caHwDoing" data-id="${h.id}">Start</button>` : ''}</div>`;
}
route('homework', (cls = 'all') => {
  const d = today(), w = ymd(addDays(parse(d), 7)); const H = S.school.hw.filter(h => cls === 'all' || h.classId === cls).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const open = H.filter(h => h.status !== 'done'); const groups = [['⚠️ Overdue', open.filter(h => h.due && h.due < d)], ['📌 Due this week', open.filter(h => h.due && h.due >= d && h.due <= w)], ['🗓️ Later', open.filter(h => !h.due || h.due > w)], ['✅ Done', H.filter(h => h.status === 'done').reverse().slice(0, 12)]];
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Assignments</span></div><div class="sub">Every assignment, essay, project and quiz in one list, sorted by due date.</div></div>
    <div class="row"><button class="btn primary" data-act="caHwNew">＋ Assignment</button></div></div>
  <div class="row ca-filter"><a class="btn sm ${cls === 'all' ? 'primary' : ''}" href="#/homework">All</a>${S.school.classes.map(c => `<a class="btn sm ${cls === c.id ? 'primary' : ''}" href="#/homework/${c.id}" style="--c:${c.color}"><span class="ca-dot"></span>${esc(c.name)}</a>`).join('')}</div>
  <div class="grid g2" style="margin-top:12px">${groups.map(([t, L]) => `<div class="card"><h3>${t} <span class="tag">${L.length}</span></h3>${L.map(h => caHwRow(h, cls === 'all')).join('') || emptyMsg(t.includes('Overdue') ? 'Nothing overdue. Nice!' : 'Nothing here.')}</div>`).join('')}</div>`;
});
function caHwForm(h = {}, cls) {
  const isNew = !h.id;
  formModal(isNew ? 'New assignment' : 'Edit assignment', [
    { name: 'title', label: 'Assignment', value: h.title, placeholder: 'e.g. Lab report 3' }, { name: 'classId', label: 'Class', type: 'select', value: h.classId ?? cls ?? '', options: caClassOpts() },
    { name: 'due', label: 'Due date', type: 'date', value: h.due ?? ymd(addDays(new Date(), 3)) }, { name: 'type', label: 'Type', type: 'select', value: h.type || 'Homework', options: CA_TYPES },
    { name: 'prio', label: 'Priority', type: 'select', value: h.prio || '', options: [['', 'Normal'], ['high', 'High']] }, { name: 'status', label: 'Status', type: 'select', value: h.status || 'todo', options: [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']] },
    { name: 'grade', label: 'Grade (when back)', value: h.grade, placeholder: 'e.g. 18/20' }, { name: 'notes', label: 'Notes', type: 'textarea', value: h.notes }
  ], v => { if (!v.title) { toast('Name the assignment'); return false; } if (isNew) S.school.hw.push({ id: uid(), ...v }); else Object.assign(h, v); save(); },
  { del: isNew ? null : () => { S.school.hw = S.school.hw.filter(x => x !== h); save(); } });
}
Object.assign(ACT, {
  caHwNew: el => caHwForm({}, el.dataset.c), caHwEdit: el => caHwForm(S.school.hw.find(x => x.id === el.dataset.id)),
  caHwTick: el => { const h = S.school.hw.find(x => x.id === el.dataset.id); h.status = h.status === 'done' ? 'todo' : 'done'; if (h.status === 'done') toast('Done! 🎉'); save(); },
  caHwDoing: el => { S.school.hw.find(x => x.id === el.dataset.id).status = 'doing'; save(); }
});
FORMS.caHwQuick = (f, q) => S.school.hw.push({ id: uid(), title: q, classId: f.dataset.c || '', due: ymd(addDays(new Date(), 1)), type: 'Homework', status: 'todo' });

/* ---------- exams ---------- */
route('exams', () => {
  const d = today(); const E = S.school.exams.slice().sort((a, b) => a.date.localeCompare(b.date)); const up = E.filter(e => e.date >= d), past = E.filter(e => e.date < d).reverse();
  const card = e => { const n = daysBetween(d, e.date); const T = e.topics || []; const g = T.filter(t => t.conf === 'g').length; const pct = T.length ? Math.round(g / T.length * 100) : 0;
    return `<div class="card ca-exam" style="--c:${caColor(e.classId)}"><div class="row" style="gap:14px;align-items:flex-start"><div class="ca-cd"><b>${n < 0 ? '✓' : n}</b><span>${n < 0 ? 'done' : n === 1 ? 'day' : 'days'}</span></div>
      <div style="flex:1;min-width:0"><div class="spread"><b data-act="caExamEdit" data-id="${e.id}" style="cursor:pointer">${esc(e.title)}</b><button class="iconbtn" data-act="caExamEdit" data-id="${e.id}" title="Edit">✎</button></div>
      <div class="small muted">${esc(caName(e.classId))} · ${fmtDate(e.date, { weekday: 'short', month: 'short', day: 'numeric' })}${e.time ? ' · ' + fmtTime(e.time) : ''}${e.room ? ' · ' + esc(e.room) : ''}${e.score ? ' · score ' + esc(e.score) : ''}</div>
      <div class="small" style="margin-top:6px">Ready: <b>${pct}%</b> of topics 🟢</div><div class="progress"><i style="width:${pct}%"></i></div></div></div>
      <div class="ca-topics">${T.map(t => `<div class="check"><button class="ca-conf" data-act="caConf" data-e="${e.id}" data-t="${t.id}" title="${(CA_CONF.find(c => c[0] === (t.conf || '')) || CA_CONF[0])[2]}">${(CA_CONF.find(c => c[0] === (t.conf || '')) || CA_CONF[0])[1]}</button><div class="t">${esc(t.text)}</div><button class="iconbtn" data-act="caTopicDel" data-e="${e.id}" data-t="${t.id}" title="Delete">✕</button></div>`).join('')}
      ${quickAdd('Add a topic to study…', 'caTopic', `data-e="${e.id}"`)}</div></div>`; };
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Exams</span></div><div class="sub">Countdowns for every test. List the topics and tap the dot to rate each one: 🔴 lost, 🟡 getting there, 🟢 got it.</div></div>
    <div class="row"><button class="btn primary" data-act="caExamNew">＋ Exam</button></div></div>
  <div class="grid g2">${up.map(card).join('') || `<div class="card">${emptyMsg('No upcoming exams. Add one to start a countdown.')}</div>`}</div>
  ${past.length ? `<h3 style="margin-top:20px">Past exams</h3><div class="grid g3">${past.map(e => `<div class="card small" data-act="caExamEdit" data-id="${e.id}" style="cursor:pointer;--c:${caColor(e.classId)}"><b>${esc(e.title)}</b><div class="muted">${esc(caName(e.classId))} · ${fmtDate(e.date)}${e.score ? ' · ' + esc(e.score) : ''}</div></div>`).join('')}</div>` : ''}`;
});
function caExamForm(e = {}) {
  const isNew = !e.id;
  formModal(isNew ? 'New exam' : 'Edit exam', [{ name: 'title', label: 'Exam', value: e.title, placeholder: 'e.g. Midterm' }, { name: 'classId', label: 'Class', type: 'select', value: e.classId || '', options: caClassOpts() }, { name: 'date', label: 'Date', type: 'date', value: e.date || ymd(addDays(new Date(), 14)) }, { name: 'time', label: 'Time', type: 'time', value: e.time }, { name: 'room', label: 'Room', value: e.room }, { name: 'score', label: 'Score (after)', value: e.score }],
    v => { if (!v.title || !v.date) { toast('Add a name and date'); return false; } if (isNew) S.school.exams.push({ id: uid(), topics: [], ...v }); else Object.assign(e, v); save(); }, { del: isNew ? null : () => { S.school.exams = S.school.exams.filter(x => x !== e); save(); } });
}
const caE = id => S.school.exams.find(x => x.id === id);
FORMS.caTopic = (f, q) => caE(f.dataset.e).topics.push({ id: uid(), text: q, conf: '' });
Object.assign(ACT, {
  caExamNew: () => caExamForm(), caExamEdit: el => caExamForm(caE(el.dataset.id)),
  caConf: el => { const t = caE(el.dataset.e).topics.find(x => x.id === el.dataset.t); const i = CA_CONF.findIndex(c => c[0] === (t.conf || '')); t.conf = CA_CONF[(i + 1) % CA_CONF.length][0]; save(); },
  caTopicDel: el => { const e = caE(el.dataset.e); e.topics = e.topics.filter(x => x.id !== el.dataset.t); save(); }
});

/* ---------- grades & GPA ---------- */
route('grades', (id) => {
  const C = S.school.classes; const gpa = caGPA(); const cur = caC(id) || C[0];
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Grades & GPA</span></div><div class="sub">Log scores, set category weights from your syllabus, and see your grade and GPA update.</div></div></div>
  <div class="grid g3"><div class="card ca-gpa"><div class="small muted">SEMESTER GPA</div><div class="ca-big">${gpa === null ? '—' : gpa.toFixed(2)}</div><div class="small muted">on a 4.0 scale · credit weighted</div></div>
    <div class="card" style="grid-column:span 2"><h3>All classes</h3>${C.map(c => { const p = caGrade(c); return `<a class="ca-grow" href="#/grades/${c.id}" style="--c:${c.color}"><span class="ca-dot"></span><b>${esc(c.name)}</b><span class="tr"><i style="width:${p === null ? 0 : Math.min(100, p)}%"></i></span><span>${p === null ? '—' : p.toFixed(1) + '%'}</span><span class="ca-let">${caLetter(p)[0]}</span></a>`; }).join('') || emptyMsg('Add classes first.')}</div></div>
  ${cur ? (() => { const p = caGrade(cur); const cats = cur.cats || []; const wsum = sum(cats.map(k => k.weight));
    return `<div class="grid g2" style="margin-top:16px"><div class="card" style="--c:${cur.color}"><h3><span class="ca-dot"></span>${esc(cur.name)} <span class="ca-let">${caLetter(p)[0]}</span><button class="btn sm" data-act="caGradeNew" data-c="${cur.id}">＋ Score</button></h3>
      ${(cur.grades || []).length ? `<div class="tblwrap"><table class="tbl"><tr><th>Item</th><th>Category</th><th style="text-align:right">Score</th></tr>${cur.grades.map(g => `<tr data-act="caGradeEdit" data-c="${cur.id}" data-id="${g.id}" style="cursor:pointer"><td>${esc(g.name)}</td><td>${esc((cats.find(k => k.id === g.cat) || {}).name || '—')}</td><td style="text-align:right">${g.score}/${g.out} <span class="muted small">${g.out ? Math.round(g.score / g.out * 100) : 0}%</span></td></tr>`).join('')}</table></div>` : emptyMsg('No scores yet.')}
      <div class="small" style="margin-top:10px">Current grade: <b>${p === null ? '—' : p.toFixed(1) + '%'}</b></div></div>
    <div class="grid" style="align-content:start"><div class="card"><h3>Category weights <span class="muted small">${wsum}%</span></h3>${cats.map(k => `<div class="check"><div class="t">${esc(k.name)}</div><input type="number" min="0" max="100" class="ca-w" value="${k.weight}" data-change="caW" data-c="${cur.id}" data-id="${k.id}" aria-label="Weight">%<button class="iconbtn" data-act="caCatDel" data-c="${cur.id}" data-id="${k.id}" title="Delete">✕</button></div>`).join('') || emptyMsg('No categories: every point counts the same.')}
      ${quickAdd('Add a category (e.g. Exams 40)…', 'caCat', `data-c="${cur.id}"`)}${wsum && wsum !== 100 ? `<div class="small ca-late">Weights add up to ${wsum}%. Most syllabi use 100%.</div>` : ''}</div>
      <div class="card ca-need"><h3>🎯 What do I need on the final?</h3><div class="row"><label class="small">I want<input type="number" id="caTarget" value="${cur.target || 90}" min="0" max="100" data-change="caNeed" data-c="${cur.id}">%</label><label class="small">Final is worth<input type="number" id="caFw" value="${cur.finalW || 30}" min="1" max="100" data-change="caNeed" data-c="${cur.id}">%</label></div>
        <div class="ca-needout">${p === null ? 'Add a score first.' : (() => { const w = (cur.finalW || 30) / 100, need = ((cur.target || 90) - p * (1 - w)) / w; return need <= 0 ? 'You already have it, even with a 0 on the final 🎉' : need > 100 ? `You’d need <b>${need.toFixed(1)}%</b>. Ask about extra credit 💪` : `You need <b>${need.toFixed(1)}%</b> on the final.`; })()}</div></div></div></div>`; })() : ''}`;
});
function caGradeForm(c, g = {}) {
  const isNew = !g.id;
  formModal(isNew ? 'Add score' : 'Edit score', [{ name: 'name', label: 'Item', value: g.name, placeholder: 'e.g. Quiz 2' }, { name: 'cat', label: 'Category', type: 'select', value: g.cat || '', options: [['', '—'], ...(c.cats || []).map(k => [k.id, k.name])] }, { name: 'score', label: 'Points earned', type: 'number', step: '0.5', min: 0, value: g.score }, { name: 'out', label: 'Out of', type: 'number', step: '0.5', min: 0, value: g.out ?? 100 }],
    v => { if (!v.name || v.score === '' || !(Number(v.out) > 0)) { toast('Add a name, score and total'); return false; } v.score = Number(v.score); v.out = Number(v.out); c.grades = c.grades || []; if (isNew) c.grades.push({ id: uid(), ...v }); else Object.assign(g, v); save(); },
    { del: isNew ? null : () => { c.grades = c.grades.filter(x => x !== g); save(); } });
}
FORMS.caCat = (f, q) => { const m = q.match(/^(.*?)\s*(\d+)\s*%?$/); const c = caC(f.dataset.c); c.cats = c.cats || []; c.cats.push({ id: uid(), name: m ? m[1] || q : q, weight: m ? Number(m[2]) : 0 }); };
CHANGE.caW = el => { const k = caC(el.dataset.c).cats.find(x => x.id === el.dataset.id); k.weight = Number(el.value) || 0; save(); };
CHANGE.caNeed = el => { const c = caC(el.dataset.c); c.target = Number($('#caTarget').value) || 0; c.finalW = clamp(Number($('#caFw').value) || 30, 1, 100); save(); };
Object.assign(ACT, {
  caGradeNew: el => caGradeForm(caC(el.dataset.c)), caGradeEdit: el => { const c = caC(el.dataset.c); caGradeForm(c, c.grades.find(x => x.id === el.dataset.id)); },
  caCatDel: el => { const c = caC(el.dataset.c); c.cats = c.cats.filter(x => x.id !== el.dataset.id); c.grades.forEach(g => { if (g.cat === el.dataset.id) g.cat = ''; }); save(); }
});

/* ---------- study timer ---------- */
const CAW = (() => { try { return JSON.parse(localStorage.getItem('ca_sw') || 'null') || { start: 0, classId: '' }; } catch { return { start: 0, classId: '' }; } })();
const caSwSave = () => localStorage.setItem('ca_sw', JSON.stringify(CAW));
const caEl = () => CAW.start ? Math.floor((Date.now() - CAW.start) / 1000) : 0;
const caClk = s => `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
setInterval(() => { if (CAW.start) $$('[data-caclock]').forEach(e => e.textContent = caClk(caEl())); }, 500);
route('study', () => {
  const d = today(); const wd = weekDays(new Date()).map(ymd); const W = S.school.study.filter(s => wd.includes(s.d));
  const by = {}; W.forEach(s => by[s.classId] = (by[s.classId] || 0) + s.mins); const mx = Math.max(60, ...Object.values(by));
  const daily = wd.map(x => sum(S.school.study.filter(s => s.d === x).map(s => s.mins))); const dm = Math.max(60, ...daily);
  const tday = S.school.study.filter(s => s.d === d);
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Study timer</span></div><div class="sub">Pick a class, press start, and see where your study hours go each week.</div></div></div>
  <div class="grid g2"><div class="card ca-sw"><select data-change="caSwClass" ${CAW.start ? 'disabled' : ''} aria-label="Class">${caClassOpts().map(([v, l]) => `<option value="${v}" ${CAW.classId === v ? 'selected' : ''}>${v ? esc(l) : 'General study'}</option>`).join('')}</select>
    <div class="ca-clock" data-caclock>${caClk(caEl())}</div>
    <div class="row" style="justify-content:center">${CAW.start ? `<button class="btn primary big" data-act="caSwStop">Stop & save</button><button class="btn" data-act="caSwCancel">Cancel</button>` : `<button class="btn primary big" data-act="caSwStart">Start studying</button>`}</div>
    <div class="row small" style="justify-content:center;margin-top:12px;flex-wrap:wrap">Forgot the timer? <button class="btn sm" data-act="caLog">＋ Log time</button></div>
    ${tday.length ? `<div style="margin-top:12px;text-align:left">${tday.map(s => `<div class="check" style="--c:${caColor(s.classId)}"><span class="ca-dot"></span><div class="t">${esc(s.classId ? caName(s.classId) : 'General study')}<div class="meta">${s.mins} min</div></div><button class="iconbtn" data-act="caSDel" data-id="${s.id}" title="Delete">✕</button></div>`).join('')}</div>` : ''}</div>
  <div class="grid" style="align-content:start"><div class="card"><h3>This week <span class="tag">${(sum(W.map(s => s.mins)) / 60).toFixed(1)}h</span></h3><div class="ca-week">${wd.map((x, i) => `<div><i style="height:${Math.round(daily[i] / dm * 100)}%"></i><span>${DOW[parse(x).getDay()][0]}</span></div>`).join('')}</div></div>
    <div class="card"><h3>By class</h3>${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="bar" style="--c:${caColor(k)}"><span class="lab">${esc(k ? caName(k) : 'General')}</span><span class="tr"><i style="width:${Math.round(v / mx * 100)}%;background:${k ? caColor(k) : 'var(--accent)'}"></i></span><b class="small">${(v / 60).toFixed(1)}h</b></div>`).join('') || emptyMsg('No study time this week yet.')}</div></div></div>`;
});
CHANGE.caSwClass = el => { CAW.classId = el.value; caSwSave(); };
Object.assign(ACT, {
  caSwStart: () => { CAW.classId = ($('[data-change=caSwClass]') || {}).value || CAW.classId || ''; CAW.start = Date.now(); caSwSave(); render(); },
  caSwStop: () => { const mins = Math.max(1, Math.round(caEl() / 60)); S.school.study.push({ id: uid(), classId: CAW.classId, d: today(), mins, at: Date.now() }); CAW.start = 0; caSwSave(); save(); toast(`Saved ${mins} min of study 📚`); },
  caSwCancel: () => { CAW.start = 0; caSwSave(); render(); },
  caLog: () => formModal('Log study time', [{ name: 'classId', label: 'Class', type: 'select', value: CAW.classId, options: caClassOpts() }, { name: 'mins', label: 'Minutes', type: 'number', min: 1, value: 30 }, { name: 'd', label: 'Date', type: 'date', value: today() }], v => { if (!(Number(v.mins) > 0)) return false; S.school.study.push({ id: uid(), classId: v.classId, d: v.d || today(), mins: Number(v.mins), at: Date.now() }); save(); }),
  caSDel: el => { S.school.study = S.school.study.filter(x => x.id !== el.dataset.id); save(); }
});

/* ---------- today ---------- */
route('today', () => {
  const d = today(), dd = dayData(d); const hr = new Date().getHours(); const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const cls = caSlotsOn(d); const nowT = `${String(hr).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
  const due = S.school.hw.filter(h => h.status !== 'done' && h.due && h.due <= ymd(addDays(parse(d), 7))).sort((a, b) => a.due.localeCompare(b.due));
  const ex = S.school.exams.filter(e => e.date >= d).sort((a, b) => a.date.localeCompare(b.date)); const t = caTerm(); const gpa = caGPA();
  const tasks = S.tasks.filter(x => x.date === d).sort(taskSort); const st = sum(S.school.study.filter(s => s.d === d).map(s => s.mins));
  const sched = itemsOn(d).filter(i => ['event', 'date', 'bill', 'hol'].includes(i.kind));
  return `<div class="ca-hero"><div><div class="ca-script">you’ve got this</div><div class="page-title">${hello}${S.settings.name ? ', ' + esc(S.settings.name) : ''} ✏️</div><div class="sub">${fmtLong(d)}${t ? ` · ${esc(S.school.term.name || 'Semester')} week ${t.week} of ${t.weeks}` : ''}</div></div>
    <div class="row noprint"><button class="btn" data-act="caHwNew">＋ Assignment</button><button class="btn" data-act="caExamNew">＋ Exam</button><button class="btn primary" data-act="newTask" data-date="${d}">＋ To-do</button></div></div>
  ${t ? `<div class="ca-termbar"><span>${t.pct}% of the semester done</span><div class="progress"><i style="width:${t.pct}%"></i></div><span>${t.left} days left</span></div>` : ''}
  <div class="grid g3">
    <div class="card"><h3>🏫 Today’s classes <a class="small muted" href="#/classes">schedule →</a></h3>${cls.map(s => `<div class="ca-cls ${s.end < nowT ? 'past' : s.start <= nowT ? 'now' : ''}" style="--c:${s.c.color}"><span>${fmtTime(s.start)}<br><small>${fmtTime(s.end)}</small></span><div><b>${esc(s.c.name)}</b><div class="small muted">${esc(s.room || s.c.room || '')}${s.start <= nowT && s.end >= nowT ? ' · now' : ''}</div></div></div>`).join('') || emptyMsg(new Date().getDay() % 6 ? 'No classes today.' : 'Weekend! No classes 🎉')}</div>
    <div class="card" style="grid-column:span 2"><h3>📚 Due soon <a class="small muted" href="#/homework">all →</a></h3>${due.slice(0, 7).map(h => caHwRow(h)).join('') || emptyMsg('Nothing due this week 🎉')}${quickAdd('Quick add homework (due tomorrow)…', 'caHwQuick')}</div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card ca-next">${ex[0] ? `<div class="small muted">NEXT EXAM</div><div class="row" style="gap:12px;align-items:center;margin-top:6px"><div class="ca-cd" style="--c:${caColor(ex[0].classId)}"><b>${daysBetween(d, ex[0].date)}</b><span>days</span></div><div><b>${esc(ex[0].title)}</b><div class="small muted">${esc(caName(ex[0].classId))} · ${fmtDate(ex[0].date, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
      <div class="small">${(ex[0].topics || []).filter(x => x.conf === 'g').length}/${(ex[0].topics || []).length} topics 🟢</div></div></div>${ex.slice(1, 3).map(e => `<div class="small" style="margin-top:8px">📝 ${esc(e.title)} · ${esc(caName(e.classId))} · in ${daysBetween(d, e.date)}d</div>`).join('')}<a class="small muted" href="#/exams" style="display:block;margin-top:8px">exams →</a>` : `<div class="small muted">NEXT EXAM</div>${emptyMsg('No exams coming up.')}`}</div>
    <div class="card ca-gpa"><div class="small muted">GPA</div><div class="ca-big">${gpa === null ? '—' : gpa.toFixed(2)}</div><div class="ca-minis">${S.school.classes.slice(0, 6).map(c => `<span style="--c:${c.color}">${esc(c.name.split(' ')[0])} <b>${caLetter(caGrade(c))[0]}</b></span>`).join('')}</div><a class="small muted" href="#/grades">grades →</a></div>
    <div class="card"><h3>⏱️ Study today <a class="small muted" href="#/study">timer →</a></h3><div class="ca-big" style="font-size:40px">${(st / 60).toFixed(1)}h</div>${CAW.start ? `<div class="small">Studying ${esc(CAW.classId ? caName(CAW.classId) : '')} · <b data-caclock>${caClk(caEl())}</b></div><button class="btn sm" data-act="caSwStop">Stop & save</button>` : `<button class="btn sm primary" data-act="caSwStart">Start studying</button>`}</div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card" style="grid-column:span 2"><h3>Top 3</h3>${[0, 1, 2].map(i => `<div class="check ${dd.top3done[i] ? 'done' : ''}"><input type="checkbox" ${dd.top3done[i] ? 'checked' : ''} data-act="top3done" data-d="${d}" data-i="${i}" aria-label="Done"><input class="t" type="text" data-fid="top3-${i}" data-in="top3" data-d="${d}" data-i="${i}" value="${esc(dd.top3[i])}" placeholder="Priority ${i + 1}" style="border:none;background:transparent;padding:0;font-weight:700"></div>`).join('')}
      <h3 style="margin-top:12px">Life to-do <span class="tag">${tasks.filter(x => x.done).length}/${tasks.length}</span></h3>${tasks.map(x => taskRow(x)).join('') || emptyMsg('Nothing else today.')}${quickAdd('Add a to-do…', 'addTaskDate', `data-date="${d}"`)}</div>
    <div class="grid" style="align-content:start"><div class="card"><h3>Schedule</h3>${sched.map(i => `<div class="check"><span style="width:54px" class="small muted">${i.time ? fmtTime(i.time) : 'all day'}</span><div class="t">${esc(i.title)}</div></div>`).join('') || emptyMsg('No events.')}</div>
      <div class="card"><h3>Water <span class="muted small">${dd.water}/${S.settings.waterGoal}</span></h3>${waterPicker(d, dd)}<h3 style="margin-top:12px">Mood</h3>${moodPicker(d, dd)}</div></div>
  </div>`;
});
/* exams + homework show on the planner calendars */
const _caItems = itemsOn;
itemsOn = function (d) { const L = _caItems(d); S.school.hw.filter(h => h.due === d && h.status !== 'done').forEach(h => L.push({ kind: 'school', title: '📚 ' + h.title, id: h.id })); S.school.exams.filter(e => e.date === d).forEach(e => L.push({ kind: 'school', title: '📝 ' + e.title, time: e.time, id: e.id })); return L; };

/* ---------- themes, help ---------- */
themePicker = function (cur) { const T = [['strawberry', 'Strawberry milk', ['#ffd1dc', '#ffb8c6', '#fff0f3', '#a8d8f0', '#ff8fa8']], ['blueberry', 'Blueberry', ['#d6e6ff', '#a8c8f5', '#f0f6ff', '#ffd59e', '#5b8ee6']], ['matcha', 'Matcha latte', ['#dcefd0', '#bfe0a8', '#f3faee', '#f5dcb0', '#6aa84f']], ['midnight', 'Midnight study', ['#1d2238', '#2a3150', '#ffb8c6', '#a8d8f0', '#ffd59e']]]; return `<div class="palette">${T.map(([k, l, c]) => `<label><input type="radio" name="theme" value="${k}" ${cur === k ? 'checked' : ''} data-in="setting" data-k="theme"><span class="swatches">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${l}</label>`).join('')}</div>`; };
route('help', () => `<div class="page-head"><div class="page-title"><span class="tape">Guide</span></div></div><div class="grid g2">
  ${[['🎓 Today', 'Today’s classes (with the one happening now highlighted), homework due this week, your next exam countdown, GPA, study time, top 3, life to-dos, water and mood.'],
    ['🏫 Classes & schedule', 'Add each class with a color, teacher, room, credits and its days and times. The weekly timetable builds itself. Set your semester dates to see “week 3 of 15”.'],
    ['📚 Assignments', 'Add homework, essays, projects, labs and quizzes with a due date. They are grouped into overdue, this week and later, and they also show on your week and month calendars. Filter by class.'],
    ['📝 Exams', 'Add an exam to get a countdown. List the topics and tap the dot to rate each: 🔴 lost, 🟡 getting there, 🟢 got it. The readiness bar shows how prepared you are.'],
    ['💯 Grades & GPA', 'Log scores for each class. Add categories with weights from your syllabus (type “Exams 40”). See your percent, letter grade, credit-weighted GPA, and what you need on the final.'],
    ['⏱️ Study timer', 'Pick a class and press start. When you stop, the time is saved. See study hours per day and per class each week. Forgot to start it? Log time by hand.'],
    ['🌿 Life side', 'Week, month and year planner, to-dos, habits, goals, student budget, meals, fitness, journal and more. Turn sections on or off in Settings.'],
    ['☁️ Sync', 'Sign in on your phone, laptop and tablet with the same account. Everything syncs automatically and works offline.'],
    ['🎨 Themes', 'Strawberry milk, Blueberry, Matcha latte and Midnight study. Change it in Settings.']].map(([t, b]) => `<div class="card"><h3>${t}</h3><p class="small">${b}</p></div>`).join('')}</div>`);

/* ---------- demo ---------- */
const _caSeed = seedDemo;
seedDemo = function () {
  _caSeed(); const s = S; s.settings.name = 'Lily'; s.settings.theme = 'strawberry';
  const base = today(); const D = n => ymd(addDays(parse(base), n));
  s.school.term = { name: 'Spring 2027', start: D(-17), end: D(88) };
  const mk = (name, code, teacher, room, ci, credits, slots, cats, grades) => { const c = { id: uid(), name, code, teacher, room, color: CA_COL[ci], credits, slots: slots.map(([dow, start, end]) => ({ dow, start, end, room: '' })), cats: cats.map(([n, w]) => ({ id: uid(), name: n, weight: w })), grades: [] };
    c.grades = grades.map(([n, ki, sc, out]) => ({ id: uid(), name: n, cat: c.cats[ki] ? c.cats[ki].id : '', score: sc, out })); return c; };
  s.school.classes = [
    mk('Biology', 'BIO 110', 'Dr. Patel', 'Sci 204', 2, 4, [[1, '09:00', '10:15'], [3, '09:00', '10:15'], [4, '13:00', '15:00']], [['Exams', 50], ['Labs', 30], ['Homework', 20]], [['Lab 1', 1, 18, 20], ['Lab 2', 1, 19, 20], ['HW 1', 2, 10, 10], ['Quiz 1', 0, 41, 50]]),
    mk('Psychology', 'PSY 101', 'Prof. Kim', 'Hall 12', 0, 3, [[2, '10:30', '11:45'], [4, '10:30', '11:45']], [['Exams', 60], ['Papers', 40]], [['Reflection paper', 1, 92, 100], ['Quiz 1', 0, 88, 100]]),
    mk('Calculus I', 'MATH 151', 'Dr. Lopez', 'Math 3', 1, 4, [[1, '11:00', '11:50'], [3, '11:00', '11:50'], [5, '11:00', '11:50']], [['Exams', 60], ['Homework', 25], ['Quizzes', 15]], [['HW 1', 1, 9, 10], ['HW 2', 1, 7, 10], ['Quiz 1', 2, 16, 20]]),
    mk('English Comp', 'ENG 102', 'Ms. Grant', 'Lib 1', 4, 3, [[2, '14:00', '15:15'], [4, '15:30', '16:45']], [], [['Essay 1 draft', -1, 45, 50]]),
    mk('Spanish II', 'SPAN 102', 'Sr. Ruiz', 'Lang 7', 3, 3, [[1, '14:00', '14:50'], [3, '14:00', '14:50'], [5, '09:00', '09:50']], [], [['Vocab quiz', -1, 19, 20], ['Oral check', -1, 9, 10]])];
  const C = s.school.classes.map(c => c.id);
  s.school.hw = [['Lab report: enzymes', 0, 1, 'Lab', 'doing', 'high'], ['Problem set 3', 2, 0, 'Homework', 'todo', ''], ['Read ch. 4 + notes', 1, 2, 'Reading', 'todo', ''], ['Argument essay outline', 3, 3, 'Essay', 'todo', 'high'], ['Workbook p. 40-42', 4, 1, 'Homework', 'todo', ''], ['Group project slides', 1, 6, 'Presentation', 'todo', ''], ['Discussion post', 1, -1, 'Homework', 'todo', ''], ['Problem set 2', 2, -3, 'Homework', 'done', ''], ['Vocab list 3', 4, -2, 'Homework', 'done', ''], ['Research paper', 3, 20, 'Essay', 'todo', '']]
    .map(([title, ci, n, type, status, prio]) => ({ id: uid(), title, classId: C[ci], due: D(n), type, status, prio }));
  s.school.exams = [{ id: uid(), title: 'Calc Quiz 2', classId: C[2], date: D(5), time: '11:00', room: 'Math 3', topics: [['Limits', 'g'], ['Continuity', 'g'], ['Derivative rules', 'y'], ['Chain rule', 'r']].map(([text, conf]) => ({ id: uid(), text, conf })) },
    { id: uid(), title: 'Biology Midterm', classId: C[0], date: D(12), time: '09:00', room: 'Sci 204', topics: [['Cell structure', 'g'], ['Membranes', 'y'], ['Enzymes', 'y'], ['Cellular respiration', 'r'], ['Photosynthesis', '']].map(([text, conf]) => ({ id: uid(), text, conf })) },
    { id: uid(), title: 'Psych Exam 1', classId: C[1], date: D(19), topics: [['Research methods', 'y'], ['Brain + behavior', '']].map(([text, conf]) => ({ id: uid(), text, conf })) }];
  s.school.classes[0].target = 90; s.school.classes[0].finalW = 30;
  for (let k = 0; k < 7; k++) [[0, 50], [2, 40], [1, 30], [4, 25], [3, 35]].forEach(([ci, m], j) => { if ((k + j) % 3 === 2) return; s.school.study.push({ id: uid(), classId: C[ci], d: D(-k), mins: m + ((k * 7 + j * 5) % 25), at: Date.now() - k * 864e5 }); });
  s.school.study = s.school.study.filter(x => x.d !== D(0)); s.school.study.push({ id: uid(), classId: C[2], d: D(0), mins: 45, at: Date.now() - 2 * 3600e3 });
  s.tasks = [{ id: uid(), title: 'Laundry', date: D(0), done: false }, { id: uid(), title: 'Call financial aid office', date: D(0), priority: 'high', done: false }, { id: uid(), title: 'Gym with Maya', date: D(0), time: '18:00', done: true }, { id: uid(), title: 'Buy notebook + highlighters', date: D(1), done: false }];
  s.events = [{ id: uid(), title: 'Study group (Bio)', date: D(0), time: '19:00', color: '#c3e6a8' }, { id: uid(), title: 'Shift at the café', date: D(1), time: '16:00', repeat: 'weekly', color: '#ffd59e' }, { id: uid(), title: 'Club meeting', date: D(2), time: '17:30', color: '#d4c1f5' }];
  s.budget.categories = ['Rent', 'Groceries', 'Textbooks', 'Transport', 'Phone', 'Eating out', 'Fun', 'Savings', 'Other'];
  const t = dayData(D(0)); t.top3 = ['Finish enzyme lab report', 'Problem set 3', 'Call financial aid office']; t.top3done = [false, false, false]; t.water = 5; t.mood = '🙂';
};
