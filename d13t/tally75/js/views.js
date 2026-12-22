/* Tally 75 — helpers, today/day, the grid, photos */
'use strict';
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="16" fill="#1e2a4f"/><g stroke="#f2e4d4" stroke-width="5" stroke-linecap="round"><path d="M17 18v26M26 18v26M35 18v26M44 18v26"/></g><path d="M12 40L50 24" stroke="#e9738b" stroke-width="5.5" stroke-linecap="round"/></svg>`;
const CH = () => S.ch;
const LEN = () => (S.ch && S.ch.length) || 75;
const dayNo = (d = today()) => daysBetween(S.ch.start, d) + 1;
const dateOf = n => shift(S.ch.start, n - 1);
const curDay = () => clamp(dayNo(), 1, LEN());
const EMPTY_LOG = { done: {}, note: '', mood: -1, wo: [], pages: 0, book: '', weight: '', photo: '' };
const getLog = d => S.log[d] || EMPTY_LOG;
const ensureLog = d => { if (!S.log[d]) S.log[d] = JSON.parse(JSON.stringify(EMPTY_LOG)); const L = S.log[d]; L.done = L.done || {}; L.wo = L.wo || []; return L; };
const tVal = (t, d) => { const v = getLog(d).done[t.id]; return t.kind === 'count' ? num(v) : v ? 1 : 0; };
const tDone = (t, d) => t.kind === 'count' ? tVal(t, d) >= (num(t.goal) || 1) : !!getLog(d).done[t.id];
const dayDone = d => !!S.ch && S.ch.tasks.length > 0 && S.ch.tasks.every(t => tDone(t, d));
const dayFrac = d => !S.ch || !S.ch.tasks.length ? 0 : sum(S.ch.tasks.map(t => t.kind === 'count' ? Math.min(1, tVal(t, d) / (num(t.goal) || 1)) : tDone(t, d) ? 1 : 0)) / S.ch.tasks.length;
const doneDays = () => { if (!S.ch) return 0; let n = 0; for (let i = 1; i <= Math.min(LEN(), dayNo()); i++) if (dayDone(dateOf(i))) n++; return n; };
function streak() { if (!S.ch) return 0; let d = today(); if (!dayDone(d)) d = shift(d, -1); let n = 0; while (dayNo(d) >= 1 && dayDone(d)) { n++; d = shift(d, -1); } return n; }
function firstMiss() { const c = S.ch; if (!c || !c.strict || c.status !== 'active') return 0; const last = Math.min(LEN(), dayNo() - 1); for (let i = 1; i <= last; i++) if (!dayDone(dateOf(i))) return i; return 0; }
const shortT = t => t.t.replace(/\s*·.*$/, '').replace(/\(.*\)/, '').trim();
const quoteOf = d => QUOTES[(daysBetween('2026-01-01', d) % QUOTES.length + QUOTES.length) % QUOTES.length];
function noChallenge() { return `<div class="card center" style="padding:44px 20px;max-width:620px;margin:40px auto">${LOGO.replace('width="38" height="38"', 'width="72" height="72"')}<h2 style="margin-top:14px">Start your 75 days</h2><p class="muted">Pick Hard, Medium or Soft mode, or write your own rules.</p><button class="btn primary" data-act="newCh">Set up my challenge</button></div>`; }

/* ---------- day view (today + any day) ---------- */
route('home', () => S.ch ? dayView(today()) : noChallenge());
route('day', d => S.ch ? dayView(d && /^\d{4}-\d\d-\d\d$/.test(d) ? d : today()) : noChallenge());
function heroCard(d) {
  const c = S.ch, n = dayNo(d), len = LEN(), dd = doneDays(), fr = dayFrac(d), st = streak();
  if (n < 1) return `<div class="card hero75"><div class="kicker">get ready</div><div class="bigday"><b>${1 - n}</b><span>${plural(1 - n, 'day')} to go</span></div><p class="sub">Your challenge starts ${longDate(c.start)}. Write your why and plan your first week.</p></div>`;
  return `<div class="card hero75"><div class="spread"><div><div class="kicker">${n > len ? 'challenge over' : esc(c.name)}${c.phase > 1 ? ' · phase ' + c.phase : ''}</div><div class="bigday"><b>DAY ${Math.min(n, len)}</b><span>/${len}</span></div></div>${ring(fr, 96, Math.round(fr * 100) + '%', 'today')}</div>
    <div class="tally" aria-label="${dd} of ${len} days done">${[...Array(len)].map((_, i) => { const dt = dateOf(i + 1); return `<i class="${dayDone(dt) ? 'on' : dt === today() ? 'now' : dt < today() ? 'miss' : ''}"></i>`; }).join('')}</div>
    <div class="row hstats"><span><b>${dd}</b> days done</span><span><b>${Math.max(0, len - Math.max(n, 0) + (dayDone(today()) ? 0 : 1))}</b> to go</span><span>🔥 <b>${st}</b> day streak</span>${c.strict ? '<span class="pill">strict</span>' : ''}</div></div>`;
}
function missBanner() { const m = firstMiss(); if (!m) return ''; return `<div class="card banner"><b>Day ${m} isn’t complete.</b> In strict mode a missed day means starting over at Day 1.<div class="row" style="margin-top:10px"><a class="btn sm" href="#/day/${dateOf(m)}">I did it, let me tick it</a><button class="btn sm primary" data-act="restart" data-m="${m}">Restart at Day 1</button><button class="btn sm" data-act="unstrict">Turn off strict mode</button></div></div>`; }
function taskRow(t, d) {
  const v = tVal(t, d), done = tDone(t, d);
  if (t.kind === 'count') { const g = num(t.goal) || 1; const dots = g <= 16 ? `<span class="cdots">${[...Array(g)].map((_, i) => `<button class="cd ${i < v ? 'on' : ''}" data-act="cset" data-t="${t.id}" data-d="${d}" data-v="${i + 1 === v ? i : i + 1}" aria-label="${i + 1}"></button>`).join('')}</span>` : '';
    return `<div class="trow ${done ? 'on' : ''}"><span class="ti">${t.icon}</span><div class="tt"><b>${esc(t.t)}</b><small>${v} / ${g} ${esc(t.unit)}</small>${dots}</div><div class="cbtns"><button class="btn sm" data-act="cadd" data-t="${t.id}" data-d="${d}" data-v="-1" aria-label="less">−</button><button class="btn sm primary" data-act="cadd" data-t="${t.id}" data-d="${d}" data-v="1" aria-label="more">+</button></div></div>`; }
  return `<label class="trow ${done ? 'on' : ''}"><span class="ti">${t.icon}</span><div class="tt"><b>${esc(t.t)}</b></div><input type="checkbox" class="tick" data-change="tick" data-t="${t.id}" data-d="${d}" ${done ? 'checked' : ''}></label>`;
}
function dayView(d) {
  const c = S.ch, n = dayNo(d), L = getLog(d), isT = d === today(), fut = d > today();
  const nav = `<a class="btn sm" href="#/day/${shift(d, -1)}" aria-label="Previous day">${ic('left')}</a>${isT ? '' : `<a class="btn sm" href="#/home">Today</a>`}<a class="btn sm" href="#/day/${shift(d, 1)}" aria-label="Next day">${ic('right')}</a>`;
  const head = pageHead(isT ? (S.settings.name ? `${greeting()}, ${esc(S.settings.name)}` : greeting()) : (n >= 1 && n <= LEN() ? `Day ${n}` : fmtDate(d, { month: 'short', day: 'numeric' })), longDate(d) + (isT ? '' : n >= 1 && n <= LEN() ? '' : ' · outside your 75 days'), nav);
  const fin = c.status === 'complete' && isT ? `<div class="card banner win"><b>🏆 You finished all ${LEN()} days.</b> That is rare. Celebrate, then decide what’s next.<div class="row" style="margin-top:10px"><button class="btn sm primary" data-act="nextPhase">Start phase ${c.phase + 1}</button><a class="btn sm" href="#/progress">See my numbers</a></div></div>` : '';
  const over = isT && n > LEN() && c.status !== 'complete' ? `<div class="card banner"><b>Your ${LEN()} days are over.</b> You completed ${doneDays()} of ${LEN()} days. Start a new round any time.<div class="row" style="margin-top:10px"><button class="btn sm primary" data-act="newCh">Start a new challenge</button></div></div>` : '';
  const tasks = `<div class="card"><div class="spread"><h3>${isT ? '✅ Today’s list' : '✅ Tasks'}</h3>${dayDone(d) ? '<span class="pill ok">day complete</span>' : `<span class="small muted">${c.tasks.filter(t => tDone(t, d)).length} of ${c.tasks.length}</span>`}</div>${fut ? '<div class="small muted" style="margin-bottom:6px">This day hasn’t happened yet. You can still plan notes.</div>' : ''}<div class="tasks">${c.tasks.map(t => taskRow(t, d)).join('')}</div><div class="small muted" style="margin-top:8px"><a href="#/rules">Edit my rules</a></div></div>`;
  const wo = `<div class="card"><div class="spread"><h3>🏋️ Workouts</h3><button class="btn sm" data-act="addWo" data-d="${d}">${ic('plus')} Log workout</button></div>${L.wo.length ? L.wo.map((w, i) => `<div class="wrow"><span class="pill ${w.out ? 'out' : ''}">${w.out ? '🌳 outdoors' : '🏠 indoors'}</span><b>${esc(w.type)}</b><span class="muted">${num(w.min)} min</span>${w.note ? `<small class="muted">${esc(w.note)}</small>` : ''}<button class="xbtn" data-act="delWo" data-d="${d}" data-i="${i}" aria-label="Delete">${ic('x', 14)}</button></div>`).join('') : emptyMsg('No workouts logged yet.')}</div>`;
  const bk = S.books.find(b => b.id === L.book) || S.books.find(b => b.cur && !b.done);
  const rd = `<div class="card"><h3>📖 Reading</h3><div class="two"><div><label class="f">Book</label><select data-change="dbook" data-d="${d}"><option value="">Pick a book…</option>${S.books.map(b => `<option value="${b.id}" ${bk && bk.id === b.id ? 'selected' : ''}>${esc(b.t)}</option>`).join('')}</select></div><div><label class="f">Pages read</label><input type="number" min="0" inputmode="numeric" data-change="dpages" data-d="${d}" value="${num(L.pages) || ''}" placeholder="10"></div></div><div class="small muted" style="margin-top:6px"><a href="#" data-act="addBook">+ Add a book</a> · <a href="#/progress">Reading list</a></div></div>`;
  const ph = `<div class="card"><div class="spread"><h3>📸 Progress photo</h3>${L.photo ? `<button class="btn sm" data-act="delPhoto" data-d="${d}">Remove</button>` : ''}</div>${L.photo ? `<img class="pthumb" data-img="${L.photo}" alt="Progress photo, day ${n}" data-act="viewPhoto" data-d="${d}">` : `<button class="btn ghost photo-add" data-act="addPhoto" data-d="${d}">${ic('camera')} Add today’s photo</button><div class="small muted" style="margin-top:6px">Same spot, same light, same time each day. Photos stay private to you.</div>`}</div>`;
  const me = `<div class="card"><h3>📝 Check-in</h3><label class="f">How do you feel?</label><div class="moods">${MOODS.map(([e, l], i) => `<button class="mood ${L.mood === i ? 'on' : ''}" data-act="mood" data-d="${d}" data-v="${i}" title="${l}">${e}<small>${l}</small></button>`).join('')}</div><div class="two"><div><label class="f">Weight (${S.settings.units}) <span class="muted">· optional</span></label><input type="number" step="0.1" inputmode="decimal" data-change="dweight" data-d="${d}" value="${L.weight}"></div><div></div></div><label class="f">Notes</label><textarea rows="3" data-in="dnote" data-d="${d}" data-fid="dn" placeholder="What was hard? What helped?">${esc(L.note)}</textarea></div>`;
  const quote = `<div class="card quote"><span>“</span>${esc(quoteOf(d))}</div>`;
  return `${head}${missBanner()}${fin}${over}${heroCard(d)}<div class="grid g2 top-start" style="margin-top:16px"><div class="stack">${tasks}${wo}${quote}</div><div class="stack">${ph}${rd}${me}</div></div>`;
}
function afterTick(d, was) { const now = dayDone(d); if (now && !was) { confetti(); toast(`Day ${dayNo(d)} complete ✓`); if (dayNo(d) === LEN() && S.ch.status === 'active' && doneDays() >= LEN()) { S.ch.status = 'complete'; setTimeout(confetti, 700); } } save(); }
CHANGE.tick = el => { const d = el.dataset.d, was = dayDone(d), L = ensureLog(d); L.done[el.dataset.t] = el.checked; afterTick(d, was); };
ACT.cadd = el => { const d = el.dataset.d, t = S.ch.tasks.find(x => x.id === el.dataset.t); if (!t) return; const was = dayDone(d), L = ensureLog(d); L.done[t.id] = Math.max(0, num(L.done[t.id]) + +el.dataset.v); if (t.unit === 'pages' && +el.dataset.v > 0) L.pages = Math.max(num(L.pages), L.done[t.id]); afterTick(d, was); };
ACT.cset = el => { const d = el.dataset.d, was = dayDone(d), L = ensureLog(d); L.done[el.dataset.t] = +el.dataset.v; afterTick(d, was); };
INPUT.dnote = el => { ensureLog(el.dataset.d).note = el.value; save(false); };
CHANGE.dweight = el => { ensureLog(el.dataset.d).weight = el.value === '' ? '' : Math.round(+el.value * 10) / 10; save(); };
CHANGE.dbook = el => { ensureLog(el.dataset.d).book = el.value; S.books.forEach(b => b.cur = b.id === el.value); save(); };
CHANGE.dpages = el => { const d = el.dataset.d, was = dayDone(d), L = ensureLog(d); L.pages = Math.max(0, +el.value || 0); const t = S.ch.tasks.find(x => x.kind === 'count' && x.unit === 'pages'); if (t) L.done[t.id] = Math.max(num(L.done[t.id]), L.pages); if (!L.book) { const b = S.books.find(x => x.cur && !x.done); if (b) L.book = b.id; } afterTick(d, was); };
ACT.mood = el => { const L = ensureLog(el.dataset.d); L.mood = L.mood === +el.dataset.v ? -1 : +el.dataset.v; save(); };
const isWoTask = t => /workout|move|exercise|walk|train/i.test(t.t) || ['🏋️', '🌳', '🚶'].includes(t.icon);
ACT.addWo = el => { const d = el.dataset.d; formModal('Log a workout', [{ name: 'type', label: 'Type', type: 'select', options: WORKOUT_TYPES, value: 'Strength', half: true }, { name: 'min', label: 'Minutes', type: 'number', value: 45, min: 1, half: true }, { name: 'out', label: 'Outdoors', type: 'checkbox', value: false }, { name: 'note', label: 'Note (optional)', placeholder: '5k loop, legs day…' }], v => {
  const was = dayDone(d), L = ensureLog(d); L.wo.push({ type: v.type, min: +v.min || 0, out: !!v.out, note: v.note }); const W = S.ch.tasks.filter(isWoTask);
  const pick = (v.out && W.find(t => !tDone(t, d) && (t.icon === '🌳' || /outdoor/i.test(t.t)))) || W.find(t => !tDone(t, d) && !(t.icon === '🌳' || /outdoor/i.test(t.t))) || W.find(t => !tDone(t, d));
  if (pick && +v.min >= 30) { L.done[pick.id] = true; toast(`Ticked: ${shortT(pick)}`); } afterTick(d, was); }); };
ACT.delWo = el => { const L = ensureLog(el.dataset.d); L.wo.splice(+el.dataset.i, 1); save(); };
ACT.addBook = () => formModal('Add a book', [{ name: 't', label: 'Title', required: true, placeholder: 'Atomic Habits' }, { name: 'author', label: 'Author (optional)' }], v => { S.books.forEach(b => b.cur = false); S.books.push({ id: 'b' + uid(), t: v.t, author: v.author, done: false, cur: true }); save(); });
const photoTask = () => S.ch.tasks.find(t => t.icon === '📸' || /photo/i.test(t.t));
ACT.addPhoto = el => { const d = el.dataset.d; pickFile('image/*', async f => { const was = dayDone(d); const url = await fileToImage(f, 1100, .82); const id = await putImg(url); const L = ensureLog(d); L.photo = id; const t = photoTask(); if (t) L.done[t.id] = true; toast('Photo saved'); afterTick(d, was); }); };
ACT.delPhoto = async el => { if (await confirmBox('Remove this photo?', 'Remove')) { const L = ensureLog(el.dataset.d); if (L.photo) DB.del('img', L.photo); L.photo = ''; save(); } };
ACT.viewPhoto = el => { const d = el.dataset.d, L = getLog(d); const m = modal(`<h2>Day ${dayNo(d)}</h2><div class="small muted">${longDate(d)}</div><img class="bigphoto" data-img="${L.photo}" alt="Progress photo">`, { wide: true }); hydrateImages(m); };

/* ---------- restart / strict ---------- */
function restartAt(reason) { const c = S.ch, last = Math.max(0, (firstMiss() || dayNo()) - 1); S.attempts.unshift({ id: 'a' + uid(), start: c.start, end: shift(today(), -1), days: last, reason: reason || '', preset: c.preset }); c.start = today(); c.status = 'active'; save(); go('/home'); confetti(); toast('Day 1. You’ve got this.'); }
ACT.restart = el => formModal('Restart at Day 1', [{ name: 'reason', label: 'What happened? (helps you next time)', placeholder: 'Forgot to read on a trip' }], v => restartAt(v.reason), { intro: `<p>You made it ${plural(Math.max(0, (+el.dataset.m || dayNo()) - 1), 'day')}. That still counts. Your past days are saved in your attempts history.</p>` });
ACT.unstrict = async () => { if (await confirmBox('Turn off strict mode? Missed days will show on your grid, but you keep counting.', 'Turn off')) { S.ch.strict = false; save(); } };

/* ---------- the 75-day grid ---------- */
route('grid', () => { const c = S.ch; if (!c) return noChallenge(); const len = LEN(), td = today();
  const blocks = []; for (let s = 1; s <= len; s += 25) blocks.push([s, Math.min(len, s + 24)]);
  const cell = (dt, cls, lab) => `<a class="gc ${cls}" href="#/day/${dt}" title="${lab}"></a>`;
  const bl = ([a, b]) => { const days = []; for (let i = a; i <= b; i++) days.push(i);
    return `<div class="card g75"><div class="g75h"><b>Days ${a}–${b}</b></div><div class="g75t" style="--n:${days.length}"><span class="gl"></span>${days.map(i => `<span class="gn ${dateOf(i) === td ? 'now' : ''}">${i}</span>`).join('')}
      ${c.tasks.map(t => `<span class="gl" title="${esc(t.t)}">${t.icon}<em>${esc(shortT(t))}</em></span>${days.map(i => { const dt = dateOf(i), dn = tDone(t, dt), part = !dn && t.kind === 'count' && tVal(t, dt) > 0; return cell(dt, dn ? 'on' : dt === td ? 'now' + (part ? ' part' : '') : dt < td ? (part ? 'part' : 'miss') : '', `Day ${i}: ${t.t}`); }).join('')}`).join('')}
      <span class="gl day">DAY</span>${days.map(i => { const dt = dateOf(i); return `<a class="gc big ${dayDone(dt) ? 'on' : dt === td ? 'now' : dt < td ? 'miss' : ''}" href="#/day/${dt}" title="Day ${i}">${dayDone(dt) ? '✓' : ''}</a>`; }).join('')}</div></div>`; };
  return `${pageHead('The 75', `${doneDays()} of ${len} days complete · started ${fmtDate(c.start, { month: 'short', day: 'numeric' })}`, `<a class="btn" href="#/print">${ic('print')} Print sheet</a>`)}
    <div class="legend small"><span><i class="gc on"></i> done</span><span><i class="gc now"></i> today</span><span><i class="gc part"></i> partly</span><span><i class="gc miss"></i> missed</span><span><i class="gc"></i> ahead</span></div>${blocks.map(bl).join('')}<div class="small muted">Tap any square to open that day.</div>`; });

/* ---------- photos ---------- */
let CMP = { a: '', b: '' };
route('photos', () => { if (!S.ch) return noChallenge(); const ph = Object.keys(S.log).filter(d => S.log[d].photo).sort();
  if (!ph.length) return `${pageHead('Progress photos')}<div class="card center" style="padding:36px">${ic('camera', 40)}<h3 style="justify-content:center">No photos yet</h3><p class="muted">Add one each day from Today. Day 1 next to Day 75 is the best part.</p><button class="btn primary" data-act="addPhoto" data-d="${today()}">Add today’s photo</button></div>`;
  const a = ph.includes(CMP.a) ? CMP.a : ph[0], b = ph.includes(CMP.b) ? CMP.b : ph[ph.length - 1]; const opt = v => ph.map(d => `<option value="${d}" ${d === v ? 'selected' : ''}>Day ${dayNo(d)} · ${fmtDate(d, { month: 'short', day: 'numeric' })}</option>`).join('');
  const wt = d => S.log[d].weight ? `<small>${S.log[d].weight} ${S.settings.units}</small>` : '';
  return `${pageHead('Progress photos', `${ph.length} ${ph.length === 1 ? 'photo' : 'photos'}`, `<button class="btn primary" data-act="addPhoto" data-d="${today()}">${ic('camera')} Add today’s</button>`)}
    <div class="card"><h3>↔️ Compare</h3><div class="cmp"><div><select data-change="cmp" data-k="a">${opt(a)}</select><img data-img="${S.log[a].photo}" alt="Day ${dayNo(a)}"><div class="cmpl"><b>Day ${dayNo(a)}</b>${wt(a)}</div></div><div><select data-change="cmp" data-k="b">${opt(b)}</select><img data-img="${S.log[b].photo}" alt="Day ${dayNo(b)}"><div class="cmpl"><b>Day ${dayNo(b)}</b>${wt(b)}</div></div></div></div>
    <div class="photogrid">${ph.slice().reverse().map(d => `<button class="pg" data-act="viewPhoto" data-d="${d}"><img data-img="${S.log[d].photo}" alt="Day ${dayNo(d)}"><span>Day ${dayNo(d)}</span></button>`).join('')}</div>`; });
CHANGE.cmp = el => { CMP[el.dataset.k] = el.value; render(); };
