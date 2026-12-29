/* Brain Bloom — ADHD life planner for women. Variant layer on top of the planner engine:
   energy check-in + energy-matched tasks, tiny steps, time estimates (time-blindness check), focus timer,
   routines with minutes, dopamine menu, wins jar, meds + daily check-in, brain dump. */
'use strict';
APP.tagline = 'ADHD life planner';
window.V_NAV = [
  ['Focus', [['today', '🌸', 'Today'], ['inbox', '🧠', 'Brain dump'], ['focus', '⏳', 'Focus timer'], ['routines', '🪥', 'Routines'], ['dopamine', '🍭', 'Dopamine menu'], ['wins', '🏆', 'Wins jar'], ['checkin', '💊', 'Meds & check-in']]],
  ['Plan', [['week', '🗒️', 'Week'], ['month', '📆', 'Month'], ['year', '🗓️', 'Year'], ['tasks', '☑️', 'Tasks'], ['habits', '🔁', 'Habits'], ['goals', '🎯', 'Goals'], ['projects', '📁', 'Projects', 'projects']]],
  ['Life', [['budget', '💸', 'Budget', 'budget'], ['meals', '🍲', 'Meals', 'meals'], ['fitness', '💪', 'Fitness', 'fitness'], ['journal', '✍️', 'Journal', 'journal'], ['vision', '🖼️', 'Vision board', 'vision'], ['wishes', '⭐', 'Wishes', 'wishes'], ['travel', '✈️', 'Travel', 'travel'], ['dates', '🎂', 'Important dates'], ['notes', '🗒️', 'Notes', 'notes']]],
  ['', [['search', '🔍', 'Search'], ['help', '💡', 'Guide'], ['settings', '⚙️', 'Settings']]]
];
window.V_BOTTOM = [['today', '🌸', 'Today'], ['inbox', '🧠', 'Dump'], ['focus', '⏳', 'Focus'], ['tasks', '☑️', 'Tasks']];
window.V_MODS = [['projects', 'Projects'], ['budget', 'Budget'], ['meals', 'Meals'], ['fitness', 'Fitness'], ['journal', 'Journal'], ['vision', 'Vision board'], ['wishes', 'Wishes'], ['travel', 'Travel'], ['notes', 'Notes']];
window.V_BRAND = () => `<div class="brand"><div class="logo bb-logo">🧠</div><div><b>Brain Bloom</b><small>ADHD life planner</small></div></div>`;

const BB_AM = [['💊', 'Meds + water', 2], ['🪥', 'Teeth + face', 5], ['👗', 'Get dressed (outfit is ready)', 5], ['🥣', 'Breakfast with protein', 10], ['🔑', 'Keys, phone, wallet check', 2], ['📋', 'Look at today’s ONE thing', 1]];
const BB_PM = [['🧺', '10 min reset of one room', 10], ['👗', 'Lay out tomorrow’s outfit', 3], ['🔌', 'Charge phone outside the bedroom', 1], ['🧴', 'Skincare', 5], ['🧠', 'Brain dump before bed', 5], ['📖', 'Read in bed', 15]];
const BB_MENU = [['starter', 'Dance to one song'], ['starter', 'Step outside for 2 minutes'], ['starter', 'Cold water on my face'], ['starter', 'Stretch for 5 minutes'], ['starter', 'Text a friend a meme'],
  ['main', 'Go for a walk with a podcast'], ['main', 'Bake something easy'], ['main', 'Gym or a dance class'], ['main', 'Coffee shop + journal'], ['main', 'Craft or paint for an hour'],
  ['side', 'Music I love'], ['side', 'Body double on a video call'], ['side', 'Fancy drink while I work'], ['side', 'Fidget toy'], ['side', 'Candle + cozy lighting'],
  ['dessert', 'Scroll for 10 minutes (timer on)'], ['dessert', 'One episode of my show'], ['dessert', 'Online window shopping (no buying)'], ['dessert', 'A sweet treat']];
const BB_CATS = { starter: ['🥨', 'Starters', 'quick 2 to 10 minute boosts'], main: ['🍝', 'Mains', 'bigger things that really fill you up'], side: ['🍟', 'Sides', 'pair these with boring tasks'], dessert: ['🍰', 'Desserts', 'nice, but set a timer'] };
const BB_EN = { low: ['🪫', 'Low', 'Low battery day. Pick tiny, easy wins and be kind to yourself.'], med: ['🔋', 'Okay', 'Steady energy. Do your ONE thing first, then the rest.'], high: ['⚡', 'High', 'Spicy energy! Tackle the hard or boring task now.'] };
const BB_AFF = ['Done is better than perfect.', 'My brain is not broken, it is wired differently.', 'Small steps still move me forward.', 'I can start messy.', 'Rest is productive too.', 'I don’t have to do it all today.', 'One thing at a time is enough.', 'I am allowed to ask for help.', 'Progress, not perfection.', 'Future me will thank me for 5 minutes now.'];

