/* Tulip Days — week, month, year, habits */
'use strict';
/* ---------- WEEK ---------- */
route('week', ws => {
  ws = weekStartOf(validDate(ws) ? ws : today()); const D = weekDays(ws), w = weekInfo(ws);
  const cols = D.map(d => { const x = DAY(d), T = x.todos || [], ev = eventsOn(d), hol = holidaysOn(d), mo = x.mood ? MOODS[x.mood - 1] : null;
    return `<div class="wkday ${d === today() ? 'istoday' : ''}"><a class="wkh" href="${dayLink(d)}"><b>${parse(d).getDate()}</b><span>${DOW[parse(d).getDay()]}</span>${mo ? `<i class="mdot" style="background:${mo[2]}" title="${mo[1]}"></i>` : ''}${(x.stickers || []).slice(0, 2).join('')}</a>
      ${hol.concat(ev.map(e => `${e.emoji || '📌'} ${e.time ? fmtTime(e.time) + ' ' : ''}${e.title}`)).map(t => `<div class="wkev">${esc(t)}</div>`).join('')}
      ${x.hl ? `<div class="wkhl">${esc(x.hl)}</div>` : ''}
      <div class="wktodos">${T.filter(t => !t.moved).map(t => `<label class="row small"><input type="checkbox" data-change="wkChk" data-d="${d}" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="${t.done ? 'muted strike' : ''}">${esc(t.t)}</span></label>`).join('')}</div>
      <form class="addrow noprint" data-form="addTodo" data-d="${d}"><input type="text" name="t" placeholder="+ task" autocomplete="off"></form></div>`; }).join('');
  const habGrid = S.habits.length ? `<div class="card"><h3>🌱 Habits this week</h3><div class="tblwrap"><table class="habtbl"><tr><th></th>${D.map(d => `<th>${DOW[parse(d).getDay()][0]}</th>`).join('')}<th></th></tr>${S.habits.map(h => `<tr><td class="hname">${h.emoji} ${esc(h.name)}</td>${D.map(d => habitDue(h, d) ? `<td><button class="hcell ${(DAY(d).habits || {})[h.id] ? 'on' : ''}" style="--c:${h.color}" data-act="habTog" data-d="${d}" data-h="${h.id}" aria-label="${esc(h.name)} ${d}"></button></td>` : '<td class="off">·</td>').join('')}<td class="small muted">${Math.round(habitRate(h, D[0], D[6]) * 100)}%</td></tr>`).join('')}</table></div></div>` : '';
  return `${pageHead(`Week of ${fmtDate(D[0])}`, `Week ${isoWeek(D[3])} · ${fmtDate(D[0], { month: 'long', day: 'numeric' })} – ${fmtDate(D[6], { month: 'long', day: 'numeric', year: 'numeric' })}`, `<a class="btn" href="#/week/${shift(ws, -7)}">${ic('left', 15)}</a><a class="btn" href="#/week/${weekStartOf(today())}">This week</a><a class="btn" href="#/week/${shift(ws, 7)}">${ic('right', 15)}</a>`)}
  <div class="card wkfocus"><label class="f" style="margin-top:0">This week’s focus</label><input type="text" data-in="wkf" data-ws="${ws}" data-k="focus" data-fid="wkf" value="${esc(w.focus)}" placeholder="What would make this week feel good?"></div>
  <div class="wkgrid">${cols}</div>
  <div class="grid g2 top-start" style="margin-top:16px">${habGrid}<div class="card"><h3>📝 Week notes</h3><textarea class="gridpaper" rows="6" data-in="wkf" data-ws="${ws}" data-k="notes" data-fid="wkn">${esc(w.notes)}</textarea></div></div>`;
});
INPUT.wkf = el => { weekInfo(el.dataset.ws)[el.dataset.k] = el.value; save(false); };
CHANGE.wkChk = el => { const t = (DAY(el.dataset.d).todos || []).find(t => t.id === el.dataset.id); if (t) { t.done = el.checked; save(); } };

