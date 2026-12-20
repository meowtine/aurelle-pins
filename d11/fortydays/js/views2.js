/* ================= Forty Days: readings, alms, prayers, stations, holy week, 40 bags ================= */
'use strict';
route('readings', () => { if (!S.settings.planSeen) { S.settings.planSeen = true; save(false); }
  const L = [...LD(), { d: easter(), n: 0 }], T = NOW(), done = L.filter(x => DR(x.d).read).length;
  return `${pageHead('Reading plan', `${done} of ${L.length} read · one short passage a day, any translation`, `<button class="btn" data-act="doPrint">${ic('print', 15)} Print</button>`)}
  <div class="card"><div class="pbar"><i style="width:${pct(done, L.length)}%"></i></div></div>
  <div class="card" style="margin-top:16px">${L.map(x => { const [r, t] = readingFor(x.d), on = DR(x.d).read, nm = namedDay(x.d);
    return `<div class="lrow ${on ? 'isdone' : ''} ${x.d === T ? 'curl' : ''}"><input type="checkbox" data-change="read" data-d="${x.d}" ${on ? 'checked' : ''}><a class="t" href="#/day/${x.d}"><b>${esc(r)}</b><div class="small muted">${fmtDate(x.d, { weekday: 'short', month: 'short', day: 'numeric' })}${nm ? ' · ' + esc(nm) : ''} · ${esc(t)}</div></a></div>`; }).join('')}</div>`; });