const _bbBaseState = defaultState;
defaultState = function () {
  const s = _bbBaseState();
  s.settings.theme = 'sorbet';
  s.settings.focusLen = 25; s.settings.dayHours = 6;
  s.bb = { energy: {}, check: {}, sessions: [], wins: {}, meds: [], medLog: {}, menuLog: {},
    am: BB_AM.map(([icon, text, mins]) => ({ id: uid(), icon, text, mins })), pm: BB_PM.map(([icon, text, mins]) => ({ id: uid(), icon, text, mins })), rlog: {},
    menu: BB_MENU.map(([cat, text]) => ({ id: uid(), cat, text })) };
  return s;
};
const bbAff = d => BB_AFF[dayHash(d) % BB_AFF.length];
const bbMins = m => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m}m`;

/* ---------- tasks: energy, time estimate, tiny steps ---------- */
taskForm = function (t = {}) {
  const isNew = !t.id;
  formModal(isNew ? 'New task' : 'Edit task', [
    { name: 'title', label: 'Task', value: t.title, placeholder: 'What needs doing?' },
    { name: 'date', label: 'Date (leave empty for someday)', type: 'date', value: t.date ?? today() },
    { name: 'time', label: 'Time (optional)', type: 'time', value: t.time },
    { name: 'energy', label: 'Energy it needs', type: 'select', value: t.energy || '', options: [['', 'Any'], ['low', '🪫 Low'], ['med', '🔋 Medium'], ['high', '⚡ High']] },
    { name: 'mins', label: 'How long will it take? (minutes, guess x1.5)', type: 'number', min: 0, value: t.mins },
    { name: 'priority', label: 'Priority', type: 'select', value: t.priority || '', options: [['', 'None'], ['high', 'High'], ['med', 'Medium'], ['low', 'Low']] },
    { name: 'repeat', label: 'Repeat', type: 'select', value: t.repeat || 'none', options: [['none', 'Does not repeat'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']] },
    { name: 'projectId', label: 'Project', type: 'select', value: t.projectId || '', options: [['', '—'], ...S.projects.map(p => [p.id, p.name])] },
    { name: 'goalId', label: 'Goal', type: 'select', value: t.goalId || '', options: [['', '—'], ...S.goals.map(g => [g.id, g.title])] },
    { name: 'notes', label: 'Notes', type: 'textarea', value: t.notes },
    { name: 'remind', label: 'Remind me at this time (needs a date & time)', type: 'checkbox', value: t.remind }
  ], d => {
    if (!d.title) { toast('Give your task a name'); return false; }
    d.mins = Number(d.mins) || 0;
    if (isNew) S.tasks.push({ id: uid(), done: false, created: Date.now(), steps: [], ...d }); else Object.assign(t, d);
    if (d.remind) askNotify();
    save();
  }, { del: isNew ? null : () => { S.tasks = S.tasks.filter(x => x !== t); save(); }, extra: !isNew && t.date ? `<div class="row small" style="margin-top:10px"><a class="btn sm" target="_blank" rel="noopener" href="${gcalLink({ title: t.title, date: t.date, time: t.time, desc: t.notes })}">Add to Google Calendar</a></div>` : '' });
};
function bbTask(t) {
  const st = t.steps || []; const sd = st.filter(x => x.done).length;
  return `<div class="bb-task ${t.done ? 'done' : ''}"><div class="check ${t.done ? 'done' : ''}"><input type="checkbox" ${t.done ? 'checked' : ''} data-act="toggleTask" data-id="${t.id}" aria-label="Done">
    <div class="t" data-act="editTask" data-id="${t.id}" style="cursor:pointer">${esc(t.title)}<div class="meta">${t.energy ? `<span class="bb-en ${t.energy}">${BB_EN[t.energy][0]} ${BB_EN[t.energy][1]}</span>` : ''}${t.mins ? `<span class="bb-min">⏱ ${bbMins(t.mins)}</span>` : ''}${t.time ? `<span>${fmtTime(t.time)}</span>` : ''}${st.length ? `<span>✂ ${sd}/${st.length} steps</span>` : ''}</div></div>
    <button class="btn sm bb-tiny" data-act="bbSteps" data-id="${t.id}" title="Break it into tiny steps">✂ Tiny steps</button><button class="iconbtn" data-act="bbFocusTask" data-id="${t.id}" title="Focus on this">⏳</button></div>
    ${st.length && !t.done ? `<div class="bb-steps">${st.map(x => `<label class="${x.done ? 'done' : ''}"><input type="checkbox" ${x.done ? 'checked' : ''} data-act="bbStepTick" data-t="${t.id}" data-s="${x.id}"> ${esc(x.text)}</label>`).join('')}</div>` : ''}</div>`;
}
function bbStepsModal(t) {
  t.steps = t.steps || [];
  const draw = () => `<h2>✂ Tiny steps</h2><p class="small muted">Break “${esc(t.title)}” into steps so small they feel silly. The first one should take under 2 minutes.</p>
    <div class="bb-steplist">${t.steps.map((x, i) => `<div class="check ${x.done ? 'done' : ''}"><input type="checkbox" ${x.done ? 'checked' : ''} data-x="tick" data-i="${i}"><div class="t">${i + 1}. ${esc(x.text)}</div><button class="iconbtn" data-x="up" data-i="${i}" title="Move up">↑</button><button class="iconbtn" data-x="del" data-i="${i}" title="Delete">✕</button></div>`).join('') || emptyMsg('No steps yet.')}</div>
    <form class="addline" id="bbStepForm"><input type="text" name="s" placeholder="Next tiny step…" autocomplete="off"><button class="btn sm primary">Add</button></form>
    <div class="row small" style="margin-top:10px;flex-wrap:wrap">${['Open the file', 'Get what I need', 'Set a 5 min timer', 'Do the first line', 'Put it back'].map(x => `<button type="button" class="btn sm" data-x="idea" data-v="${x}">＋ ${x}</button>`).join('')}</div>
    <div class="actions"><button class="btn primary" data-x="close">Done</button></div>`;
  const m = modal(draw(), { wide: true });
  const re = () => { m.innerHTML = draw(); bind(); const i = $('#bbStepForm input', m); i && i.focus(); };
  const bind = () => { $('#bbStepForm', m).onsubmit = e => { e.preventDefault(); const v = e.target.s.value.trim(); if (!v) return; t.steps.push({ id: uid(), text: v, done: false }); save(false); re(); }; };
  bind();
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; const i = Number(x.dataset.i);
    if (x.dataset.x === 'close') { closeModal(); render(); return; }
    if (x.dataset.x === 'tick') t.steps[i].done = x.checked;
    if (x.dataset.x === 'del') t.steps.splice(i, 1);
    if (x.dataset.x === 'up' && i > 0) [t.steps[i - 1], t.steps[i]] = [t.steps[i], t.steps[i - 1]];
    if (x.dataset.x === 'idea') t.steps.push({ id: uid(), text: x.dataset.v, done: false });
    save(false); re(); });
}
Object.assign(ACT, {
  bbSteps: el => { const t = S.tasks.find(x => x.id === el.dataset.id); t && bbStepsModal(t); },
  bbStepTick: el => { const t = S.tasks.find(x => x.id === el.dataset.t); const s = t && (t.steps || []).find(x => x.id === el.dataset.s); if (!s) return; s.done = el.checked; if (t.steps.every(x => x.done) && !t.done) { completeTask(t, true); toast('All steps done! Task complete 🎉'); } save(); },
  bbFocusTask: el => { const t = S.tasks.find(x => x.id === el.dataset.id); BBT.label = t ? t.title : ''; BBT.taskId = el.dataset.id; go('/focus'); },
  bbEnergy: el => { const d = el.dataset.d; S.bb.energy[d] = S.bb.energy[d] === el.dataset.v ? '' : el.dataset.v; save(); },
  bbMatch: () => { S.settings.bbMatch = !S.settings.bbMatch; save(); }
});

/* ---------- focus timer ---------- */
const BBT = (() => { try { return Object.assign({ len: 25, left: 25 * 60, running: false, end: 0, label: '', taskId: '' }, JSON.parse(localStorage.getItem('bb_timer') || '{}')); } catch { return { len: 25, left: 1500, running: false, end: 0, label: '' }; } })();
const bbTSave = () => localStorage.setItem('bb_timer', JSON.stringify(BBT));
const bbLeft = () => BBT.running ? Math.max(0, Math.round((BBT.end - Date.now()) / 1000)) : BBT.left;
const bbClock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function bbChime() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .25, .5].forEach((t, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = [660, 880, 990][i]; g.gain.setValueAtTime(.15, c.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + t + .4); o.connect(g).connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + .45); }); } catch { } }
function bbFinish() {
  const mins = BBT.len; BBT.running = false; BBT.left = BBT.len * 60; bbTSave();
  S.bb.sessions.push({ id: uid(), d: today(), mins, label: BBT.label || 'Focus', at: Date.now() }); save();
  bbChime(); toast(`🎉 ${mins} minutes of focus! Take a break.`);
  if ('Notification' in window && Notification.permission === 'granted') { try { new Notification('Brain Bloom', { body: `Focus done: ${mins} min. Time for a break!` }); } catch { } }
}
setInterval(() => {
  if (!BBT.running) return;
  const l = bbLeft();
  $$('[data-bbclock]').forEach(e => e.textContent = bbClock(l));
  $$('[data-bbring]').forEach(e => e.style.setProperty('--p', Math.round((1 - l / (BBT.len * 60)) * 100)));
  if (l <= 0) bbFinish();
}, 500);
route('focus', () => {
  const l = bbLeft(); const d = today(); const ses = S.bb.sessions.filter(x => x.d === d);
  const week = [...Array(7)].map((_, i) => ymd(addDays(parse(d), i - 6))); const wm = week.map(x => sum(S.bb.sessions.filter(s => s.d === x).map(s => s.mins)));
  const mx = Math.max(60, ...wm);
  const open = S.tasks.filter(t => !t.done && (t.date === d || !t.date)).slice(0, 8);
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Focus timer</span></div><div class="sub">A visual timer for time blindness. Pick one task, start small, and let the ring fill up.</div></div></div>
  <div class="grid g2"><div class="card bb-timer">
    <div class="bb-ring" data-bbring style="--p:${Math.round((1 - l / (BBT.len * 60)) * 100)}"><div><b data-bbclock>${bbClock(l)}</b><span>${BBT.running ? 'focusing' : l < BBT.len * 60 ? 'paused' : 'ready'}</span></div></div>
    <input type="text" class="bb-label" placeholder="What are you focusing on?" value="${esc(BBT.label)}" data-in="bbLabel" data-fid="bblabel">
    <div class="row bb-presets">${[5, 10, 15, 25, 45].map(m => `<button class="btn sm ${BBT.len === m ? 'primary' : ''}" data-act="bbLen" data-v="${m}">${m} min</button>`).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:12px">${BBT.running ? `<button class="btn primary big" data-act="bbPause">Pause</button>` : `<button class="btn primary big" data-act="bbStart">${l < BBT.len * 60 ? 'Resume' : 'Start'}</button>`}<button class="btn" data-act="bbReset">Reset</button>${BBT.running || l < BBT.len * 60 ? `<button class="btn" data-act="bbDoneNow">I’m done</button>` : ''}</div>
    <div class="small muted" style="text-align:center;margin-top:10px">Tip: can’t start? Try 5 minutes. You can stop after that.</div></div>
  <div class="grid" style="align-content:start">
    <div class="card"><h3>Today <span class="tag">${bbMins(sum(ses.map(s => s.mins)))}</span></h3>${ses.length ? ses.slice().reverse().map(s => `<div class="check"><span class="bb-dot"></span><div class="t">${esc(s.label)}<div class="meta">${new Date(s.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · ${s.mins} min</div></div><button class="iconbtn" data-act="bbSesDel" data-id="${s.id}" title="Delete">✕</button></div>`).join('') : emptyMsg('No focus sessions yet today.')}</div>
    <div class="card"><h3>This week <span class="muted small">${bbMins(sum(wm))}</span></h3><div class="bb-week">${week.map((x, i) => `<div><i style="height:${Math.round(wm[i] / mx * 100)}%"></i><span>${DOW[parse(x).getDay()][0]}</span></div>`).join('')}</div></div>
    <div class="card"><h3>Pick a task</h3>${open.length ? open.map(t => `<button class="bb-pick" data-act="bbFocusTask" data-id="${t.id}">${t.energy ? BB_EN[t.energy][0] : '•'} ${esc(t.title)}${t.mins ? ` <span class="muted">${bbMins(t.mins)}</span>` : ''}</button>`).join('') : emptyMsg('No open tasks for today.')}</div>
  </div></div>`;
});
INPUT.bbLabel = el => { BBT.label = el.value; bbTSave(); };
Object.assign(ACT, {
  bbLen: el => { if (BBT.running) return toast('Pause the timer first'); BBT.len = Number(el.dataset.v); BBT.left = BBT.len * 60; bbTSave(); render(); },
  bbStart: () => { BBT.end = Date.now() + bbLeft() * 1000; BBT.running = true; bbTSave(); render(); },
  bbPause: () => { BBT.left = bbLeft(); BBT.running = false; bbTSave(); render(); },
  bbReset: () => { BBT.running = false; BBT.left = BBT.len * 60; bbTSave(); render(); },
  bbDoneNow: () => { const used = Math.max(1, Math.round((BBT.len * 60 - bbLeft()) / 60)); BBT.running = false; BBT.left = BBT.len * 60; bbTSave(); S.bb.sessions.push({ id: uid(), d: today(), mins: used, label: BBT.label || 'Focus', at: Date.now() }); save(); toast(`Logged ${used} min. Nice work!`); },
  bbSesDel: el => { S.bb.sessions = S.bb.sessions.filter(x => x.id !== el.dataset.id); save(); }
});

