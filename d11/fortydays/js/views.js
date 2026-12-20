/* ================= Forty Days: today, day pages, tracker, promises ================= */
'use strict';
const D = d => (S.days[d] = S.days[d] || { k: {} });
const DR = d => S.days[d] || { k: {} };
const ups = () => S.promises.filter(p => p.kind === 'up');
const lentLen = () => LD().filter(x => x.n).length;
const dayN = d => { const x = lentInfo(d); return x ? x.n : 0; };
const toEaster = d => daysBetween(d, easter());
function dayScore(d) { const P = S.promises, x = DR(d); if (!P.length) return [x.pray, x.fast, x.alms].filter(Boolean).length / 3; return P.filter(p => x.k[p.id] === 1).length / P.length; }
function keptCount(p) { return Object.values(S.days).filter(x => x.k && x.k[p.id] === 1).length; }
function slipCount(p) { return Object.values(S.days).filter(x => x.k && x.k[p.id] === 2).length; }
function savings() { return sum(ups().map(p => keptCount(p) * num(p.cost))); }
const almsTotal = () => sum(S.alms.map(a => num(a.amt)));
function streak() { const L = LD().filter(x => x.d <= NOW()); let s = 0; for (let i = L.length - 1; i >= 0; i--) { const sc = dayScore(L[i].d); if (L[i].d === NOW() && sc < 1) continue; if (sc >= 1) s++; else break; } return s; }
function bestStreak() { let b = 0, s = 0; for (const x of LD()) { if (x.d > NOW()) break; if (dayScore(x.d) >= 1) { s++; b = Math.max(b, s); } else s = 0; } return b; }
const fullDays = () => LD().filter(x => x.d <= NOW() && dayScore(x.d) >= 1).length;
const DOVE = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c3b2ff"/><stop offset=".55" stop-color="#f6b3d2"/><stop offset="1" stop-color="#9fe0cd"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#lg)"/><path d="M32 14v36M22 24h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;

function heroCard(d) {
  const n = dayN(d), L = lentLen(), name = namedDay(d), fn = fastNote(d), info = lentInfo(d), te = toEaster(d);
  const kick = info && info.holy && !n ? 'Holy Week' : info && info.sun ? 'Sunday · a little Easter' : n ? `Day ${n} of ${L}` : '';
  return `<div class="card hero"><div class="orb o1"></div><div class="orb o2"></div><div class="heroin">
    <div><div class="kicker">${kick}</div><h1 class="page-title">${esc(name || fmtDate(d, { weekday: 'long' }))}</h1><div class="sub">${longDate(d)}${S.settings.name && d === NOW() ? ` · ${greeting()}, ${esc(S.settings.name)}` : ''}</div>
    ${fn ? `<span class="fastpill">${esc(fn)}</span>` : ''}${info && info.sun && !isOrth() ? '<div class="small muted" style="margin-top:8px">Sundays are feast days. Many people rest from their Lenten fast today. Your choice.</div>' : ''}</div>
    ${ring(n / L || (info ? 1 : 0), 112, te, te === 1 ? 'day to Easter' : 'days to Easter')}</div>
    <div class="pbar"><i style="width:${pct(n || (info ? L : 0), L)}%"></i></div></div>`;
}
function promisesCard(d) {
  const x = DR(d), P = S.promises;
  if (!P.length) return `<div class="card"><h3>🌿 My Lenten promises</h3>${emptyMsg('Choose what you will give up, take up and give.')}<a class="btn primary" href="#/promises">Choose promises</a></div>`;
  return `<div class="card"><div class="spread"><h3 style="margin:0">🌿 Today’s promises</h3><a class="btn sm" href="#/promises">Edit</a></div>
    ${P.map(p => { const v = x.k[p.id] || 0; return p.kind === 'up'
      ? `<div class="prow2"><span class="pe">${esc(p.e || '🚫')}</span><div class="t"><b>${esc(p.t)}</b><small>${KIND.up[0]}</small></div><div class="seg"><button class="${v === 1 ? 'on ok' : ''}" data-act="kp" data-d="${d}" data-id="${p.id}" data-v="1">Kept</button><button class="${v === 2 ? 'on slip' : ''}" data-act="kp" data-d="${d}" data-id="${p.id}" data-v="2">Slipped</button></div></div>`
      : `<label class="prow2"><span class="pe">${esc(p.e || '🌱')}</span><div class="t"><b>${esc(p.t)}</b><small>${KIND[p.kind][0]}</small></div><input type="checkbox" data-change="kp" data-d="${d}" data-id="${p.id}" ${v === 1 ? 'checked' : ''}></label>`; }).join('')}
    <div class="small muted" style="margin-top:8px">${x.k && Object.values(x.k).includes(2) ? 'A slip is not a failure. Begin again tomorrow. 🤍' : ''}</div></div>`;
}
function pillarsCard(d) { const x = DR(d); return `<div class="card"><h3>✝️ Three pillars</h3><div class="pillars">${[['pray', '🙏', 'Prayer'], ['fast', '🍞', 'Fasting'], ['alms', '🤍', 'Almsgiving']].map(([k, e, l]) => `<button class="pillar ${x[k] ? 'on' : ''}" data-act="pil" data-d="${d}" data-k="${k}"><span>${e}</span>${l}</button>`).join('')}</div></div>`; }
function readingCard(d) { const [r, t] = readingFor(d), x = DR(d); return `<div class="card read ${x.read ? 'done' : ''}"><div class="spread"><h3 style="margin:0">📖 Today’s reading</h3><a class="btn sm" href="#/readings">Plan</a></div><div class="ref">${esc(r)}</div><div class="small muted">${esc(t)}</div>
  <label class="row" style="margin-top:10px"><input type="checkbox" data-change="read" data-d="${d}" ${x.read ? 'checked' : ''}> I read it</label></div>`; }
