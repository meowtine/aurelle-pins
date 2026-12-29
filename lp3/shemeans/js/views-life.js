/* Life views: Habits, Goals, Budget, Meals, Travel */
'use strict';

/* ---------- HABITS ---------- */
const HCOLORS = ['#f7b7c3', '#f9c9a8', '#fbe3a1', '#d9edb0', '#b8e2c8', '#a9dde0', '#afcbf0', '#c2b9f0', '#e0b8ec'];
function habitDueOn(h, d) { if (h.start && d < h.start) return false; if (h.freq === 'days') return (h.days || []).includes(parse(d).getDay()); return true; }
function habitDone(h, d) { return !!(S.habitLog[h.id] || {})[d]; }
function habitStreak(h) {
  let d = parse(today()); let n = 0;
  if (!habitDone(h, ymd(d))) d = addDays(d, -1);
  for (let i = 0; i < 800; i++) { const k = ymd(d); if (habitDueOn(h, k)) { if (habitDone(h, k)) n++; else break; } d = addDays(d, -1); if (h.start && ymd(d) < h.start) break; }
  return n;
}
function habitWeekCount(h, d) { return weekDays(parse(d)).filter(x => habitDone(h, ymd(x))).length; }
route('habits', (key) => {
  key = key || ym(new Date());
  const first = parse(key + '-01'); const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(); const t = today();
  const hs = S.habits.filter(h => !h.archived);
  const rows = hs.map(h => {
    const cells = [...Array(n)].map((_, i) => { const d = ymd(new Date(first.getFullYear(), first.getMonth(), i + 1)); const due = habitDueOn(h, d); return `<td class="c ${habitDone(h, d) ? 'on' : ''} ${d > t ? 'fut' : ''}" style="--hc:${h.color};${due ? '' : 'opacity:.45'}" ${d <= t ? `data-act="toggleHabit" data-id="${h.id}" data-d="${d}"` : ''} title="${d}"></td>`; }).join('');
    const doneM = [...Array(n)].filter((_, i) => habitDone(h, ymd(new Date(first.getFullYear(), first.getMonth(), i + 1)))).length;
    return `<tr><td class="name" data-act="editHabit" data-id="${h.id}" style="cursor:pointer">${esc(h.icon || '•')} ${esc(h.name)}</td>${cells}<td class="small muted" style="padding-left:8px;white-space:nowrap">${doneM}✓ · 🔥${habitStreak(h)}</td></tr>`;
  }).join('');
  const tdy = hs.filter(h => habitDueOn(h, t));
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Habits</span></div><div class="sub">Gentle streaks — a missed day never erases your progress.</div></div>
    <div class="row"><a class="btn" href="#/habits/${ym(addMonths(first, -1))}">←</a><b>${MONTHS[first.getMonth()]} ${first.getFullYear()}</b><a class="btn" href="#/habits/${ym(addMonths(first, 1))}">→</a><button class="btn primary" data-act="editHabit">＋ New habit</button></div></div>
    <div class="grid g3" style="margin-bottom:16px"><div class="card"><h3>Today</h3>${tdy.length ? tdy.map(h => `<div class="check ${habitDone(h, t) ? 'done' : ''}"><input type="checkbox" ${habitDone(h, t) ? 'checked' : ''} data-act="toggleHabit" data-id="${h.id}" data-d="${t}"><div class="t">${esc(h.icon || '')} ${esc(h.name)}${h.freq === 'weekly' ? `<div class="meta">${habitWeekCount(h, t)}/${h.target} this week</div>` : ''}</div></div>`).join('') : emptyMsg('No habits yet.')}</div>
      <div class="card"><h3>Best streaks</h3>${hs.length ? hs.map(h => ({ h, s: habitStreak(h) })).sort((a, b) => b.s - a.s).slice(0, 5).map(x => `<div class="bar"><span class="lab">${esc(x.h.icon || '')} ${esc(x.h.name)}</span><span class="tr"><i style="width:${Math.min(100, x.s / 30 * 100)}%;background:${x.h.color}"></i></span><b>${x.s}d</b></div>`).join('') : emptyMsg('Start a habit to see streaks.')}</div>
      <div class="card"><h3>Ideas</h3><div class="row">${['💧 Drink water', '📖 Read 10 pages', '🚶 Walk 20 min', '🧘 Meditate', '📵 No phone in bed', '🥗 Eat a veggie', '💊 Vitamins', '✍️ Journal', '🛏️ Make bed', '🧹 10-min tidy'].map(x => `<button class="btn sm" data-act="quickHabit" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div></div>
    <div class="card"><h3>${MONTHS[first.getMonth()]} tracker</h3>${hs.length ? `<div class="habitgrid"><table><tr><th></th>${[...Array(n)].map((_, i) => `<th>${i + 1}</th>`).join('')}<th></th></tr>${rows}</table></div>` : emptyMsg('Add your first habit to start tracking.')}</div>
    ${S.habits.some(h => h.archived) ? `<div class="card" style="margin-top:16px"><h3>Archived</h3>${S.habits.filter(h => h.archived).map(h => `<div class="check"><div class="t">${esc(h.name)}</div><button class="btn sm" data-act="unarchiveHabit" data-id="${h.id}">Restore</button></div>`).join('')}</div>` : ''}`;
});
function habitForm(h = {}) {
  const isNew = !h.id;
  const m = formModal(isNew ? 'New habit' : 'Edit habit', [
    { name: 'name', label: 'Habit', value: h.name, placeholder: 'e.g. Read 10 pages' },
    { name: 'icon', label: 'Emoji', value: h.icon || '✨' },
    { name: 'freq', label: 'How often', type: 'select', value: h.freq || 'daily', options: [['daily', 'Every day'], ['days', 'Specific days'], ['weekly', 'X times a week']] },
    { name: 'target', label: 'Times per week (for "X times a week")', type: 'number', min: 1, value: h.target || 3 },
    { name: 'color', label: 'Color', type: 'select', value: h.color || HCOLORS[S.habits.length % HCOLORS.length], options: HCOLORS.map((c, i) => [c, ['Pink', 'Peach', 'Butter', 'Lime', 'Mint', 'Aqua', 'Sky', 'Lavender', 'Lilac'][i]]) },
    { name: 'goalId', label: 'Supports goal', type: 'select', value: h.goalId || '', options: [['', '—'], ...S.goals.map(g => [g.id, g.title])] }
  ], (d, form) => {
    if (!d.name) return false;
    d.days = $$('[name^=dow]', form).filter(x => x.checked).map(x => +x.value);
    if (isNew) S.habits.push({ id: uid(), start: today(), ...d }); else Object.assign(h, d);
    save();
  }, { del: isNew ? null : () => { S.habits = S.habits.filter(x => x !== h); delete S.habitLog[h.id]; save(); }, extra: `<label class="f">Specific days</label><div class="row">${DOW.map((x, i) => `<label class="row small" style="gap:3px"><input type="checkbox" name="dow${i}" value="${i}" ${(h.days || [1, 2, 3, 4, 5]).includes(i) ? 'checked' : ''}>${x}</label>`).join('')}</div>${isNew ? '' : '<div style="margin-top:10px"><button type="button" class="btn sm" data-act="archiveHabit" data-id="' + h.id + '">Archive habit</button></div>'}` });
}
Object.assign(ACT, {
  toggleHabit: el => { const id = el.dataset.id, d = el.dataset.d; const L = S.habitLog[id] = S.habitLog[id] || {}; if (L[d]) delete L[d]; else L[d] = 1; save(); },
  editHabit: el => habitForm(S.habits.find(x => x.id === el.dataset.id) || {}),
  quickHabit: el => { const [icon, ...rest] = el.dataset.v.split(' '); S.habits.push({ id: uid(), name: rest.join(' '), icon, freq: 'daily', color: HCOLORS[S.habits.length % HCOLORS.length], start: today() }); save(); toast('Habit added'); },
  archiveHabit: el => { const h = S.habits.find(x => x.id === el.dataset.id); h.archived = true; closeModal(); save(); },
  unarchiveHabit: el => { const h = S.habits.find(x => x.id === el.dataset.id); h.archived = false; save(); }
});

/* ---------- GOALS ---------- */
const AREAS = ['Health', 'Money', 'Career', 'Relationships', 'Growth', 'Home', 'Fun', 'Spirit'];
function goalPct(g) {
  const parts = [];
  if ((g.steps || []).length) parts.push(g.steps.filter(s => s.done).length / g.steps.length);
  if (g.target) parts.push(clamp((Number(g.current) || 0) / Number(g.target), 0, 1));
  const ts = S.tasks.filter(t => t.goalId === g.id); if (ts.length) parts.push(ts.filter(t => t.done).length / ts.length);
  if (g.done) return 100;
  return parts.length ? Math.round(sum(parts) / parts.length * 100) : 0;
}
route('goals', () => {
  const byArea = {}; S.goals.forEach(g => (byArea[g.area || 'Growth'] = byArea[g.area || 'Growth'] || []).push(g));
  return `<div class="page-head"><div><div class="page-title"><span class="tape">${APP.year} Goals</span></div><div class="sub">Break goals into steps, link habits & tasks — progress updates itself.</div></div><div class="row"><button class="btn" data-act="lifeWheel">🎡 Life wheel</button><button class="btn primary" data-act="editGoal">＋ New goal</button></div></div>
  ${S.goals.length ? Object.entries(byArea).map(([a, gs]) => `<h3 style="margin:18px 0 8px;font-family:var(--hand);font-size:28px">${esc(a)}</h3><div class="grid g3">${gs.map(g => goalCard(g)).join('')}</div>`).join('') : `<div class="card">${emptyMsg('No goals yet. What do you want 2027 to bring?')}<button class="btn primary" data-act="editGoal">Set my first goal</button></div>`}
  ${S.lifeWheel ? `<div class="card" style="margin-top:16px"><h3><span class="hand">Life wheel</span><span class="small muted">${new Date(S.lifeWheel.at).toLocaleDateString()}</span></h3>${AREAS.map((a, i) => `<div class="bar"><span class="lab">${a}</span><span class="tr"><i style="width:${(S.lifeWheel.v[a] || 0) * 10}%;background:var(--m${i + 1})"></i></span><b>${S.lifeWheel.v[a] || 0}/10</b></div>`).join('')}</div>` : ''}`;
});
function goalCard(g) {
  const p = goalPct(g); const habits = S.habits.filter(h => h.goalId === g.id); const tasks = S.tasks.filter(t => t.goalId === g.id);
  const left = g.deadline ? daysBetween(today(), g.deadline) : null;
  return `<div class="card" style="border-top:6px solid ${g.color || 'var(--mc)'}"><h3>${esc(g.title)} <button class="iconbtn" data-act="editGoal" data-id="${g.id}">✎</button></h3>
    ${g.why ? `<div class="small muted" style="margin-bottom:8px">Why: ${esc(g.why)}</div>` : ''}
    <div class="row"><div class="ring" style="--p:${p}"><b>${p}%</b></div><div class="small">${g.deadline ? `📅 ${fmtDate(g.deadline, { month: 'short', day: 'numeric', year: 'numeric' })}<br>${left >= 0 ? left + ' days left' : 'past deadline'}` : 'No deadline'}${g.target ? `<br>📈 ${esc(g.current || 0)} / ${esc(g.target)} ${esc(g.unit || '')}` : ''}</div></div>
    ${g.target ? `<div class="row" style="margin-top:8px"><button class="btn sm" data-act="goalInc" data-id="${g.id}" data-v="-1">−</button><button class="btn sm" data-act="goalInc" data-id="${g.id}" data-v="1">＋1</button><button class="btn sm" data-act="goalSet" data-id="${g.id}">Update</button></div>` : ''}
    <div style="margin-top:10px">${(g.steps || []).map(s => `<div class="check ${s.done ? 'done' : ''}"><input type="checkbox" ${s.done ? 'checked' : ''} data-act="goalStep" data-id="${g.id}" data-sid="${s.id}"><div class="t">${esc(s.text)}</div><button class="iconbtn" data-act="goalStepDel" data-id="${g.id}" data-sid="${s.id}">✕</button></div>`).join('')}</div>
    ${quickAdd('Add a step…', 'addGoalStep', `data-gid="${g.id}"`)}
    ${habits.length || tasks.length ? `<div class="small muted" style="margin-top:8px">${habits.length ? '🔁 ' + habits.map(h => esc(h.name)).join(', ') : ''}${tasks.length ? ` · ☑️ ${tasks.filter(t => t.done).length}/${tasks.length} tasks` : ''}</div>` : ''}
    <div class="row" style="margin-top:8px"><button class="btn sm" data-act="newTaskForGoal" data-id="${g.id}">＋ Task</button><button class="btn sm" data-act="newHabitForGoal" data-id="${g.id}">＋ Habit</button>${g.done ? '<span class="tag">Achieved 🎉</span>' : `<button class="btn sm" data-act="goalDone" data-id="${g.id}">Mark achieved</button>`}</div></div>`;
}
Object.assign(ACT, {
  editGoal: el => { const g = S.goals.find(x => x.id === el.dataset.id) || {}; const isNew = !g.id;
    formModal(isNew ? 'New goal' : 'Edit goal', [{ name: 'title', label: 'Goal', value: g.title, placeholder: 'e.g. Run a 10K' }, { name: 'why', label: 'Why it matters', value: g.why }, { name: 'area', label: 'Life area', type: 'select', value: g.area || 'Growth', options: AREAS }, { name: 'deadline', label: 'Deadline', type: 'date', value: g.deadline || `${APP.year}-12-31` }, { name: 'target', label: 'Number target (optional)', type: 'number', value: g.target }, { name: 'current', label: 'Current', type: 'number', value: g.current || 0 }, { name: 'unit', label: 'Unit (books, $, km…)', value: g.unit }, { name: 'color', label: 'Color', type: 'select', value: g.color || HCOLORS[S.goals.length % 9], options: HCOLORS.map((c, i) => [c, ['Pink', 'Peach', 'Butter', 'Lime', 'Mint', 'Aqua', 'Sky', 'Lavender', 'Lilac'][i]]) }],
      d => { if (!d.title) return false; if (isNew) S.goals.push({ id: uid(), steps: [], ...d }); else Object.assign(g, d); save(); }, { del: isNew ? null : () => { S.goals = S.goals.filter(x => x !== g); save(); } }); },
  goalStep: el => { const g = S.goals.find(x => x.id === el.dataset.id); g.steps.find(s => s.id === el.dataset.sid).done = el.checked; save(); },
  goalStepDel: el => { const g = S.goals.find(x => x.id === el.dataset.id); g.steps = g.steps.filter(s => s.id !== el.dataset.sid); save(); },
  goalInc: el => { const g = S.goals.find(x => x.id === el.dataset.id); g.current = Math.max(0, (Number(g.current) || 0) + Number(el.dataset.v)); save(); },
  goalSet: el => { const g = S.goals.find(x => x.id === el.dataset.id); formModal('Update progress', [{ name: 'current', label: `Current (${g.unit || 'value'})`, type: 'number', value: g.current }], d => { g.current = d.current; save(); }); },
  goalDone: el => { const g = S.goals.find(x => x.id === el.dataset.id); g.done = true; save(); toast('Goal achieved — so proud of you! 🎉'); },
  newTaskForGoal: el => taskForm({ goalId: el.dataset.id, date: today() }),
  newHabitForGoal: el => habitForm({ goalId: el.dataset.id }),
  lifeWheel: () => { const v = (S.lifeWheel || {}).v || {}; formModal('Life wheel — rate 1 to 10', AREAS.map(a => ({ name: a, label: a, type: 'number', min: 0, value: v[a] ?? 5 })), d => { Object.keys(d).forEach(k => d[k] = clamp(Number(d[k]) || 0, 0, 10)); S.lifeWheel = { at: Date.now(), v: d }; save(); }); }
});
FORMS.addGoalStep = (f, q) => { const g = S.goals.find(x => x.id === f.dataset.gid); (g.steps = g.steps || []).push({ id: uid(), text: q, done: false }); };

/* ---------- BUDGET ---------- */
function txIn(key) { return S.budget.tx.filter(t => t.date && t.date.startsWith(key)); }
function billsDueSoon(n) {
  const out = []; const t = parse(today());
  for (let i = 0; i <= n; i++) { const d = addDays(t, i); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    S.budget.bills.forEach(b => { if (Math.min(b.day, last) === d.getDate()) out.push({ ...b, date: ymd(d), m: ym(d), paid: !!(b.paid || {})[ym(d)] }); }); }
  return out;
}
function debtPlan(method, extra) {
  let debts = S.budget.debts.map(d => ({ id: d.id, name: d.name, bal: Number(d.balance) || 0, rate: (Number(d.rate) || 0) / 1200, min: Number(d.min) || 0 })).filter(d => d.bal > 0);
  if (!debts.length) return null;
  const order = () => debts.filter(d => d.bal > 0).sort((a, b) => method === 'avalanche' ? b.rate - a.rate : a.bal - b.bal);
  let month = 0, interest = 0; const payoff = {};
  const budget = sum(debts.map(d => d.min)) + (Number(extra) || 0);
  while (debts.some(d => d.bal > 0.005) && month < 600) {
    month++;
    debts.forEach(d => { if (d.bal > 0) { const i = d.bal * d.rate; interest += i; d.bal += i; } });
    let pool = budget;
    debts.forEach(d => { if (d.bal > 0) { const p = Math.min(d.min, d.bal); d.bal -= p; pool -= p; } });
    for (const d of order()) { if (pool <= 0) break; const p = Math.min(pool, d.bal); d.bal -= p; pool -= p; }
    debts.forEach(d => { if (d.bal <= 0.005 && !payoff[d.id]) payoff[d.id] = month; });
  }
  const end = addMonths(new Date(), month);
  return { months: month, interest, date: `${MONTHS[end.getMonth()]} ${end.getFullYear()}`, payoff, order: order().map(d => d.name), stuck: month >= 600 };
}
route('budget', (tab = 'month', key) => {
  key = key || ym(new Date());
  const first = parse(key + '-01');
  const B = S.budget; const tx = txIn(key).sort((a, b) => b.date.localeCompare(a.date));
  const inc = sum(tx.filter(t => t.type === 'income').map(t => t.amount)); const exp = sum(tx.filter(t => t.type === 'expense').map(t => t.amount));
  const tabs = `<div class="tabs">${[['month', 'Monthly budget'], ['bills', 'Bills & subscriptions'], ['savings', 'Savings goals'], ['debt', 'Debt payoff'], ['nospend', 'No-spend'], ['year', 'Year overview']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="nav" data-h="/budget/${k}/${key}">${l}</button>`).join('')}</div>`;
  const head = `<div class="page-head"><div><div class="page-title"><span class="tape">Budget</span></div><div class="sub">Totals calculate automatically. Currency: ${S.settings.currency} (change in Settings).</div></div>
    <div class="row">${['month', 'nospend'].includes(tab) ? `<a class="btn" href="#/budget/${tab}/${ym(addMonths(first, -1))}">←</a><b>${MONTHS[first.getMonth()]} ${first.getFullYear()}</b><a class="btn" href="#/budget/${tab}/${ym(addMonths(first, 1))}">→</a>` : ''}<button class="btn primary" data-act="newTx" data-type="expense">＋ Expense</button><button class="btn" data-act="newTx" data-type="income">＋ Income</button></div></div>${tabs}`;
  if (tab === 'month') {
    const cats = B.categories.map(c => ({ c, spent: sum(tx.filter(t => t.type === 'expense' && t.category === c).map(t => t.amount)), limit: Number(B.limits[c]) || 0 })).filter(x => x.spent || x.limit);
    const safe = inc - exp; const dleft = Math.max(1, new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() - (key === ym(new Date()) ? new Date().getDate() : 0) + (key === ym(new Date()) ? 1 : 0));
    return head + `<div class="grid g4"><div class="card stat"><span>Income</span><b class="money pos">${money(inc)}</b></div><div class="card stat"><span>Spent</span><b class="money neg">${money(exp)}</b></div><div class="card stat"><span>Left</span><b class="money ${safe >= 0 ? 'pos' : 'neg'}">${money(safe)}</b></div><div class="card stat" style="background:var(--mc)"><span>Safe to spend / day</span><b class="money">${money(Math.max(0, safe) / dleft)}</b></div></div>
    <div class="grid g2" style="margin-top:16px"><div class="card"><h3>By category <button class="btn sm" data-act="editLimits">Set limits</button></h3>${cats.length ? cats.map((x, i) => { const p = x.limit ? Math.min(100, x.spent / x.limit * 100) : 100; return `<div class="bar"><span class="lab">${esc(x.c)}</span><span class="tr"><i style="width:${p}%;background:${x.limit && x.spent > x.limit ? 'var(--bad)' : `var(--m${(i % 12) + 1})`}"></i></span><span class="money small">${money(x.spent)}${x.limit ? ' / ' + money(x.limit) : ''}</span></div>`; }).join('') : emptyMsg('Add expenses to see where your money goes.')}</div>
    <div class="card"><h3>Transactions <button class="btn sm" data-act="exportTx" data-k="${key}">⬇ CSV</button></h3>${tx.length ? `<table class="tbl"><tr><th>Date</th><th>What</th><th>Category</th><th style="text-align:right">Amount</th></tr>${tx.map(t => `<tr data-act="editTx" data-id="${t.id}" style="cursor:pointer"><td>${fmtDate(t.date)}</td><td>${esc(t.note || '—')}</td><td><span class="pill">${esc(t.type === 'income' ? 'Income' : t.category)}</span></td><td style="text-align:right" class="money ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td></tr>`).join('')}</table>` : emptyMsg('No transactions this month.')}</div></div>`;
  }
  if (tab === 'bills') {
    const m = ym(new Date()); const total = sum(B.bills.map(b => b.amount)); const paid = sum(B.bills.filter(b => (b.paid || {})[m]).map(b => b.amount));
    return head + `<div class="grid g3"><div class="card stat"><span>Monthly bills</span><b class="money">${money(total)}</b></div><div class="card stat"><span>Paid this month</span><b class="money pos">${money(paid)}</b></div><div class="card stat"><span>Still to pay</span><b class="money neg">${money(total - paid)}</b></div></div>
    <div class="card" style="margin-top:16px"><h3>Bills & subscriptions (${MONTHS[new Date().getMonth()]}) <button class="btn sm primary" data-act="editBill">＋ Bill</button></h3>${B.bills.length ? B.bills.slice().sort((a, b) => a.day - b.day).map(b => `<div class="check ${(b.paid || {})[m] ? 'done' : ''}"><input type="checkbox" ${(b.paid || {})[m] ? 'checked' : ''} data-act="payBill" data-id="${b.id}" data-m="${m}"><div class="t" data-act="editBill" data-id="${b.id}" style="cursor:pointer">${esc(b.name)} ${b.sub ? '<span class="pill">subscription</span>' : ''}<div class="meta">Due day ${b.day} · ${esc(b.category)}${b.remind ? ' · 🔔' : ''}${b.renew ? ' · renews ' + fmtDate(b.renew) : ''}</div></div><span class="money">${money(b.amount)}</span></div>`).join('') : emptyMsg('Add rent, phone, streaming… they show in your calendar and Today page.')}<div class="small muted" style="margin-top:8px">Ticking a bill as paid adds it to this month's expenses automatically.</div></div>`;
  }
  if (tab === 'savings') {
    return head + `<div class="grid g3">${B.savings.map(s => { const p = s.target ? Math.min(100, Math.round(s.saved / s.target * 100)) : 0; return `<div class="card">${s.img ? `<img data-img="${s.img}" style="width:100%;height:140px;object-fit:cover;border-radius:12px;margin-bottom:8px">` : ''}<h3>${esc(s.name)} <button class="iconbtn" data-act="editSaving" data-id="${s.id}">✎</button></h3><div class="row"><div class="ring" style="--p:${p}"><b>${p}%</b></div><div><b class="money">${money(s.saved)}</b><div class="small muted">of ${money(s.target)}${s.by ? ' by ' + fmtDate(s.by, { month: 'short', year: 'numeric' }) : ''}</div>${s.by && s.target > s.saved ? `<div class="small">≈ ${money((s.target - s.saved) / Math.max(1, Math.ceil(daysBetween(today(), s.by) / 30)))} / month</div>` : ''}</div></div><div class="row" style="margin-top:10px"><button class="btn sm primary" data-act="deposit" data-id="${s.id}">＋ Add money</button></div>${(s.log || []).slice(-3).reverse().map(l => `<div class="small muted">${fmtDate(l.date)} · ${l.amt >= 0 ? '+' : ''}${money(l.amt)}</div>`).join('')}</div>`; }).join('')}<div class="card"><h3>New savings goal</h3><div class="small muted">Emergency fund, trip, new laptop… add a photo to stay motivated.</div><button class="btn primary" style="margin-top:10px" data-act="editSaving">＋ Savings goal</button></div></div>`;
  }
  if (tab === 'debt') {
    const extra = S.budget.extra || 0; const sb = debtPlan('snowball', extra), av = debtPlan('avalanche', extra);
    const totalBal = sum(B.debts.map(d => d.balance)), totalOrig = sum(B.debts.map(d => d.original || d.balance));
    const paidPct = totalOrig ? Math.round((1 - totalBal / totalOrig) * 100) : 0;
    return head + `<div class="grid g3"><div class="card stat"><span>Total debt</span><b class="money neg">${money(totalBal)}</b></div><div class="card stat"><span>Paid off</span><b>${paidPct}%</b><div class="progress"><i style="width:${paidPct}%"></i></div></div><div class="card stat" style="background:var(--mc)"><span>Debt-free date</span><b>${sb ? (sb.stuck ? 'Raise payments' : (S.budget.method === 'avalanche' ? av : sb).date) : '—'}</b></div></div>
    <div class="grid g2" style="margin-top:16px"><div class="card"><h3>My debts <button class="btn sm primary" data-act="editDebt">＋ Debt</button></h3>${B.debts.length ? B.debts.map(d => `<div class="check"><div class="t" data-act="editDebt" data-id="${d.id}" style="cursor:pointer"><b>${esc(d.name)}</b><div class="meta">${d.rate || 0}% APR · min ${money(d.min)}</div><div class="progress" style="margin-top:4px"><i style="width:${d.original ? Math.round((1 - d.balance / d.original) * 100) : 0}%"></i></div></div><span class="money">${money(d.balance)}</span><button class="btn sm" data-act="payDebt" data-id="${d.id}">Pay</button></div>`).join('') : emptyMsg('Add your debts to get a payoff plan.')}</div>
      <div class="card"><h3>Payoff plan</h3><label class="f">Extra payment per month</label><input type="number" min="0" data-fid="extra" data-in="debtExtra" value="${esc(extra)}">
        <div class="tabs" style="margin-top:10px">${['snowball', 'avalanche'].map(m => `<button class="${(S.budget.method || 'snowball') === m ? 'on' : ''}" data-act="debtMethod" data-v="${m}">${m === 'snowball' ? '❄️ Snowball (smallest first)' : '🏔️ Avalanche (highest interest)'}</button>`).join('')}</div>
        ${sb ? `<table class="tbl"><tr><th></th><th>Snowball</th><th>Avalanche</th></tr><tr><td>Debt-free</td><td><b>${sb.stuck ? '—' : sb.date}</b></td><td><b>${av.stuck ? '—' : av.date}</b></td></tr><tr><td>Months</td><td>${sb.months}</td><td>${av.months}</td></tr><tr><td>Interest paid</td><td class="money">${money(sb.interest)}</td><td class="money">${money(av.interest)}</td></tr></table>
        <div class="small" style="margin-top:8px"><b>Pay in this order:</b> ${(S.budget.method === 'avalanche' ? av : sb).order.map(esc).join(' → ') || '—'}</div>${sb.stuck ? '<div class="small neg">Your minimum payments don’t cover the interest — add an extra payment.</div>' : ''}` : emptyMsg('Add debts to compare strategies.')}</div></div>`;
  }
  if (tab === 'nospend') {
    const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(); const t = today(); let count = 0;
    const cells = [...Array(n)].map((_, i) => { const d = ymd(new Date(first.getFullYear(), first.getMonth(), i + 1)); const spent = S.budget.tx.some(x => x.date === d && x.type === 'expense'); const past = d <= t; const ns = past && !spent; if (ns) count++; return `<div class="cell" style="min-height:64px;${ns ? 'background:var(--m5)' : spent ? 'background:var(--m1)' : ''}"><span class="dn">${i + 1}</span><div class="small">${ns ? '$0 ✨' : spent ? money(sum(S.budget.tx.filter(x => x.date === d && x.type === 'expense').map(x => x.amount))) : ''}</div></div>`; });
    const off = (first.getDay() - S.settings.weekStart + 7) % 7;
    return head + `<div class="card" style="margin-bottom:14px"><b style="font-size:22px">${count}</b> no-spend days in ${MONTHS[first.getMonth()]} 🎉 <span class="muted small">Days with no expenses turn green automatically.</span></div><div class="cal">${dowOrder().map(i => `<div class="dow">${DOW[i]}</div>`).join('')}${'<div></div>'.repeat(off)}${cells.join('')}</div>`;
  }
  // year
  const y = first.getFullYear();
  const rows = [...Array(12)].map((_, m) => { const k = `${y}-${pad(m + 1)}`; const t = txIn(k); const i = sum(t.filter(x => x.type === 'income').map(x => x.amount)), e = sum(t.filter(x => x.type === 'expense').map(x => x.amount)); return { m, i, e }; });
  const max = Math.max(1, ...rows.map(r => Math.max(r.i, r.e)));
  return head + `<div class="card"><h3>${y} overview</h3><table class="tbl"><tr><th>Month</th><th>Income</th><th>Expenses</th><th>Saved</th><th style="width:40%"></th></tr>${rows.map(r => `<tr><td>${MONTHS[r.m]}</td><td class="money pos">${money(r.i)}</td><td class="money neg">${money(r.e)}</td><td class="money">${money(r.i - r.e)}</td><td><div class="bar"><span class="tr"><i style="width:${r.i / max * 100}%;background:var(--m5)"></i></span></div><div class="bar"><span class="tr"><i style="width:${r.e / max * 100}%;background:var(--m1)"></i></span></div></td></tr>`).join('')}<tr><td><b>Total</b></td><td class="money pos">${money(sum(rows.map(r => r.i)))}</td><td class="money neg">${money(sum(rows.map(r => r.e)))}</td><td class="money">${money(sum(rows.map(r => r.i - r.e)))}</td><td></td></tr></table></div>`;
});
function txForm(t) {
  const isNew = !t.id;
  formModal(isNew ? (t.type === 'income' ? 'Add income' : 'Add expense') : 'Edit transaction', [
    { name: 'amount', label: 'Amount', type: 'number', step: '0.01', min: 0, value: t.amount },
    { name: 'note', label: 'What for', value: t.note },
    { name: 'date', label: 'Date', type: 'date', value: t.date || today() },
    { name: 'type', label: 'Type', type: 'select', value: t.type, options: [['expense', 'Expense'], ['income', 'Income']] },
    { name: 'category', label: 'Category', type: 'select', value: t.category || 'Other', options: S.budget.categories },
    { name: 'tripId', label: 'Trip (optional)', type: 'select', value: t.tripId || '', options: [['', '—'], ...S.trips.map(x => [x.id, x.name])] }
  ], d => { if (!(d.amount > 0)) { toast('Enter an amount'); return false; } if (d.tripId && d.type === 'expense') d.category = 'Travel'; if (isNew) S.budget.tx.push({ id: uid(), ...d }); else Object.assign(t, d); save(); }, { del: isNew ? null : () => { S.budget.tx = S.budget.tx.filter(x => x !== t); save(); } });
}
Object.assign(ACT, {
  newTx: el => txForm({ type: el.dataset.type, tripId: el.dataset.trip || '' }),
  editTx: el => { const t = S.budget.tx.find(x => x.id === el.dataset.id); t && txForm(t); },
  exportTx: el => exportCSV(`budget-${el.dataset.k}.csv`, [['Date', 'Type', 'Category', 'Note', 'Amount'], ...txIn(el.dataset.k).map(t => [t.date, t.type, t.category, t.note, t.amount])]),
  editBill: el => { const b = S.budget.bills.find(x => x.id === el.dataset.id) || {}; const isNew = !b.id;
    formModal(isNew ? 'New bill' : 'Edit bill', [{ name: 'name', label: 'Bill', value: b.name, placeholder: 'Rent, Netflix…' }, { name: 'amount', label: 'Amount', type: 'number', step: '0.01', value: b.amount }, { name: 'day', label: 'Due day of month (1–31)', type: 'number', min: 1, value: b.day || 1 }, { name: 'category', label: 'Category', type: 'select', value: b.category || 'Bills', options: S.budget.categories }, { name: 'sub', label: 'This is a subscription', type: 'checkbox', value: b.sub }, { name: 'renew', label: 'Yearly renewal / cancel-by date (optional)', type: 'date', value: b.renew }, { name: 'remind', label: 'Remind me the day before', type: 'checkbox', value: b.remind }],
      d => { if (!d.name) return false; d.day = clamp(Number(d.day) || 1, 1, 31); if (isNew) S.budget.bills.push({ id: uid(), paid: {}, ...d }); else Object.assign(b, d); if (d.remind) askNotify(); save(); }, { del: isNew ? null : () => { S.budget.bills = S.budget.bills.filter(x => x !== b); save(); } }); },
  payBill: el => { const b = S.budget.bills.find(x => x.id === el.dataset.id); const m = el.dataset.m; b.paid = b.paid || {};
    if (b.paid[m]) { S.budget.tx = S.budget.tx.filter(x => x.id !== b.paid[m]); delete b.paid[m]; }
    else { const id = uid(); const last = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(); S.budget.tx.push({ id, type: 'expense', amount: Number(b.amount) || 0, category: b.category || 'Bills', note: b.name, date: `${m}-${pad(Math.min(b.day, last))}`, billId: b.id }); b.paid[m] = id; toast('Paid ✓ added to expenses'); }
    save(); },
  editSaving: el => { const s = S.budget.savings.find(x => x.id === el.dataset.id) || {}; const isNew = !s.id;
    formModal(isNew ? 'New savings goal' : 'Edit savings goal', [{ name: 'name', label: 'Saving for', value: s.name }, { name: 'target', label: 'Target amount', type: 'number', value: s.target }, { name: 'by', label: 'By date (optional)', type: 'date', value: s.by }], async (d, form) => { if (!d.name) return false; const f = $('[name=__img]', form).files[0]; if (f) d.img = await putImg(await fileToImage(f, 900)); if (isNew) S.budget.savings.push({ id: uid(), saved: 0, log: [], ...d }); else Object.assign(s, d); save(); }, { del: isNew ? null : () => { S.budget.savings = S.budget.savings.filter(x => x !== s); save(); }, extra: '<label class="f">Photo (optional)</label><input type="file" accept="image/*" name="__img">' }); },
  deposit: el => { const s = S.budget.savings.find(x => x.id === el.dataset.id); formModal('Add to ' + s.name, [{ name: 'amt', label: 'Amount (use minus to withdraw)', type: 'number', step: '0.01' }, { name: 'date', label: 'Date', type: 'date', value: today() }, { name: 'asExpense', label: 'Also record as a "Savings" expense in this month’s budget', type: 'checkbox', value: true }], d => { if (!d.amt) return false; s.saved = Math.round(((Number(s.saved) || 0) + d.amt) * 100) / 100; (s.log = s.log || []).push({ date: d.date, amt: d.amt }); if (d.asExpense && d.amt > 0) S.budget.tx.push({ id: uid(), type: 'expense', amount: d.amt, category: 'Savings', note: 'To ' + s.name, date: d.date }); if (s.saved >= s.target) toast('Goal reached! 🎉'); save(); }); },
  editDebt: el => { const d0 = S.budget.debts.find(x => x.id === el.dataset.id) || {}; const isNew = !d0.id;
    formModal(isNew ? 'New debt' : 'Edit debt', [{ name: 'name', label: 'Name', value: d0.name, placeholder: 'Credit card, car loan…' }, { name: 'balance', label: 'Current balance', type: 'number', step: '0.01', value: d0.balance }, { name: 'original', label: 'Starting balance (for progress)', type: 'number', step: '0.01', value: d0.original }, { name: 'rate', label: 'Interest rate (APR %)', type: 'number', step: '0.01', value: d0.rate }, { name: 'min', label: 'Minimum monthly payment', type: 'number', step: '0.01', value: d0.min }],
      d => { if (!d.name) return false; if (!d.original) d.original = d.balance; if (isNew) S.budget.debts.push({ id: uid(), log: [], ...d }); else Object.assign(d0, d); save(); }, { del: isNew ? null : () => { S.budget.debts = S.budget.debts.filter(x => x !== d0); save(); } }); },
  payDebt: el => { const d0 = S.budget.debts.find(x => x.id === el.dataset.id); formModal('Payment: ' + d0.name, [{ name: 'amt', label: 'Amount paid', type: 'number', step: '0.01', value: d0.min }, { name: 'date', label: 'Date', type: 'date', value: today() }, { name: 'asExpense', label: 'Also record as an expense', type: 'checkbox', value: true }], d => { if (!(d.amt > 0)) return false; d0.balance = Math.max(0, Math.round((Number(d0.balance) - d.amt) * 100) / 100); (d0.log = d0.log || []).push({ date: d.date, amt: d.amt }); if (d.asExpense) S.budget.tx.push({ id: uid(), type: 'expense', amount: d.amt, category: 'Bills', note: 'Debt: ' + d0.name, date: d.date }); if (!d0.balance) toast(`${d0.name} is PAID OFF! 🎉`); save(); }); },
  debtMethod: el => { S.budget.method = el.dataset.v; save(); }
});
ACT.editLimits = () => { formModal('Monthly limits', S.budget.categories.map(c => ({ name: 'L_' + c, label: c, type: 'number', min: 0, value: S.budget.limits[c] || '' })), d => { const cats = (d.__cats || '').split(',').map(x => x.trim()).filter(Boolean); const lim = {}; Object.keys(d).forEach(k => { if (k.startsWith('L_') && d[k] !== '') lim[k.slice(2)] = d[k]; }); S.budget.limits = lim; if (cats.length) S.budget.categories = [...new Set(cats)]; save(); }, { extra: `<label class="f">Categories (comma separated — add or rename)</label><input type="text" name="__cats" value="${esc(S.budget.categories.join(', '))}">` }); };
INPUT.debtExtra = el => { S.budget.extra = Number(el.value) || 0; clearTimeout(el._t); el._t = setTimeout(() => save(), 400); };