/* ---------- MONTH ---------- */
function monthCells(k) { const [y, m] = k.split('-').map(Number), first = new Date(y, m - 1, 1), off = (first.getDay() - (S.settings.weekStart ?? 1) + 7) % 7, n = lastDayOf(y, m - 1); const cells = []; for (let i = 0; i < off; i++) cells.push(null); for (let i = 1; i <= n; i++) cells.push(`${k}-${pad(i)}`); while (cells.length % 7) cells.push(null); return cells; }
const dowHead = () => [...Array(7)].map((_, i) => DOW[(i + (S.settings.weekStart ?? 1)) % 7]);
route('month', k => {
  k = /^\d{4}-\d{2}$/.test(k || '') ? k : thisMonth(); const mg = monthGoals(k), D = monthCells(k).filter(Boolean);
  const cal = monthCells(k).map(d => { if (!d) return '<div class="mc blank"></div>'; const x = DAY(d), mo = x.mood ? MOODS[x.mood - 1] : null, ev = eventsOn(d), hol = holidaysOn(d), T = (x.todos || []).filter(t => !t.moved);
    return `<a class="mc ${d === today() ? 'istoday' : ''} ${hasContent(d) ? 'filled' : ''}" href="${dayLink(d)}" style="${mo ? `--mc:${mo[2]}` : ''}"><span class="mcd">${parse(d).getDate()}</span>${mo ? `<i class="mdot" style="background:${mo[2]}"></i>` : ''}<span class="mcs">${(x.stickers || []).slice(0, 3).join('')}</span>
      ${hol.concat(ev.map(e => (e.emoji || '📌') + ' ' + e.title)).slice(0, 2).map(t => `<span class="mce">${esc(t)}</span>`).join('')}${x.hl ? `<span class="mch">${esc(x.hl)}</span>` : ''}${T.length ? `<span class="mct">✓ ${T.filter(t => t.done).length}/${T.length}</span>` : ''}</a>`; }).join('');
  const filled = D.filter(hasContent).length, moods = D.map(d => DAY(d).mood).filter(Boolean), avg = moods.length ? sum(moods) / moods.length : 0;
  const habs = S.habits.length ? `<div class="card"><h3>🌱 Habit tracker · ${MONTHS[+k.slice(5) - 1]}</h3><div class="tblwrap"><table class="habtbl month"><tr><th></th>${D.map(d => `<th>${parse(d).getDate()}</th>`).join('')}<th>%</th></tr>${S.habits.map(h => `<tr><td class="hname">${h.emoji} ${esc(h.name)}</td>${D.map(d => habitDue(h, d) ? `<td><button class="hcell ${(DAY(d).habits || {})[h.id] ? 'on' : ''}" style="--c:${h.color}" data-act="habTog" data-d="${d}" data-h="${h.id}" aria-label="${esc(h.name)} ${d}"></button></td>` : '<td class="off">·</td>').join('')}<td class="small">${Math.round(habitRate(h, D[0], D[D.length - 1] > today() ? (today() >= D[0] ? today() : D[0]) : D[D.length - 1]) * 100)}</td></tr>`).join('')}</table></div></div>` : '';
  return `${pageHead(monthName(k), `${plural(filled, 'page')} written${moods.length ? ` · average mood ${MOODS[Math.round(avg) - 1][0]}` : ''}`, `<a class="btn" href="#/month/${addYM(k, -1)}">${ic('left', 15)}</a><a class="btn" href="#/month/${thisMonth()}">This month</a><a class="btn" href="#/month/${addYM(k, 1)}">${ic('right', 15)}</a><a class="btn" href="#/print/month/${k}">${ic('print', 15)}</a>`)}
  <div class="grid month-grid top-start"><div class="card mcal"><div class="mhead">${dowHead().map(x => `<span>${x}</span>`).join('')}</div><div class="mgrid">${cal}</div></div>
  <div class="stack"><div class="card"><h3>🎯 Month focus</h3><input type="text" data-in="mfocus" data-k="${k}" data-fid="mf" value="${esc(mg.focus)}" placeholder="One theme for this month"></div>
  <div class="card"><h3>🌷 Month goals</h3>${checklist('mgoal', mg.goals, k)}</div>
  <div class="card"><h3>🙂 Mood this month</h3><div class="mbar">${MOODS.map(([e, l, c], i) => { const n = moods.filter(v => v === i + 1).length; return `<div title="${l}: ${n}"><i style="height:${moods.length ? Math.max(4, n / moods.length * 100) : 4}%;background:${c}"></i><span>${e}</span><small>${n}</small></div>`; }).join('')}</div></div></div></div>
  ${habs}`;
});
INPUT.mfocus = el => { monthGoals(el.dataset.k).focus = el.value; save(false); };
/* reusable checklist: kind = mgoal | ygoal | litem */
function checklist(kind, items, key) { return `<div class="clist">${items.map((it, i) => `<div class="todo ${it.done ? 'isdone' : ''}"><input type="checkbox" data-change="clChk" data-kind="${kind}" data-key="${key}" data-i="${i}" ${it.done ? 'checked' : ''}><input type="text" class="tt" data-in="clT" data-kind="${kind}" data-key="${key}" data-i="${i}" data-fid="${kind}${it.id}" value="${esc(it.t)}"><button class="x noprint" data-act="clDel" data-kind="${kind}" data-key="${key}" data-i="${i}" title="Delete">✕</button></div>`).join('')}</div>
  <form class="addrow noprint" data-form="clAdd" data-kind="${kind}" data-key="${key}"><input type="text" name="t" placeholder="Add and press Enter" autocomplete="off" data-fid="add${kind}${key}"><button class="btn sm" type="submit">Add</button></form>`; }