/* ---------- routines ---------- */
const bbRLog = d => (S.bb.rlog[d] = S.bb.rlog[d] || { am: [], pm: [] });
function bbRPct(d, k) { const L = S.bb[k]; if (!L.length) return 0; const log = (S.bb.rlog[d] || {})[k] || []; return Math.round(L.filter(x => log.includes(x.id)).length / L.length * 100); }
function bbRList(d, k, compact) {
  const L = S.bb[k], log = (S.bb.rlog[d] || {})[k] || [];
  return L.length ? L.map(x => `<div class="check ${log.includes(x.id) ? 'done' : ''}"><input type="checkbox" ${log.includes(x.id) ? 'checked' : ''} data-act="bbRTick" data-k="${k}" data-id="${x.id}" data-d="${d}" aria-label="${esc(x.text)}"><div class="t">${esc(x.icon || '')} ${esc(x.text)}${x.mins ? ` <span class="bb-min">${x.mins}m</span>` : ''}</div>${compact ? '' : `<button class="iconbtn" data-act="bbREdit" data-k="${k}" data-id="${x.id}" title="Edit">✎</button>`}</div>`).join('') : emptyMsg('Add your first step.');
}
route('routines', (d) => {
  d = d || today(); const days = [...Array(14)].map((_, i) => ymd(addDays(parse(today()), i - 13)));
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Routines</span></div><div class="sub">Same steps, same order, less thinking. Each step shows how long it really takes.</div></div>
    <div class="row"><a class="btn" href="#/routines/${ymd(addDays(parse(d), -1))}" aria-label="Previous day">‹</a><b>${d === today() ? 'Today' : fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric' })}</b><a class="btn" href="#/routines/${ymd(addDays(parse(d), 1))}" aria-label="Next day">›</a></div></div>
  <div class="grid g2">${['am', 'pm'].map(k => `<div class="card bb-rtn ${k}"><h3><span class="hand">${k === 'am' ? '☀️ Launch routine' : '🌙 Wind-down routine'}</span><span class="tag">${bbRPct(d, k)}%</span></h3>
    <div class="small muted">Takes about <b>${bbMins(sum(S.bb[k].map(x => x.mins)))}</b>. Start ${k === 'am' ? 'getting ready' : 'winding down'} that much earlier.</div>
    <div class="progress" style="margin-top:8px"><i style="width:${bbRPct(d, k)}%"></i></div><div style="margin-top:8px">${bbRList(d, k)}</div>
    <form class="addline" data-form="bbRAdd" data-k="${k}"><input type="text" name="q" placeholder="Add a step… (e.g. 💧 Water 2)" autocomplete="off"><button class="btn sm primary">Add</button></form>
    <div class="bb-dots">${days.map(x => `<i title="${fmtDate(x)} · ${bbRPct(x, k)}%" style="--p:${bbRPct(x, k)}"></i>`).join('')}</div></div>`).join('')}</div>`;
});
FORMS.bbRAdd = (f, q) => { const m = q.match(/^(\p{Extended_Pictographic}️?)\s*(.*?)\s*(\d+)?$/u); const text = (m ? m[2] : q).trim() || q; S.bb[f.dataset.k].push({ id: uid(), icon: m && m[1] ? m[1] : '✨', text, mins: m && m[3] ? Number(m[3]) : 5 }); };
Object.assign(ACT, {
  bbRTick: el => { const L = bbRLog(el.dataset.d)[el.dataset.k]; const i = L.indexOf(el.dataset.id); if (i >= 0) L.splice(i, 1); else L.push(el.dataset.id); if (bbRPct(el.dataset.d, el.dataset.k) === 100) toast('Routine complete ✨'); save(); },
  bbREdit: el => { const k = el.dataset.k, x = S.bb[k].find(y => y.id === el.dataset.id); if (!x) return;
    formModal('Edit step', [{ name: 'icon', label: 'Emoji', value: x.icon }, { name: 'text', label: 'Step', value: x.text }, { name: 'mins', label: 'Minutes', type: 'number', min: 0, value: x.mins }],
      v => { if (!v.text) return false; Object.assign(x, { icon: v.icon, text: v.text, mins: Number(v.mins) || 0 }); save(); }, { del: () => { S.bb[k] = S.bb[k].filter(y => y !== x); save(); } }); }
});

/* ---------- dopamine menu ---------- */
route('dopamine', () => {
  const d = today(); const used = S.bb.menuLog[d] || [];
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Dopamine menu</span></div><div class="sub">Healthy ways to get a boost before you reach for the phone. Order something!</div></div>
    <div class="row"><button class="btn primary" data-act="bbRoll">🎲 Pick one for me</button></div></div>
  <div class="grid g2 bb-menu">${Object.entries(BB_CATS).map(([k, [ic, name, sub]]) => `<div class="card bb-cat ${k}"><h3><span class="hand">${ic} ${name}</span><span class="muted small">${sub}</span></h3>
    ${S.bb.menu.filter(x => x.cat === k).map(x => `<div class="check ${used.includes(x.id) ? 'done' : ''}"><input type="checkbox" ${used.includes(x.id) ? 'checked' : ''} data-act="bbMenuUse" data-id="${x.id}" aria-label="Had it today"><div class="t">${esc(x.text)}</div><button class="iconbtn" data-act="bbMenuDel" data-id="${x.id}" title="Delete">✕</button></div>`).join('') || emptyMsg('Add your own.')}
    ${quickAdd('Add to ' + name.toLowerCase() + '…', 'bbMenuAdd', `data-k="${k}"`)}</div>`).join('')}</div>`;
});
FORMS.bbMenuAdd = (f, q) => S.bb.menu.push({ id: uid(), cat: f.dataset.k, text: q });
Object.assign(ACT, {
  bbMenuUse: el => { const d = today(); const L = S.bb.menuLog[d] = S.bb.menuLog[d] || []; const i = L.indexOf(el.dataset.id); if (i >= 0) L.splice(i, 1); else L.push(el.dataset.id); save(); },
  bbMenuDel: el => { S.bb.menu = S.bb.menu.filter(x => x.id !== el.dataset.id); save(); },
  bbRoll: () => { const L = S.bb.menu.filter(x => x.cat !== 'dessert'); if (!L.length) return toast('Add a few items first'); const x = L[Math.floor(Math.random() * L.length)];
    const m = modal(`<div style="text-align:center"><div style="font-size:54px">${BB_CATS[x.cat][0]}</div><h2>${esc(x.text)}</h2><p class="muted small">${BB_CATS[x.cat][1]}</p><div class="actions" style="justify-content:center"><button class="btn" data-x="again">Another</button><button class="btn primary" data-x="yes">Doing it!</button></div></div>`);
    m.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; closeModal(); if (b.dataset.x === 'again') ACT.bbRoll(); else { const d = today(); const L2 = S.bb.menuLog[d] = S.bb.menuLog[d] || []; if (!L2.includes(x.id)) L2.push(x.id); save(); toast('Enjoy 💖'); } }); }
});

