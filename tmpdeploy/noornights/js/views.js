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

/* ================= Noor Nights ================= */
const validN = n => { n = +n; return n >= 1 && n <= S.settings.len ? n : 0; };
const stars = (n, max = 5) => '★'.repeat(n) + '☆'.repeat(max - n);
/* crescent tracker: 30 beads along a crescent, colored by ashra */
function crescent(size = 300, link = true) {
  const L = S.settings.len, cur = inRamadan() ? ramDay() : 0, c = size / 2, R = size * .4, RB = size * .44;
  const beads = [...Array(L)].map((_, i) => { const n = i + 1, a = dtr(296 - i * (232 / (L - 1))), x = c + RB * Math.cos(a), y = c - RB * Math.sin(a), f = DR(n).fast, col = ashraOf(n)[2];
    const fill = f === 'yes' ? col : f === 'excused' ? 'url(#hatch)' : 'var(--paper2)', st = f === 'missed' ? '#e07a7a' : n === cur ? 'var(--ink)' : col;
    const g = `<g class="bead ${n === cur ? 'cur' : ''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size * .03}" fill="${fill}" stroke="${st}" stroke-width="${n === cur ? 3 : 2}"/><text x="${x.toFixed(1)}" y="${(y + size * .011).toFixed(1)}" text-anchor="middle" font-size="${size * .031}">${n}</text></g>`;
    return link ? `<a href="#/day/${n}">${g}</a>` : g; }).join('');
  return `<svg class="crescent" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><defs><pattern id="hatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fdf3d8"/><line x1="0" y1="0" x2="0" y2="6" stroke="#e8c37a" stroke-width="3"/></pattern></defs>
    <path d="M ${c + R * .55} ${c - R * 1.03} A ${R * 1.12} ${R * 1.12} 0 1 0 ${c + R * .55} ${c + R * 1.03} A ${R * .92} ${R * .92} 0 1 1 ${c + R * .55} ${c - R * 1.03} Z" class="moon"/>${beads}
    <text x="${c + R * .38}" y="${c + 6}" text-anchor="middle" class="ctr">${fastCount('yes')}<tspan x="${c + R * .38}" dy="${size * .07}" class="ctr2">of ${L} fasts</tspan></text></svg>`;
}
/* ---------- TODAY / DAY ---------- */
function prayerRow(n) { const x = DR(n), d = ramDate(n), T = prayerTimes(d);
  return `<div class="prow">${PRAYERS.map(([k, l]) => { const v = x.pr[k] || 0; return `<button class="pbtn ${v ? 'on' : ''} ${v === 2 ? 'jm' : ''}" data-act="prayer" data-n="${n}" data-k="${k}" title="Tap: prayed · tap again: in congregation / on time"><b>${l}</b><span>${ptime(T[k])}</span><i>${v === 2 ? '★ on time' : v ? '✓ prayed' : ''}</i></button>`; }).join('')}</div>
  <div class="row" style="margin-top:10px"><label class="chip ${x.tar ? 'on' : ''}"><input type="checkbox" data-change="dbool" data-n="${n}" data-k="tar" ${x.tar ? 'checked' : ''}> 🌙 Taraweeh</label><label class="chip ${x.qiyam ? 'on' : ''}"><input type="checkbox" data-change="dbool" data-n="${n}" data-k="qiyam" ${x.qiyam ? 'checked' : ''}> ✨ Qiyam / tahajjud</label><label class="chip ${x.duha ? 'on' : ''}"><input type="checkbox" data-change="dbool" data-n="${n}" data-k="duha" ${x.duha ? 'checked' : ''}> ☀️ Duha</label></div>`; }
function quranCard(n) { const x = DR(n), per = pagesGoalPerDay(), done = sum(Object.entries(S.days).filter(([k]) => +k < n).map(([, v]) => num(v.pages))), from = done + 1, to = Math.min(QPAGES * Math.max(1, num(S.settings.khatm)), done + per), tot = pagesTotal(), goal = QPAGES * Math.max(1, num(S.settings.khatm));
  return `<div class="card"><div class="spread"><h3 style="margin:0">📖 Quran</h3><a class="btn sm" href="#/quran">Plan</a></div><div class="small muted">Today’s portion: <b>pages ${((from - 1) % QPAGES) + 1}–${((to - 1) % QPAGES) + 1}</b> (${per} pages a day to finish ${S.settings.khatm > 1 ? S.settings.khatm + ' times' : 'once'})</div>
   <div class="row" style="margin-top:10px"><button class="btn sm" data-act="pg" data-n="${n}" data-v="-1">−</button><input type="number" class="pgin" min="0" value="${num(x.pages)}" data-change="dnum" data-n="${n}" data-k="pages" inputmode="numeric"><button class="btn sm" data-act="pg" data-n="${n}" data-v="1">+1</button><button class="btn sm" data-act="pg" data-n="${n}" data-v="${per}">+${per}</button><span class="small muted">pages read today</span></div>
   <div class="spread small" style="margin-top:10px"><span>${tot} of ${goal} pages</span><b>${pct(tot, goal)}%</b></div>${bar(tot, goal)}</div>`; }