/* ---------- MEALS ---------- */
route('meals', (tab = 'plan', key) => {
  const days = weekDays(key ? parse(key) : new Date()); const ws = ymd(days[0]);
  const tabs = `<div class="tabs">${[['plan', 'Meal plan'], ['recipes', `Recipes (${S.recipes.length})`], ['shopping', `Shopping list (${S.shopping.filter(x => !x.done).length})`]].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="nav" data-h="/meals/${k}/${ws}">${l}</button>`).join('')}</div>`;
  const head = `<div class="page-head"><div><div class="page-title"><span class="tape">Meals</span></div><div class="sub">Save recipes → plan your week → send ingredients to your shopping list in one tap.</div></div></div>${tabs}`;
  if (tab === 'recipes') return head + `<div class="row" style="margin-bottom:12px"><button class="btn primary" data-act="editRecipe">＋ New recipe</button></div><div class="grid g3">${S.recipes.length ? S.recipes.map(r => `<div class="card">${r.img ? `<img data-img="${r.img}" style="width:100%;height:150px;object-fit:cover;border-radius:12px;margin-bottom:8px">` : ''}<h3>${esc(r.name)} <button class="iconbtn" data-act="editRecipe" data-id="${r.id}">✎</button></h3><div class="small muted">${r.time ? '⏱ ' + esc(r.time) + ' · ' : ''}${esc(r.tags || '')}</div><details style="margin-top:8px"><summary class="small" style="cursor:pointer;font-weight:700">Ingredients & steps</summary><pre style="white-space:pre-wrap;font-family:inherit;font-size:13px">${esc(r.ingredients)}</pre><div class="small" style="white-space:pre-wrap">${esc(r.steps || '')}</div></details><button class="btn sm" style="margin-top:8px" data-act="recipeToList" data-id="${r.id}">🛒 Add ingredients to list</button></div>`).join('') : `<div class="card">${emptyMsg('No recipes yet.')}</div>`}</div>`;
  if (tab === 'shopping') { const cats = {}; S.shopping.forEach(i => (cats[i.cat || 'Other'] = cats[i.cat || 'Other'] || []).push(i));
    return head + `<div class="card"><h3>Shopping list <span class="row"><button class="btn sm" data-act="clearBought">Clear ticked</button><button class="btn sm" data-act="copyList">Copy</button></span></h3>${quickAdd('Add an item…', 'addShop')}${S.shopping.length ? Object.entries(cats).map(([c, arr]) => `<div class="small" style="margin-top:10px;font-weight:800;color:var(--ink2)">${esc(c)}</div>${arr.map(i => `<div class="check ${i.done ? 'done' : ''}"><input type="checkbox" ${i.done ? 'checked' : ''} data-act="toggleShop" data-id="${i.id}"><div class="t">${esc(i.text)}</div><button class="iconbtn" data-act="delShop" data-id="${i.id}">✕</button></div>`).join('')}`).join('') : emptyMsg('Your list is empty.')}</div>`; }
  const slots = [['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snack']];
  return head + `<div class="row" style="margin-bottom:12px"><a class="btn" href="#/meals/plan/${ymd(addDays(days[0], -7))}">←</a><b>Week of ${fmtDate(ws, { month: 'long', day: 'numeric' })}</b><a class="btn" href="#/meals/plan/${ymd(addDays(days[0], 7))}">→</a><button class="btn primary" data-act="weekToList" data-w="${ws}">🛒 Add this week’s ingredients to shopping list</button></div>
    <div class="card" style="overflow-x:auto"><table class="tbl" style="min-width:760px"><tr><th></th>${days.map(d => `<th>${DOW[d.getDay()]} ${d.getDate()}</th>`).join('')}</tr>${slots.map(([k, l]) => `<tr><td><b>${l}</b></td>${days.map(dt => { const d = ymd(dt); const v = (S.mealPlan[d] || {})[k] || ''; const isR = S.recipes.some(r => r.id === v); return `<td><select data-in="mealPlan" data-d="${d}" data-k="${k}" style="padding:5px;font-size:13px"><option value="">—</option>${S.recipes.map(r => `<option value="${r.id}" ${v === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}${v && !isR ? `<option selected value="${esc(v)}">${esc(v)}</option>` : ''}<option value="__custom">✎ Type a meal…</option></select></td>`; }).join('')}</tr>`).join('')}</table></div>`;
});
function parseIngredients(txt) { return String(txt || '').split('\n').map(x => x.replace(/^[-•*\s]+/, '').trim()).filter(Boolean); }
function guessCat(s) { const x = s.toLowerCase(); if (/milk|cheese|yog|butter|cream|egg/.test(x)) return 'Dairy & eggs'; if (/chicken|beef|pork|fish|salmon|tuna|turkey|bacon|shrimp|tofu/.test(x)) return 'Protein'; if (/apple|banana|berr|lemon|lime|onion|garlic|tomato|lettuce|spinach|pepper|carrot|potato|avocado|herb|basil|cilantro|cucumber|broccoli|mushroom|fruit|veg/.test(x)) return 'Produce'; if (/bread|bun|tortilla|bagel/.test(x)) return 'Bakery'; if (/rice|pasta|flour|sugar|oil|salt|spice|sauce|oat|bean|can|stock|honey|vinegar/.test(x)) return 'Pantry'; if (/frozen|ice/.test(x)) return 'Frozen'; return 'Other'; }
function addToList(items) { let n = 0; items.forEach(t => { if (!S.shopping.some(i => i.text.toLowerCase() === t.toLowerCase() && !i.done)) { S.shopping.push({ id: uid(), text: t, done: false, cat: guessCat(t) }); n++; } }); return n; }
Object.assign(ACT, {
  editRecipe: el => { const r = S.recipes.find(x => x.id === el.dataset.id) || {}; const isNew = !r.id;
    formModal(isNew ? 'New recipe' : 'Edit recipe', [{ name: 'name', label: 'Recipe name', value: r.name }, { name: 'time', label: 'Time', value: r.time, placeholder: '30 min' }, { name: 'tags', label: 'Tags', value: r.tags, placeholder: 'dinner, vegetarian' }, { name: 'ingredients', label: 'Ingredients (one per line)', type: 'textarea', rows: 6, value: r.ingredients }, { name: 'steps', label: 'Steps', type: 'textarea', rows: 5, value: r.steps }],
      async (d, form) => { if (!d.name) return false; const f = $('[name=__img]', form).files[0]; if (f) d.img = await putImg(await fileToImage(f, 900)); if (isNew) S.recipes.push({ id: uid(), ...d }); else Object.assign(r, d); save(); }, { del: isNew ? null : () => { S.recipes = S.recipes.filter(x => x !== r); save(); }, extra: '<label class="f">Photo (optional)</label><input type="file" accept="image/*" name="__img">' }); },
  recipeToList: el => { const r = S.recipes.find(x => x.id === el.dataset.id); const n = addToList(parseIngredients(r.ingredients)); save(); toast(`${n} items added to your list`); },
  weekToList: el => { const ds = weekDays(parse(el.dataset.w)).map(ymd); const ids = ds.flatMap(d => Object.values(S.mealPlan[d] || {})); const ing = ids.map(id => S.recipes.find(r => r.id === id)).filter(Boolean).flatMap(r => parseIngredients(r.ingredients)); const n = addToList(ing); save(); toast(n ? `${n} items added to your shopping list` : 'Plan some recipes first'); },
  toggleShop: el => { const i = S.shopping.find(x => x.id === el.dataset.id); i.done = el.checked; save(); },
  delShop: el => { S.shopping = S.shopping.filter(x => x.id !== el.dataset.id); save(); },
  clearBought: () => { S.shopping = S.shopping.filter(x => !x.done); save(); },
  copyList: () => { const t = S.shopping.filter(x => !x.done).map(x => '• ' + x.text).join('\n'); navigator.clipboard?.writeText(t).then(() => toast('Copied — paste it anywhere'), () => toast('Copy not allowed here')); }
});
FORMS.addShop = (f, q) => { S.shopping.push({ id: uid(), text: q, done: false, cat: guessCat(q) }); };
INPUT.mealPlan = el => { let v = el.value; if (v === '__custom') { v = prompt('Meal') || ''; } const mp = S.mealPlan[el.dataset.d] = S.mealPlan[el.dataset.d] || {}; mp[el.dataset.k] = v; save(); };