/* ---------- wins jar ---------- */
function bbWinsOn(d) { return [...(S.bb.wins[d] || []).map(w => ({ ...w, kind: 'win' })), ...S.tasks.filter(t => t.done && t.doneAt && ymd(new Date(t.doneAt)) === d).map(t => ({ id: t.id, text: t.title, kind: 'task' }))]; }
route('wins', () => {
  const d = today(); const days = [...Array(14)].map((_, i) => ymd(addDays(parse(d), -i)));
  const all = days.map(x => [x, bbWinsOn(x)]); const total = sum(all.map(([, w]) => w.length));
  const jar = Math.min(100, total * 3);
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Wins jar</span></div><div class="sub">A done list, not just a to-do list. Every small win counts, including “I got out of bed”.</div></div></div>
  <div class="grid g2"><div class="card bb-jarcard"><div class="bb-jar"><div class="bb-fill" style="height:${jar}%"></div>${[...Array(Math.min(total, 30))].map((_, i) => `<span style="left:${(i * 37) % 80 + 6}%;bottom:${Math.min(jar - 6, Math.floor(i / 5) * 9 + 3)}%">${['💖', '⭐', '🌸', '✨', '🍬'][i % 5]}</span>`).join('')}</div>
    <div style="text-align:center"><div class="bb-big">${total}</div><div class="muted small">wins in the last 14 days</div></div>
    ${quickAdd('I’m proud that I…', 'bbWinAdd')}<div class="row small" style="flex-wrap:wrap;margin-top:8px">${['Drank water', 'Replied to that email', 'Took my meds', 'Went outside', 'Asked for help'].map(x => `<button class="btn sm" data-act="bbWinQuick" data-v="${x}">＋ ${x}</button>`).join('')}</div></div>
  <div class="card"><h3>Done list</h3>${all.filter(([, w]) => w.length).map(([x, w]) => `<div class="bb-wday"><b>${x === d ? 'Today' : fmtDate(x, { weekday: 'short', month: 'short', day: 'numeric' })}</b>${w.map(i => `<div class="check done"><span>${i.kind === 'task' ? '☑️' : '💖'}</span><div class="t">${esc(i.text)}</div>${i.kind === 'win' ? `<button class="iconbtn" data-act="bbWinDel" data-d="${x}" data-id="${i.id}" title="Delete">✕</button>` : ''}</div>`).join('')}</div>`).join('') || emptyMsg('Add your first win!')}</div></div>`;
});
FORMS.bbWinAdd = (f, q) => { const d = today(); (S.bb.wins[d] = S.bb.wins[d] || []).push({ id: uid(), text: q }); toast('Added to the jar 💖'); };
Object.assign(ACT, {
  bbWinQuick: el => { FORMS.bbWinAdd(null, el.dataset.v); save(); },
  bbWinDel: el => { const L = S.bb.wins[el.dataset.d] || []; S.bb.wins[el.dataset.d] = L.filter(x => x.id !== el.dataset.id); save(); }
});
const _bbComplete = completeTask;
completeTask = function (t, done) { const r = _bbComplete(t, done); if (done) t.doneAt = t.doneAt || Date.now(); else delete t.doneAt; return r; };

/* ---------- meds + daily check-in ---------- */
const BB_CHK = [['focus', '🎯', 'Focus'], ['energy', '🔋', 'Energy'], ['mood', '💗', 'Mood'], ['sleep', '😴', 'Sleep quality'], ['anx', '🌀', 'Calm']];
function bbMedRow(m, d) { const on = (S.bb.medLog[d] || []).includes(m.id); return `<div class="check ${on ? 'done' : ''}"><input type="checkbox" ${on ? 'checked' : ''} data-act="bbMedTick" data-d="${d}" data-id="${m.id}" aria-label="Taken"><div class="t">💊 ${esc(m.name)}<div class="meta">${[m.dose, m.time ? fmtTime(m.time) : ''].filter(Boolean).map(esc).join(' · ')}</div></div></div>`; }
route('checkin', (d) => {
  d = d || today(); const c = S.bb.check[d] || {}; const days = [...Array(14)].map((_, i) => ymd(addDays(parse(today()), i - 13)));
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Meds & check-in</span></div><div class="sub">Track meds and how your brain feels, so you can spot patterns (and show your doctor).</div></div>
    <div class="row"><a class="btn" href="#/checkin/${ymd(addDays(parse(d), -1))}" aria-label="Previous day">‹</a><b>${d === today() ? 'Today' : fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric' })}</b><a class="btn" href="#/checkin/${ymd(addDays(parse(d), 1))}" aria-label="Next day">›</a></div></div>
  <div class="grid g2"><div class="card"><h3>Meds & supplements <button class="btn sm" data-act="bbMedNew">＋ Add</button></h3>${S.bb.meds.length ? S.bb.meds.map(m => `<div class="bb-medwrap">${bbMedRow(m, d)}<button class="iconbtn" data-act="bbMedEdit" data-id="${m.id}" title="Edit">✎</button></div>`).join('') : emptyMsg('Add your meds, vitamins or supplements.')}
    <div class="small muted" style="margin-top:10px">This is a personal log, not medical advice.</div></div>
  <div class="card"><h3>How is your brain today?</h3>${BB_CHK.map(([k, ic, l]) => `<div class="bb-scale"><span>${ic} ${l}</span><div>${[1, 2, 3, 4, 5].map(n => `<button class="${c[k] === n ? 'on' : ''}" data-act="bbChk" data-d="${d}" data-k="${k}" data-v="${n}" aria-label="${l} ${n}">${n}</button>`).join('')}</div></div>`).join('')}
    <label class="f">Notes (side effects, triggers, what helped)</label><textarea rows="2" data-in="bbChkNote" data-d="${d}" data-fid="chknote">${esc(c.note || '')}</textarea></div></div>
  <div class="card" style="margin-top:16px"><h3>Last 14 days</h3><div class="bb-heat"><div></div>${days.map(x => `<div class="small muted">${parse(x).getDate()}</div>`).join('')}
    ${BB_CHK.map(([k, ic]) => `<div>${ic}</div>${days.map(x => { const v = (S.bb.check[x] || {})[k]; return `<i style="--v:${v || 0}" title="${fmtDate(x)}: ${v || '-'}"></i>`; }).join('')}`).join('')}
    <div>💊</div>${days.map(x => { const n = (S.bb.medLog[x] || []).length, t = S.bb.meds.length; return `<i class="med" style="--v:${t ? Math.round(n / t * 5) : 0}" title="${n}/${t}"></i>`; }).join('')}</div></div>`;
});
function bbMedForm(m = {}) { const isNew = !m.id; formModal(isNew ? 'Add med or supplement' : 'Edit', [{ name: 'name', label: 'Name', value: m.name, placeholder: 'e.g. Vitamin D' }, { name: 'dose', label: 'Dose', value: m.dose, placeholder: 'e.g. 20 mg' }, { name: 'time', label: 'Time', type: 'time', value: m.time }],
  v => { if (!v.name) return false; if (isNew) S.bb.meds.push({ id: uid(), ...v }); else Object.assign(m, v); save(); }, { del: isNew ? null : () => { S.bb.meds = S.bb.meds.filter(x => x !== m); save(); } }); }
