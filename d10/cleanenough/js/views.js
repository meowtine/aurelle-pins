/* shared helpers */
const FORMS = {};
function pickFile(accept, fn) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => { if (i.files[0]) fn(i.files[0]); }; i.click(); }
const IC = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z', cal: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4', week: 'M3 5h18v15H3zM3 10h18M8 5v15M13 5v15M18 5v15',
  check: 'M4 5h16v16H4zM8 12l3 3 5-6', flag: 'M5 21V4M5 4h11l-2 4 2 4H5', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14L7 22l5-3 5 3-1.5-8',
  book: 'M4 4.5A1.5 1.5 0 0 1 5.5 3H20v16H5.5A1.5 1.5 0 0 0 4 20.5zM4 20.5A1.5 1.5 0 0 0 5.5 22H20v-3', print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.5-1.5L17 5l-3-1-1 2h-2l-1-2-3 1 .5 1.8L6 8.3 4 8l-1 3 2 1-2 1 1 3 2-.3 1.5 1.5L7 19l3 1 1-2h2l1 2 3-1-.5-1.8 1.5-1.5 2 .3 1-3z', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', download: 'M4 16v4h16v-4M12 4v12M7 11l5 5 5-5', upload: 'M4 16v4h16v-4M12 4v12M7 9l5-5 5 5', star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', phone: 'M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01', layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', clip: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', truck: 'M2 6h12v10H2zM14 9h4l3 4v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', mail: 'M3 5h18v14H3zM3 6l9 7 9-7', money: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01',
  key: 'M8 14a4 4 0 1 1 3.5-6H21v3h-2v2h-3v-2h-4.5A4 4 0 0 1 8 14z', ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5', heart: 'M12 20s-7-4.5-9-9a4.5 4.5 0 0 1 9-3 4.5 4.5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', camera: 'M4 7h4l2-3h4l2 3h4v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3', smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01'
};
const ic = (k, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k] || IC.star}"/></svg>`;
const pageHead = (title, sub = '', actions = '') => `<div class="page-head"><div><h1 class="page-title">${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${actions ? `<div class="row noprint">${actions}</div>` : ''}</div>`;
const shift = (s, n) => ymd(addDays(parse(s), n));
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const weekStartOf = d => { const x = parse(d); return ymd(addDays(x, -((x.getDay() - (S.settings.weekStart ?? 1) + 7) % 7))); };
const weekDays = ws => [...Array(7)].map((_, i) => shift(ws, i));
const longDate = d => fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' });
const fmtTime = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); if (S.settings.clock24) return t; return `${(h % 12) || 12}${m ? ':' + pad(m) : ''}${h >= 12 ? 'pm' : 'am'}`; };
function confetti() { if (S.settings.calm) return; const c = document.createElement('div'); c.className = 'confetti'; c.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${PALETTE[i % PALETTE.length]};animation-delay:${Math.random() * .6}s"></i>`).join(''); document.body.appendChild(c); setTimeout(() => c.remove(), 2600); }
function ring(pct, size = 92, label = '', sub = '') { const r = size / 2 - 7, c = 2 * Math.PI * r; return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rb"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rf" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamp(pct, 0, 1))}"/></svg><div><b>${label}</b><small>${sub}</small></div></div>`; }
function greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
function themePicker(cur) { return `<div class="palette">${THEMES.map(([k, l, c]) => `<label><input type="radio" name="theme" value="${k}" data-in="theme" ${cur === k ? 'checked' : ''}><span class="swatches">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${l}</label>`).join('')}</div>`; }
INPUT.theme = el => { S.settings.theme = el.value; save(); };
INPUT.set = el => { S.settings[el.dataset.k] = el.value; save(false); };
CHANGE.set = el => { S.settings[el.dataset.k] = el.value; save(); };
CHANGE.setn = el => { S.settings[el.dataset.k] = +el.value || 0; save(); };
CHANGE.setb = el => { S.settings[el.dataset.k] = el.checked; save(); };
CHANGE.setb2 = el => { S.settings[el.dataset.k] = el.value === '1'; save(); };
ACT.install = () => { window._installPrompt && window._installPrompt.prompt(); };
ACT.backup = () => exportBackup();
ACT.restore = () => pickFile('.json,application/json', f => importBackup(f));
ACT.doPrint = () => window.print();
function lookCard() { const s = S.settings; return `<div class="card"><h3>🎨 Look</h3>${themePicker(s.theme)}<label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="calm" ${s.calm ? 'checked' : ''}> Calm mode (no confetti)</label><label class="row"><input type="checkbox" data-change="setb" data-k="bigText" ${s.bigText ? 'checked' : ''}> Bigger text</label></div>`; }
function backupCard() { return `<div class="card"><h3>💾 Backup</h3><div class="small muted">Save everything to a file, or open a backup on another device.</div><div class="row" style="margin-top:10px"><button class="btn" data-act="backup">Download backup</button><button class="btn" data-act="restore">Restore backup</button></div>
    <div class="row" style="margin-top:14px"><button class="btn danger" data-act="reset">Erase everything</button></div><div class="small muted" style="margin-top:10px">${esc(APP.name)} v${APP.version}</div></div>`; }
