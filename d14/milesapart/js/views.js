/* Miles Apart — helpers, home, letters, date ideas */
'use strict';
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="18" fill="#23284a"/><circle cx="17" cy="42" r="5" fill="#f8efe6"/><circle cx="47" cy="22" r="5" fill="#f8efe6"/><path d="M19 38C26 24 36 40 44 26" fill="none" stroke="#f8efe6" stroke-width="2.6" stroke-dasharray="3 4" stroke-linecap="round"/><path d="M32 52s-7-4.4-7-9a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 4.6-7 9-7 9z" fill="#d94b5c"/></svg>`;
const ME = () => S.settings.me || 'Me', THEM = () => S.settings.them || 'You';
const sortBy = (a, k, dir = 1) => [...a].sort((x, y) => (x[k] > y[k] ? 1 : x[k] < y[k] ? -1 : 0) * dir);
function tzTime(tz, d = new Date()) { try { return d.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: !S.settings.clock24 }); } catch { return d.toLocaleTimeString(); } }
function tzHour(tz, d = new Date()) { try { return +new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: tz }).format(d) % 24; } catch { return d.getHours(); } }
function tzDay(tz, d = new Date()) { try { return d.toLocaleDateString('en-US', { timeZone: tz, weekday: 'short' }); } catch { return ''; } }
const awake = h => { const s = S.settings; return s.awakeFrom <= s.awakeTo ? h >= s.awakeFrom && h < s.awakeTo : h >= s.awakeFrom || h < s.awakeTo; };
function callWindow() {
  const s = S.settings, now = new Date(); now.setMinutes(0, 0, 0); let best = null, cur = null;
  for (let i = 0; i < 24; i++) { const t = new Date(now.getTime() + i * 36e5); const ok = awake(tzHour(s.meTz, t)) && awake(tzHour(s.themTz, t)); if (ok) { if (!cur) cur = { a: t, b: t }; cur.b = t; } else if (cur) { if (!best) best = cur; cur = null; } }
  if (cur && !best) best = cur; return best ? { start: best.a, end: new Date(best.b.getTime() + 36e5), now: awake(tzHour(s.meTz)) && awake(tzHour(s.themTz)) } : null;
}
const hm = d => tzTime(S.settings.meTz, d);
function tzOff(tz, d = new Date()) { try { const u = new Date(d.toLocaleString('en-US', { timeZone: 'UTC' })), t = new Date(d.toLocaleString('en-US', { timeZone: tz })); return (t - u) / 6e4; } catch { return 0; } }
function diffText(tzA, tzB) { const x = (tzOff(tzB) - tzOff(tzA)) / 60; const h = Math.abs(x); return x === 0 ? 'same time' : `${h % 1 ? h.toFixed(1).replace('.0', '') : h}h ${x > 0 ? 'ahead' : 'behind'}`; }
const nextVisit = () => sortBy(S.visits.filter(v => v.to >= today()), 'from')[0];
function countdownParts(d) { const t = parse(d).getTime() - Date.now(); if (t <= 0) return null; return { days: Math.floor(t / 864e5), hours: Math.floor(t % 864e5 / 36e5), mins: Math.floor(t % 36e5 / 6e4) }; }
const sleeps = d => Math.max(0, daysBetween(today(), d));
const distTxt = () => { const s = S.settings; return s.distance ? `${Number(s.distance).toLocaleString()} ${s.units}` : ''; };

/* ---------- home ---------- */
route('home', () => {
  const s = S.settings, T = today(), nv = nextVisit(), here = nv && nv.from <= T, cw = callWindow();
  const together = s.since ? daysBetween(s.since, T) : 0; const q = Q_OF(T), ans = S.answers[T] || {};
  const hugsToday = S.hugs.filter(h => h.d === T); const unread = S.letters.filter(l => !l.opened && (!l.lock || l.lock <= T));
  const cds = sortBy(S.countdowns.filter(c => c.d >= T), 'd').slice(0, 3);
  const idea = DATES.map((d, i) => [d, i]).filter(([, i]) => !S.dates.done[i])[(Math.floor(Date.now() / 864e5)) % Math.max(1, DATES.length - Object.keys(S.dates.done).length)];
  return `${pageHead(`${esc(ME())} <span class="amp">&amp;</span> ${esc(THEM())}`, `${s.meCity && s.themCity ? `${esc(s.meCity)} ↔ ${esc(s.themCity)}` : ''}${distTxt() ? ' · ' + distTxt() + ' apart' : ''}${together > 0 ? ` · ${together.toLocaleString()} days together` : ''}`, `<button class="btn" data-act="newLetter">${ic('mail')}Write a letter</button><button class="btn primary" data-act="newVisit">${ic('plus')}Plan a visit</button>`)}
  <div class="hero card">${nv ? here ? `<div class="kicker">together right now 💞</div><div class="bigcount"><b>${sleeps(nv.to)}</b><span>${sleeps(nv.to) === 1 ? 'day' : 'days'} left of this visit</span></div><div class="sub">${esc(nv.city)} · until ${fmtDate(nv.to, { weekday: 'long', month: 'long', day: 'numeric' })}</div>` : (() => { const c = countdownParts(nv.from); return `<div class="kicker">until we’re together again</div><div class="bigcount"><b>${sleeps(nv.from)}</b><span>${sleeps(nv.from) === 1 ? 'sleep' : 'sleeps'}</span></div><div class="cdparts" data-mount="tick" data-to="${nv.from}">${c ? `<i><b>${c.days}</b>days</i><i><b>${c.hours}</b>hours</i><i><b>${c.mins}</b>min</i>` : ''}</div><div class="sub">${nv.who === 'me' ? esc(ME()) + ' flies to ' : esc(THEM()) + ' comes to '}${esc(nv.city)} · ${fmtDate(nv.from, { weekday: 'long', month: 'long', day: 'numeric' })}</div><div class="planeline"><span>${esc(s.meCity || ME())}</span><i style="--p:${clamp(1 - sleeps(nv.from) / Math.max(1, daysBetween(lastVisitEnd() || shift(T, -60), nv.from)), .04, .96)}">✈️</i><span>${esc(s.themCity || THEM())}</span></div>`; })() : `<div class="kicker">next visit</div><h2>No visit planned yet</h2><p class="muted">Add your next trip and watch the countdown.</p><button class="btn primary" data-act="newVisit">Plan a visit</button>`}</div>
  <div class="grid g2 top-start" style="margin-top:16px"><div class="stack">
    <div class="card clocks"><div class="clk"><small>${esc(ME())}${s.meCity ? ' · ' + esc(s.meCity) : ''}</small><b data-mount="clock" data-tz="${esc(s.meTz)}">${tzTime(s.meTz)}</b><span>${tzDay(s.meTz)} ${awake(tzHour(s.meTz)) ? '☀️' : '🌙'}</span></div><div class="clkmid">${diffText(s.meTz, s.themTz)}</div><div class="clk"><small>${esc(THEM())}${s.themCity ? ' · ' + esc(s.themCity) : ''}</small><b data-mount="clock" data-tz="${esc(s.themTz)}">${tzTime(s.themTz)}</b><span>${tzDay(s.themTz)} ${awake(tzHour(s.themTz)) ? '☀️' : '🌙'}</span></div>
      <div class="callwin">${cw ? cw.now ? `📞 You’re both awake now. Good time to call!${cw ? ` (until ${hm(cw.end)})` : ''}` : `📞 Best time to call: <b>${hm(cw.start)} – ${hm(cw.end)}</b> your time` : '😴 No overlap today. Leave a voice note!'}</div></div>
    <div class="card"><h3>💭 Question of the day</h3><p class="qday">${esc(q)}</p><div class="two"><div><label class="f">${esc(ME())}</label><textarea rows="2" data-in="ans" data-w="me" data-fid="am">${esc(ans.me || '')}</textarea></div><div><label class="f">${esc(THEM())}</label><textarea rows="2" data-in="ans" data-w="them" data-fid="at">${esc(ans.them || '')}</textarea></div></div><a class="small" href="#/us">See past answers →</a></div>
    <div class="card hugcard"><button class="hugbtn" data-act="hug" data-w="me">🤗<span>Thinking of you</span></button><div class="t"><b>${hugsToday.length} ${hugsToday.length === 1 ? 'hug' : 'hugs'} today</b><small class="muted">${S.hugs.length.toLocaleString()} all time · tap whenever you think of ${esc(THEM())}</small><div class="hugdots">${hugsToday.slice(0, 24).map(h => `<i class="${h.by}"></i>`).join('')}</div></div><button class="btn sm ghost" data-act="hug" data-w="them">+ ${esc(THEM())}’s</button></div>
  </div><div class="stack">
    <div class="card"><h3>💌 Open when…</h3>${unread.length ? `<div class="envs">${unread.slice(0, 4).map(envHTML).join('')}</div>` : emptyMsg('No unopened letters. <a href="#/letters">Write one</a> for your person.')}</div>
    ${idea ? `<div class="card"><h3>🎲 Date idea for this week</h3><p class="qday">${esc(idea[0][1])}</p><div class="row"><button class="btn sm" data-act="dateDone" data-i="${idea[1]}">We did it ✓</button><a class="btn sm ghost" href="#/dates">More ideas</a></div></div>` : ''}
    ${cds.length || s.endDate ? `<div class="card"><h3>⏳ Countdowns</h3>${s.endDate && s.endDate >= T ? `<div class="lrow"><span class="emo">🏡</span><div class="t"><b>Closing the distance</b><small class="muted">${fmtDate(s.endDate, { month: 'long', day: 'numeric', year: 'numeric' })}</small></div><b class="cdn">${sleeps(s.endDate)}<small>days</small></b></div>` : ''}${cds.map(c => `<div class="lrow"><span class="emo">${esc(c.e || '⭐')}</span><div class="t"><b>${esc(c.t)}</b><small class="muted">${fmtDate(c.d, { month: 'long', day: 'numeric', year: 'numeric' })}</small></div><b class="cdn">${sleeps(c.d)}<small>days</small></b></div>`).join('')}<a class="small" href="#/visits">Edit countdowns →</a></div>` : ''}
  </div></div>`;
});
function lastVisitEnd() { const p = sortBy(S.visits.filter(v => v.to < today()), 'to', -1)[0]; return p && p.to; }
MOUNTS.tick = el => { clearInterval(window._tk); window._tk = setInterval(() => { if (!document.body.contains(el)) return clearInterval(window._tk); const c = countdownParts(el.dataset.to); if (c) el.innerHTML = `<i><b>${c.days}</b>days</i><i><b>${c.hours}</b>hours</i><i><b>${c.mins}</b>min</i>`; }, 30000); };
MOUNTS.clock = el => { const f = () => { if (!document.body.contains(el)) return clearInterval(el._t); el.textContent = tzTime(el.dataset.tz); }; el._t = setInterval(f, 20000); };
INPUT.ans = el => { const T = today(); S.answers[T] = S.answers[T] || { q: Q_OF(T) }; S.answers[T][el.dataset.w] = el.value; S.answers[T].q = Q_OF(T); save(false); };
ACT.hug = el => { S.hugs.push({ d: today(), t: Date.now(), by: el.dataset.w }); if (S.hugs.length > 5000) S.hugs = S.hugs.slice(-5000); save(); const b = $('.hugbtn'); if (b) { b.classList.add('pop'); } toast(el.dataset.w === 'me' ? `Sent a hug to ${THEM()} 🤗` : `${THEM()} is thinking of you 💗`); };

/* ---------- letters ---------- */
const envHTML = l => { const locked = l.lock && l.lock > today(); return `<button class="env ${l.opened ? 'opened' : ''} ${locked ? 'locked' : ''}" data-act="openLetter" data-id="${l.id}"><span class="seal">${locked ? '🔒' : esc(l.icon || '💌')}</span><small>Open when</small><b>${esc(l.when)}</b><em>from ${esc(l.from)}${locked ? ` · opens ${fmtDate(l.lock)}` : l.opened ? ' · opened' : ''}</em></button>`; };
let LF = 'all';
route('letters', () => {
  const L = sortBy(S.letters, 'd', -1).filter(l => LF === 'all' || (LF === 'unread' ? !l.opened : LF === 'mine' ? l.from === ME() : l.from !== ME()));
  return `${pageHead('Open when letters', 'Write little letters to open on the hard days, the happy days and the in-between days.', `<button class="btn primary" data-act="newLetter">${ic('plus')}Write a letter</button>`)}
  <div class="chips">${[['all', 'All'], ['unread', 'Not opened'], ['theirs', `From ${THEM()}`], ['mine', `From ${ME()}`]].map(([k, l]) => `<button class="chip ${LF === k ? 'on' : ''}" data-act="lf" data-v="${k}">${esc(l)}</button>`).join('')}</div>
  <div class="envs big" style="margin-top:14px">${L.map(envHTML).join('') || `<div class="card">${emptyMsg('No letters yet. Write the first one.')}</div>`}</div>
  <div class="card" style="margin-top:16px"><h3>Need an idea?</h3><div class="chips">${OPEN_WHEN.map(([e, w]) => `<button class="chip" data-act="newLetter" data-w="${esc(w)}" data-e="${e}">${e} ${esc(w)}</button>`).join('')}</div></div>`;
});
ACT.lf = el => { LF = el.dataset.v; render(); };
function letterForm(l = {}, preset = {}) {
  const isNew = !l.id;
  formModal(isNew ? 'Write an open when letter' : 'Edit letter', [
    { name: 'when', label: 'Open when…', value: l.when || preset.w || '', placeholder: 'you miss me', required: true }, { name: 'icon', label: 'Seal', type: 'select', options: [...new Set(OPEN_WHEN.map(x => x[0]))], value: l.icon || preset.e || '💌', half: true },
    { name: 'from', label: 'From', type: 'select', options: [ME(), THEM()], value: l.from || ME(), half: true }, { name: 'body', label: 'Your letter', type: 'textarea', rows: 8, value: l.body, placeholder: 'Dear you…', required: true },
    { name: 'lock', label: 'Keep sealed until (optional)', type: 'date', value: l.lock || '', hint: 'for birthdays, anniversaries' }
  ], d => { if (!d.body) return false; const o = isNew ? { id: 'l' + uid(), d: today(), opened: '' } : l; Object.assign(o, d); if (isNew) S.letters.push(o); save(); toast(isNew ? 'Letter sealed 💌' : 'Saved'); }, isNew ? {} : { del: { msg: 'Delete this letter?', fn: () => { S.letters = S.letters.filter(x => x.id !== l.id); save(); } } });
}
ACT.newLetter = el => letterForm({}, { w: el.dataset.w, e: el.dataset.e });
ACT.openLetter = el => {
  const l = S.letters.find(x => x.id === el.dataset.id); if (!l) return;
  if (l.lock && l.lock > today()) { modal(`<div class="center"><div class="touric">🔒</div><h2>Not yet!</h2><p>This one opens on <b>${fmtDate(l.lock, { weekday: 'long', month: 'long', day: 'numeric' })}</b>.<br>${sleeps(l.lock)} more ${sleeps(l.lock) === 1 ? 'sleep' : 'sleeps'}.</p><div class="actions" style="justify-content:center"><button class="btn" data-x="close" onclick="closeModal()">Okay</button></div></div>`); return; }
  if (!l.opened) { l.opened = today(); save(false); }
  const m = modal(`<div class="letter"><div class="lhead">${esc(l.icon || '💌')} Open when ${esc(l.when)}</div><div class="lbody">${esc(l.body).replace(/\n/g, '<br>')}</div><div class="lfrom">with love, ${esc(l.from)}</div></div><div class="actions"><button class="btn ghost" data-x="edit">Edit</button><button class="btn primary" data-x="close">Close</button></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; closeModal(); if (x.dataset.x === 'edit') letterForm(l); else render(); });
  if (!S.settings.calm) confetti();
};

