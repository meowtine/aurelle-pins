/* ================= Dopamine Diner: today, order, timer, menu ================= */
'use strict';
const ITEM = id => S.items.find(i => i.id === id);
const todayLog = () => S.log.filter(l => l.d === today());
const minTxt = m => m >= 1440 ? Math.round(m / 1440) + ' day' : m >= 60 ? (m / 60 % 1 ? (m / 60).toFixed(1) : m / 60) + ' hr' : m + ' min';
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><radialGradient id="dg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe08a"/><stop offset=".45" stop-color="#ff9a6b"/><stop offset="1" stop-color="#ff6fa8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#dg)"/><path d="M20 36c3 6 8 9 12 9s9-3 12-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="24" cy="26" r="3.5" fill="#fff"/><circle cx="40" cy="26" r="3.5" fill="#fff"/></svg>`;
function feelMatch(it, k) { const f = FEELS.find(x => x[0] === k); if (!f || !f[4].length) return true; return it.en <= f[5] && it.tags.some(t => f[4].includes(t)); }
function suggestions(k, n = 6) { const L = S.items.filter(i => i.sec !== 'spec' && feelMatch(i, k)); const recent = new Set(todayLog().map(l => l.mid)); return [...L].sort((a, b) => (recent.has(a.id) - recent.has(b.id)) || (b.fav - a.fav) || (a.min - b.min)).slice(0, n); }
function streak() { let s = 0; for (let d = today(); ; d = shift(d, -1)) { if (S.log.some(l => l.d === d)) s++; else if (d !== today()) break; if (s > 999) break; } return s; }
const lift = L => { const r = L.filter(l => l.before && l.after); return r.length ? sum(r.map(l => l.after - l.before)) / r.length : 0; };
function dishCard(it, big = false) { const s = SEC[it.sec]; return `<div class="dish ${big ? 'big' : ''}" style="--c:${s[4]}"><span class="orbb">${esc(it.e)}</span><div class="t"><b>${esc(it.t)}</b><small>${minTxt(it.min)} · ${ENERGY[it.en]}${it.cost ? ' · ' + COST[it.cost] : ''}</small></div><button class="btn sm primary" data-act="order" data-id="${it.id}">Order</button></div>`; }