const installCard = () => `<div class="card"><h3>📲 Install the app</h3><div class="small">iPhone/iPad: Safari → Share → <b>Add to Home Screen</b>. Android: Chrome menu → <b>Install app</b>. Computer: the install icon in the address bar.</div>${window._installPrompt ? '<button class="btn sm" style="margin-top:8px" data-act="install">Install now</button>' : ''}</div>`;
ACT.reset = async () => { if (await confirmBox('Erase everything on this device?', 'Erase')) { S = defaultState(); if (IS_DEMO) seedDemo(); else S.onboarded = false; await DB.set('kv', KEY(), S); render(); toast('Erased'); } };
function tourModal(T, i = 0) { const t = T[i]; const m = modal(`<div class="center"><div class="touric">${t[0]}</div><h2>${t[1]}</h2><p>${t[2]}</p><div class="steps">${T.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><div class="actions" style="justify-content:center"><button class="btn" data-x="close">Skip</button><button class="btn primary" data-x="next">${i < T.length - 1 ? 'Next' : 'Let’s go'}</button></div></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'next' && i < T.length - 1) tourModal(T, i + 1); else closeModal(); }); }
function guidePage(sub, G) { return `${pageHead('Guide', sub, `<button class="btn" data-act="tour">Take the tour</button>`)}<div class="grid g2">${G.map(([t, d]) => `<div class="card"><h3>${esc(t)}</h3><p class="small" style="margin:0">${esc(d)}</p></div>`).join('')}</div>`; }
/* generic nav renderer: NAV = [[section,[[route,icon,label]...]]], BOTTOM = [[route,icon,label]...] */
function navHTML(active, brand, alias = {}) {
  const a = alias[active] || active;
  $('#sidebar').innerHTML = `${brand}${syncChip()}${NAV.map(([sec, items]) => `${sec ? `<div class="navsec">${sec}</div>` : '<div style="height:6px"></div>'}${items.map(([k, i, l]) => `<a class="navlink ${a === k ? 'active' : ''}" href="#/${k}">${ic(i)}${l}</a>`).join('')}`).join('')}${backupNudge()}`;
  $('#bottomnav').innerHTML = BOTTOM.map(([k, i, l]) => `<a class="${a === k ? 'active' : ''}" href="#/${k}">${ic(i, 20)}${l}</a>`).join('') + `<button data-act="menu">${ic('list', 20)}More</button>`;
}
function backupNudge() {
  if (IS_DEMO || (typeof SYNC !== 'undefined' && SYNC.user)) return '';
  const days = (Date.now() - (S.settings.lastBackup || S.created)) / 864e5;
  return days > 14 ? `<div class="card small" style="margin-top:14px;padding:10px">It's been a while since your last backup.<br><button class="btn sm primary" style="margin-top:6px" data-act="backup">Back up now</button></div>` : '';
}
ACT.menu = () => document.body.classList.toggle('navopen');
/* ===== Clean Enough views ===== */
const UI = { mins: 15, energy: 2, room: '', guest: false, rshow: 'ready' };
const leo = '<div class="leo" aria-hidden="true"></div>';
const stag = (n, name) => `<span class="stag"><b>${n}.</b> ${esc(name)}</span>`;
const enTag = e => `<span class="etag e${+e}" title="${EN(e)[1]} energy">${EN(e)[2]}</span>`;
const minTag = m => `<span class="mtag">${+m} min</span>`;
const whoTag = id => { const m = MEM(id); return m && S.members.length > 1 ? `<span class="who" style="--c:${m.color}" title="${esc(m.name)}">${m.emoji || esc(m.name[0])}</span>` : ''; };
const roomTag = id => { const r = ROOM(id); return `<span class="rtag">${r.emoji} ${esc(r.name)}</span>`; };
function dust(p) { return `<div class="dust" title="${p}% fresh"><i style="width:${p}%"></i></div>`; }
function freshWord(p) { return p >= 80 ? 'Sparkly' : p >= 60 ? 'Pretty fresh' : p >= 40 ? 'Lived in' : p >= 20 ? 'Needs a little love' : 'Ready for a reset'; }
const doneToday = t => t.last === today() && S.log.some(l => l.task === t.id && l.d === today());
function taskRow(t, { room = true, plan = false } = {}) {
  const dt = doneToday(t), rd = isReady(t);
  const when = isOneOff(t) ? (t.last ? 'Done ' + fmtDate(t.last) : 'One time') : !t.last ? 'Not done yet' : rd ? `Ready · last ${fmtDate(t.last)}` : `Next ${fmtDate(nextDate(t))}`;
  return `<div class="trow ${dt ? 'isdone' : ''} ${rd ? 'ready' : ''}" data-id="${t.id}">
    <button class="tick ${dt ? 'on' : ''}" data-act="${dt ? 'undo' : 'done'}" data-id="${t.id}" aria-label="${dt ? 'Undo' : 'Done'}">${dt ? '✓' : ''}</button>
    <div class="t clickrow" data-act="editTask" data-id="${t.id}"><b>${esc(t.title)}</b><div class="meta">${room ? roomTag(t.room) : ''}${minTag(t.mins)}${enTag(t.energy)}<span class="muted small">${when}</span>${t.guest ? '<span class="gtag" title="Guest-ready task">🫖</span>' : ''}</div></div>
    ${whoTag(t.who)}${!dt && rd && !plan ? `<button class="x" data-act="snooze" data-id="${t.id}" title="Not today">💤</button>` : ''}
  </div>`;
}
/* ---------- home ---------- */
route('home', () => {
  const s = S.settings, R = readyTasks(), hf = homeFresh(), z = curZone(), P = S.plan;
  const pl = P && P.ids.length ? P.ids.filter(id => { const t = TK(id); return t && t.last === today(); }).length : 0;
  return `<div class="hello"><div><div class="kicker">${greeting()}${s.name ? ', ' + esc(s.name) : ''}</div><h1 class="page-title big">Clean enough<br>is perfect.</h1><div class="sub">${longDate(today())}</div></div>
    <div class="row noprint"><button class="btn" data-act="newTask">${ic('plus', 15)} Task</button><a class="btn primary" href="#/plan">${ic('target', 15)} Make my plan</a></div></div>
  <div class="grid home-grid"><div class="stack">
    ${P && P.ids.length && pl < P.ids.length && P.made === today() ? `<div class="card plancard"><div class="spread"><div><div class="lbl">Your plan</div><b class="big">${pl} of ${P.ids.length} done</b></div><a class="btn primary" href="#/go">Keep going →</a></div><div class="pbar"><i style="width:${pct(pl, P.ids.length)}%"></i></div></div>` : ''}
    <div class="card howmuch">${leo}<h3>How much time do you have?</h3>
      <div class="minpick">${[5, 10, 15, 30, 60].map(m => `<button class="mbtn ${UI.mins === m ? 'on' : ''}" data-act="pickMin" data-k="${m}"><b>${m}</b><small>min</small></button>`).join('')}</div>
      <div class="row" style="margin-top:12px"><span class="lbl">Energy</span>${ENERGY.map(([k, l, e]) => `<button class="chip ${UI.energy === k ? 'on' : ''}" data-act="pickEn" data-k="${k}">${e} ${l}</button>`).join('')}</div>
      <div class="row" style="margin-top:14px"><button class="btn primary" data-act="makePlan">Make my ${UI.mins}-minute plan</button></div>
      <div class="rescue">
        <button data-act="overwhelm"><span>😵‍💫</span><b>I’m overwhelmed</b><small>Give me one tiny thing</small></button>
        <button data-act="guests"><span>🫖</span><b>Guests are coming</b><small>30 minutes, what they’ll see</small></button>
        <button data-act="pickReset"><span>🔁</span><b>Room reset</b><small>One station at a time</small></button>
      </div></div>
    <div class="card"><div class="spread"><h3>✨ Ready when you are</h3><span class="muted small">${R.length} ready · nothing is ever “late” here</span></div>
      ${R.length ? R.slice(0, 8).map(t => taskRow(t)).join('') + (R.length > 8 ? `<a class="btn sm ghost" style="margin-top:10px" href="#/rooms">See all ${R.length}</a>` : '') : emptyMsg('Everything is fresh. Go do something fun! 🌷')}
      ${S.tasks.some(doneToday) ? `<div class="donebox"><div class="lbl">Done today</div>${S.tasks.filter(doneToday).map(t => taskRow(t)).join('')}</div>` : ''}</div>
  </div><div class="stack">
    <div class="card center fresh">${ring(hf / 100, 150, hf + '%', 'home freshness')}<div class="hand" style="margin-top:6px">${freshWord(hf)}</div>
      <div class="three statmini"><div><b>${weekMins()}</b><small>min this week</small></div><div><b>${showedUp()}</b><small>days you showed up</small></div><div><b>${ptsLeft()}</b><small>points</small></div></div></div>
    ${s.zonesOn && S.zones.length ? `<a class="card linkcard zonecard" href="#/zones"><div class="lbl">Zone of the week · week ${zoneIndex() + 1}</div><h3>${esc(z.name || 'Free week')}</h3><div class="row">${(z.rooms || []).map(id => `<span class="rtag">${ROOM(id).emoji} ${esc(ROOM(id).name)}</span>`).join('')}</div><div class="small muted" style="margin-top:6px">Plans pick these rooms first. Everything else can wait.</div></a>` : ''}
    <div class="card"><div class="spread"><h3>🧺 Laundry</h3><a class="btn sm" href="#/laundry">Open</a></div>${S.laundry.length ? S.laundry.map(l => `<div class="lrow"><div class="t"><b>${esc(l.name)}</b><div class="small muted">${LAUNDRY[l.stage]} · ${agoTxt(l.at)}</div></div><button class="btn sm" data-act="lnext" data-id="${l.id}">${l.stage < 4 ? LAUNDRY[l.stage + 1] + ' →' : 'Done ✓'}</button></div>`).join('') : emptyMsg('No loads going.')}</div>
    <div class="card"><div class="spread"><h3>🌟 Level ${level()}</h3><a class="btn sm" href="#/rewards">Rewards</a></div><div class="hand">${levelName(level())}</div><div class="pbar"><i style="width:${(ptsTotal() % 150) / 1.5}%"></i></div><div class="small muted">${150 - ptsTotal() % 150} points to level ${level() + 1}</div></div>
  </div></div>`;
});
function agoTxt(ms) { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; }
ACT.pickMin = el => { UI.mins = +el.dataset.k; render(); };
ACT.pickEn = el => { UI.energy = +el.dataset.k; render(); };
function startPlan(ids, o = {}) { S.plan = Object.assign({ made: today(), mins: UI.mins, energy: UI.energy, ids, i: 0, guest: false, title: '' }, o); save(false); }
ACT.makePlan = () => { const ids = buildPlan(UI.mins, UI.energy, UI.room, UI.guest); startPlan(ids); go('/plan'); };
ACT.overwhelm = () => { const T = S.tasks.filter(t => !isSnoozed(t) && (!isOneOff(t) || !t.last) && !doneToday(t)).sort((a, b) => (+a.energy - +b.energy) || (+a.mins - +b.mins) || readyScore(b) - readyScore(a)); const t = T.find(isReady) || T[0];
  if (!t) { toast('Nothing to do. Rest is productive too 🌷'); return; }
  modal(`<div class="center"><div class="touric">🫶</div><h2>Just this one.</h2><p class="muted">Only ${t.mins} minutes. Nothing else counts right now.</p><div class="bigtask">${esc(t.title)}<div class="small muted">${ROOM(t.room).emoji} ${esc(ROOM(t.room).name)}</div></div>
    <div class="actions" style="justify-content:center"><button class="btn" data-x="other">Something else</button><button class="btn primary" data-x="go">Start the timer</button></div></div>`).addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'go') { startPlan([t.id], { mins: +t.mins, energy: 1, title: 'One tiny thing' }); closeModal(); go('/go'); } else { t.snooze = shift(today(), 1); ACT.overwhelm(); t.snooze = ''; } }); };