function verseCard(d) { const [v, r] = verseFor(d); return `<div class="card verse"><div class="q">“${esc(v)}”</div><div class="small"><b>${esc(r)}</b> · KJV</div></div>`; }
function reflectCard(d) { const x = DR(d); return `<div class="card"><h3>🕯️ Reflection</h3><div class="prompt">${esc(promptFor(d))}</div>
  <textarea rows="4" data-in="dayf" data-d="${d}" data-k="ref" data-fid="ref${d}" placeholder="Write a few lines…">${esc(x.ref || '')}</textarea>
  <label class="f">Grateful for</label><input type="text" data-in="dayf" data-d="${d}" data-k="grat" data-fid="grat${d}" value="${esc(x.grat || '')}" placeholder="One good thing today">
  <label class="f">How is my heart?</label><div class="moods">${MOODS.slice(1).map((m, i) => `<button class="${x.mood === i + 1 ? 'on' : ''}" data-act="mood" data-d="${d}" data-v="${i + 1}">${m}</button>`).join('')}</div></div>`; }
function prayMini() { const a = S.prayers.filter(p => !p.ans).slice(0, 4); return `<div class="card"><div class="spread"><h3 style="margin:0">🙏 Praying for</h3><a class="btn sm" href="#/prayers">All</a></div>${a.length ? a.map(p => `<div class="lrow"><div class="t"><b>${esc(p.t)}</b><div class="small muted">${esc(p.who || p.cat)} · prayed ${plural(num(p.n), 'time')}</div></div><button class="btn sm" data-act="prayed" data-id="${p.id}">+ Prayed</button></div>`).join('') : emptyMsg('Add the people and needs you are carrying.')}
  <button class="btn sm ghost" style="margin-top:8px" data-act="newPrayer">${ic('plus', 14)} Prayer request</button></div>`; }
function almsMini() { const t = almsTotal(), g = num(S.settings.almsGoal); return `<div class="card"><div class="spread"><h3 style="margin:0">🤍 Almsgiving</h3><a class="btn sm" href="#/alms">Open</a></div><div class="row" style="gap:16px;margin-top:8px">${ring(g ? t / g : 0, 84, kfmt(t), g ? 'of ' + kfmt(g) : 'given')}<div class="small">${savings() ? `Your fast has set aside <b>${money(savings())}</b> so far.` : 'Give what your fast saves.'}<br><button class="btn sm primary" style="margin-top:8px" data-act="newAlms">Log a gift</button></div></div></div>`; }

function dayNav(d) { const L = LD(), i = L.findIndex(x => x.d === d); const prev = i > 0 ? L[i - 1].d : '', next = i >= 0 && i < L.length - 1 ? L[i + 1].d : (d === shift(easter(), -1) ? easter() : '');
  return `<div class="row noprint daynav">${prev ? `<a class="btn sm" href="#/day/${prev}" title="Previous day">${ic('left', 14)}</a>` : ''}${d !== NOW() ? `<a class="btn sm" href="#/home">Today</a>` : ''}${next ? `<a class="btn sm" href="#/day/${next}" title="Next day">${ic('right', 14)}</a>` : ''}</div>`; }
