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

/* ================= Tulip Days: day page ================= */
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(parse(s));
const hh = h => pad(h);
const hourLabel = h => S.settings.clock24 ? `${pad(h)}:00` : `${(h % 12) || 12}${h < 12 ? 'am' : 'pm'}`;
const dayLink = d => `#/day/${d}`;
const SEC = k => S.settings.sections[k] !== false;
function stickerRow(d) { const x = DAY(d); return `<div class="stickers">${(x.stickers || []).map((s, i) => `<button class="stk" data-act="delSticker" data-d="${d}" data-i="${i}" title="Remove sticker">${s}</button>`).join('')}<button class="stk add noprint" data-act="stickerPick" data-d="${d}" title="Add a sticker">＋</button></div>`; }
function dayHeader(d) {
  const x = DAY(d), dt = parse(d), y = dt.getFullYear(), hol = holidaysOn(d), ev = eventsOn(d).filter(e => !e.time);
  return `<div class="dayhead">
    <div class="dnav noprint"><a class="btn sm" href="${dayLink(shift(d, -1))}" title="Previous day">${ic('left', 15)}</a><a class="btn sm ${d === today() ? 'primary' : ''}" href="#/day/${today()}">Today</a><input type="date" class="datepick" value="${d}" data-change="goDate" aria-label="Go to date"><a class="btn sm" href="${dayLink(shift(d, 1))}" title="Next day">${ic('right', 15)}</a></div>
    <div class="dtitle"><div class="dnum">${dt.getDate()}</div><div><div class="dmon hl">${MONTHS[dt.getMonth()]} ${y}</div><div class="dwk">${dt.toLocaleDateString('en-US', { weekday: 'long' })}</div></div>${stickerRow(d)}</div>
    <div class="dmeta"><span>Day ${dayOfYear(d)} of ${daysInYear(y)}</span><span>Week ${isoWeek(d)}</span><span>${moonOf(d)}</span>${hol.map(h => `<span class="hol">${esc(h)}</span>`).join('')}${ev.map(e => `<a class="hol ev" href="#/dates" title="${esc(e.title)}">${esc(e.emoji || '📌')} ${esc(e.title)}${e.yearly && yearsSince(e, d) > 0 ? ` <small>(${yearsSince(e, d)})</small>` : ''}</a>`).join('')}</div>
    <input class="hlline" type="text" data-in="dfield" data-k="hl" data-d="${d}" data-fid="hl" value="${esc(x.hl || '')}" placeholder="Today in one line…" maxlength="140">
  </div>`;
}
function topCard(d) { const x = DAY(d), t = x.top || ['', '', '']; return `<div class="card"><h3>⭐ Top 3</h3>${[0, 1, 2].map(i => `<label class="topln"><b>${i + 1}</b><input type="text" data-in="dtop" data-d="${d}" data-i="${i}" data-fid="top${i}" value="${esc(t[i] || '')}" placeholder="${['The one thing that matters most', 'Then this', 'And this if there’s time'][i]}"></label>`).join('')}</div>`; }
function schedCard(d) {
  const x = DAY(d), s = S.settings, ev = eventsOn(d).filter(e => e.time); let rows = '';
  for (let h = s.hourFrom; h <= s.hourTo; h++) {
    const evs = ev.filter(e => +e.time.slice(0, 2) === h);
    rows += `<div class="hr ${d === today() && new Date().getHours() === h ? 'now' : ''}"><span class="ht">${hourLabel(h)}</span><div class="hc">${evs.map(e => `<a class="evchip" href="#/dates">${esc(e.emoji || '📌')} ${fmtTime(e.time)} ${esc(e.title)}</a>`).join('')}<input type="text" data-in="dsched" data-d="${d}" data-h="${hh(h)}" data-fid="h${h}" value="${esc((x.sched || {})[hh(h)] || '')}"></div></div>`;
  }
  return `<div class="card sched"><h3>🕘 Schedule <a class="btn sm noprint" style="margin-left:auto" data-act="addEvent" data-d="${d}">+ Event</a></h3>${rows}</div>`;
}
function todoCard(d) {
  const x = DAY(d), T = x.todos || [], y = DAY(shift(d, -1)), carry = (y.todos || []).filter(t => !t.done && !t.moved);
  const done = T.filter(t => t.done).length;
  return `<div class="card"><h3>✅ To-do <span class="muted small" style="margin-left:auto">${T.length ? `${done}/${T.length}` : ''}</span></h3>
    ${carry.length ? `<button class="btn sm ghost noprint" style="margin-bottom:8px" data-act="carry" data-d="${d}">↪ Bring over ${plural(carry.length, 'unfinished task')} from yesterday</button>` : ''}
    <div class="todos">${T.map((t, i) => `<div class="todo ${t.done ? 'isdone' : ''} ${t.moved ? 'moved' : ''}"><input type="checkbox" data-change="todoChk" data-d="${d}" data-i="${i}" ${t.done ? 'checked' : ''} ${t.moved ? 'disabled' : ''} aria-label="Done"><input type="text" class="tt" data-in="todoT" data-d="${d}" data-i="${i}" data-fid="td${t.id}" value="${esc(t.t)}">${t.moved ? '<span class="tag" title="Moved to another day">→ moved</span>' : `<button class="x noprint" data-act="todoMove" data-d="${d}" data-i="${i}" title="Move to tomorrow">→</button>`}<button class="x noprint" data-act="todoDel" data-d="${d}" data-i="${i}" title="Delete">✕</button></div>`).join('')}</div>
    <form class="addrow noprint" data-form="addTodo" data-d="${d}"><input type="text" name="t" placeholder="Add a task and press Enter" data-fid="addtodo" autocomplete="off"><button class="btn sm" type="submit">Add</button></form></div>`;
}
function habitCard(d) {
  const H = S.habits.filter(h => habitDue(h, d)), x = DAY(d);
  if (!S.habits.length) return `<div class="card"><h3>🌱 Habits</h3><div class="empty">No habits yet.</div><a class="btn sm" href="#/habits">Add habits</a></div>`;
  return `<div class="card"><h3>🌱 Habits <a class="btn sm noprint" style="margin-left:auto" href="#/habits">Edit</a></h3><div class="habits">${H.map(h => { const on = (x.habits || {})[h.id]; const st = habitStreak(h, d); return `<button class="hab ${on ? 'on' : ''}" style="--c:${h.color}" data-act="habTog" data-d="${d}" data-h="${h.id}"><span class="he">${h.emoji}</span><span class="hn">${esc(h.name)}</span>${st > 1 ? `<small>🔥${st}</small>` : ''}</button>`; }).join('') || '<div class="empty">No habits scheduled today.</div>'}</div></div>`;
}
function moodCard(d) {
  const x = DAY(d);
  return `<div class="card"><h3>🙂 Mood & weather</h3><div class="moods">${MOODS.map(([e, l, c], i) => `<button class="mood ${x.mood === i + 1 ? 'on' : ''}" style="--c:${c}" data-act="setMood" data-d="${d}" data-v="${i + 1}" title="${l}">${e}<small>${l}</small></button>`).join('')}</div>
    <div class="spread" style="margin-top:10px"><span class="lbl2">Energy</span><div class="energy">${[1, 2, 3, 4, 5].map(i => `<button class="en ${x.energy >= i ? 'on' : ''}" data-act="setEnergy" data-d="${d}" data-v="${i}" aria-label="Energy ${i}"></button>`).join('')}</div></div>
    <div class="weather">${WEATHER.map(([k, e]) => `<button class="${x.weather === k ? 'on' : ''}" data-act="setWeather" data-d="${d}" data-v="${k}" title="${k}">${e}</button>`).join('')}</div></div>`;
}
function waterCard(d) {
  const x = DAY(d), g = S.settings.waterGoal || 8;
  return `<div class="card"><h3>💧 Water & sleep</h3><div class="cups">${Array.from({ length: g }, (_, i) => `<button class="cup ${(x.water || 0) > i ? 'on' : ''}" data-act="water" data-d="${d}" data-v="${i + 1}" aria-label="Glass ${i + 1}"><svg viewBox="0 0 24 28" width="24" height="28"><path d="M3 3h18l-2.2 21a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z" /></svg></button>`).join('')}<span class="small muted">${x.water || 0}/${g}</span></div>
    <div class="row" style="margin-top:10px"><span class="lbl2">Sleep</span><input type="number" class="sleep" min="0" max="24" step="0.5" data-in="dfield" data-k="sleep" data-d="${d}" data-fid="sleep" value="${x.sleep ?? ''}" placeholder="0"> <span class="small muted">hours</span></div></div>`;
}
function gratCard(d) { const g = DAY(d).grat || ['', '', '']; return `<div class="card"><h3>🌷 Three good things</h3>${[0, 1, 2].map(i => `<label class="topln"><b>🌷</b><input type="text" data-in="dgrat" data-d="${d}" data-i="${i}" data-fid="g${i}" value="${esc(g[i] || '')}"></label>`).join('')}</div>`; }
function promptCard(d) { return `<div class="card"><h3>✏️ Daily question</h3><div class="prompt">${esc(promptFor(d))}</div><textarea class="lined" rows="3" data-in="dfield" data-k="answer" data-d="${d}" data-fid="ans">${esc(DAY(d).answer || '')}</textarea></div>`; }
function notesCard(d) { return `<div class="card"><h3>📝 Notes</h3><textarea class="gridpaper" rows="8" data-in="dfield" data-k="notes" data-d="${d}" data-fid="notes" placeholder="Write anything: plans, thoughts, lists, a letter to future you…">${esc(DAY(d).notes || '')}</textarea></div>`; }
const PENS = ['#3b4a3a', '#e85d84', '#f08a3c', '#e9c84a', '#6fae8f', '#4f9fc9', '#8a6fd1', '#8b5e3c'];
function doodleCard(d) {
  return `<div class="card doodlecard"><h3>🖍️ Doodle space <span class="small muted" style="margin-left:auto;font-family:var(--sans)">draw with your finger, pen or mouse</span></h3>
    <div class="dtools noprint">${PENS.map((c, i) => `<button class="pen ${i === 0 ? 'on' : ''}" style="--c:${c}" data-pen="${c}" aria-label="Color ${i + 1}"></button>`).join('')}
    <span class="sep"></span><button class="tool on" data-size="3" title="Fine">•</button><button class="tool" data-size="7" title="Medium">●</button><button class="tool" data-size="14" title="Thick">⬤</button>
    <span class="sep"></span><button class="tool" data-mode="hl" title="Highlighter">🖍️</button><button class="tool" data-mode="erase" title="Eraser">🧽</button><button class="tool" data-do="undo" title="Undo">↶</button><button class="tool" data-do="clear" title="Clear">🗑️</button></div>
    <div class="canvwrap"><canvas width="1200" height="600" data-mount="doodle" data-d="${d}" aria-label="Doodle canvas"></canvas></div></div>`;
}
function photoCard(d) { const x = DAY(d); return `<div class="card"><h3>📷 Photo of the day</h3>${x.photo ? `<div class="photo"><img data-img="${x.photo}" alt="Photo of the day"></div><div class="row noprint" style="margin-top:8px"><button class="btn sm" data-act="photoAdd" data-d="${d}">Replace</button><button class="btn sm danger" data-act="photoDel" data-d="${d}">Remove</button></div>` : `<button class="photo empty-photo noprint" data-act="photoAdd" data-d="${d}">📷<br>Add a photo</button>`}</div>`; }
function dayPage(d) {
  const L = [SEC('top') && topCard(d), SEC('sched') && schedCard(d)].filter(Boolean).join('');
  const R = [SEC('todo') && todoCard(d), SEC('habits') && habitCard(d), SEC('mood') && moodCard(d), SEC('water') && waterCard(d), SEC('grat') && gratCard(d), SEC('prompt') && promptCard(d)].filter(Boolean).join('');
  const B = [SEC('notes') && notesCard(d), SEC('doodle') && doodleCard(d), SEC('photo') && photoCard(d)].filter(Boolean).join('');
  return `<div class="daypage" data-mount="swipe" data-d="${d}">${dayHeader(d)}<div class="spreadpg"><div class="pg left stack">${L || '<div class="empty">Turn on sections in Settings.</div>'}</div><div class="pg right stack">${R}</div></div><div class="pgbottom ${SEC('photo') && SEC('doodle') ? 'withphoto' : ''}">${B}</div>
  <div class="row noprint" style="justify-content:center;margin-top:18px"><a class="btn sm" href="#/print/day/${d}">${ic('print', 14)} Print this page</a><a class="btn sm" href="#/week/${weekStartOf(d)}">This week</a><a class="btn sm" href="#/month/${d.slice(0, 7)}">This month</a></div></div>`;
}
route('home', () => dayPage(today()));
route('day', d => dayPage(validDate(d) ? d : today()));
CHANGE.goDate = el => { if (validDate(el.value)) go('/day/' + el.value); };
INPUT.dfield = el => { const x = dayW(el.dataset.d); const k = el.dataset.k; x[k] = k === 'sleep' ? (el.value === '' ? '' : +el.value) : el.value; save(false); };
INPUT.dtop = el => { dayW(el.dataset.d).top[+el.dataset.i] = el.value; save(false); };
INPUT.dgrat = el => { dayW(el.dataset.d).grat[+el.dataset.i] = el.value; save(false); };
INPUT.dsched = el => { const x = dayW(el.dataset.d); if (el.value) x.sched[el.dataset.h] = el.value; else delete x.sched[el.dataset.h]; save(false); };
INPUT.todoT = el => { const t = dayW(el.dataset.d).todos[+el.dataset.i]; if (t) { t.t = el.value; save(false); } };
CHANGE.todoChk = el => { const t = dayW(el.dataset.d).todos[+el.dataset.i]; t.done = el.checked; const T = DAY(el.dataset.d).todos; if (el.checked && T.every(x => x.done || x.moved)) confetti(); save(); };
FORMS.addTodo = (f, d) => { const t = (d.t || '').trim(); if (!t) return; dayW(f.dataset.d).todos.push({ id: 't' + uid(), t, done: false }); save(); setTimeout(() => { const i = $('[data-fid=addtodo]'); i && i.focus(); }, 30); };
ACT.todoDel = el => { dayW(el.dataset.d).todos.splice(+el.dataset.i, 1); save(); };
ACT.todoMove = el => { const d = el.dataset.d, T = dayW(d).todos, t = T[+el.dataset.i]; dayW(shift(d, 1)).todos.push({ id: 't' + uid(), t: t.t, done: false }); t.moved = true; save(); toast('Moved to tomorrow →'); };
ACT.carry = el => { const d = el.dataset.d, y = dayW(shift(d, -1)); const C = y.todos.filter(t => !t.done && !t.moved); C.forEach(t => { t.moved = true; dayW(d).todos.push({ id: 't' + uid(), t: t.t, done: false }); }); save(); toast(`Brought over ${plural(C.length, 'task')} ✓`); };
ACT.habTog = el => { const x = dayW(el.dataset.d); if (x.habits[el.dataset.h]) delete x.habits[el.dataset.h]; else { x.habits[el.dataset.h] = 1; const due = S.habits.filter(h => habitDue(h, el.dataset.d)); if (due.every(h => x.habits[h.id])) confetti(); } save(); };
ACT.setMood = el => { const x = dayW(el.dataset.d), v = +el.dataset.v; x.mood = x.mood === v ? 0 : v; save(); };
ACT.setEnergy = el => { const x = dayW(el.dataset.d), v = +el.dataset.v; x.energy = x.energy === v ? v - 1 : v; save(); };
ACT.setWeather = el => { const x = dayW(el.dataset.d); x.weather = x.weather === el.dataset.v ? '' : el.dataset.v; save(); };
ACT.water = el => { const x = dayW(el.dataset.d), v = +el.dataset.v; x.water = x.water === v ? v - 1 : v; if (x.water === (S.settings.waterGoal || 8)) toast('Water goal reached 💧'); save(); };
ACT.stickerPick = el => { const d = el.dataset.d; const m = modal(`<h2>Add a sticker</h2><p class="small muted">Tap stickers to add them to this page. Tap a sticker on the page to remove it.</p><div class="stkgrid">${STICKERS.map(s => `<button data-s="${s}">${s}</button>`).join('')}</div><div class="actions"><button class="btn primary" data-x="done">Done</button></div>`);
  m.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { const x = dayW(d); if (x.stickers.length >= 8) { toast('Up to 8 stickers per page'); return; } x.stickers.push(b.dataset.s); save(false); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 300); const r = $('.dtitle .stickers'); if (r) r.outerHTML = stickerRow(d); } if (e.target.closest('[data-x]')) { closeModal(); render(); } }); };
