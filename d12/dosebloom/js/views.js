/* Dose & Bloom — helpers, today, shots, plan */
'use strict';
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="dbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ee0b8"/><stop offset="1" stop-color="#2f9e7a"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="18" fill="url(#dbg)"/><path d="M32 47c-8-4-13-10-13-17a8 8 0 0 1 13-6 8 8 0 0 1 13 6c0 7-5 13-13 17z" fill="#fff"/><path d="M32 24v-9M28 15h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
const U = () => S.settings.unit; const W = v => `${r1(v)} ${U()}`;
const sortD = a => [...a].sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : (x.t || '') < (y.t || '') ? -1 : 1);
const lastShot = () => sortD(S.shots).pop();
function nextDose() { const P = S.plan, L = lastShot(); const ev = Math.max(1, num(P.every) || 7);
  if (L) return ymd(addDays(parse(L.d), ev));
  if (ev === 7) { const t = new Date(); const diff = (num(P.day) - t.getDay() + 7) % 7; return ymd(addDays(t, diff)); } return today(); }
const daysTo = d => daysBetween(today(), d);
const nextStep = () => (S.plan.steps || []).filter(s => s.from > today()).sort((a, b) => a.from < b.from ? -1 : 1)[0];
const curDose = () => { const past = (S.plan.steps || []).filter(s => s.from <= today()).sort((a, b) => a.from < b.from ? -1 : 1).pop(); return past ? past.dose : S.plan.dose; };
function siteSuggest() { const last = {}; sortD(S.shots).forEach(s => { if (s.site) last[s.site] = s.d; }); return SITES.map(s => s[0]).sort((a, b) => (last[a] || '0') < (last[b] || '0') ? -1 : (last[a] || '0') > (last[b] || '0') ? 1 : 0)[0]; }
const WS = () => sortD(S.weights);
const startW = () => num(S.settings.start) || (WS()[0] || {}).v || 0;
const curW = () => (WS().slice(-1)[0] || {}).v || startW();
const lost = () => r1(startW() - curW());
const pctLost = () => startW() ? r1(lost() / startW() * 100) : 0;
function bmi(w = curW()) { const h = num(S.settings.heightIn); if (!h || !w) return 0; const lb = U() === 'kg' ? w * 2.20462 : w; return r1(703 * lb / (h * h)); }
function perWeek(days = 28) { const L = WS(); if (L.length < 2) return 0; const end = L[L.length - 1], from = shift(end.d, -days); const st = L.find(x => x.d >= from) || L[0]; const dd = Math.max(1, daysBetween(st.d, end.d)); return r1((st.v - end.v) / dd * 7); }
const goalPct = () => { const s = startW(), g = num(S.settings.goal); return s && g && s > g ? clamp(Math.round((s - curW()) / (s - g) * 100), 0, 100) : 0; };
const supplyLeft = () => num(S.plan.supply.left);
const T = () => dayRec(today());