function dayPage(d) {
  return `${dayNav(d)}${heroCard(d)}<div class="grid home-grid"><div class="stack">${promisesCard(d)}${pillarsCard(d)}${reflectCard(d)}</div><div class="stack">${readingCard(d)}${verseCard(d)}${prayMini()}${almsMini()}</div></div>`;
}
function beforePage() { const t = NOW(), left = daysBetween(t, lentStart()), s = S.settings;
  const steps = [['Choose your promises', S.promises.length > 0, '#/promises'], ['Set an almsgiving goal', num(s.almsGoal) > 0, '#/alms'], ['Add prayer requests', S.prayers.length > 0, '#/prayers'], ['Look over the reading plan', !!s.planSeen, '#/readings'], ['Start your Easter prep list', S.prep.length > 0, '#/holyweek']];
  return `<div class="card hero"><div class="orb o1"></div><div class="orb o2"></div><div class="heroin"><div><div class="kicker">Lent ${s.year}</div><h1 class="page-title">${left === 1 ? 'Lent begins tomorrow' : `Lent begins in ${left} days`}</h1><div class="sub">${namedDay(lentStart()) || 'First day of Lent'} · ${longDate(lentStart())} · Easter ${fmtDate(easter(), { month: 'long', day: 'numeric' })}</div></div>${ring(0, 112, left, 'days to go')}</div></div>
  <div class="grid g2 top-start"><div class="card"><h3>🌿 Get ready</h3>${steps.map(([t, ok, h]) => `<a class="lrow" href="${h}"><span>${ok ? '✅' : '⚪'}</span><span class="t">${t}</span>${ic('right', 14)}</a>`).join('')}</div><div class="stack">${verseCard(lentStart())}${prayMini()}</div></div>`; }
function afterPage() { const L = lentLen();
  return `<div class="card hero easter"><div class="orb o1"></div><div class="orb o2"></div><div class="heroin"><div><div class="kicker">Alleluia!</div><h1 class="page-title">He is risen${S.settings.name ? ', ' + esc(S.settings.name) : ''}!</h1><div class="sub">Your Lent ${S.settings.year} in numbers</div></div><div style="font-size:64px">🌅</div></div></div>
  <div class="grid g4 statgrid">${[['Days fully kept', fullDays() + ' / ' + L], ['Longest streak', bestStreak() + ' days'], ['Given', money0(almsTotal())], ['Prayers answered', S.prayers.filter(p => p.ans).length]].map(([l, v]) => `<div class="card stat"><span class="lbl">${l}</span><b class="sm">${v}</b></div>`).join('')}</div>
  <div class="grid g2 top-start" style="margin-top:16px">${verseCard(easter())}<div class="card"><h3>🌱 Keep one habit</h3><p class="small">Which promise will you carry past Easter?</p>${S.promises.filter(p => p.kind !== 'up').map(p => `<div class="lrow"><span>${esc(p.e)}</span><span class="t">${esc(p.t)}</span><span class="tag">${keptCount(p)} days</span></div>`).join('') || emptyMsg('No take-up promises this year.')}<a class="btn sm" style="margin-top:8px" href="#/journal">Read my Lent journal</a></div></div>`; }
route('home', () => { const t = NOW(); if (t < lentStart()) return beforePage(); if (t > easter()) return afterPage(); if (t === easter()) return afterPage(); return dayPage(t); });
route('day', d => (d && /^\d{4}-\d\d-\d\d$/.test(d) && (inLent(d) || d === easter())) ? (d === easter() ? afterPage() : dayPage(d)) : dayPage(inLent(NOW()) ? NOW() : lentStart()));

ACT.kp = el => { const x = D(el.dataset.d), v = +el.dataset.v; x.k[el.dataset.id] = x.k[el.dataset.id] === v ? 0 : v; save(); if (dayScore(el.dataset.d) >= 1 && v === 1) confetti(); };
CHANGE.kp = el => { const x = D(el.dataset.d); x.k[el.dataset.id] = el.checked ? 1 : 0; save(); if (el.checked && dayScore(el.dataset.d) >= 1) confetti(); };
ACT.pil = el => { const x = D(el.dataset.d), k = el.dataset.k; x[k] = !x[k]; save(); };
CHANGE.read = el => { D(el.dataset.d).read = el.checked; save(); };
INPUT.dayf = el => { D(el.dataset.d)[el.dataset.k] = el.value; save(false); };
ACT.mood = el => { const x = D(el.dataset.d); x.mood = x.mood === +el.dataset.v ? 0 : +el.dataset.v; save(); };