/* ---------- today ---------- */
route('home', () => { const F = S.feel.d === today() ? S.feel.k : '', T = todayLog(), goal = num(S.settings.dailyGoal) || 3, A = S.active, ai = A && ITEM(A.mid);
  return `<div class="hello"><div><div class="kicker">${greeting()}${S.settings.name ? ', ' + esc(S.settings.name) : ''} ✨</div><h1 class="page-title">How are you feeling today?</h1></div></div>
  ${A ? `<div class="card serving" data-act="openTimer"><span class="orbb">${esc(A.e)}</span><div class="t"><div class="kicker">Now serving</div><b>${esc(A.t)}</b></div><span class="pill" id="servleft">${timerLeftTxt()}</span></div>` : ''}
  <div class="feels">${FEELS.map(([k, e, l, c]) => `<button class="feel ${F === k ? 'on' : ''}" style="--c:${c}" data-act="feel" data-k="${k}"><span>${e}</span>${l}</button>`).join('')}</div>
  <div class="grid home-grid" style="margin-top:18px"><div class="stack">
    <div class="card"><div class="spread"><h3 style="margin:0">${F ? `Chef’s picks for <span class="hl">${FEELS.find(x => x[0] === F)[2].toLowerCase()}</span>` : 'Chef’s picks'}</h3><button class="btn sm" data-act="spin">${ic('shuffle', 14)} Surprise me</button></div>
      <div class="small muted" style="margin:4px 0 8px">${F ? 'Gentle ideas that fit how you feel right now.' : 'Tap how you feel and the menu adjusts.'}</div>${suggestions(F).map(i => dishCard(i)).join('') || emptyMsg('Add dishes to your menu to get picks.')}</div>
    <div class="card"><h3>🍽️ Order by course</h3><div class="courses">${SECS.map(([k, l, d, e, c]) => `<a class="course" style="--c:${c}" href="#/menu/${k}"><span class="orbb">${e}</span><b>${l}</b><small>${S.items.filter(i => i.sec === k).length} dishes</small></a>`).join('')}</div></div>
  </div><div class="stack">
    <div class="card center">${ring(Math.min(1, T.length / goal), 130, T.length + '/' + goal, 'treats today')}<div class="row" style="justify-content:center;margin-top:10px;gap:18px"><div class="stat"><span class="lbl">Streak</span><b class="sm">${streak()} 🔥</b></div><div class="stat"><span class="lbl">Mood lift</span><b class="sm">${lift(S.log) >= 0 ? '+' : ''}${lift(S.log).toFixed(1)}</b></div></div></div>
    <div class="card"><div class="spread"><h3 style="margin:0">🧾 Today’s orders</h3><a class="btn sm" href="#/history">History</a></div>${T.length ? T.map(l => `<div class="lrow"><span class="orbb sm" style="--c:${SEC[l.sec][4]}">${esc(l.e)}</span><div class="t"><b>${esc(l.t)}</b><div class="small muted">${new Date(l.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}${l.after ? ` · ${MOODS5[l.before] || ''} → ${MOODS5[l.after]}` : ''}</div></div><button class="x" data-act="rate" data-id="${l.id}" title="Rate">✎</button></div>`).join('') : emptyMsg('Nothing ordered yet. Treat yourself!')}
      <button class="btn sm ghost" style="margin-top:8px" data-act="quickLog">${ic('plus', 14)} Log something I did</button></div>
  </div></div>`; });
ACT.feel = el => { S.feel = { d: today(), k: S.feel.d === today() && S.feel.k === el.dataset.k ? '' : el.dataset.k }; save(); };
ACT.spin = () => { const F = S.feel.d === today() ? S.feel.k : ''; let L = S.items.filter(i => i.sec !== 'spec' && feelMatch(i, F)); if (!L.length) L = S.items; if (!L.length) { toast('Add some dishes first'); return; }
  const it = L[Math.floor(Math.random() * L.length)]; const m = modal(`<div class="center"><div class="spinner">${L.slice(0, 8).map(x => `<span>${esc(x.e)}</span>`).join('')}</div><div class="kicker">Chef recommends</div><div class="bigorb" style="--c:${SEC[it.sec][4]}">${esc(it.e)}</div><h2>${esc(it.t)}</h2><p class="muted">${SEC[it.sec][1]} · ${minTxt(it.min)} · ${ENERGY[it.en]}</p></div><div class="actions" style="justify-content:center"><button class="btn" data-x="again">Spin again</button><button class="btn primary" data-x="go">Order it</button></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'again') ACT.spin(); else orderItem(it.id); }); };

/* ---------- order + timer ---------- */
function orderItem(id) { const it = ITEM(id); closeModal(); const F = S.feel.d === today() ? S.feel.k : '';
  const m = modal(`<div class="center"><div class="bigorb" style="--c:${SEC[it.sec][4]}">${esc(it.e)}</div><h2>${esc(it.t)}</h2><p class="muted">How do you feel before?</p><div class="m5">${MOODS5.slice(1).map((e, i) => `<button data-x="b" data-v="${i + 1}" class="${i === 2 ? 'on' : ''}">${e}</button>`).join('')}</div>
    <label class="f">Timer</label><div class="pick" style="justify-content:center">${[[0, 'No timer'], [5, '5 min'], [10, '10 min'], [15, '15 min'], [it.min, minTxt(it.min)], [30, '30 min'], [60, '1 hr']].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i && x[0] <= 240).map(([v, l]) => `<label><input type="radio" name="tm" value="${v}" ${v === Math.min(it.min, 240) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
    <div class="actions" style="justify-content:center"><button class="btn" data-x="close">Cancel</button><button class="btn primary" data-x="start">Start</button></div>`);
  let before = 3; m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'b') { before = +x.dataset.v; $$('[data-x=b]', m).forEach(b => b.classList.toggle('on', b === x)); }
    if (x.dataset.x === 'close') closeModal();
    if (x.dataset.x === 'start') { const tm = +$('input[name=tm]:checked', m).value; const l = { id: 'l' + uid(), d: today(), at: Date.now(), mid: it.id, t: it.t, e: it.e, sec: it.sec, min: it.min, before, after: 0, feel: F };
      S.log.push(l); closeModal(); if (tm) { S.active = { lid: l.id, mid: it.id, e: it.e, t: it.t, end: Date.now() + tm * 60000, total: tm * 60000, paused: 0 }; save(); openTimer(); } else { save(); afterRate(l.id); } } }); }