/* ---------- almsgiving ---------- */
route('alms', () => { const t = almsTotal(), g = num(S.settings.almsGoal), sv = savings(), list = [...S.alms].sort((a, b) => b.d.localeCompare(a.d));
  return `${pageHead('Almsgiving', 'Give from what your fast saves', `<button class="btn" data-act="almsCSV">${ic('download', 15)} CSV</button><button class="btn primary" data-act="newAlms">${ic('plus', 15)} Log a gift</button>`)}
  <div class="grid g3 top-start"><div class="card center">${ring(g ? t / g : 0, 150, money0(t), g ? 'of ' + money0(g) + ' goal' : 'given')}<label class="f">Goal</label><input type="number" min="0" step="1" data-change="almsGoal" value="${g || ''}" placeholder="100"></div>
  <div class="card"><h3>💸 Saved by fasting</h3><div class="stat"><b>${money(sv)}</b></div><div class="small muted">Kept days × what each give-up costs.</div>${ups().filter(p => num(p.cost)).map(p => `<div class="kv"><span>${esc(p.e)} ${esc(p.t)}</span><b>${keptCount(p)} × ${money(p.cost)}</b></div>`).join('') || '<div class="small" style="margin-top:8px">Add a daily cost to a give-up to count it here.</div>'}
  ${sv > 0 ? `<button class="btn sm primary" style="margin-top:10px" data-act="giveSaved">Give my savings (${money(Math.max(0, sv - sum(S.alms.filter(a => a.saved).map(a => num(a.amt)))))})</button>` : ''}</div>
  <div class="card"><h3>✨ Ideas</h3><div class="small">${['Rice bowl or food bank', 'A family in your parish', 'Missions or a sponsored child', 'Your local shelter', 'Someone’s groceries', '40 bags of donations'].map(x => '• ' + x).join('<br>')}</div></div></div>
  <div class="card" style="margin-top:16px"><h3>Gifts</h3>${list.length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th>Date</th><th>To</th><th>Note</th><th class="n">Amount</th><th></th></tr></thead><tbody>${list.map(a => `<tr class="clickrow" data-act="editAlms" data-id="${a.id}"><td>${fmtDate(a.d)}</td><td>${esc(a.to)}</td><td class="muted">${esc(a.note || '')}</td><td class="n"><b>${money(a.amt)}</b></td><td>${ic('right', 14)}</td></tr>`).join('')}</tbody></table></div>` : emptyMsg('No gifts logged yet.')}</div>`; });
CHANGE.almsGoal = el => { S.settings.almsGoal = Math.max(0, num(el.value)); save(); };
function almsForm(a, isNew) { formModal(isNew ? 'Log a gift' : 'Edit gift', [{ name: 'amt', type: 'number', step: '0.01', min: 0, label: 'Amount', value: a.amt, required: true, half: true }, { name: 'd', type: 'date', label: 'Date', value: a.d, half: true }, { name: 'to', label: 'Given to', value: a.to, required: true, placeholder: 'Food bank' }, { name: 'note', label: 'Note', value: a.note }],
  d => { Object.assign(a, { amt: r2(d.amt), d: d.d || NOW(), to: d.to, note: d.note }); if (isNew) S.alms.push(a); D(a.d).alms = true; save(); }, isNew ? {} : { del: () => { S.alms = S.alms.filter(x => x.id !== a.id); save(); } }); }
ACT.newAlms = () => almsForm({ id: 'a' + uid(), amt: '', d: NOW(), to: '', note: '' }, true);
ACT.editAlms = el => almsForm(S.alms.find(a => a.id === el.dataset.id), false);
ACT.giveSaved = () => { const left = r2(savings() - sum(S.alms.filter(a => a.saved).map(a => num(a.amt)))); if (left <= 0) { toast('All your savings are given ✓'); return; } almsForm({ id: 'a' + uid(), amt: left, d: NOW(), to: '', note: 'Saved by my Lenten fast', saved: true }, true); };
ACT.almsCSV = () => exportCSV('lent-almsgiving.csv', [['Date', 'Given to', 'Note', 'Amount'], ...S.alms.map(a => [a.d, a.to, a.note, a.amt])]);

/* ---------- prayer list ---------- */
let PF = 'open';
route('prayers', () => { const open = S.prayers.filter(p => !p.ans), ans = S.prayers.filter(p => p.ans), list = PF === 'open' ? open : PF === 'ans' ? ans : S.prayers;
  return `${pageHead('Prayer list', `${open.length} praying · ${ans.length} answered`, `<button class="btn" data-act="doPrint">${ic('print', 15)} Print</button><button class="btn primary" data-act="newPrayer">${ic('plus', 15)} Request</button>`)}
  <div class="chips">${[['open', 'Praying', open.length], ['ans', 'Answered', ans.length], ['all', 'All', S.prayers.length]].map(([k, l, n]) => `<button class="chip ${PF === k ? 'on' : ''}" data-act="pf" data-k="${k}">${l}<small>${n}</small></button>`).join('')}</div>
  <div class="grid g2 top-start">${list.map(p => `<div class="card pcard ${p.ans ? 'ans' : ''}"><div class="spread"><span class="tag">${esc(p.cat)}</span><button class="x" data-act="editPrayer" data-id="${p.id}">✎</button></div><h3 style="margin:8px 0 2px">${esc(p.t)}</h3><div class="small muted">${p.who ? 'For ' + esc(p.who) + ' · ' : ''}since ${fmtDate(p.d)} · prayed ${plural(num(p.n), 'time')}</div>${p.note ? `<p class="small">${esc(p.note)}</p>` : ''}
    ${p.ans ? `<div class="answered">🙌 Answered ${p.ansD ? fmtDate(p.ansD) : ''}</div>` : `<div class="row" style="margin-top:10px"><button class="btn sm" data-act="prayed" data-id="${p.id}">🙏 Prayed today</button><button class="btn sm" data-act="answer" data-id="${p.id}">🙌 Answered</button></div>`}</div>`).join('') || `<div class="card">${emptyMsg(PF === 'ans' ? 'Answered prayers will gather here.' : 'Add the people and needs you are carrying this Lent.')}</div>`}</div>`; });
ACT.pf = el => { PF = el.dataset.k; render(); };
ACT.prayed = el => { const p = S.prayers.find(x => x.id === el.dataset.id); p.n = num(p.n) + 1; D(NOW()).pray = true; save(); toast('Prayed ✓'); };
ACT.answer = el => { const p = S.prayers.find(x => x.id === el.dataset.id); p.ans = true; p.ansD = NOW(); save(); confetti(); toast('Praise God! 🙌'); };
function prayerForm(p, isNew) { formModal(isNew ? 'Prayer request' : 'Edit request', [{ name: 't', label: 'Request', value: p.t, required: true, placeholder: 'Healing for…' }, { name: 'who', label: 'For', value: p.who, half: true, placeholder: 'Name' }, { name: 'cat', type: 'select', label: 'Category', value: p.cat, options: PRAYER_CATS, half: true }, { name: 'note', type: 'textarea', label: 'Notes', value: p.note }, ...(isNew ? [] : [{ name: 'ans', type: 'checkbox', label: 'Answered', value: p.ans }])],
  d => { Object.assign(p, { t: d.t, who: d.who, cat: d.cat, note: d.note }); if (!isNew) { if (d.ans && !p.ans) p.ansD = NOW(); p.ans = !!d.ans; } if (isNew) S.prayers.push(p); save(); }, isNew ? {} : { del: () => { S.prayers = S.prayers.filter(x => x.id !== p.id); save(); } }); }
ACT.newPrayer = () => prayerForm({ id: 'r' + uid(), t: '', who: '', cat: 'Family', d: NOW(), ans: false, n: 0, note: '' }, true);
ACT.editPrayer = el => prayerForm(S.prayers.find(p => p.id === el.dataset.id), false);

/* ---------- stations of the cross ---------- */
route('stations', () => { const n = Object.keys(S.stDone).length;
  return `${pageHead('Stations of the Cross', `Walk with Jesus to Calvary · ${plural(S.stations.length, 'time')} prayed this Lent`, `<button class="btn" data-act="stReset">Start over</button>`)}
  <div class="card"><div class="spread"><b>${n} of 14</b><span class="small muted">${esc(STATION_PRAYER)}</span></div><div class="pbar"><i style="width:${pct(n, 14)}%"></i></div></div>
  <div class="stgrid">${STATIONS.map(([t, r], i) => `<button class="card st ${S.stDone[i] ? 'on' : ''}" data-act="st" data-i="${i}"><span class="stn">${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'][i]}</span><b>${esc(t)}</b><small>${esc(r)}</small></button>`).join('')}</div>
  ${S.stations.length ? `<div class="card" style="margin-top:16px"><h3>Walked on</h3><div class="chips">${S.stations.map(d => `<span class="tag">${fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric' })}</span>`).join('')}</div></div>` : ''}`; });
ACT.st = el => { const i = el.dataset.i; if (S.stDone[i]) delete S.stDone[i]; else S.stDone[i] = 1; if (Object.keys(S.stDone).length === 14) { S.stations.push(NOW()); S.stDone = {}; D(NOW()).pray = true; confetti(); toast('Stations complete. Thank you, Jesus. ✝️'); } save(); };
ACT.stReset = () => { S.stDone = {}; save(); };

/* ---------- holy week & easter ---------- */
route('holyweek', () => { const e = easter(), T = NOW();
  return `${pageHead('Holy Week & Easter', `${fmtDate(palmSunday(), { month: 'long', day: 'numeric' })} to ${fmtDate(e, { month: 'long', day: 'numeric' })}`, `<button class="btn" data-act="icsHoly">${ic('cal', 15)} Add to calendar</button>`)}
  <div class="grid g2 top-start">${HOLY.map(([k, off, t, sub, items]) => { const d = ymd(addDays(parse(e), off)), dn = items.filter((_, i) => S.holy[k + i]).length; return `<div class="card hw ${d === T ? 'today' : ''}"><div class="spread"><div><div class="kicker sm">${fmtDate(d, { weekday: 'long', month: 'short', day: 'numeric' })}</div><h3 style="margin:2px 0">${isOrth() && k === 'thu' ? 'Holy Thursday' : isOrth() && k === 'fri' ? 'Holy Friday' : t}</h3><div class="small muted">${esc(sub)} · ${esc(readingFor(d)[0])}</div></div><span class="tag">${dn}/${items.length}</span></div>
    ${items.map((it, i) => `<label class="row"><input type="checkbox" data-change="holy" data-k="${k + i}" ${S.holy[k + i] ? 'checked' : ''}> ${esc(it)}</label>`).join('')}</div>`; }).join('')}
  <div class="card"><h3>🐣 Easter prep</h3>${S.prep.map(p => `<div class="lrow ${p.done ? 'isdone' : ''}"><input type="checkbox" data-change="prep" data-id="${p.id}" ${p.done ? 'checked' : ''}><span class="t">${esc(p.t)}</span><button class="x" data-act="delPrep" data-id="${p.id}">✕</button></div>`).join('') || emptyMsg('Plan the meal, baskets and service times.')}
    <form class="row" data-form="prep" style="margin-top:8px;flex-wrap:nowrap"><input type="text" name="t" placeholder="Add a to-do" required><button class="btn">Add</button></form>
    ${S.prep.length ? '' : '<button class="btn sm ghost" style="margin-top:8px" data-act="prepStart">Use the starter list</button>'}</div></div>`; });
CHANGE.holy = el => { if (el.checked) S.holy[el.dataset.k] = 1; else delete S.holy[el.dataset.k]; save(); };
CHANGE.prep = el => { const p = S.prep.find(x => x.id === el.dataset.id); p.done = el.checked; save(); };
ACT.delPrep = el => { S.prep = S.prep.filter(x => x.id !== el.dataset.id); save(); };
ACT.prepStart = () => { S.prep = EASTER_PREP.map(t => ({ id: 'e' + uid(), t, done: false })); save(); };
FORMS.prep = (f, d) => { S.prep.push({ id: 'e' + uid(), t: d.t, done: false }); save(); };
ACT.icsHoly = () => { const e = easter(); download('holy-week-' + S.settings.year + '.ics', buildICS([...HOLY.map(([k, off, t, sub]) => ({ uid: 'hw-' + k + S.settings.year, title: t, date: ymd(addDays(parse(e), off)), desc: sub + ' · ' + readingFor(ymd(addDays(parse(e), off)))[0] })), { uid: 'ls' + S.settings.year, title: namedDay(lentStart()) || 'Lent begins', date: lentStart(), desc: 'First day of Lent' }]), 'text/calendar'); toast('Calendar file downloaded'); };

/* ---------- 40 bags in 40 days ---------- */
route('bags', () => { const n = Object.keys(S.bags).length;
  return `${pageHead('40 bags in 40 days', `${n} of 40 bags · clear one spot a day and give what you can`, `<button class="btn" data-act="doPrint">${ic('print', 15)} Print</button>`)}
  <div class="card center" style="padding:20px">${ring(n / 40, 140, n, 'bags out')}<div class="small muted" style="margin-top:8px">Donate, recycle or toss. Fill a bag, tap its spot.</div></div>
  <div class="baggrid">${BAGS.map((b, i) => `<button class="bag ${S.bags[i] ? 'on' : ''}" data-act="bag" data-i="${i}"><span>${S.bags[i] ? '🛍️' : i + 1}</span>${esc(b)}${S.bags[i] ? `<small>${fmtDate(S.bags[i])}</small>` : ''}</button>`).join('')}</div>`; });
ACT.bag = el => { const i = el.dataset.i; if (S.bags[i]) delete S.bags[i]; else { S.bags[i] = NOW(); D(NOW()).alms = true; } save(); if (Object.keys(S.bags).length === 40) { confetti(); toast('40 bags! Your home is lighter. 🙌'); } };