ACT.guests = () => { UI.guest = true; const ids = buildPlan(30, 3, '', true); UI.guest = false; startPlan(ids, { mins: 30, energy: 3, guest: true, title: 'Guests are coming' }); go('/plan'); };
ACT.pickReset = () => modal(`<h2>Which room?</h2><p class="muted">We’ll go one numbered station at a time. No looking at the whole mess.</p><div class="libgrid">${S.rooms.map(r => `<button data-x="${r.id}"><span style="font-size:28px">${r.emoji}</span>${esc(r.name)}</button>`).join('')}<button data-x="any"><span style="font-size:28px">✨</span>Any room (5 things)</button></div>`).addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; closeModal(); go('/reset/' + x.dataset.x); });
ACT.done = el => { const t = TK(el.dataset.id); if (!t) return; const prev = t.last; const e = logDone(t); e.prev = prev; save(); pop(el, `+${e.pts}`); if (!readyTasks().length) confetti(); };
ACT.undo = el => { const t = TK(el.dataset.id); const i = S.log.map(l => l.task === t.id && l.d === today()).lastIndexOf(true); if (i < 0) return; const [e] = S.log.splice(i, 1); t.last = e.prev || ''; save(); toast('Undone'); };
ACT.snooze = el => { const t = TK(el.dataset.id); t.snooze = shift(today(), 1); save(); toast('Not today. It will be back tomorrow 💤'); };
function pop(el, txt) { const r = el.getBoundingClientRect(); const p = document.createElement('div'); p.className = 'ptpop'; p.textContent = txt; p.style.left = r.left + r.width / 2 + 'px'; p.style.top = r.top + 'px'; document.body.appendChild(p); setTimeout(() => p.remove(), 1100); }