function clArr(kind, key) { if (kind === 'mgoal') return monthGoals(key).goals; if (kind === 'ygoal') return S.goals.year; if (kind === 'litem') return (S.lists.find(l => l.id === key) || { items: [] }).items; if (kind === 'inbox') return S.inbox; return []; }
CHANGE.clChk = el => { const a = clArr(el.dataset.kind, el.dataset.key), it = a[+el.dataset.i]; if (it) { it.done = el.checked; if (el.checked && a.every(x => x.done)) confetti(); save(); } };
INPUT.clT = el => { const it = clArr(el.dataset.kind, el.dataset.key)[+el.dataset.i]; if (it) { it.t = el.value; save(false); } };
ACT.clDel = el => { clArr(el.dataset.kind, el.dataset.key).splice(+el.dataset.i, 1); save(); };
FORMS.clAdd = (f, d) => { const t = (d.t || '').trim(); if (!t) return; clArr(f.dataset.kind, f.dataset.key).push({ id: 'x' + uid(), t, done: false }); save(); const fid = `add${f.dataset.kind}${f.dataset.key}`; setTimeout(() => { const i = $(`[data-fid="${fid}"]`); i && i.focus(); }, 30); };

/* ---------- YEAR ---------- */
route('year', (yy, by) => {
  const y = +(yy || S.settings.year || parse(today()).getFullYear()); by = by || 'mood';
  const color = d => { const x = DAY(d); if (by === 'mood') return x.mood ? MOODS[x.mood - 1][2] : ''; if (by === 'pages') return hasContent(d) ? 'var(--m1)' : ''; const h = S.habits.find(h => h.id === by); return h && (x.habits || {})[h.id] ? h.color : ''; };
  const months = MONTHS.map((mn, mi) => { const k = `${y}-${pad(mi + 1)}`; return `<div class="ymon"><a class="ymt" href="#/month/${k}">${mn}</a><div class="ymg">${dowHead().map(x => `<b>${x[0]}</b>`).join('')}${monthCells(k).map(d => d ? `<a href="${dayLink(d)}" class="yd ${d === today() ? 'istoday' : ''} ${holidaysOn(d).length || eventsOn(d).length ? 'hasev' : ''}" style="${color(d) ? `background:${color(d)}` : ''}" title="${fmtDate(d, { month: 'long', day: 'numeric' })}">${parse(d).getDate()}</a>` : '<i></i>').join('')}</div></div>`; }).join('');
  const all = []; for (let d = `${y}-01-01`; d <= `${y}-12-31`; d = shift(d, 1)) all.push(d);
  const pages = all.filter(hasContent).length, photos = all.filter(d => DAY(d).photo).length, doodles = all.filter(d => DAY(d).doodle).length;
  const legend = by === 'mood' ? MOODS.map(([e, l, c]) => `<span><i style="background:${c}"></i>${e} ${l}</span>`).join('') : `<span><i style="background:${by === 'pages' ? 'var(--m1)' : (S.habits.find(h => h.id === by) || {}).color}"></i>${by === 'pages' ? 'Page written' : 'Habit done'}</span>`;
  return `${pageHead(`${y} at a glance`, `${plural(pages, 'page')} written · ${plural(photos, 'photo')} · ${plural(doodles, 'doodle')} · writing streak ${writingStreak()} 🔥`, `<a class="btn" href="#/year/${y - 1}/${by}">${ic('left', 15)}</a><a class="btn" href="#/year/${y + 1}/${by}">${ic('right', 15)}</a><a class="btn" href="#/print/year/${y}">${ic('print', 15)}</a>`)}
  <div class="grid g2 top-start"><div class="card"><h3>🌷 Word of the year</h3><input type="text" class="wordyear" data-in="gword" data-fid="gw" value="${esc(S.goals.word)}" placeholder="Bloom"></div><div class="card"><h3>🎯 ${y} goals</h3>${checklist('ygoal', S.goals.year, y)}</div></div>
  <div class="chips noprint" style="margin-top:16px"><span class="small muted">Color days by:</span><a class="chip ${by === 'mood' ? 'on' : ''}" href="#/year/${y}/mood">Mood</a><a class="chip ${by === 'pages' ? 'on' : ''}" href="#/year/${y}/pages">Pages written</a>${S.habits.map(h => `<a class="chip ${by === h.id ? 'on' : ''}" href="#/year/${y}/${h.id}">${h.emoji} ${esc(h.name)}</a>`).join('')}</div>
  <div class="legend">${legend}</div><div class="ygrid">${months}</div>`;
});
INPUT.gword = el => { S.goals.word = el.value; save(false); };