Object.assign(ACT, {
  bbMedNew: () => bbMedForm(), bbMedEdit: el => bbMedForm(S.bb.meds.find(x => x.id === el.dataset.id)),
  bbMedTick: el => { const L = S.bb.medLog[el.dataset.d] = S.bb.medLog[el.dataset.d] || []; const i = L.indexOf(el.dataset.id); if (i >= 0) L.splice(i, 1); else L.push(el.dataset.id); save(); },
  bbChk: el => { const c = S.bb.check[el.dataset.d] = S.bb.check[el.dataset.d] || {}; const v = Number(el.dataset.v); c[el.dataset.k] = c[el.dataset.k] === v ? 0 : v; save(); }
});
INPUT.bbChkNote = el => { (S.bb.check[el.dataset.d] = S.bb.check[el.dataset.d] || {}).note = el.value; save(false); };

/* ---------- today ---------- */
route('today', () => {
  const d = today(), dd = dayData(d); const hr = new Date().getHours(); const en = S.bb.energy[d] || '';
  const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Hey' : 'Good evening';
  let tasks = S.tasks.filter(t => t.date === d).sort(taskSort); const od = overdue();
  const match = S.settings.bbMatch && en; const shown = match ? tasks.filter(t => t.done || !t.energy || t.energy === en || (en === 'high')) : tasks;
  const left = sum(tasks.filter(t => !t.done).map(t => t.mins || 15)); const cap = S.settings.dayHours * 60; const over = left > cap;
  const sched = itemsOn(d).filter(i => ['event', 'date', 'bill', 'hol'].includes(i.kind)).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const nowT = `${String(hr).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`; const next = sched.find(i => i.time && i.time >= nowT);
  const l = bbLeft(); const focusToday = sum(S.bb.sessions.filter(s => s.d === d).map(s => s.mins)); const wins = bbWinsOn(d).length;
  const menu = S.bb.menu.filter(x => x.cat === 'starter').slice(0, 4);
  return `<div class="bb-hero"><div><div class="bb-hi">${hello}${S.settings.name ? ', ' + esc(S.settings.name) : ''} 💜</div><div class="sub">${fmtLong(d)} · <span class="hand">${esc(bbAff(d))}</span></div></div>
    <div class="bb-energy"><span class="small muted">My energy right now</span><div class="row">${Object.entries(BB_EN).map(([k, [ic, lab]]) => `<button class="bb-ebtn ${k} ${en === k ? 'on' : ''}" data-act="bbEnergy" data-d="${d}" data-v="${k}">${ic} ${lab}</button>`).join('')}</div></div></div>
  ${en ? `<div class="bb-tip ${en}">${BB_EN[en][0]} ${BB_EN[en][2]}</div>` : ''}
  <div class="grid g3">
    <div class="card bb-one" style="grid-column:span 2"><div class="small muted">IF I ONLY DO ONE THING TODAY</div>
      <div class="check bb-onerow ${dd.top3done[0] ? 'done' : ''}"><input type="checkbox" ${dd.top3done[0] ? 'checked' : ''} data-act="top3done" data-d="${d}" data-i="0" aria-label="Done"><input class="t" type="text" data-fid="top3-0" data-in="top3" data-d="${d}" data-i="0" value="${esc(dd.top3[0])}" placeholder="The one thing that would make today a win"></div>
      <div class="small muted" style="margin-top:10px">BONUS, IF I HAVE ENERGY</div>
      ${[1, 2].map(i => `<div class="check ${dd.top3done[i] ? 'done' : ''}"><input type="checkbox" ${dd.top3done[i] ? 'checked' : ''} data-act="top3done" data-d="${d}" data-i="${i}" aria-label="Done"><input class="t" type="text" data-fid="top3-${i}" data-in="top3" data-d="${d}" data-i="${i}" value="${esc(dd.top3[i])}" placeholder="Bonus ${i}" style="border:none;background:transparent;padding:0;font-weight:700"></div>`).join('')}</div>
    <div class="card bb-mini"><h3><span class="hand">⏳ Focus</span><a class="small muted" href="#/focus">timer →</a></h3>
      <div class="row" style="gap:14px;align-items:center"><div class="bb-ring sm" data-bbring style="--p:${Math.round((1 - l / (BBT.len * 60)) * 100)}"><div><b data-bbclock>${bbClock(l)}</b></div></div>
      <div><div class="small muted">${BBT.running ? 'Focusing on' : 'Today'}</div><b>${BBT.running ? esc(BBT.label || 'Focus') : bbMins(focusToday) + ' focused'}</b>
      <div class="row" style="margin-top:8px">${BBT.running ? `<button class="btn sm" data-act="bbPause">Pause</button>` : [5, 15, 25].map(m => `<button class="btn sm" data-act="bbQuick" data-v="${m}">${m}m</button>`).join('')}</div></div></div>
      <div class="bb-next"><span class="small muted">NOW / NEXT</span><b>${next ? `${fmtTime(next.time)} ${esc(next.title)}` : 'Nothing else scheduled 🎈'}</b></div></div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card" style="grid-column:span 2"><h3>Today’s tasks <span class="tag">${tasks.filter(t => t.done).length}/${tasks.length}</span>
      <button class="btn sm ${S.settings.bbMatch ? 'primary' : ''}" data-act="bbMatch" title="Only show tasks that fit my energy">${S.settings.bbMatch ? '✓ ' : ''}Match my energy</button></h3>
      <div class="bb-time ${over ? 'over' : ''}">⏱ About <b>${bbMins(left)}</b> of tasks left · you have about <b>${bbMins(cap)}</b> of real time${over ? '. That’s too much for one day. Move something to tomorrow 💜' : '. You’ve got this.'}</div>
      ${shown.length ? shown.map(bbTask).join('') : emptyMsg(match ? 'No tasks match this energy. Rest counts too.' : 'Nothing scheduled. Add one below.')}
      ${quickAdd('Add a task for today…', 'addTaskDate', `data-date="${d}"`)}
      ${od.length ? `<div class="bb-od"><b>No-shame pile</b> <span class="muted small">${od.length} from earlier days. No guilt, just pick a new day.</span><button class="btn sm" data-act="rollOver">Move all to today</button></div>${od.slice(0, 4).map(t => taskRow(t, { showDate: true })).join('')}` : ''}</div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3><span class="hand">☀️ Launch routine</span><a class="small muted" href="#/routines">${bbRPct(d, 'am')}% →</a></h3>${bbRList(d, 'am', true)}</div>
      <div class="card"><h3>Water <span class="muted small">${dd.water}/${S.settings.waterGoal}</span></h3>${waterPicker(d, dd)}<h3 style="margin-top:12px">Mood</h3>${moodPicker(d, dd)}
        ${S.bb.meds.length ? `<h3 style="margin-top:12px">Meds</h3>${S.bb.meds.map(m => bbMedRow(m, d)).join('')}` : ''}</div>
    </div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3><span class="hand">🍭 Need a boost?</span><a class="small muted" href="#/dopamine">menu →</a></h3>${menu.map(x => `<div class="bb-chip">${esc(x.text)}</div>`).join('')}<button class="btn sm" style="margin-top:8px" data-act="bbRoll">🎲 Pick one for me</button></div>
    <div class="card"><h3><span class="hand">🏆 Wins today</span><a class="small muted" href="#/wins">jar →</a></h3><div class="bb-big">${wins}</div>${quickAdd('I’m proud that I…', 'bbWinAdd')}</div>
    <div class="card"><h3>Schedule</h3>${sched.length ? sched.map(i => `<div class="check" ${i.kind === 'event' ? `data-act="editEvent" data-id="${i.id}" style="cursor:pointer"` : ''}><span style="width:54px" class="small muted">${i.time ? fmtTime(i.time) : 'all day'}</span><div class="t">${esc(i.title)}</div></div>`).join('') : emptyMsg('No events today.')}
      <button class="btn sm" style="margin-top:8px" data-act="newEvent" data-date="${d}">＋ Event</button></div>
  </div>`;
});
Object.assign(ACT, { bbQuick: el => { BBT.len = Number(el.dataset.v); BBT.left = BBT.len * 60; BBT.end = Date.now() + BBT.left * 1000; BBT.running = true; bbTSave(); render(); } });