ACT.order = el => orderItem(el.dataset.id);
const tLeft = () => { const A = S.active; if (!A) return 0; return Math.max(0, A.paused ? A.paused : A.end - Date.now()); };
const mmss = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
const timerLeftTxt = () => S.active ? (S.active.paused ? 'Paused ' : '') + mmss(tLeft()) : '';
let _tick = null;
function openTimer() { const A = S.active; if (!A) return;
  const m = modal(`<div class="center"><div class="kicker">Now serving</div><h2>${esc(A.t)}</h2><div class="tring" id="tring" style="--p:1"><div><span class="te">${esc(A.e)}</span><b id="tleft">${mmss(tLeft())}</b></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-x="pause">${A.paused ? 'Resume' : 'Pause'}</button><button class="btn" data-x="plus">+5 min</button><button class="btn" data-x="stop">Cancel order</button><button class="btn primary" data-x="done">I’m done</button></div></div>`);
  const upd = () => { if (!S.active || !$('#tring')) { clearInterval(_tick); return; } const l = tLeft(); $('#tleft').textContent = mmss(l); $('#tring').style.setProperty('--p', l / S.active.total); if (l <= 0 && !S.active.paused) { clearInterval(_tick); chime(); finishActive(); } };
  clearInterval(_tick); _tick = setInterval(upd, 500); upd();
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x || !S.active) return; const A = S.active;
    if (x.dataset.x === 'pause') { if (A.paused) { A.end = Date.now() + A.paused; A.paused = 0; } else A.paused = Math.max(1, A.end - Date.now()); save(false); x.textContent = A.paused ? 'Resume' : 'Pause'; }
    if (x.dataset.x === 'plus') { if (A.paused) A.paused += 300000; else A.end += 300000; A.total += 300000; save(false); upd(); }
    if (x.dataset.x === 'stop') { S.log = S.log.filter(l => l.id !== A.lid); S.active = null; clearInterval(_tick); closeModal(); save(); toast('Order cancelled'); }
    if (x.dataset.x === 'done') { clearInterval(_tick); finishActive(); } }); }