/* ---------- TRAVEL ---------- */
const PACK_TEMPLATE = ['Passport / ID', 'Phone charger', 'Toiletries', 'Medication', 'Underwear', 'Socks', 'Pajamas', 'Outfits', 'Shoes', 'Swimsuit', 'Sunglasses', 'Headphones', 'Travel adapter', 'Snacks', 'Reusable water bottle', 'Wallet & cards'];
route('travel', (id) => {
  if (id) {
    const t = S.trips.find(x => x.id === id); if (!t) return emptyMsg('Trip not found');
    const spent = sum(S.budget.tx.filter(x => x.tripId === id && x.type === 'expense').map(x => x.amount));
    const days = t.start && t.end ? daysBetween(t.start, t.end) + 1 : 0; const until = t.start ? daysBetween(today(), t.start) : null;
    const itin = (t.itinerary || []).slice().sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    const packed = (t.packing || []).filter(p => p.done).length;
    return `<div class="page-head"><div><div class="page-title">✈️ <span class="tape">${esc(t.name)}</span></div><div class="sub">${esc(t.dest || '')} ${t.start ? '· ' + fmtDate(t.start) + ' – ' + fmtDate(t.end || t.start) + ` · ${days} days` : ''}${until > 0 ? ` · <b>${until} days to go!</b>` : ''}</div></div><div class="row"><a class="btn" href="#/travel">← Trips</a><button class="btn" data-act="editTrip" data-id="${id}">Edit</button></div></div>
      <div class="grid g3"><div class="card stat"><span>Trip budget</span><b class="money">${money(t.budget)}</b></div><div class="card stat"><span>Spent</span><b class="money neg">${money(spent)}</b><div class="progress"><i style="width:${t.budget ? Math.min(100, spent / t.budget * 100) : 0}%"></i></div></div><div class="card stat"><span>Packed</span><b>${packed}/${(t.packing || []).length}</b></div></div>
      <div class="grid g3" style="margin-top:16px">
        <div class="card"><h3>Itinerary <button class="btn sm primary" data-act="addItin" data-id="${id}">＋</button></h3>${itin.length ? itin.map(i => `<div class="check"><div class="t"><b>${fmtDate(i.date, { weekday: 'short', month: 'short', day: 'numeric' })}${i.time ? ' · ' + fmtTime(i.time) : ''}</b><div>${esc(i.text)}</div>${i.ref ? `<div class="meta">Ref: ${esc(i.ref)}</div>` : ''}</div><button class="iconbtn" data-act="delItin" data-id="${id}" data-iid="${i.id}">✕</button></div>`).join('') : emptyMsg('Flights, hotels, plans…')}</div>
        <div class="card"><h3>Packing list <button class="btn sm" data-act="packTemplate" data-id="${id}">Use template</button></h3>${(t.packing || []).map(p => `<div class="check ${p.done ? 'done' : ''}"><input type="checkbox" ${p.done ? 'checked' : ''} data-act="togglePack" data-id="${id}" data-pid="${p.id}"><div class="t">${esc(p.text)}</div><button class="iconbtn" data-act="delPack" data-id="${id}" data-pid="${p.id}">✕</button></div>`).join('')}${quickAdd('Add item…', 'addPack', `data-tid="${id}"`)}</div>
        <div class="card"><h3>Expenses <button class="btn sm primary" data-act="newTx" data-type="expense" data-trip="${id}">＋</button></h3>${S.budget.tx.filter(x => x.tripId === id).map(x => `<div class="check" data-act="editTx" data-id="${x.id}" style="cursor:pointer"><div class="t">${esc(x.note || x.category)}<div class="meta">${fmtDate(x.date)}</div></div><span class="money">${money(x.amount)}</span></div>`).join('') || emptyMsg('Trip expenses also appear in your monthly budget.')}
          <h3 style="margin-top:12px">Notes & memories</h3><textarea class="lined" data-fid="tnotes" data-in="tripNotes" data-id="${id}">${esc(t.notes || '')}</textarea></div></div>`;
  }
  const up = S.trips.slice().sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Travel</span></div><div class="sub">Trips show up in your calendar. Expenses flow into your budget.</div></div><button class="btn primary" data-act="editTrip">＋ New trip</button></div>
    <div class="grid g3">${up.length ? up.map(t => `<a class="card" style="text-decoration:none" href="#/travel/${t.id}">${t.img ? `<img data-img="${t.img}" style="width:100%;height:140px;object-fit:cover;border-radius:12px;margin-bottom:8px">` : ''}<h3>✈️ ${esc(t.name)}</h3><div class="small muted">${esc(t.dest || '')}${t.start ? ' · ' + fmtDate(t.start) + ' – ' + fmtDate(t.end || t.start) : ''}</div>${t.start && daysBetween(today(), t.start) > 0 ? `<div class="tag" style="margin-top:8px">${daysBetween(today(), t.start)} days to go</div>` : ''}</a>`).join('') : `<div class="card">${emptyMsg('Where to next?')}</div>`}</div>`;
});
Object.assign(ACT, {
  editTrip: el => { const t = S.trips.find(x => x.id === el.dataset.id) || {}; const isNew = !t.id;
    formModal(isNew ? 'New trip' : 'Edit trip', [{ name: 'name', label: 'Trip name', value: t.name }, { name: 'dest', label: 'Destination', value: t.dest }, { name: 'start', label: 'Start', type: 'date', value: t.start }, { name: 'end', label: 'End', type: 'date', value: t.end }, { name: 'budget', label: 'Budget', type: 'number', value: t.budget }],
      async (d, form) => { if (!d.name) return false; const f = $('[name=__img]', form).files[0]; if (f) d.img = await putImg(await fileToImage(f, 1000)); if (isNew) { const nt = { id: uid(), itinerary: [], packing: [], notes: '', ...d }; S.trips.push(nt); save(); go('/travel/' + nt.id); } else { Object.assign(t, d); save(); } }, { del: isNew ? null : () => { S.trips = S.trips.filter(x => x !== t); save(); go('/travel'); }, extra: '<label class="f">Cover photo (optional)</label><input type="file" accept="image/*" name="__img">' }); },
  addItin: el => { const t = S.trips.find(x => x.id === el.dataset.id); formModal('Add to itinerary', [{ name: 'date', label: 'Date', type: 'date', value: t.start || today() }, { name: 'time', label: 'Time', type: 'time' }, { name: 'text', label: 'Plan', placeholder: 'Flight to Lisbon, check-in…' }, { name: 'ref', label: 'Booking reference' }], d => { if (!d.text) return false; (t.itinerary = t.itinerary || []).push({ id: uid(), ...d }); save(); }); },
  delItin: el => { const t = S.trips.find(x => x.id === el.dataset.id); t.itinerary = t.itinerary.filter(i => i.id !== el.dataset.iid); save(); },
  packTemplate: el => { const t = S.trips.find(x => x.id === el.dataset.id); t.packing = t.packing || []; PACK_TEMPLATE.forEach(p => { if (!t.packing.some(x => x.text === p)) t.packing.push({ id: uid(), text: p, done: false }); }); save(); },
  togglePack: el => { const t = S.trips.find(x => x.id === el.dataset.id); t.packing.find(p => p.id === el.dataset.pid).done = el.checked; save(); },
  delPack: el => { const t = S.trips.find(x => x.id === el.dataset.id); t.packing = t.packing.filter(p => p.id !== el.dataset.pid); save(); }
});
FORMS.addPack = (f, q) => { const t = S.trips.find(x => x.id === f.dataset.tid); (t.packing = t.packing || []).push({ id: uid(), text: q, done: false }); };
INPUT.tripNotes = el => { S.trips.find(x => x.id === el.dataset.id).notes = el.value; save(false); };