/* ---------- themes, help ---------- */
themePicker = function (cur) { const T = [['sorbet', 'Peach sorbet', ['#ffd9c7', '#e9d5ff', '#c8f0dc', '#ffe8a3', '#ffc2d4']], ['lilac', 'Lilac dream', ['#e6dcff', '#d3c4fb', '#f4ecff', '#c9b6f5', '#9f86e0']], ['mint', 'Mint pop', ['#cdf2e1', '#a9e6cc', '#e9fbf2', '#ffd6e0', '#5cc8a0']], ['night', 'Night owl', ['#2b2540', '#3b3358', '#221d33', '#f7a8c4', '#b9a5ff']]]; return `<div class="palette">${T.map(([k, l, c]) => `<label><input type="radio" name="theme" value="${k}" ${cur === k ? 'checked' : ''} data-in="setting" data-k="theme"><span class="swatches">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${l}</label>`).join('')}</div>`; };
route('help', () => `<div class="page-head"><div class="page-title"><span class="tape">Guide</span></div></div><div class="grid g2">
  ${[['🌸 Today', 'Tap your energy (low, okay, high). Write the ONE thing that would make today a win, plus two bonus things. Turn on “Match my energy” to see only tasks that fit how you feel right now.'],
    ['⏱ Time blindness check', 'Give tasks a time guess (tip: guess, then add half). Today shows how many hours of tasks you planned versus the real hours you have, and warns you when it is too much.'],
    ['✂ Tiny steps', 'Stuck on a task? Tap “Tiny steps” and break it into silly-small steps. Tick them off right on Today. When the last step is done, the task completes itself.'],
    ['🧠 Brain dump', 'Empty your head into the brain dump at any time. Later, send each thought to today, a date, or your notes.'],
    ['⏳ Focus timer', 'A big visual timer that fills up. Choose 5 to 45 minutes, pick a task and start. Sessions are logged so you can see your focus time per day and week. It keeps running if you switch pages.'],
    ['🪥 Routines', 'Launch (morning) and wind-down (night) routines with minutes per step, so you know how early to start. Type “🧴 Skincare 5” to add a step with an emoji and minutes.'],
    ['🍭 Dopamine menu', 'Starters, mains, sides and desserts: healthy boosts to choose instead of doom scrolling. Tap “Pick one for me” when you can’t decide.'],
    ['🏆 Wins jar', 'Log small wins. Finished tasks are added automatically. Look back when your brain says you did nothing.'],
    ['💊 Meds & check-in', 'Tick meds and rate focus, energy, mood, sleep and calm. The 14-day grid helps you spot patterns. A personal log, not medical advice.'],
    ['🗓️ Planner', 'Week, month and year views, habits, goals, projects, budget, meals, journal, vision board and more. Turn sections on or off in Settings.'],
    ['☁️ Sync', 'Sign in on every device with the same account. Your planner syncs automatically and works offline.'],
    ['🎨 Themes', 'Peach sorbet, Lilac dream, Mint pop and Night owl. Change it in Settings.']].map(([t, b]) => `<div class="card"><h3>${t}</h3><p class="small">${b}</p></div>`).join('')}</div>`);