/* ---------- tracker ---------- */
route('tracker', () => { const L = LD(), T = NOW(), P = S.promises;
  const dots = L.map(x => { const sc = dayScore(x.d), fut = x.d > T; return `<a class="tdot ${x.sun ? 'sun' : ''} ${x.holy ? 'holy' : ''} ${fut ? 'fut' : ''} ${x.d === T ? 'cur' : ''}" href="#/day/${x.d}" title="${fmtDate(x.d)}${namedDay(x.d) ? ' · ' + esc(namedDay(x.d)) : ''}" style="--p:${fut ? 0 : Math.round(sc * 100)}%"><b>${x.n || (x.sun ? '☀' : '✝')}</b><small>${parse(x.d).getDate()}</small></a>`; }).join('');
  const rows = P.map(p => `<tr><td>${esc(p.e)} ${esc(p.t)} <span class="tag">${KIND[p.kind][0]}</span></td>${L.map(x => { const v = DR(x.d).k[p.id]; return `<td class="tc ${v === 1 ? 'k' : v === 2 ? 's' : ''} ${x.sun ? 'sunc' : ''}">${v === 1 ? '●' : v === 2 ? '×' : ''}</td>`; }).join('')}<td class="n">${keptCount(p)}</td></tr>`).join('');
  return `${pageHead('40-day tracker', `${fmtDate(lentStart(), { month: 'long', day: 'numeric' })} to ${fmtDate(easter(), { month: 'long', day: 'numeric' })} · tap a day to open it`, `<a class="btn" href="#/print/tracker">${ic('print', 15)} Print</a>`)}
  <div class="grid g4 statgrid">${[['Days fully kept', fullDays()], ['Current streak', streak() + ' 🔥'], ['Best streak', bestStreak()], ['Fast savings', money0(savings())]].map(([l, v]) => `<div class="card stat"><span class="lbl">${l}</span><b>${v}</b></div>`).join('')}</div>
  <div class="card" style="margin-top:16px"><div class="tdots">${dots}</div><div class="small muted" style="margin-top:10px">Filled = share of today’s promises kept · ☀ Sundays · ✝ Holy Week</div></div>
  <div class="card" style="margin-top:16px"><h3>Promise by promise</h3>${P.length ? `<div class="tblwrap"><table class="tbl trk"><thead><tr><th>Promise</th>${L.map(x => `<th class="tc ${x.sun ? 'sunc' : ''}">${x.n || (x.sun ? '☀' : '✝')}</th>`).join('')}<th class="n">Kept</th></tr></thead><tbody>${rows}</tbody></table></div>` : emptyMsg('Add promises to see them here.')}</div>`; });

/* ---------- promises ---------- */
route('promises', () => `${pageHead('My Lenten promises', 'Prayer, fasting and almsgiving: what will you give up, take up and give?', `<button class="btn primary" data-act="newPromise">${ic('plus', 15)} My own</button>`)}
  <div class="grid g3 top-start">${['up', 'take', 'give'].map(k => { const mine = S.promises.filter(p => p.kind === k); return `<div class="card kindcard k-${k}"><h3>${KIND[k][2]} ${KIND[k][0]} <span class="small muted">· ${KIND[k][1]}</span></h3>
    ${mine.map(p => `<div class="lrow"><span class="pe">${esc(p.e)}</span><div class="t"><b>${esc(p.t)}</b><div class="small muted">${keptCount(p)} kept${k === 'up' ? ` · ${slipCount(p)} slips${num(p.cost) ? ` · saves ${money(p.cost)}/day` : ''}` : ''}</div></div><button class="x" data-act="editPromise" data-id="${p.id}" title="Edit">✎</button></div>`).join('') || emptyMsg('Nothing yet. Pick below.')}
    <div class="sech small">Ideas</div><div class="libchips">${LIB[k].filter(([, t]) => !S.promises.some(p => p.t === t)).map(([e, t, c]) => `<button class="chip" data-act="pickPromise" data-k="${k}" data-t="${esc(t)}" data-e="${e}" data-c="${c || 0}">${e} ${esc(t)}</button>`).join('')}</div></div>`; }).join('')}</div>`);
ACT.pickPromise = el => { S.promises.push({ id: 'p' + uid(), kind: el.dataset.k, t: el.dataset.t, e: el.dataset.e, cost: num(el.dataset.c) }); save(); toast('Added ✓'); };
function promiseForm(p, isNew) { formModal(isNew ? 'New promise' : 'Edit promise', [{ name: 'kind', type: 'select', label: 'Type', value: p.kind, options: [['up', 'Give up (fast)'], ['take', 'Take up (prayer)'], ['give', 'Give (almsgiving)']], half: true }, { name: 'e', label: 'Emoji', value: p.e, half: true, placeholder: '🌿' }, { name: 't', label: 'Promise', value: p.t, required: true, placeholder: 'No phone after 9 pm' }, { name: 'cost', type: 'number', step: '0.01', min: 0, label: 'Money it saves each day (optional)', value: p.cost || '', hint: 'for give-ups, goes to your alms' }],
  d => { Object.assign(p, { kind: d.kind, e: d.e || KIND[d.kind][2], t: d.t, cost: num(d.cost) }); if (isNew) S.promises.push(p); save(); }, isNew ? {} : { del: () => { S.promises = S.promises.filter(x => x.id !== p.id); save(); } }); }
ACT.newPromise = () => promiseForm({ id: 'p' + uid(), kind: 'up', t: '', e: '', cost: 0 }, true);
ACT.editPromise = el => promiseForm(S.promises.find(p => p.id === el.dataset.id), false);