ACT.delSticker = el => { dayW(el.dataset.d).stickers.splice(+el.dataset.i, 1); save(); };
ACT.photoAdd = el => pickFile('image/*', async f => { try { const u = await fileToImage(f, 1400, .82); const x = dayW(el.dataset.d); if (x.photo) await DB.del('img', x.photo); x.photo = await putImg(u); save(); toast('Photo added 📷'); } catch { toast('That image could not be opened'); } });
ACT.photoDel = async el => { if (!await confirmBox('Remove the photo from this day?', 'Remove')) return; const x = dayW(el.dataset.d); await DB.del('img', x.photo); delete imgCache[x.photo]; x.photo = ''; save(); };

/* doodle canvas */
MOUNTS.doodle = cv => {
  const d = cv.dataset.d, ctx = cv.getContext('2d'), card = cv.closest('.card');
  let color = PENS[0], size = 3, mode = 'pen', drawing = false, last = null, undo = [], saveT = null;
  const id0 = DAY(d).doodle;
  if (id0) imgURL(id0).then(u => { if (!u) return; const im = new Image(); im.onload = () => { const r = Math.min(cv.width / im.width, cv.height / im.height); ctx.drawImage(im, 0, 0, im.width * r, im.height * r); }; im.src = u; });
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  const style = () => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over'; ctx.globalAlpha = mode === 'hl' ? .35 : 1; ctx.strokeStyle = color; ctx.lineWidth = mode === 'hl' ? Math.max(18, size * 3) : mode === 'erase' ? Math.max(20, size * 3) : size * 1.6; };
  const persist = () => { clearTimeout(saveT); saveT = setTimeout(async () => { const blank = !ctx.getImageData(0, 0, cv.width, cv.height).data.some((v, i) => i % 4 === 3 && v); const x = dayW(d);
      if (blank) { if (x.doodle) { await DB.del('img', x.doodle); delete imgCache[x.doodle]; x.doodle = ''; save(false); } return; }
      const u = cv.toDataURL('image/png'); if (x.doodle && x.doodle !== 'idoodle') { await DB.set('img', x.doodle, u); imgCache[x.doodle] = u; } else { x.doodle = await putImg(u); } save(false); }, 500); };
  const snap = () => { undo.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 25) undo.shift(); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); snap(); drawing = true; last = pos(e); style(); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(last[0] + .1, last[1] + .1); ctx.stroke(); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); style(); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; });
  const end = () => { if (!drawing) return; drawing = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; persist(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
  card.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || !card.contains(b)) return;
    if (b.dataset.pen) { color = b.dataset.pen; if (mode === 'erase') mode = 'pen'; $$('.pen', card).forEach(x => x.classList.toggle('on', x === b)); $$('[data-mode]', card).forEach(x => x.classList.toggle('on', x.dataset.mode === mode)); }
    if (b.dataset.size) { size = +b.dataset.size; $$('[data-size]', card).forEach(x => x.classList.toggle('on', x === b)); }
    if (b.dataset.mode) { mode = mode === b.dataset.mode ? 'pen' : b.dataset.mode; $$('[data-mode]', card).forEach(x => x.classList.toggle('on', x.dataset.mode === mode)); }
    if (b.dataset.do === 'undo') { const u = undo.pop(); if (u) { ctx.putImageData(u, 0, 0); persist(); } }
    if (b.dataset.do === 'clear') { if (!await confirmBox('Clear this doodle?', 'Clear')) return; snap(); ctx.clearRect(0, 0, cv.width, cv.height); persist(); }
  });
};
/* swipe between days (phones) */
MOUNTS.swipe = el => { let x0 = null, y0 = 0; el.addEventListener('touchstart', e => { if (e.target.closest('canvas,input,textarea,.dtools')) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 80 && Math.abs(dy) < 50) go('/day/' + shift(el.dataset.d, dx < 0 ? 1 : -1)); x0 = null; }, { passive: true }); };