/* ---------- demo ---------- */
const _bbSeed = seedDemo;
seedDemo = function () {
  _bbSeed(); const s = S; s.settings.name = 'Mia'; s.settings.theme = 'sorbet'; s.settings.bbMatch = false;
  const base = today(); const D = n => ymd(addDays(parse(base), n));
  s.bb.energy[D(0)] = 'med';
  s.bb.am.forEach((x, i) => { for (let k = 1; k < 14; k++) { if ((k + i) % 5 === 4) continue; bbRLog(D(-k)).am.push(x.id); } });
  s.bb.pm.forEach((x, i) => { for (let k = 1; k < 14; k++) { if ((k + i) % 4 === 3) continue; bbRLog(D(-k)).pm.push(x.id); } });
  bbRLog(D(0)).am = s.bb.am.slice(0, 3).map(x => x.id);
  s.tasks = [
    { id: uid(), title: 'Email the landlord about the sink', date: D(0), energy: 'low', mins: 10, done: true, doneAt: Date.now() - 3600e3, steps: [] },
    { id: uid(), title: 'Finish the quarterly report', date: D(0), energy: 'high', mins: 90, priority: 'high', done: false, steps: [{ id: uid(), text: 'Open the doc', done: true }, { id: uid(), text: 'Paste last month’s numbers', done: true }, { id: uid(), text: 'Write 3 bullet points', done: false }, { id: uid(), text: 'Send to Sam', done: false }] },
    { id: uid(), title: 'Laundry: just one load', date: D(0), energy: 'low', mins: 15, done: false, steps: [] },
    { id: uid(), title: 'Book dentist appointment', date: D(0), energy: 'med', mins: 10, done: false, steps: [] },
    { id: uid(), title: 'Grocery pickup order', date: D(0), time: '17:30', energy: 'low', mins: 20, done: false, steps: [] },
    { id: uid(), title: 'Return the Amazon package', date: D(-2), energy: 'low', mins: 15, done: false, steps: [] },
    { id: uid(), title: 'Renew car registration', date: D(-1), energy: 'med', mins: 20, done: false, steps: [] },
    { id: uid(), title: 'Plan Sara’s birthday', date: D(2), energy: 'med', mins: 30, done: false, steps: [] },
    { id: uid(), title: 'Declutter the desk', date: D(1), energy: 'low', mins: 20, done: false, steps: [] }];
  s.events = [{ id: uid(), title: 'Therapy', date: D(0), time: '16:00', color: '#e9d5ff' }, { id: uid(), title: 'Team standup', date: D(0), time: '09:30', repeat: 'weekly', color: '#ffd9c7' }, { id: uid(), title: 'Yoga', date: D(1), time: '18:30', repeat: 'weekly', color: '#c8f0dc' }];
  const lb = ['Quarterly report', 'Inbox zero', 'Study Spanish', 'Budget review', 'Report draft', 'Cleaning sprint'];
  for (let k = 0; k < 7; k++) for (let j = 0; j < [2, 3, 1, 4, 2, 3, 2][k]; j++) s.bb.sessions.push({ id: uid(), d: D(-k), mins: [25, 15, 25, 45, 10][(k + j) % 5], label: lb[(k + j) % lb.length], at: new Date(parse(D(-k)).getTime() + (9 + j * 2) * 3600e3).getTime() });
  s.bb.sessions = s.bb.sessions.filter(x => x.d !== D(0) || x.at < Date.now());
  s.bb.wins[D(0)] = [{ id: uid(), text: 'Took my meds on time' }, { id: uid(), text: 'Went for a 10 min walk' }];
  for (let k = 1; k < 10; k++) s.bb.wins[D(-k)] = [['Called the insurance company'], ['Cooked dinner', 'Folded laundry'], ['Finished a book chapter'], ['Paid the electric bill', 'Replied to 5 emails'], ['Went to the gym'], ['Asked my boss for help'], ['Cleaned the kitchen'], ['Drank 8 glasses of water'], ['Meal prepped lunches']][k - 1].map(text => ({ id: uid(), text }));
  s.bb.meds = [{ id: uid(), name: 'ADHD meds', dose: '20 mg', time: '08:00' }, { id: uid(), name: 'Vitamin D', dose: '2000 IU', time: '08:00' }, { id: uid(), name: 'Magnesium', dose: '200 mg', time: '21:30' }];
  for (let k = 0; k < 14; k++) { s.bb.medLog[D(-k)] = k === 0 ? [s.bb.meds[0].id, s.bb.meds[1].id] : s.bb.meds.filter((_, i) => (k + i) % 6).map(m => m.id); s.bb.check[D(-k)] = { focus: [3, 4, 2, 4, 5, 3, 4][k % 7], energy: [3, 4, 2, 3, 4, 4, 3][k % 7], mood: [4, 4, 3, 4, 5, 3, 4][k % 7], sleep: [3, 4, 2, 4, 4, 3, 5][k % 7], anx: [3, 3, 2, 4, 4, 3, 4][k % 7] }; }
  s.bb.check[D(0)].note = 'Meds kicked in around 9. Coffee after 2pm = bad sleep.';
  s.bb.menuLog[D(0)] = [s.bb.menu[0].id, s.bb.menu[10].id];
  s.inbox = ['Ask Jess about the weekend', 'Cancel the free trial before Friday', 'Idea: sell my old camera', 'Look up a Spanish class', 'Buy birthday card for mom'].map((text, i) => ({ id: uid(), text, at: Date.now() - i * 5400e3 }));
  s.habits = [{ id: uid(), name: 'Meds on time', icon: '💊', freq: 'daily', color: HCOLORS[0], start: D(-40) }, { id: uid(), name: 'Outside 10 min', icon: '🌳', freq: 'daily', color: HCOLORS[4], start: D(-40) }, { id: uid(), name: 'Phone out of bed', icon: '📵', freq: 'daily', color: HCOLORS[7], start: D(-40) }, { id: uid(), name: 'Gym', icon: '🏋️‍♀️', freq: 'days', days: [1, 3, 5], color: HCOLORS[2], start: D(-40) }];
  s.habits.forEach((h, hi) => { const L = s.habitLog[h.id] = {}; for (let i = 1; i < 35; i++) { const x = D(-i); if (habitDueOn(h, x) && (i + hi) % 4) L[x] = 1; } });
  const t = dayData(D(0)); t.top3 = ['Finish the quarterly report', 'Laundry: just one load', 'Book dentist appointment']; t.top3done = [false, false, false]; t.water = 4; t.mood = '🙂';
};