/* ---------- plan ---------- */
route('plan', () => {
  if (!S.plan || S.plan.made !== today()) startPlan(buildPlan(UI.mins, UI.energy, UI.room));
  const P = S.plan && S.plan.made === today() ? S.plan : null; const T = P ? P.ids.map(TK).filter(Boolean) : [];
  const tot = sum(T.map(t => t.mins));
  return `${pageHead(P && P.title ? esc(P.title) : 'Make my plan', 'Pick your time and energy. We pick what fits, starting with this week’s zone.')}
  <div class="grid home-grid"><div class="stack"><div class="card">
    <div class="row"><span class="lbl">Time</span>${[5, 10, 15, 20, 30, 45, 60].map(m => `<button class="chip ${UI.mins === m ? 'on' : ''}" data-act="pickMin2" data-k="${m}">${m} min</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><span class="lbl">Energy</span>${ENERGY.map(([k, l, e]) => `<button class="chip ${UI.energy === k ? 'on' : ''}" data-act="pickEn2" data-k="${k}">${e} ${l}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><span class="lbl">Room</span><select data-change="planRoom" style="max-width:240px"><option value="">Anywhere</option>${S.rooms.map(r => `<option value="${r.id}" ${UI.room === r.id ? 'selected' : ''}>${r.emoji} ${esc(r.name)}</option>`).join('')}</select>
      <button class="btn" data-act="makePlan">${ic('shuffle', 15)} Build it</button></div></div>
    <div class="card"><div class="spread"><h3>📝 Your plan</h3><span class="muted small">${T.length} tasks · ${tot} min</span></div>
      ${T.length ? T.map((t, i) => `<div class="prow">${stag(i + 1, ROOM(t.room).name)}${taskRow(t, { room: false, plan: true })}<button class="x" data-act="planDrop" data-k="${i}" title="Remove">✕</button></div>`).join('') : emptyMsg(P ? 'Nothing fits that time and energy. Try more minutes or more energy.' : 'Press “Build it” to make a plan.')}
      ${T.length ? `<div class="row" style="margin-top:14px"><a class="btn primary" href="#/go">▶ Start · one task at a time</a><button class="btn" data-act="planAdd">${ic('plus', 15)} Add a task</button></div>` : ''}</div>
  </div><div class="stack"><div class="card"><h3>How it works</h3><p class="small">Ready tasks go first, the ones waiting longest at the top. Low energy only picks tiny low-effort tasks. When you start, you only see <b>one</b> task and a timer.</p><p class="small">Didn’t finish? That’s fine. Whatever you did counts and your points are saved.</p></div></div></div>`;
});
ACT.pickMin2 = el => { UI.mins = +el.dataset.k; ACT.makePlan(); };
ACT.pickEn2 = el => { UI.energy = +el.dataset.k; ACT.makePlan(); };
CHANGE.planRoom = el => { UI.room = el.value; ACT.makePlan(); };
ACT.planDrop = el => { S.plan.ids.splice(+el.dataset.k, 1); save(); };
ACT.planAdd = () => { const have = new Set(S.plan.ids); modal(`<h2>Add a task</h2><input type="search" placeholder="Search tasks" data-in="paq" data-fid="paq"><div class="picklist">${S.tasks.filter(t => !have.has(t.id)).sort((a, b) => readyScore(b) - readyScore(a)).map(t => `<button class="lrow clickrow" data-x="${t.id}" data-q="${esc((t.title + ' ' + ROOM(t.room).name).toLowerCase())}"><span>${ROOM(t.room).emoji}</span><span class="t">${esc(t.title)}</span>${minTag(t.mins)}</button>`).join('')}</div>`).addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; S.plan.ids.push(x.dataset.x); closeModal(); save(); }); };
INPUT.paq = el => { const q = el.value.toLowerCase(); $$('.picklist [data-q]').forEach(b => b.style.display = b.dataset.q.includes(q) ? '' : 'none'); };