ACT.openTimer = () => openTimer();
function finishActive() { const id = S.active && S.active.lid; S.active = null; save(); closeModal(); if (id) afterRate(id); }
function chime() { if (!S.settings.sound) return; try { const c = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.0001, c.currentTime + i * .18); g.gain.exponentialRampToValueAtTime(.2, c.currentTime + i * .18 + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + i * .18 + .5); o.start(c.currentTime + i * .18); o.stop(c.currentTime + i * .18 + .55); }); } catch { } if (navigator.vibrate) navigator.vibrate([120, 60, 120]); }
function afterRate(lid) { const l = S.log.find(x => x.id === lid); if (!l) return;
  const m = modal(`<div class="center"><div class="bigorb" style="--c:${SEC[l.sec][4]}">${esc(l.e)}</div><h2>How do you feel now?</h2><p class="muted">${esc(l.t)}</p><div class="m5">${MOODS5.slice(1).map((e, i) => `<button data-x="a" data-v="${i + 1}" class="${l.after === i + 1 ? 'on' : ''}">${e}</button>`).join('')}</div><label class="f">Note</label><input type="text" id="lnote" value="${esc(l.note || '')}" placeholder="Optional"></div>
    <div class="actions" style="justify-content:center"><button class="btn" data-x="skip">Skip</button></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; l.note = $('#lnote', m).value.trim(); if (x.dataset.x === 'a') { l.after = +x.dataset.v; save(); closeModal(); if (l.after > (l.before || 3)) { confetti(); toast('Nice! That one works for you ✨'); } else toast('Logged ✓'); } else { save(); closeModal(); } }); }
ACT.rate = el => afterRate(el.dataset.id);
ACT.quickLog = () => { const m = modal(`<h2>What did you do?</h2><div class="pickgrid">${S.items.map(i => `<button data-x="${i.id}"><span>${esc(i.e)}</span>${esc(i.t)}</button>`).join('')}</div><div class="actions"><button class="btn" data-x="close">Close</button></div>`, { wide: true });
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'close') return closeModal(); const it = ITEM(x.dataset.x); const l = { id: 'l' + uid(), d: today(), at: Date.now(), mid: it.id, t: it.t, e: it.e, sec: it.sec, min: it.min, before: 3, after: 0 }; S.log.push(l); save(); closeModal(); afterRate(l.id); }); };

/* ---------- menu ---------- */
let MF = { en: 0, cost: -1, tag: '' };
route('menu', (sec = '') => { const secs = sec && SEC[sec] ? [SEC[sec]] : SECS;
  const L = it => (!MF.en || it.en === MF.en) && (MF.cost < 0 || it.cost === MF.cost) && (!MF.tag || it.tags.includes(MF.tag));
  return `${pageHead('My menu', `${plural(S.items.length, 'dish', 'dishes')} that light you up`, `<a class="btn" href="#/print">${ic('print', 15)} Printable menu</a><button class="btn primary" data-act="newDish">${ic('plus', 15)} Dish</button>`)}
  <div class="chips scrollx"><a class="chip ${!sec ? 'on' : ''}" href="#/menu">All courses</a>${SECS.map(([k, l, , e]) => `<a class="chip ${sec === k ? 'on' : ''}" href="#/menu/${k}">${e} ${l}</a>`).join('')}</div>
  <div class="chips"><select data-change="mf" data-k="en" style="width:auto">${ENERGY.map((l, i) => `<option value="${i}" ${MF.en === i ? 'selected' : ''}>${i ? l : 'Any energy'}</option>`).join('')}</select><select data-change="mf" data-k="cost" style="width:auto">${[[-1, 'Any cost'], ...COST.map((c, i) => [i, c])].map(([v, l]) => `<option value="${v}" ${MF.cost === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    ${TAGS.map(([k, l]) => `<button class="chip ${MF.tag === k ? 'on' : ''}" data-act="mtag" data-k="${k}">${l}</button>`).join('')}</div>
  ${secs.map(([k, l, d, e, c]) => { const items = S.items.filter(i => i.sec === k && L(i)); return `<div class="card msec" style="--c:${c};margin-bottom:16px"><div class="spread"><div class="row"><span class="orbb">${e}</span><div><h3 style="margin:0">${l}</h3><div class="small muted">${d}</div></div></div><button class="btn sm" data-act="libOpen" data-k="${k}">${ic('plus', 13)} Ideas</button></div>
    <div class="mgrid">${items.map(it => `<div class="mitem"><button class="mfav ${it.fav ? 'on' : ''}" data-act="dfav" data-id="${it.id}" title="Favorite">♥</button><span class="me">${esc(it.e)}</span><b>${esc(it.t)}</b><small>${minTxt(it.min)} · ${COST[it.cost]}</small><div class="row" style="margin-top:8px"><button class="btn sm primary" data-act="order" data-id="${it.id}">Order</button><button class="btn sm" data-act="editDish" data-id="${it.id}">Edit</button></div></div>`).join('') || emptyMsg('No dishes here yet.')}</div></div>`; }).join('')}`; });
CHANGE.mf = el => { MF[el.dataset.k] = +el.value; render(); };
ACT.mtag = el => { MF.tag = MF.tag === el.dataset.k ? '' : el.dataset.k; render(); };
ACT.dfav = el => { const it = ITEM(el.dataset.id); it.fav = !it.fav; save(); };
ACT.libOpen = el => { const k = el.dataset.k, L = LIB.filter(l => l[2] === k && !S.items.some(i => i.t === l[1]));
  const m = modal(`<h2>${SEC[k][3]} ${SEC[k][1]} ideas</h2><p class="small muted">Tap to add to your menu.</p><div class="pickgrid">${L.map(l => `<button data-x="${esc(l[1])}"><span>${l[0]}</span>${esc(l[1])}</button>`).join('') || emptyMsg('You have them all!')}</div><div class="actions"><button class="btn primary" data-x="close">Done</button></div>`, { wide: true });
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'close') { closeModal(); render(); return; } const l = LIB.find(y => y[1] === x.dataset.x); S.items.push(libItem(l)); save(false); x.remove(); toast('Added ' + l[0]); }); };
function dishForm(it, isNew) { formModal(isNew ? 'New dish' : 'Edit dish', [{ name: 'e', label: 'Emoji', value: it.e, half: true, placeholder: '✨' }, { name: 'sec', type: 'select', label: 'Course', value: it.sec, options: SECS.map(s => [s[0], s[3] + ' ' + s[1]]), half: true }, { name: 't', label: 'What is it?', value: it.t, required: true, placeholder: 'Dance in the kitchen' },
  { name: 'min', type: 'number', min: 1, label: 'Minutes', value: it.min, half: true }, { name: 'en', type: 'select', label: 'Energy needed', value: it.en, options: [[1, ENERGY[1]], [2, ENERGY[2]], [3, ENERGY[3]]], half: true }, { name: 'cost', type: 'select', label: 'Cost', value: it.cost, options: COST.map((c, i) => [i, c]), half: true }, { name: 'fav', type: 'checkbox', label: 'Favorite', value: it.fav },
  { type: 'html', html: `<label class="f">Good for</label><div class="pick">${TAGS.map(([k, l]) => `<label><input type="checkbox" name="tag_${k}" ${it.tags.includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>` }],
  d => { Object.assign(it, { e: d.e || '✨', sec: d.sec, t: d.t, min: Math.max(1, num(d.min) || 10), en: +d.en, cost: +d.cost, fav: !!d.fav, tags: TAGS.map(t => t[0]).filter(k => d['tag_' + k]) }); if (isNew) S.items.push(it); save(); }, isNew ? {} : { del: () => { S.items = S.items.filter(x => x.id !== it.id); save(); } }); }
ACT.newDish = () => dishForm({ id: 'm' + uid(), e: '', sec: 'app', t: '', min: 10, en: 1, cost: 0, tags: [], fav: false }, true);
ACT.editDish = el => dishForm(ITEM(el.dataset.id), false);