/* ---------- HABITS ---------- */
route('habits', () => {
  const t = today(), m0 = thisMonth() + '-01';
  return `${pageHead('Habits', 'Small things, done most days', `<button class="btn primary" data-act="newHabit">${ic('plus', 15)} New habit</button>`)}
  ${S.habits.length ? `<div class="grid g2">${S.habits.map(h => { const st = habitStreak(h), r7 = habitRate(h, shift(t, -6), t), rm = habitRate(h, m0, t); let best = 0, cur = 0; for (let d = shift(t, -365); d <= t; d = shift(d, 1)) { if (!habitDue(h, d)) continue; if ((DAY(d).habits || {})[h.id]) { cur++; best = Math.max(best, cur); } else cur = 0; }
    return `<div class="card" style="border-top-color:${h.color}"><div class="spread"><h3 style="margin:0">${h.emoji} ${esc(h.name)}</h3><button class="btn sm" data-act="editHabit" data-id="${h.id}">Edit</button></div>
    <div class="small muted">${h.dow && h.dow.length && h.dow.length < 7 ? h.dow.map(x => DOW[x]).join(', ') : 'Every day'}</div>
    <div class="row" style="gap:18px;margin:10px 0"><div class="stat"><span class="lbl">Streak</span><b>${st}🔥</b></div><div class="stat"><span class="lbl">Best</span><b>${best}</b></div><div class="stat"><span class="lbl">7 days</span><b>${Math.round(r7 * 100)}%</b></div><div class="stat"><span class="lbl">This month</span><b>${Math.round(rm * 100)}%</b></div></div>
    <div class="hdots">${[...Array(28)].map((_, i) => { const d = shift(t, i - 27); const due = habitDue(h, d), on = (DAY(d).habits || {})[h.id]; return `<button class="hcell ${on ? 'on' : ''} ${due ? '' : 'nd'}" style="--c:${h.color}" data-act="habTog" data-d="${d}" data-h="${h.id}" title="${fmtDate(d)}"></button>`; }).join('')}</div></div>`; }).join('')}</div>` : `<div class="card">${emptyMsg('No habits yet. Pick a few to start:')}<div class="libgrid">${HABIT_PICKS.map(([e, n]) => `<button data-act="quickHabit" data-e="${e}" data-n="${esc(n)}"><span>${e}</span>${esc(n)}</button>`).join('')}</div></div>`}`;
});
function habitForm(h, isNew) {
  formModal(isNew ? 'New habit' : 'Edit habit', [{ name: 'name', label: 'Habit', value: h.name, required: true, placeholder: 'Read 10 pages' }, { name: 'emoji', label: 'Emoji', value: h.emoji, half: true }, { type: 'html', html: '' },
    { type: 'colors', name: 'color', label: 'Color', value: h.color }, { type: 'html', html: `<label class="f">Which days?</label><div class="pick">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label><input type="checkbox" name="dow_${d}" ${!h.dow.length || h.dow.includes(d) ? 'checked' : ''}><span class="chip">${DOW[d]}</span></label>`).join('')}</div>` }],
  dd => { const dow = [0, 1, 2, 3, 4, 5, 6].filter(d => dd['dow_' + d]); Object.assign(h, { name: dd.name, emoji: dd.emoji || '🌱', color: dd.color || h.color, dow: dow.length === 7 ? [] : dow }); if (isNew) S.habits.push(h); save(); },
  { del: isNew ? null : { msg: 'Delete this habit and its history?', fn: () => { S.habits = S.habits.filter(x => x.id !== h.id); Object.values(S.days).forEach(x => x.habits && delete x.habits[h.id]); save(); } } });
}
ACT.newHabit = () => habitForm({ id: 'h' + uid(), name: '', emoji: '🌱', color: PALETTE[S.habits.length % PALETTE.length], dow: [] }, true);
ACT.editHabit = el => { const h = S.habits.find(h => h.id === el.dataset.id); h && habitForm(h, false); };
ACT.quickHabit = el => { S.habits.push({ id: 'h' + uid(), name: el.dataset.n, emoji: el.dataset.e, color: PALETTE[S.habits.length % PALETTE.length], dow: [] }); save(); toast('Habit added 🌱'); };