/* ---------- focus runner ---------- */
const TM = { id: '', start: 0, dur: 0, paused: 0, small: false, iv: null };
route('go', () => {
  const P = S.plan; if (!P || !P.ids.length) return `${pageHead('Focus')}${emptyMsg('No plan yet. <a href="#/plan">Make one</a>.')}`;
  const todo = P.ids.map(TK).filter(t => t && !doneToday(t));
  const done = P.ids.length - todo.length;
  if (!todo.length) { const L = S.log.filter(l => l.d === today() && P.ids.includes(l.task)); return `<div class="card center finish">${leo}<div class="touric">🏆</div><h1 class="page-title">You did it!</h1><p class="sub">${P.ids.length} tasks · ${sum(L.map(l => l.mins))} minutes · +${sum(L.map(l => l.pts))} points</p><div class="row" style="justify-content:center;margin-top:16px"><a class="btn primary" href="#/home">Back home</a><button class="btn" data-act="makePlan">Another round</button></div></div>`; }
  const t = todo[0]; if (TM.id !== t.id) { TM.id = t.id; TM.start = Date.now(); TM.dur = +t.mins * 60; TM.paused = 0; TM.small = false; }
  return `<div class="focus">${leo}<div class="spread"><span class="lbl">Task ${done + 1} of ${P.ids.length}</span><a class="btn sm" href="#/plan">See the plan</a></div>
    <div class="steps">${P.ids.map((id, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</div>
    <div class="fcard">${stag(done + 1, ROOM(t.room).name)}<h1 class="ftitle">${esc(t.title)}</h1>${TM.small ? '<div class="hand">Just 2 minutes. Starting counts. 💛</div>' : `<div class="muted">${minTag(t.mins)} ${enTag(t.energy)}</div>`}
      <div class="timer" data-mount="timer"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="tb"/><path class="tf" d=""/></svg><div><b id="tleft">--:--</b><small id="tsub">left</small></div></div>
      <div class="row" style="justify-content:center"><button class="btn big primary" data-act="fdone">✓ Done</button><button class="btn big" data-act="fpause">${TM.paused ? '▶ Resume' : '⏸ Pause'}</button></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm ghost" data-act="fsmall">🤏 Make it smaller</button><button class="btn sm ghost" data-act="fskip">⏭ Skip for now</button><button class="btn sm ghost" data-act="fstop">Stop here</button></div></div></div>`;
});
function tLeft() { const el = TM.paused ? TM.paused : Date.now(); return TM.dur - Math.floor((el - TM.start) / 1000); }
MOUNTS.timer = el => { clearInterval(TM.iv); const tick = () => { if (!document.body.contains(el)) { clearInterval(TM.iv); return; } const L = tLeft(), a = Math.abs(L), f = clamp(1 - L / TM.dur, 0, 1);
  $('#tleft').textContent = `${L < 0 ? '+' : ''}${Math.floor(a / 60)}:${pad(a % 60)}`; $('#tsub').textContent = L < 0 ? 'extra time, still counts!' : TM.paused ? 'paused' : 'left';
  const ang = (1 - f) * 359.99, r = 88, rad = (ang - 90) * Math.PI / 180, x = 100 + r * Math.cos(rad), y = 100 + r * Math.sin(rad);
  $('.tf', el).setAttribute('d', L <= 0 ? '' : `M100 100 L100 12 A${r} ${r} 0 ${ang > 180 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`);
  if (L === 0 && !TM.paused && S.settings.sound) beep(); };
  tick(); TM.iv = setInterval(tick, 1000); };