function dhikrMini(n) { const x = DR(n); return `<div class="card"><div class="spread"><h3 style="margin:0">📿 Dhikr</h3><a class="btn sm" href="#/dhikr">Tasbih</a></div><div class="dmini">${DHIKR.slice(0, 5).map(([k, ar, l, t]) => { const v = num(x.dhikr[k]); return `<button class="dm ${v >= t ? 'full' : ''}" data-act="dk" data-n="${n}" data-k="${k}"><span class="ar">${ar}</span><small>${l}</small><b>${v}<i>/${t}</i></b></button>`; }).join('')}</div></div>`; }
function deedCard(n) { const x = DR(n), done = (x.deeds || []).includes(0); return `<div class="card deed ${done ? 'on' : ''}"><h3>💛 Good deed of the day</h3><label class="row"><input type="checkbox" data-change="deed" data-n="${n}" ${done ? 'checked' : ''}> ${esc(DEEDS[(n - 1) % DEEDS.length])}</label>
  <div class="row" style="margin-top:10px"><button class="btn sm" data-act="addSadaqah">+ Log sadaqah</button><span class="small muted">${money0(sadaqahTotal())} given this Ramadan</span></div></div>`; }
function mealCard(n) { const x = DR(n); return `<div class="card"><h3>🍽️ Suhoor & iftar</h3><div class="two"><div><label class="f">Suhoor</label><input type="text" data-in="dtxt" data-n="${n}" data-k="suhoor" data-fid="suh" value="${esc(x.suhoor || '')}" placeholder="Oats, dates, water"></div><div><label class="f">Iftar</label><input type="text" data-in="dtxt" data-n="${n}" data-k="iftar" data-fid="ift" value="${esc(x.iftar || '')}" placeholder="Lentil soup + samosas"></div></div></div>`; }
function reflectCard(n) { const x = DR(n); return `<div class="card refl"><h3>🕯️ Reflection</h3><div class="prompt">${esc(PROMPTS[(n - 1) % PROMPTS.length])}</div><textarea rows="4" data-in="dtxt" data-n="${n}" data-k="ref" data-fid="ref" placeholder="Write a few lines…">${esc(x.ref || '')}</textarea>
  <label class="f">Alhamdulillah for…</label><input type="text" data-in="dtxt" data-n="${n}" data-k="grat" data-fid="grat" value="${esc(x.grat || '')}" placeholder="One blessing today">
  <div class="row" style="margin-top:10px"><span class="small muted">How did today feel?</span>${[1, 2, 3, 4, 5].map(v => `<button class="mood ${x.mood === v ? 'on' : ''}" data-act="mood" data-n="${n}" data-v="${v}">${['🌧️', '☁️', '⛅', '🌤️', '☀️'][v - 1]}</button>`).join('')}</div></div>`; }
function countdown(n) { const d = ramDate(n); if (d !== today()) return ''; return `<div class="card cd" data-mount="countdown" data-d="${d}"></div>`; }
MOUNTS.countdown = el => { const tick = () => { if (!document.body.contains(el)) return clearInterval(t); const d = el.dataset.d, T = prayerTimes(d), now = new Date(), h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  let label, target; if (h < T.imsak) { label = 'Suhoor ends in'; target = T.imsak; } else if (h < T.maghrib) { label = 'Iftar in'; target = T.maghrib; } else { const T2 = prayerTimes(shift(d, 1)); label = 'Suhoor ends in'; target = T2.imsak + 24; }
  const s = Math.max(0, Math.round((target - h) * 3600)); el.innerHTML = `<div class="cdl">${label}</div><div class="cdt">${Math.floor(s / 3600)}<small>h</small> ${pad(Math.floor(s % 3600 / 60))}<small>m</small> ${pad(s % 60)}<small>s</small></div><div class="small">Suhoor ends ${ptime(T.imsak)} · Fajr ${ptime(T.fajr)} · Iftar ${ptime(T.maghrib)} · ${esc(S.settings.city || 'your location')}</div>`; };
  tick(); const t = setInterval(tick, 1000); };