/* ---------- date ideas ---------- */
let DC = '', DSHOW = 'todo';
const allDates = () => [...DATES.map((d, i) => ({ i: String(i), c: d[0], t: d[1] })), ...S.dates.custom.map(c => ({ i: c.id, c: c.c, t: c.t, mine: true }))];
route('dates', () => {
  const A = allDates(), done = A.filter(d => S.dates.done[d.i]);
  const L = A.filter(d => (!DC || d.c === DC) && (DSHOW === 'all' || (DSHOW === 'todo' ? !S.dates.done[d.i] : DSHOW === 'done' ? S.dates.done[d.i] : S.dates.fav[d.i])));
  return `${pageHead('Virtual date ideas', `${done.length} of ${A.length} done together`, `<button class="btn" data-act="newDate">${ic('plus')}Add our own</button><button class="btn primary" data-act="pickDate">${ic('shuffle')}Pick one for us</button>`)}
  <div class="card"><div class="pbar"><i style="width:${pct(done.length, A.length)}%"></i></div><div class="chips" style="margin-top:12px"><button class="chip ${!DC ? 'on' : ''}" data-act="dc" data-v="">All</button>${DATE_CATS.map(([k, l]) => `<button class="chip ${DC === k ? 'on' : ''}" data-act="dc" data-v="${k}">${l}</button>`).join('')}</div><div class="chips" style="margin-top:8px">${[['todo', 'Not done yet'], ['fav', '♥ Favorites'], ['done', '✓ Done'], ['all', 'Everything']].map(([k, l]) => `<button class="chip ${DSHOW === k ? 'on' : ''}" data-act="dshow" data-v="${k}">${l}</button>`).join('')}</div></div>
  <div class="dgrid" style="margin-top:14px">${L.map(d => `<div class="card dcard ${S.dates.done[d.i] ? 'done' : ''}"><small class="muted">${(DATE_CATS.find(c => c[0] === d.c) || ['', ''])[1]}${d.mine ? ' · ours' : ''}</small><p>${esc(d.t)}</p><div class="row"><button class="btn sm ${S.dates.done[d.i] ? '' : 'primary'}" data-act="dateDone" data-i="${d.i}">${S.dates.done[d.i] ? '✓ ' + fmtDate(S.dates.done[d.i]) : 'We did it'}</button><button class="heart ${S.dates.fav[d.i] ? 'on' : ''}" data-act="dateFav" data-i="${d.i}" title="Favorite">♥</button>${d.mine ? `<button class="xbtn" data-act="delDate" data-i="${d.i}">${ic('x', 14)}</button>` : ''}</div></div>`).join('') || `<div class="card">${emptyMsg('Nothing here.')}</div>`}</div>`;
});
ACT.dc = el => { DC = el.dataset.v; render(); }; ACT.dshow = el => { DSHOW = el.dataset.v; render(); };
ACT.dateDone = el => { const i = el.dataset.i; if (S.dates.done[i]) delete S.dates.done[i]; else { S.dates.done[i] = today(); confetti(); } save(); };
ACT.dateFav = el => { const i = el.dataset.i; if (S.dates.fav[i]) delete S.dates.fav[i]; else S.dates.fav[i] = 1; save(); };
ACT.delDate = el => { S.dates.custom = S.dates.custom.filter(c => c.id !== el.dataset.i); save(); };
ACT.newDate = () => formModal('Add a date idea', [{ name: 't', label: 'Idea', required: true, placeholder: 'Karaoke night on video' }, { name: 'c', label: 'Kind', type: 'select', options: DATE_CATS.map(([k, l]) => [k, l]), value: 'cozy' }], d => { if (!d.t) return false; S.dates.custom.push({ id: 'd' + uid(), t: d.t, c: d.c }); save(); });
ACT.pickDate = () => { const L = allDates().filter(d => !S.dates.done[d.i] && (!DC || d.c === DC)); if (!L.length) return toast('You’ve done them all! Add your own.'); const d = L[Math.floor(Math.random() * L.length)];
  const m = modal(`<div class="center"><div class="touric">🎲</div><div class="kicker">your next date</div><h2>${esc(d.t)}</h2><div class="actions" style="justify-content:center"><button class="btn" data-x="again">Another one</button><button class="btn primary" data-x="close">Let’s do it</button></div></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'again') ACT.pickDate(); else closeModal(); }); };