function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 660; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.15, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .8); o.start(); o.stop(a.currentTime + .8); } catch { } }
const usedMins = () => Math.max(1, Math.round(((TM.paused || Date.now()) - TM.start) / 60000));
ACT.fdone = () => { const t = TK(TM.id); if (!t) return; const prev = t.last; const e = logDone(t, TM.small ? usedMins() : Math.min(usedMins(), +t.mins * 2) || t.mins); e.prev = prev; TM.id = ''; save(); toast(`+${e.pts} points ✓`); const P = S.plan; if (P.ids.map(TK).every(x => !x || doneToday(x))) confetti(); };
ACT.fpause = () => { if (TM.paused) { TM.start += Date.now() - TM.paused; TM.paused = 0; } else TM.paused = Date.now(); render(); };
ACT.fsmall = () => { TM.small = true; TM.start = Date.now(); TM.dur = 120; TM.paused = 0; render(); };
ACT.fskip = () => { const P = S.plan, i = P.ids.indexOf(TM.id); if (i >= 0) { P.ids.splice(i, 1); P.ids.push(TM.id); } TM.id = ''; save(); };
ACT.fstop = () => { const P = S.plan; const L = S.log.filter(l => l.d === today() && P.ids.includes(l.task)); P.ids = P.ids.filter(id => doneToday(TK(id) || {})); TM.id = ''; save(false); toast(L.length ? `Nice! ${L.length} done, ${sum(L.map(l => l.mins))} minutes counted 💛` : 'Stopping is allowed. See you next time 💛'); go('/home'); };