function dayHead(n) { const d = ramDate(n), a = ashraOf(n), x = DR(n);
  return `<div class="dayhead" style="--ash:${a[2]}"><div><div class="kicker">${a[0]} · ${a[1]}</div><h1 class="page-title">Ramadan <span class="script">day</span> ${n}</h1><div class="sub">${longDate(d)} · ${ramHijri(n)}</div></div>
  <div class="row noprint">${n > 1 ? `<a class="btn" href="#/day/${n - 1}" title="Previous day">${ic('left', 15)}</a>` : ''}<a class="btn ${d === today() ? 'primary' : ''}" href="#/home">Today</a>${n < S.settings.len ? `<a class="btn" href="#/day/${n + 1}" title="Next day">${ic('right', 15)}</a>` : ''}</div></div>
  <div class="fastseg"><span class="small muted">Fast:</span>${FAST.map(([k, l]) => `<button class="${x.fast === k ? 'on ' + k : ''}" data-act="fast" data-n="${n}" data-v="${k}">${l}</button>`).join('')}</div>`; }
function dayPage(n) {
  return `<div class="daypg" data-mount="swipe" data-n="${n}">${dayHead(n)}${countdown(n)}
  <div class="grid home-grid top-start" style="margin-top:14px"><div class="stack"><div class="card"><div class="spread"><h3 style="margin:0">🕌 Prayers</h3><a class="btn sm" href="#/prayers">Timetable</a></div>${prayerRow(n)}</div>${quranCard(n)}${dhikrMini(n)}${reflectCard(n)}</div>
  <div class="stack"><a class="card cresc linkcard" href="#/tracker">${crescent(300, false)}<div class="small muted center">${ashraOf(n)[3]}</div></a>${deedCard(n)}${mealCard(n)}
   <div class="card"><h3>🎯 My Ramadan goals</h3>${S.goals.map(g => `<label class="row goalln ${g.done ? 'done' : ''}"><input type="checkbox" data-change="goal" data-id="${g.id}" ${g.done ? 'checked' : ''}> ${esc(g.t)}</label>`).join('') || emptyMsg('Add your goals on the Goals page.')}<a class="btn sm" href="#/goals" style="margin-top:8px">Edit goals</a></div></div></div></div>`;
}
function beforePage() { const left = daysBetween(today(), S.settings.start), s = S.settings;
  const prep = [['🎯', 'Set your Ramadan goals', '#/goals', S.goals.length > 0], ['📍', 'Check your prayer times location', '#/prayers', !!s.cityOk], ['📖', 'Plan your Quran reading', '#/quran', !!s.planOk], ['💰', 'Work out your zakat', '#/zakat', !!s.zakatOk], ['🍽️', 'Plan suhoor & iftar meals', '#/meals', Object.values(S.days).some(x => x.iftar)], ['🔁', 'Make up last year’s missed fasts', '#/qada', qadaLeft() === 0]];
  return `<div class="dayhead"><div><div class="kicker">Ramadan Mubarak${s.name ? ', ' + esc(s.name) : ''}</div><h1 class="page-title"><span class="script">Ramadan</span> ${s.start.slice(0, 4)}</h1><div class="sub">Expected to begin ${longDate(s.start)} · ${hijri(today())}</div></div></div>
  <div class="grid home-grid top-start"><div class="stack"><div class="card bigcount center"><div class="cdt">${left}</div><div class="cdl">${left === 1 ? 'day' : 'days'} until Ramadan</div><div class="small muted">Start date depends on the moon sighting. Change it any time in Settings.</div></div>
   <div class="card"><h3>🌙 Get ready</h3>${prep.map(([e, t, h, ok]) => `<a class="lrow" href="${h}"><span>${ok ? '✅' : e}</span><span class="t">${t}</span>${ic('right', 15)}</a>`).join('')}</div></div>
  <div class="stack"><div class="card cresc">${crescent(300)}</div><div class="card"><h3>🕌 Today’s prayer times</h3>${PRAYERS.map(([k, l]) => `<div class="kv"><span>${l}</span><b>${ptime(prayerTimes(today())[k])}</b></div>`).join('')}<div class="small muted">${esc(s.city)}</div></div></div></div>`; }