/* svg line chart: pts = [{d, v}] */
function lineChart(pts, { goal, h = 200, unit = '', color = 'var(--m1)', id = 'lc' } = {}) {
  if (pts.length < 2) return `<div class="empty small">Log a few entries to see your chart.</div>`;
  const W_ = 640, P = 30, xs = pts.map(p => parse(p.d).getTime()), vs = pts.map(p => p.v); if (goal) vs.push(goal);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), lo = Math.floor(Math.min(...vs) - 2), hi = Math.ceil(Math.max(...vs) + 2);
  const X = t => P + (t - x0) / Math.max(1, x1 - x0) * (W_ - P * 2), Y = v => 12 + (hi - v) / Math.max(1, hi - lo) * (h - 36);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)},${Y(p.v).toFixed(1)}`).join('');
  const ticks = [lo, Math.round((lo + hi) / 2), hi];
  return `<svg class="lchart" viewBox="0 0 ${W_} ${h}" preserveAspectRatio="none" role="img"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    ${ticks.map(t => `<line x1="${P}" x2="${W_ - P}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="2" y="${Y(t) + 4}" class="ax">${t}</text>`).join('')}
    ${goal ? `<line x1="${P}" x2="${W_ - P}" y1="${Y(goal)}" y2="${Y(goal)}" class="goal"/><text x="${W_ - P}" y="${Y(goal) - 5}" text-anchor="end" class="ax gl">goal ${goal}</text>` : ''}
    <path d="${line}L${X(x1)},${h - 24}L${X(x0)},${h - 24}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${X(x1)}" cy="${Y(pts[pts.length - 1].v)}" r="5" fill="${color}"/>
    <text x="${P}" y="${h - 6}" class="ax">${fmtDate(pts[0].d)}</text><text x="${W_ - P}" y="${h - 6}" text-anchor="end" class="ax">${fmtDate(pts[pts.length - 1].d)}</text></svg>`;
}
function bodyMap(sel, last = {}, sug = '') { return `<svg class="bodymap" viewBox="0 0 100 100"><g class="bm"><circle cx="50" cy="12" r="7"/><rect x="37" y="21" width="26" height="42" rx="8"/><rect x="26" y="23" width="8.5" height="34" rx="4.2" transform="rotate(9 34 23)"/><rect x="65.5" y="23" width="8.5" height="34" rx="4.2" transform="rotate(-9 66 23)"/><rect x="38" y="58" width="11.5" height="38" rx="5.5"/><rect x="50.5" y="58" width="11.5" height="38" rx="5.5"/></g>
  ${SITES.map(([k, l, x, y]) => `<g class="site ${sel === k ? 'on' : ''} ${sug === k ? 'sug' : ''}" data-site="${k}"><circle cx="${x}" cy="${y}" r="4.3"/><text x="${x}" y="${y + 1.3}" text-anchor="middle">${last[k] ? Math.min(99, daysTo(last[k]) * -1) : '·'}</text></g>`).join('')}</svg>`; }

/* ---------- today ---------- */
route('home', () => { const n = nextDose(), dn = daysTo(n), t = T(), s = S.settings, st = nextStep(), L = lastShot(), gp = goalPct();
  const effToday = S.effects.filter(e => e.d === today());
  return `<div class="hello"><div><div class="kicker">${longDate(today())}</div><h1 class="page-title">${esc(greeting())}${s.name ? ', ' + esc(s.name) : ''} 🌿</h1></div>${IS_DEMO || S.shots.length ? `<div class="sub">Week ${Math.max(1, Math.floor(daysBetween(s.startDate || (sortD(S.shots)[0] || {}).d || today(), today()) / 7) + 1)} of your journey</div>` : ''}</div>
  <div class="grid home-grid"><div class="stack">
    <div class="card dosecard ${dn <= 0 ? 'due' : ''}"><div class="dosel"><div class="kicker">${dn < 0 ? 'Shot overdue' : dn === 0 ? 'Shot day' : 'Next shot'}</div><div class="dbig">${dn < 0 ? Math.abs(dn) + '<small> days late</small>' : dn === 0 ? 'Today' : dn + '<small> ' + (dn === 1 ? 'day' : 'days') + '</small>'}</div>
      <div class="sub">${fmtDate(n, { weekday: 'long', month: 'short', day: 'numeric' })} · ${esc(S.plan.med)} ${curDose()} ${esc(S.plan.unit)}${S.plan.time ? ' · ' + fmtTime(S.plan.time) : ''}</div>
      ${st ? `<div class="small" style="margin-top:6px">⬆️ Dose goes to <b>${st.dose} ${esc(S.plan.unit)}</b> on ${fmtDate(st.from)} (${daysTo(st.from)} days)</div>` : ''}
      <div class="row" style="margin-top:14px"><button class="btn primary" data-act="logShot">💉 Log my shot</button>${L ? `<span class="small muted">Last: ${fmtDate(L.d)} · ${SITEM[L.site] ? SITEM[L.site][1] : ''}</span>` : ''}</div></div>
      <div class="dosering">${ring(dn <= 0 ? 100 : 100 - dn / Math.max(1, num(S.plan.every)) * 100, 132, dn <= 0 ? '💉' : String(dn), dn <= 0 ? 'ready' : 'days')}</div></div>
    <div class="card"><div class="spread"><h3>⚖️ Weight</h3><div class="row"><button class="btn sm primary" data-act="logWeight">+ Weigh in</button><a class="btn sm" href="#/weight">Details</a></div></div>
      <div class="grid g4 minis"><div><small>Now</small><b>${W(curW())}</b></div><div><small>Lost</small><b class="ok">${lost() > 0 ? '−' : ''}${Math.abs(lost())} ${U()}</b></div><div><small>% of start</small><b>${pctLost()}%</b></div><div><small>Per week</small><b>${perWeek() > 0 ? '−' : ''}${Math.abs(perWeek())}</b></div></div>
      ${lineChart(WS().slice(-40).map(x => ({ d: x.d, v: x.v })), { goal: num(s.goal) || 0, h: 180 })}
      ${s.goal ? `<div class="spread small" style="margin-top:6px"><span>Goal ${W(s.goal)}</span><span><b>${gp}%</b> of the way · ${W(Math.max(0, curW() - s.goal))} to go</span></div><div class="pbar"><i style="width:${gp}%"></i></div>` : ''}</div>
  </div><div class="stack">
    <div class="card"><h3>🥗 Today's basics</h3><div class="habits">${habit('p', '🍗', 'Protein', t.p, s.protein, 'g', [10, 20, 30])}${habit('w', '💧', 'Water', t.w, s.waterGoal, s.water, s.water === 'ml' ? [250, 500] : [8, 16])}${habit('f', '🥦', 'Fiber', t.f, s.fiber, 'g', [3, 5])}</div></div>
    <div class="card"><h3>🧠 Food noise & hunger</h3>${scale5('noise', 'Food noise', t.noise, ['Silent', 'Quiet', 'Some', 'Loud', 'Very loud'])}${scale5('hunger', 'Hunger', t.hunger, ['None', 'Low', 'Normal', 'Hungry', 'Starving'])}</div>
    <div class="card"><div class="spread"><h3>🌡️ How do you feel?</h3><a class="btn sm" href="#/effects">History</a></div>${effToday.length ? `<div class="chips" style="margin-bottom:8px">${effToday.map(e => `<span class="chip on">${EFM[e.k][2]} ${EFM[e.k][1]} · ${e.sev}/5</span>`).join('')}</div>` : '<div class="small muted" style="margin-bottom:8px">Feeling good? Nothing to log. 🌸</div>'}
      <div class="chips">${EFFECTS.slice(0, 8).map(([k, l, e]) => `<button class="chip" data-act="logEffect" data-k="${k}">${e} ${l}</button>`).join('')}<button class="chip" data-act="logEffect">More…</button></div></div>
    ${S.plan.supply.left !== undefined && S.plan.supply.left !== '' && supplyLeft() <= num(S.plan.supply.refillAt) ? `<a class="card linkcard warncard" href="#/plan">📦 Only <b>${supplyLeft()}</b> ${supplyLeft() === 1 ? 'dose' : 'doses'} left. Time to order a refill.</a>` : ''}
  </div></div>`; });
function habit(k, e, l, v, goal, u, steps) { const p = goal ? Math.min(100, Math.round(num(v) / goal * 100)) : 0;
  return `<div class="habit"><div class="hring" style="--p:${p / 100}"><span>${e}</span></div><div class="t"><b>${l}</b><small>${num(v)} / ${goal} ${u}</small><div class="row hb">${steps.map(s => `<button class="btn sm" data-act="hab" data-k="${k}" data-v="${s}">+${s}</button>`).join('')}<button class="btn sm ghost" data-act="habSet" data-k="${k}" title="Type an amount">✎</button></div></div></div>`; }
function scale5(k, l, v, labels) { return `<div class="sc5"><span class="small"><b>${l}</b> ${v ? '· ' + labels[v - 1] : ''}</span><div>${[1, 2, 3, 4, 5].map(i => `<button class="${v === i ? 'on' : ''}" data-act="sc5" data-k="${k}" data-v="${i}" title="${labels[i - 1]}">${i}</button>`).join('')}</div></div>`; }
ACT.hab = el => { const r = T(); r[el.dataset.k] = num(r[el.dataset.k]) + +el.dataset.v; save(); const g = { p: S.settings.protein, w: S.settings.waterGoal, f: S.settings.fiber }[el.dataset.k]; if (g && r[el.dataset.k] >= g && r[el.dataset.k] - +el.dataset.v < g) { confetti(); toast('Goal reached! 🎉'); } };
ACT.habSet = el => { const k = el.dataset.k, r = T(); formModal({ p: 'Protein today (g)', w: `Water today (${S.settings.water})`, f: 'Fiber today (g)' }[k], [{ name: 'v', label: 'Total for today', type: 'number', value: r[k], min: 0 }], d => { r[k] = Math.max(0, num(d.v)); save(); }); };
ACT.sc5 = el => { const r = T(); r[el.dataset.k] = r[el.dataset.k] === +el.dataset.v ? 0 : +el.dataset.v; save(); };

/* ---------- shots ---------- */
route('shots', () => { const L = sortD(S.shots).reverse(), last = {}; sortD(S.shots).forEach(s => { if (s.site) last[s.site] = s.d; }); const sug = siteSuggest();
  const onTime = (() => { const A = sortD(S.shots); if (A.length < 2) return 100; let ok = 0; for (let i = 1; i < A.length; i++) if (Math.abs(daysBetween(A[i - 1].d, A[i].d) - num(S.plan.every)) <= 1) ok++; return Math.round(ok / (A.length - 1) * 100); })();
  return `${pageHead('Shot log', `${plural(S.shots.length, 'shot')} logged · ${onTime}% on schedule`, `<button class="btn" data-act="shotICS">${ic('cal', 15)} Weekly reminder</button><button class="btn primary" data-act="logShot">💉 Log shot</button>`)}
  <div class="grid g2 top-start"><div class="card"><h3>📍 Site rotation</h3><div class="small muted">Numbers show days since each spot was used. Next suggested: <b class="hl">${SITEM[sug][1]}</b></div>${bodyMap('', last, sug)}</div>
  <div class="card"><h3>📅 History</h3>${L.length ? `<div class="tblwrap"><table class="tbl"><tr><th>Date</th><th>Dose</th><th>Site</th><th class="n">Pain</th><th></th></tr>${L.map(s => `<tr class="clickrow" data-act="editShot" data-id="${s.id}"><td>${fmtDate(s.d, { month: 'short', day: 'numeric', year: 'numeric' })}<div class="small muted">${s.t ? fmtTime(s.t) : ''}</div></td><td><b>${s.dose}</b> ${esc(S.plan.unit)}<div class="small muted">${esc(s.med || '')}</div></td><td>${SITEM[s.site] ? SITEM[s.site][1] : '—'}</td><td class="n">${s.pain ? '●'.repeat(s.pain) : ''}</td><td class="small muted">${esc(s.notes || '')}</td></tr>`).join('')}</table></div>` : emptyMsg('No shots logged yet.')}</div></div>`; });
function shotModal(s) { const isNew = !s; s = s || { d: today(), t: new Date().toTimeString().slice(0, 5), dose: curDose(), med: S.plan.med, site: siteSuggest(), pain: 1, notes: '' }; let site = s.site; const last = {}; sortD(S.shots).forEach(x => { if (x.site && x !== s) last[x.site] = x.d; });
  const m = formModal(isNew ? 'Log your shot' : 'Edit shot', [{ name: 'd', label: 'Date', type: 'date', value: s.d, half: true }, { name: 't', label: 'Time', type: 'time', value: s.t, half: true }, { name: 'dose', label: `Dose (${S.plan.unit})`, type: 'number', step: 'any', value: s.dose, half: true }, { name: 'med', label: 'Medication', type: 'select', options: MEDS, value: s.med, half: true },
    { type: 'html', html: `<label class="f">Where? <span class="muted" style="font-weight:600">· tap a spot (suggested spot glows)</span></label><div class="bmwrap">${bodyMap(site, last, isNew ? siteSuggest() : '')}</div><div class="center small" id="sitelbl"><b>${SITEM[site] ? SITEM[site][1] : 'Pick a spot'}</b></div>` },
    { name: 'pain', label: 'How did it feel?', type: 'select', options: [[1, '😌 Easy'], [2, '😐 A little sting'], [3, '😣 Ouch']], value: s.pain }, { name: 'notes', label: 'Notes', value: s.notes, placeholder: 'New pen, bruising, felt fine…' }],
    d => { Object.assign(s, d, { dose: num(d.dose), pain: +d.pain, site }); if (isNew) { s.id = 'x' + uid(); S.shots.push(s); if (S.plan.supply.left !== undefined && S.plan.supply.left !== '') S.plan.supply.left = Math.max(0, supplyLeft() - 1); } save(); if (isNew) { toast('Shot logged 💉 Next one ' + fmtDate(nextDose(), { weekday: 'short', month: 'short', day: 'numeric' })); confetti(); } },
    { del: isNew ? null : () => { S.shots = S.shots.filter(x => x !== s); save(); } });
  m.addEventListener('click', e => { const g = e.target.closest('[data-site]'); if (!g) return; site = g.dataset.site; $$('.site', m).forEach(x => x.classList.toggle('on', x.dataset.site === site)); $('#sitelbl', m).innerHTML = `<b>${SITEM[site][1]}</b>`; }); }
ACT.logShot = () => shotModal(); ACT.editShot = el => shotModal(S.shots.find(x => x.id === el.dataset.id));
ACT.shotICS = () => { const n = nextDose(); download('shot-reminder.ics', buildICS([{ uid: 'shot', date: n, title: '💉 ' + S.plan.med + ' shot day', desc: 'Log it in Dose & Bloom', rrule: num(S.plan.every) === 7 ? 'FREQ=WEEKLY' : `FREQ=DAILY;INTERVAL=${Math.max(1, num(S.plan.every))}` }]), 'text/calendar'); toast('Open the file to add a repeating reminder to your calendar'); };

/* ---------- plan + supply ---------- */
route('plan', () => { const P = S.plan, sp = P.supply, st = (P.steps || []).sort((a, b) => a.from < b.from ? -1 : 1), left = supplyLeft(), weeks = left * Math.max(1, num(P.every)) / 7;
  return `${pageHead('My plan', 'Medication, dose steps and supplies', `<button class="btn primary" data-act="editPlan">Edit plan</button>`)}
  <div class="grid g3 statgrid"><div class="card stat"><span class="lbl">Medication</span><b class="sm">${esc(P.med)}</b><span class="small muted">${esc(P.brand || '')}</span></div><div class="card stat"><span class="lbl">Current dose</span><b>${curDose()} <small>${esc(P.unit)}</small></b><span class="small muted">every ${num(P.every) === 7 ? 'week' : P.every + ' days'}${num(P.every) === 7 ? ' · ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][num(P.day)] + 's' : ''}</span></div><div class="card stat"><span class="lbl">Next shot</span><b class="sm">${fmtDate(nextDose(), { weekday: 'short', month: 'short', day: 'numeric' })}</b><span class="small muted">${daysTo(nextDose()) <= 0 ? 'due now' : 'in ' + plural(daysTo(nextDose()), 'day')}</span></div></div>
  <div class="grid g2 top-start" style="margin-top:16px"><div class="card"><div class="spread"><h3>🪜 Dose steps</h3><button class="btn sm" data-act="addStep">+ Add step</button></div><div class="small muted" style="margin-bottom:8px">Add the dose schedule your prescriber gave you. The app shows the right dose on each shot day.</div>
    ${st.length ? `<div class="steps2">${st.map((x, i) => `<div class="stp ${x.from <= today() && (!st[i + 1] || st[i + 1].from > today()) ? 'now' : x.from <= today() ? 'past' : ''}"><b>${x.dose} ${esc(P.unit)}</b><small>from ${fmtDate(x.from, { month: 'short', day: 'numeric', year: 'numeric' })}</small><button class="x" data-act="delStep" data-i="${S.plan.steps.indexOf(x)}">×</button></div>`).join('')}</div>` : emptyMsg('No steps yet.')}</div>
  <div class="card"><div class="spread"><h3>📦 Supply</h3><button class="btn sm" data-act="editSupply">Update</button></div>
    ${sp.left === undefined || sp.left === '' ? emptyMsg('Track how many doses you have left. We count down every time you log a shot.') : `<div class="supply"><b>${left}</b><span>${left === 1 ? 'dose' : 'doses'} left<br><small class="muted">≈ ${r1(weeks)} weeks · runs out ~${fmtDate(ymd(addDays(parse(nextDose()), (left - 1) * Math.max(1, num(P.every)))))}</small></span></div>${left <= num(sp.refillAt) ? '<div class="warncard card small">📦 Time to reorder.</div>' : ''}
    <div class="row" style="margin-top:10px"><button class="btn sm" data-act="refill">+ Got a refill</button></div>`}
    ${num(sp.cost) ? `<div class="small muted" style="margin-top:8px">Cost per refill: ${money(sp.cost)} · ≈ ${money(sp.cost / Math.max(1, num(sp.perUnit)) * (28 / Math.max(1, num(P.every))))} per 4 weeks</div>` : ''}</div></div>`; });
ACT.editPlan = () => { const P = S.plan; formModal('My plan', [{ name: 'med', label: 'Medication', type: 'select', options: MEDS, value: P.med, half: true }, { name: 'brand', label: 'Brand / pharmacy (optional)', value: P.brand, half: true }, { name: 'dose', label: 'Current dose', type: 'number', step: 'any', value: P.dose, half: true }, { name: 'unit', label: 'Unit', type: 'select', options: ['mg', 'mcg', 'units', 'ml'], value: P.unit, half: true },
  { name: 'every', label: 'Every … days', type: 'number', value: P.every, min: 1, half: true }, { name: 'day', label: 'Shot day (weekly)', type: 'select', options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d, i) => [i, d]), value: P.day, half: true }, { name: 'time', label: 'Usual time', type: 'time', value: P.time }],
  d => { const nd = num(d.dose), changed = nd !== curDose(); Object.assign(P, d, { dose: nd, every: Math.max(1, Math.floor(num(d.every))), day: +d.day }); if (changed && (P.steps || []).length) { P.steps = P.steps.filter(x => x.from !== today()); P.steps.push({ dose: nd, from: today() }); } save(); }); };
ACT.addStep = () => formModal('Add dose step', [{ name: 'dose', label: `Dose (${S.plan.unit})`, type: 'number', step: 'any', required: true, half: true }, { name: 'from', label: 'Starting', type: 'date', value: today(), half: true }], d => { S.plan.steps = [...(S.plan.steps || []), { dose: num(d.dose), from: d.from }]; save(); });
ACT.delStep = el => { S.plan.steps.splice(+el.dataset.i, 1); save(); };
ACT.editSupply = () => { const sp = S.plan.supply; formModal('Supply', [{ name: 'left', label: 'Doses left right now', type: 'number', value: sp.left ?? '', min: 0, half: true }, { name: 'perUnit', label: 'Doses per pen / box / vial', type: 'number', value: sp.perUnit, min: 1, half: true }, { name: 'refillAt', label: 'Warn me when this many are left', type: 'number', value: sp.refillAt, min: 0, half: true }, { name: 'cost', label: 'Cost per refill (optional)', type: 'number', step: 'any', value: sp.cost, half: true }],
  d => { Object.assign(sp, { left: Math.max(0, Math.floor(num(d.left))), perUnit: Math.max(1, Math.floor(num(d.perUnit))), refillAt: Math.floor(num(d.refillAt)), cost: num(d.cost) }); save(); }); };
ACT.refill = () => { const sp = S.plan.supply; formModal('Refill', [{ name: 'n', label: 'How many pens / boxes / vials?', type: 'number', value: 1, min: 1 }], d => { sp.left = supplyLeft() + Math.max(1, Math.floor(num(d.n))) * num(sp.perUnit); save(); toast('Supply updated: ' + sp.left + ' doses'); }); };