/* ---------- rooms ---------- */
route('rooms', () => `${pageHead('Rooms', `${S.tasks.length} tasks in ${S.rooms.length} rooms · the bar shows how fresh each room is`, `<button class="btn" data-act="newRoom">${ic('plus', 15)} Room</button><button class="btn primary" data-act="newTask">${ic('plus', 15)} Task</button>`)}
  <div class="grid g3 rooms">${S.rooms.map(r => { const p = roomFresh(r.id), n = S.tasks.filter(t => t.room === r.id && isReady(t)).length; return `<a class="card linkcard rcard" href="#/room/${r.id}" style="--c:${r.color}"><div class="spread"><span class="remoji">${r.emoji}</span><span class="pill" style="background:var(--c)">${n} ready</span></div><h3>${esc(r.name)}</h3>${dust(p)}<div class="small muted">${p}% fresh · ${freshWord(p)}</div></a>`; }).join('')}
  <button class="card rcard add" data-act="newRoom"><span class="remoji">＋</span><h3>Add a room</h3><div class="small muted">From the library or your own</div></button></div>`);
route('room', id => {
  const r = ROOM(id); if (!r.id) return emptyMsg('Room not found');
  const T = S.tasks.filter(t => t.room === id), R = T.filter(isReady).sort((a, b) => readyScore(b) - readyScore(a)), U = T.filter(t => !isReady(t)).sort((a, b) => (nextDate(a) || '9').localeCompare(nextDate(b) || '9'));
  const p = roomFresh(id);
  return `${pageHead(`${r.emoji} ${esc(r.name)}`, `${p}% fresh · ${freshWord(p)}`, `<button class="btn" data-act="editRoom" data-id="${id}">Edit room</button><a class="btn" href="#/reset/${id}">🔁 Reset this room</a><button class="btn primary" data-act="newTask" data-r="${id}">${ic('plus', 15)} Task</button>`)}
  ${dust(p)}
  <div class="grid g2 top-start" style="margin-top:16px"><div class="card"><h3>✨ Ready (${R.length})</h3>${R.length ? R.map(t => taskRow(t, { room: false })).join('') : emptyMsg('All fresh in here!')}</div>
  <div class="card"><h3>🗓️ Coming up</h3>${U.length ? U.map(t => taskRow(t, { room: false })).join('') : emptyMsg('Nothing waiting.')}</div></div>`;
});
function roomForm(r, isNew) {
  formModal(isNew ? 'New room' : 'Edit room', [{ name: 'name', label: 'Name', value: r.name, required: true }, { name: 'emoji', label: 'Emoji', value: r.emoji, half: true }, { type: 'html', html: '' , half: true}, { name: 'color', label: 'Color', type: 'colors', value: r.color }],
    d => { Object.assign(r, { name: d.name, emoji: d.emoji || '🏠', color: d.color || r.color }); if (isNew) S.rooms.push(r); save(); if (isNew) go('/room/' + r.id); },
    isNew ? {} : { del: { msg: 'Delete this room and its tasks?', fn: () => { S.tasks = S.tasks.filter(t => t.room !== r.id); S.rooms = S.rooms.filter(x => x !== r); S.zones.forEach(z => z.rooms = z.rooms.filter(x => x !== r.id)); save(false); go('/rooms'); } } });
}
ACT.newRoom = () => { const have = new Set(S.rooms.map(r => r.key)); modal(`<h2>Add a room</h2><p class="muted">Library rooms come with ready-made tasks you can change.</p><div class="libgrid">${ROOM_LIB.map(([k, n, e, T]) => `<button data-x="${k}" class="${have.has(k) ? 'on' : ''}"><span style="font-size:28px">${e}</span>${n}<small>${T.length} tasks</small></button>`).join('')}<button data-x="custom"><span style="font-size:28px">✏️</span>My own<small>empty</small></button></div>`).addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'custom') { roomForm({ id: 'r' + uid(), key: '', name: '', emoji: '🏠', color: PALETTE[S.rooms.length % PALETTE.length] }, true); return; } const k = x.dataset.x, L = ROOM_LIB.find(q => q[0] === k); const r = addRoomFromLib(k, have.has(k) ? L[1] + ' 2' : ''); closeModal(); save(false); go('/room/' + r.id); toast(`${L[1]} added with ${L[3].length} tasks ✓`); }); };
ACT.editRoom = el => roomForm(ROOM(el.dataset.id), false);
function taskForm(t, isNew) {
  formModal(isNew ? 'New task' : 'Edit task', [{ name: 'title', label: 'Task', value: t.title, required: true, placeholder: 'Wipe the counters' },
    { name: 'room', label: 'Room', type: 'select', value: t.room, options: S.rooms.map(r => [r.id, r.emoji + ' ' + r.name]), half: true }, { name: 'every', label: 'How often', type: 'select', value: t.every, options: EVERY, half: true },
    { name: 'mins', label: 'Minutes', type: 'number', value: t.mins, min: 1, half: true }, { name: 'energy', label: 'Energy it takes', type: 'select', value: t.energy, options: ENERGY.map(([k, l, e]) => [k, e + ' ' + l]), half: true },
    { name: 'who', label: 'Who usually does it', type: 'select', value: t.who, options: [['', 'Anyone'], ...S.members.map(m => [m.id, m.emoji + ' ' + m.name])], half: true }, { name: 'last', label: 'Last done', type: 'date', value: t.last, half: true },
    { name: 'guest', label: 'Guest-ready task (shows up in “Guests are coming”)', type: 'checkbox', value: t.guest }, { name: 'notes', label: 'Notes', type: 'textarea', value: t.notes, rows: 2 }],
    d => { if (!d.title) return false; Object.assign(t, { title: d.title, room: d.room, every: +d.every, mins: Math.max(1, +d.mins || 5), energy: +d.energy, who: d.who, last: d.last, guest: d.guest, notes: d.notes }); if (isNew) S.tasks.push(t); save(); toast(isNew ? 'Task added ✓' : 'Saved ✓'); },
    isNew ? {} : { del: () => { S.tasks = S.tasks.filter(x => x !== t); save(); } });
}
ACT.newTask = el => { if (!S.rooms.length) { ACT.newRoom(); return; } taskForm(newTask({ room: (el && el.dataset.r) || (currentRoute().name === 'room' ? currentRoute().args[0] : S.rooms[0].id) }), true); };
ACT.editTask = el => taskForm(TK(el.dataset.id), false);