function afterPage() { const s = S.settings; return `<div class="dayhead"><div><div class="kicker">Eid Mubarak${s.name ? ', ' + esc(s.name) : ''} 🌙</div><h1 class="page-title">Your <span class="script">Ramadan</span></h1><div class="sub">May Allah accept it from you</div></div></div>
  <div class="grid g4 statgrid"><div class="card stat"><span class="lbl">Fasts</span><b>${fastCount('yes')}</b></div><div class="card stat"><span class="lbl">Quran pages</span><b>${pagesTotal()}</b></div><div class="card stat"><span class="lbl">Dhikr</span><b>${dhikrTotal().toLocaleString()}</b></div><div class="card stat"><span class="lbl">Sadaqah</span><b>${money0(sadaqahTotal())}</b></div></div>
  <div class="grid g2 top-start" style="margin-top:16px"><div class="card cresc">${crescent(300)}</div><div class="stack"><a class="card linkcard" href="#/qada"><h3>🔁 Fasts to make up: ${qadaLeft()}</h3><div class="small muted">Track your qada fasts and the six days of Shawwal.</div></a><a class="card linkcard" href="#/journal"><h3>🕯️ Read your Ramadan journal</h3></a><a class="card linkcard" href="#/eid"><h3>🎁 Eid checklist</h3></a></div></div>`; }
route('home', () => { const n = ramDay(); return n < 1 ? beforePage() : n > S.settings.len ? afterPage() : dayPage(n); });
route('day', n => dayPage(validN(n) || curDay()));
/* day actions */
ACT.fast = el => { const x = D(+el.dataset.n); x.fast = x.fast === el.dataset.v ? '' : el.dataset.v; save(); if (x.fast === 'yes' && +el.dataset.n === S.settings.len) confetti(); };
ACT.prayer = el => { const x = D(+el.dataset.n), k = el.dataset.k; x.pr[k] = ((x.pr[k] || 0) + 1) % 3; if (!x.pr[k]) delete x.pr[k]; save(); if (prayerCount(+el.dataset.n) === 5 && x.pr[k] === 1) toast('All 5 prayers today, MashaAllah ✨'); };
CHANGE.dbool = el => { D(+el.dataset.n)[el.dataset.k] = el.checked; save(); };
CHANGE.dnum = el => { D(+el.dataset.n)[el.dataset.k] = Math.max(0, num(el.value)); save(); };
ACT.pg = el => { const x = D(+el.dataset.n); x.pages = Math.max(0, num(x.pages) + num(el.dataset.v)); save(); };
INPUT.dtxt = el => { D(+el.dataset.n)[el.dataset.k] = el.value; save(false); };
ACT.dk = el => { const x = D(+el.dataset.n), k = el.dataset.k; x.dhikr[k] = num(x.dhikr[k]) + 1; const t = (DHIKR.find(d => d[0] === k) || [])[3]; if (navigator.vibrate) navigator.vibrate(8); save(); if (x.dhikr[k] === t) toast('Target reached ✨'); };
CHANGE.deed = el => { const x = D(+el.dataset.n); x.deeds = (x.deeds || []).filter(i => i !== 0); if (el.checked) { x.deeds.push(0); confetti(); } save(); };
ACT.mood = el => { const x = D(+el.dataset.n); x.mood = x.mood === +el.dataset.v ? 0 : +el.dataset.v; save(); };
CHANGE.goal = el => { const g = S.goals.find(x => x.id === el.dataset.id); g.done = el.checked; save(); if (g.done) confetti(); };
MOUNTS.swipe = el => { let x0 = null, y0 = 0; el.addEventListener('touchstart', e => { if (e.target.closest('input,textarea,button')) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { const n = +el.dataset.n + (dx < 0 ? 1 : -1); if (validN(n)) go('/day/' + n); } }, { passive: true }); };
ACT.addSadaqah = () => formModal('Log sadaqah', [{ name: 'amt', type: 'number', step: '0.01', label: 'Amount', required: true, half: true }, { name: 'd', type: 'date', label: 'Date', value: today(), half: true }, { name: 'to', label: 'To / for', placeholder: 'Food bank, masjid, a family in need' }],
  d => { S.sadaqah.push({ id: 's' + uid(), d: d.d, amt: num(d.amt), to: d.to.trim(), note: '' }); save(); toast('May Allah accept it 💛'); });
const bar = (v, max, c = 'var(--m1)') => `<div class="pbar"><i style="width:${max > 0 ? clamp(v / max * 100, 0, 100) : 0}%;background:${c}"></i></div>`;