/* ---------- room reset runner ---------- */
const RS = { room: '', i: 0, start: 0, checks: {} };
route('reset', id => {
  const r = id === 'any' ? { id: '', key: '', name: 'Any room', emoji: '✨' } : ROOM(id); const ST = resetFor(r.key);
  if (RS.room !== id) { RS.room = id; RS.i = 0; RS.start = Date.now(); RS.checks = {}; }
  if (RS.i >= ST.length) { const m = Math.max(1, Math.round((Date.now() - RS.start) / 60000)); return `<div class="card center finish">${leo}<div class="touric">🌷</div><h1 class="page-title">${esc(r.name)}: reset!</h1><p class="sub">${ST.length} stations in about ${m} minutes.</p><div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary" data-act="resetLog" data-m="${m}">Save it (+${m} pts)</button><a class="btn" href="#/home">Home</a></div></div>`; }
  const st = ST[RS.i];
  return `${pageHead(`${r.emoji} ${esc(r.name)} reset`, 'Only look at this one station. Everything else can wait.', `<button class="btn" data-act="resetQuit">Stop</button>`)}
  <div class="grid resetgrid"><div class="card stations">${ST.map(([n], i) => `<div class="sline ${i < RS.i ? 'done' : i === RS.i ? 'cur' : ''}">${stag(i + 1, n)}</div>`).join('')}</div>
  <div class="card fcard">${leo}${stag(RS.i + 1, st[0])}<h1 class="ftitle">${esc(st[0])}</h1><div class="sbox">${st[1].map((x, j) => `<label class="row"><input type="checkbox" data-change="rcheck" data-k="${RS.i}-${j}" ${RS.checks[RS.i + '-' + j] ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:18px">${RS.i ? '<button class="btn" data-act="resetBack">← Back</button>' : ''}<button class="btn big primary" data-act="resetNext">${RS.i < ST.length - 1 ? 'Next station →' : 'Finish ✓'}</button></div></div></div>`;
});
CHANGE.rcheck = el => { RS.checks[el.dataset.k] = el.checked; };
ACT.resetNext = () => { RS.i++; render(); if (RS.i >= resetFor((ROOM(RS.room) || {}).key).length) confetti(); };
ACT.resetBack = () => { RS.i = Math.max(0, RS.i - 1); render(); };
ACT.resetQuit = () => { RS.room = ''; go('/home'); };
ACT.resetLog = el => { const r = ROOM(RS.room); const m = +el.dataset.m; S.log.push({ id: 'l' + uid(), d: today(), task: '', title: (RS.room === 'any' ? 'Room' : r.name) + ' reset', room: RS.room === 'any' ? '' : r.id, mins: m, who: (S.members[0] || {}).id || '', pts: m, kind: 'reset' });
  if (RS.room !== 'any') S.tasks.filter(t => t.room === r.id && +t.every <= 3 && +t.every > 0).forEach(t => { t.last = today(); });
  RS.room = ''; save(false); toast(`Saved · +${m} points ✓`); go('/home'); };
