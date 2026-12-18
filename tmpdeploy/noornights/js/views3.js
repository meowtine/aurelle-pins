/* Noor Nights — meals, last ten nights, eid, qada, goals, journal, print, settings, guide, onboarding */
'use strict';
const dayLbl = n => `Day ${n} · ${fmtDate(ramDate(n), { weekday: 'short', month: 'short', day: 'numeric' })}`;
/* ---------- MEALS ---------- */
route('meals', () => { const L = S.settings.len, cur = inRamadan() ? curDay() : 1;
  const rows = [...Array(L)].map((_, i) => { const n = i + 1, x = S.days[n] || {}; return `<tr class="${n === cur && inRamadan() ? 'cur' : ''}"><td><a href="#/day/${n}"><b>${n}</b></a> <span class="small muted">${fmtDate(ramDate(n), { month: 'short', day: 'numeric' })}</span></td><td><input type="text" data-in="dtxt" data-n="${n}" data-k="suhoor" data-fid="ms${n}" value="${esc(x.suhoor || '')}" placeholder="Suhoor"></td><td><input type="text" data-in="dtxt" data-n="${n}" data-k="iftar" data-fid="mi${n}" value="${esc(x.iftar || '')}" placeholder="Iftar"></td></tr>`; }).join('');
  const left = S.shop.filter(h => !h.done).length;
  return `${pageHead('Suhoor & iftar', 'Plan all 30 days of meals and keep one shopping list', `<button class="btn" data-act="copyWeek">Repeat week 1</button>`)}
  <div class="grid g2 top-start mealgrid"><div class="card"><div class="tablewrap"><table class="tt meals"><thead><tr><th>Day</th><th>🌅 Suhoor</th><th>🌙 Iftar</th></tr></thead><tbody>${rows}</tbody></table></div></div>
  <div class="stack"><div class="card"><h3>🛒 Shopping list <span class="tag">${left} to buy</span></h3><form class="row" data-form="shop"><input type="text" name="t" placeholder="Dates, lentils, rose water…" required><button class="btn primary">Add</button></form>
   <div style="margin-top:8px">${S.shop.map(h => `<div class="kv shop ${h.done ? 'done' : ''}"><label class="row"><input type="checkbox" data-change="shopDone" data-id="${h.id}" ${h.done ? 'checked' : ''}> ${esc(h.t)}</label><button class="x" data-act="delShop" data-id="${h.id}" aria-label="Remove">×</button></div>`).join('') || emptyMsg('Nothing on the list yet.')}</div>
   ${S.shop.some(h => h.done) ? '<button class="btn sm" style="margin-top:8px" data-act="clearShop">Clear bought items</button>' : ''}</div>
   <div class="card"><h3>💡 Suhoor that lasts</h3><div class="small">Slow carbs (oats, wholegrain bread), protein (eggs, yogurt, beans), fruit with water in it and 2–3 glasses of water. Go easy on salt and very sweet food.</div></div></div></div>`; });
FORMS.shop = (f, d) => { if (!d.t.trim()) return; S.shop.push({ id: 'h' + uid(), t: d.t.trim(), done: false }); save(); setTimeout(() => $('input[name=t]') && $('input[name=t]').focus(), 30); };
CHANGE.shopDone = el => { S.shop.find(h => h.id === el.dataset.id).done = el.checked; save(); };
ACT.delShop = el => { S.shop = S.shop.filter(h => h.id !== el.dataset.id); save(); };
ACT.clearShop = () => { S.shop = S.shop.filter(h => !h.done); save(); };
ACT.copyWeek = async () => { if (!await confirmBox('Copy the meals of days 1–7 into every empty day after them?', 'Copy')) return; let c = 0;
  for (let n = 8; n <= S.settings.len; n++) { const src = S.days[((n - 1) % 7) + 1] || {}, x = D(n); ['suhoor', 'iftar'].forEach(k => { if (!x[k] && src[k]) { x[k] = src[k]; c++; } }); } save(); toast(c ? `Filled ${c} meals` : 'Nothing to copy yet'); };
/* ---------- LAST TEN NIGHTS ---------- */
const NIGHT_LIST = ['Pray qiyam / tahajjud', 'Read Quran', 'Say the Laylatul Qadr dua', 'Give sadaqah', 'Make long dua', 'Istighfar 100×', 'Sit in i’tikaf (or a quiet corner)'];
route('nights', () => { const L = S.settings.len, first = L - 9, a = DUAS[0];
  const cards = [...Array(10)].map((_, i) => { const n = first + i, odd = n % 2 === 1, done = S.nights[n] || [], p = done.length / NIGHT_LIST.length;
    return `<div class="card night ${odd ? 'odd' : ''} ${n === curDay() && inRamadan() ? 'cur' : ''}"><div class="spread"><div><b>Night ${n}</b>${odd ? ' <span class="tag">odd night ✨</span>' : ''}<div class="small muted">Eve of ${fmtDate(shift(ramDate(n), -1), { weekday: 'short', month: 'short', day: 'numeric' })}</div></div><span class="small">${done.length}/${NIGHT_LIST.length}</span></div>${bar(p, 1, odd ? 'var(--m3)' : 'var(--m1)')}
    <div class="nl">${NIGHT_LIST.map((t, j) => `<label class="row"><input type="checkbox" data-change="night" data-n="${n}" data-i="${j}" ${done.includes(j) ? 'checked' : ''}> ${t}</label>`).join('')}</div></div>`; }).join('');
  return `${pageHead('The last ten nights', 'Seek Laylatul Qadr in the odd nights. Each night starts at maghrib the evening before.')}
  <div class="card dua feature"><div class="small muted">${esc(a[0])}</div><div class="ar big">${a[1]}</div><div class="small"><i>${esc(a[2])}</i></div><div>${esc(a[3])}</div><div class="small muted">${esc(a[4] || '')}</div></div>
  <div class="grid g2 top-start" style="margin-top:14px">${cards}</div>`; });
CHANGE.night = el => { const n = +el.dataset.n, i = +el.dataset.i, a = (S.nights[n] || []).filter(j => j !== i); if (el.checked) a.push(i); S.nights[n] = a; save(); if (a.length === NIGHT_LIST.length) { confetti(); toast('A full night of worship, MashaAllah ✨'); } };
/* ---------- EID ---------- */
route('eid', () => { const done = S.eid.filter(e => e.done).length, gt = sum(S.gifts.map(g => num(g.amt)));
  return `${pageHead('Eid prep', `${done} of ${S.eid.length} done · Eid al-Fitr ${longDate(shift(S.settings.start, S.settings.len))}`)}
  <div class="grid g2 top-start"><div class="card"><h3>✅ Eid checklist</h3>${bar(done, S.eid.length || 1)}<div style="margin-top:8px">${S.eid.map(e => `<div class="kv ${e.done ? 'done' : ''}"><label class="row"><input type="checkbox" data-change="eidDone" data-id="${e.id}" ${e.done ? 'checked' : ''}> ${esc(e.t)}</label><button class="x" data-act="delEid" data-id="${e.id}" aria-label="Remove">×</button></div>`).join('') || emptyMsg('Add your first Eid task.')}</div>
   <form class="row" data-form="eid" style="margin-top:8px"><input type="text" name="t" placeholder="Add a task" required><button class="btn primary">Add</button></form>
   ${EID_PICKS.some(p => !S.eid.some(e => e.t === p)) ? `<details style="margin-top:10px"><summary class="small">Ideas</summary><div class="chips">${EID_PICKS.filter(p => !S.eid.some(e => e.t === p)).map(p => `<button class="chip" data-act="eidPick" data-t="${esc(p)}">+ ${esc(p)}</button>`).join('')}</div></details>` : ''}</div>
  <div class="card"><div class="spread"><h3 style="margin:0">🎁 Gifts & Eidi</h3><button class="btn sm" data-act="newGift">${ic('plus', 14)} Add</button></div>
   ${S.gifts.map(g => `<div class="kv ${g.done ? 'done' : ''}"><label class="row"><input type="checkbox" data-change="giftDone" data-id="${g.id}" ${g.done ? 'checked' : ''}> <span><b>${esc(g.who)}</b> <span class="small muted">${esc(g.gift)}</span></span></label><span class="row"><b>${money0(g.amt)}</b><button class="btn sm" data-act="editGift" data-id="${g.id}">Edit</button></span></div>`).join('') || emptyMsg('Who are you buying for?')}
   <div class="kv total"><span>Total</span><b>${money0(gt)}</b></div><div class="small muted">Bought: ${money0(sum(S.gifts.filter(g => g.done).map(g => num(g.amt))))}</div></div></div>`; });
FORMS.eid = (f, d) => { if (!d.t.trim()) return; S.eid.push({ id: 'e' + uid(), t: d.t.trim(), done: false }); save(); };
ACT.eidPick = el => { S.eid.push({ id: 'e' + uid(), t: el.dataset.t, done: false }); save(); };
CHANGE.eidDone = el => { const e = S.eid.find(x => x.id === el.dataset.id); e.done = el.checked; save(); if (S.eid.every(x => x.done)) { confetti(); toast('Ready for Eid 🎉'); } };
ACT.delEid = el => { S.eid = S.eid.filter(e => e.id !== el.dataset.id); save(); };
CHANGE.giftDone = el => { S.gifts.find(g => g.id === el.dataset.id).done = el.checked; save(); };
function giftForm(g, isNew) { formModal(isNew ? 'Add a gift' : 'Edit gift', [{ name: 'who', label: 'For', value: g.who, required: true, half: true }, { name: 'amt', type: 'number', step: '0.01', label: 'Budget', value: g.amt, half: true }, { name: 'gift', label: 'Gift idea', value: g.gift }],
  d => { Object.assign(g, { who: d.who.trim(), gift: d.gift.trim(), amt: num(d.amt) }); if (isNew) S.gifts.push(g); save(); }, { del: isNew ? null : () => { S.gifts = S.gifts.filter(x => x.id !== g.id); save(); } }); }
ACT.newGift = () => giftForm({ id: 'f' + uid(), who: '', gift: '', amt: '', done: false }, true);
ACT.editGift = el => giftForm(S.gifts.find(g => g.id === el.dataset.id), false);
/* ---------- QADA + SHAWWAL ---------- */
route('qada', () => { const s = S.settings, owed = qadaOwed() + num(s.qadaPrev), made = S.qada.length, left = qadaLeft(), six = S.six || [];
  return `${pageHead('Make-up fasts', 'Qada fasts and the six days of Shawwal')}
  <div class="grid g3 statgrid"><div class="card stat"><span class="lbl">To make up</span><b>${owed}</b><small>${qadaOwed()} from this Ramadan + ${num(s.qadaPrev)} from before</small></div><div class="card stat"><span class="lbl">Made up</span><b>${made}</b></div><div class="card stat"><span class="lbl">Left</span><b>${left}</b>${bar(made, owed || 1, 'var(--m2)')}</div></div>
  <div class="grid g2 top-start" style="margin-top:14px"><div class="card"><h3>🔁 Qada log</h3><div class="two"><div><label class="f">Missed fasts from earlier years</label><input type="number" min="0" value="${num(s.qadaPrev)}" data-change="setn" data-k="qadaPrev"></div><div><label class="f">Date fasted</label><div class="row"><input type="date" id="qd" value="${today()}"><button class="btn primary" data-act="addQada">Log</button></div></div></div>
   <div class="qdots">${[...Array(Math.max(owed, made))].map((_, i) => `<i class="${i < made ? 'on' : ''}"></i>`).join('')}</div>
   ${[...S.qada].sort((a, b) => b.d.localeCompare(a.d)).map(q => `<div class="kv"><span>✅ ${longDate(q.d)}</span><button class="x" data-act="delQada" data-id="${q.id}" aria-label="Remove">×</button></div>`).join('') || emptyMsg('No make-up fasts logged yet.')}</div>
  <div class="card"><h3>🌙 Six days of Shawwal</h3><div class="small muted">Fasting six days of Shawwal after Ramadan is like fasting the whole year.</div><div class="six">${[...Array(6)].map((_, i) => `<button class="${six[i] ? 'on' : ''}" data-act="six" data-i="${i}"><b>${i + 1}</b><small>${six[i] ? fmtDate(six[i], { month: 'short', day: 'numeric' }) : 'tap'}</small></button>`).join('')}</div>${six.filter(Boolean).length === 6 ? '<div class="ok small" style="margin-top:8px">All six done, MashaAllah ✨</div>' : ''}</div></div>`; });
ACT.addQada = () => { const d = $('#qd').value || today(); S.qada.push({ id: 'q' + uid(), d }); save(); if (qadaLeft() === 0) { confetti(); toast('All make-up fasts done ✨'); } };
ACT.delQada = el => { S.qada = S.qada.filter(q => q.id !== el.dataset.id); save(); };
ACT.six = el => { S.six = S.six || []; const i = +el.dataset.i; S.six[i] = S.six[i] ? '' : today(); save(); if (S.six.filter(Boolean).length === 6) confetti(); };
/* ---------- GOALS ---------- */
route('goals', () => { const done = S.goals.filter(g => g.done).length;
  return `${pageHead('My Ramadan goals', `${done} of ${S.goals.length} reached`)}
  <div class="grid g2 top-start"><div class="card"><h3>🎯 Goals</h3>${S.goals.map(g => `<div class="kv ${g.done ? 'done' : ''}"><label class="row goalln"><input type="checkbox" data-change="goal" data-id="${g.id}" ${g.done ? 'checked' : ''}> ${esc(g.t)}</label><span class="row"><button class="btn sm" data-act="editGoal" data-id="${g.id}">Edit</button></span></div>${g.why ? `<div class="small muted why">${esc(g.why)}</div>` : ''}`).join('') || emptyMsg('Pick a few goals. Small and steady beats big and dropped.')}
   <form class="row" data-form="goal" style="margin-top:10px"><input type="text" name="t" placeholder="Add a goal" required><button class="btn primary">Add</button></form></div>
  <div class="stack"><div class="card"><h3>💡 Ideas</h3><div class="chips">${GOAL_PICKS.filter(p => !S.goals.some(g => g.t === p)).map(p => `<button class="chip" data-act="goalPick" data-t="${esc(p)}">+ ${esc(p)}</button>`).join('') || '<span class="small muted">All added.</span>'}</div></div>
   <div class="card"><h3>📊 So far</h3><div class="kv"><span>Fasts kept</span><b>${fastCount('yes')}</b></div><div class="kv"><span>Prayers on time</span><b>${streakPrayers()} day streak</b></div><div class="kv"><span>Quran pages</span><b>${pagesTotal()}</b></div><div class="kv"><span>Sadaqah</span><b>${money0(sadaqahTotal())}</b></div></div></div></div>`; });
FORMS.goal = (f, d) => { if (!d.t.trim()) return; S.goals.push({ id: 'g' + uid(), t: d.t.trim(), done: false }); save(); };
ACT.goalPick = el => { S.goals.push({ id: 'g' + uid(), t: el.dataset.t, done: false }); save(); };
ACT.editGoal = el => { const g = S.goals.find(x => x.id === el.dataset.id); formModal('Edit goal', [{ name: 't', label: 'Goal', value: g.t, required: true }, { name: 'why', type: 'textarea', label: 'Why it matters to me', value: g.why || '' }],
  d => { g.t = d.t.trim(); g.why = d.why.trim(); save(); }, { del: () => { S.goals = S.goals.filter(x => x.id !== g.id); save(); } }); };
/* ---------- JOURNAL ---------- */
const MOODS = ['', '😔', '😕', '🙂', '😊', '🤍'];
route('journal', () => { const L = S.settings.len, ent = [...Array(L)].map((_, i) => i + 1).filter(n => { const x = S.days[n]; return x && (x.ref || x.grat || x.mood); }).reverse();
  return `${pageHead('Ramadan journal', plural(ent.length, 'entry', 'entries'), `<button class="btn" data-act="jCSV">${ic('download', 15)} Export</button>`)}
  <div class="stack">${ent.map(n => { const x = S.days[n]; return `<a class="card jentry linkcard" href="#/day/${n}" style="--c:${ashraOf(n)[2]}"><div class="spread"><b>${dayLbl(n)}</b><span>${MOODS[x.mood || 0] || ''}</span></div><div class="prompt small">${esc(PROMPTS[(n - 1) % PROMPTS.length])}</div>${x.ref ? `<p>${esc(x.ref)}</p>` : ''}${x.grat ? `<div class="small">🤲 Grateful for: ${esc(x.grat)}</div>` : ''}</a>`; }).join('') || emptyMsg('Your reflections from each day will collect here.')}</div>`; });
ACT.jCSV = () => exportCSV('ramadan-journal.csv', [['Day', 'Date', 'Prompt', 'Reflection', 'Grateful for', 'Mood'], ...Object.keys(S.days).map(Number).sort((a, b) => a - b).map(n => { const x = S.days[n]; return [n, ramDate(n), PROMPTS[(n - 1) % PROMPTS.length], x.ref || '', x.grat || '', x.mood || '']; })]);
/* ---------- PRINT ---------- */
route('print', () => { const L = S.settings.len, cols = PRAYERS.map(p => p[1]);
  const trk = [...Array(L)].map((_, i) => { const n = i + 1, x = S.days[n] || { pr: {} }; return `<tr><td>${n}</td><td>${fmtDate(ramDate(n), { month: 'short', day: 'numeric' })}</td><td>${x.fast === 'yes' ? '●' : x.fast === 'excused' ? '◐' : x.fast === 'missed' ? '✕' : '○'}</td>${PRAYERS.map(([k]) => `<td>${(x.pr || {})[k] ? '●' : '○'}</td>`).join('')}<td>${x.tar ? '●' : '○'}</td><td>${num(x.pages) || ''}</td></tr>`; }).join('');
  const tt = [...Array(L)].map((_, i) => { const n = i + 1, T = prayerTimes(ramDate(n)); return `<tr><td>${n}</td><td>${fmtDate(ramDate(n), { weekday: 'short', month: 'short', day: 'numeric' })}</td><td><b>${ptime(T.imsak)}</b></td><td>${ptime(T.fajr)}</td><td>${ptime(T.sunrise)}</td><td>${ptime(T.dhuhr)}</td><td>${ptime(T.asr)}</td><td><b>${ptime(T.maghrib)}</b></td><td>${ptime(T.isha)}</td></tr>`; }).join('');
  return `${pageHead('Print', 'Print a tracker for the fridge or a timetable for the masjid board', `<button class="btn primary" data-act="doPrint">${ic('print', 15)} Print</button>`)}
  <div class="card printable"><h2 class="center"><span class="script">Ramadan</span> ${S.settings.start.slice(0, 4)} tracker</h2><div class="tablewrap"><table class="tt ptab"><thead><tr><th>#</th><th>Date</th><th>Fast</th>${cols.map(c => `<th>${c}</th>`).join('')}<th>Taraweeh</th><th>Pages</th></tr></thead><tbody>${trk}</tbody></table></div></div>
  <div class="card printable pbreak" style="margin-top:14px"><h2 class="center">Prayer timetable · ${esc(S.settings.city)}</h2><div class="tablewrap"><table class="tt ptab"><thead><tr><th>#</th><th>Date</th><th>Suhoor ends</th><th>Fajr</th><th>Sunrise</th><th>Dhuhr</th><th>Asr</th><th>Iftar</th><th>Isha</th></tr></thead><tbody>${tt}</tbody></table></div><div class="small muted center">Calculated (${esc(S.settings.method)}). Always follow your local masjid.</div></div>`; });
ACT.doPrint = () => window.print();
/* ---------- SETTINGS ---------- */
route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack">
  <div class="card"><h3>🌙 Ramadan</h3><label class="f">Your name</label><input type="text" value="${esc(s.name)}" data-in="set" data-k="name" data-fid="sname">
   <div class="two"><div><label class="f">First day of fasting</label><input type="date" value="${s.start}" data-change="setStart"></div><div><label class="f">Length</label><select data-change="setn" data-k="len"><option value="29" ${s.len === 29 ? 'selected' : ''}>29 days</option><option value="30" ${s.len === 30 ? 'selected' : ''}>30 days</option></select></div></div>
   <div class="row" style="margin-top:8px"><button class="btn sm" data-act="startShift" data-v="-1">One day earlier</button><button class="btn sm" data-act="startShift" data-v="1">One day later</button></div>
   <div class="small muted" style="margin-top:6px">Ramadan 2027 is expected to begin around Feb 8, 2027. Adjust once the moon is sighted where you live. Your entries stay with their day number.</div></div>
  <div class="card"><h3>💱 Money</h3><label class="f">Currency</label><select data-change="set" data-k="currency">${CURRENCIES.map(c => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select><div class="row" style="margin-top:10px"><a class="btn sm" href="#/zakat">Zakat</a><a class="btn sm" href="#/prayers">Location & prayer times</a></div></div>
  <div class="card"><h3>📤 Export</h3><div class="row"><button class="btn" data-act="csvAll">${ic('download', 15)} Daily log (.csv)</button><button class="btn" data-act="jCSV">Journal (.csv)</button><button class="btn" data-act="icsRam">Suhoor & iftar (.ics)</button></div></div>
  </div><div class="stack">${syncCard()}${lookCard()}${backupCard()}${installCard()}</div></div>`; });
CHANGE.setStart = el => { if (!el.value) return; S.settings.start = el.value; save(); toast('Start date updated'); };
ACT.startShift = el => { S.settings.start = shift(S.settings.start, +el.dataset.v); save(); toast('Ramadan now starts ' + longDate(S.settings.start)); };
ACT.csvAll = () => exportCSV('ramadan-daily-log.csv', [['Day', 'Date', 'Fast', ...PRAYERS.map(p => p[1]), 'Taraweeh', 'Qiyam', 'Quran pages', 'Dhikr', 'Suhoor', 'Iftar', 'Mood'], ...[...Array(S.settings.len)].map((_, i) => { const n = i + 1, x = S.days[n] || { pr: {}, dhikr: {} }; return [n, ramDate(n), x.fast || '', ...PRAYERS.map(([k]) => (x.pr || {})[k] === 2 ? 'on time' : (x.pr || {})[k] ? 'prayed' : ''), x.tar ? 'yes' : '', x.qiyam ? 'yes' : '', num(x.pages), sum(Object.values(x.dhikr || {}).map(num)), x.suhoor || '', x.iftar || '', x.mood || '']; })]);
ACT.icsRam = () => { const z = s => s.replace(/[-:]/g, ''), ev = [];
  for (let n = 1; n <= S.settings.len; n++) { const d = ramDate(n), T = prayerTimes(d); [['Suhoor ends', T.imsak], ['Iftar', T.maghrib]].forEach(([t, h]) => { const st = z(d) + 'T' + z(hm(h)) + '00'; ev.push(`BEGIN:VEVENT\r\nUID:nn-${n}-${t[0]}@noornights\r\nDTSTAMP:${z(today())}T000000\r\nDTSTART:${st}\r\nDURATION:PT15M\r\nSUMMARY:🌙 ${t} · Day ${n}\r\nEND:VEVENT`); }); }
  download('ramadan-suhoor-iftar.ics', `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Noor Nights//EN\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR`, 'text/calendar'); };
/* ---------- GUIDE + TOUR ---------- */
const GUIDE = [
  ['One page for every day', 'Home opens today’s page: your fast, the five prayers, taraweeh, Quran pages, dhikr, a good deed, meals and a reflection. Swipe or use the arrows to move between days.'],
  ['The crescent tracker', 'Each of the 30 beads around the moon fills in as you fast. They are colored by the three parts of Ramadan: mercy, forgiveness and the last ten nights.'],
  ['Prayer times for your city', 'Pick your city (or use your location) and the calculation your masjid follows. You get today’s times, a live countdown to suhoor and iftar and a 30-day timetable to print.'],
  ['Quran khatm plan', 'Set how many times you want to finish the Quran. Noor Nights tells you which pages to read today and shows your progress through the 30 juz.'],
  ['Tasbih counter', 'Tap the big button to count dhikr. Each dhikr has a target, and your counts are saved for the day.'],
  ['Duas', 'Authentic duas for Ramadan in Arabic, transliteration and meaning, plus your own list of people and things to pray for.'],
  ['30 good deeds + sadaqah', 'A small deed for each day and a sadaqah log that adds up what you gave.'],
  ['Zakat calculator', 'Add your cash, savings, gold, silver and investments. It checks the nisab and works out 2.5%, plus Zakat al-Fitr for your family.'],
  ['Last ten nights', 'A checklist for each of the last ten nights, with the odd nights marked, and the Laylatul Qadr dua.'],
  ['Meals and shopping', 'Plan suhoor and iftar for all 30 days and keep one shopping list.'],
  ['Eid and after Ramadan', 'Eid checklist and gift budget, make-up (qada) fasts and the six days of Shawwal.'],
  ['Sync, print and backup', 'Sign in to use it on your phone and computer. Print the tracker or timetable, export your journal and keep a backup file.']
];
route('help', () => guidePage('How to use your Ramadan planner', GUIDE));
const TOUR = [['🌙', 'Welcome to Noor Nights', 'Your Ramadan, one calm page a day.'], ['🕌', 'Tap to track', 'Tap a prayer when you pray it, tap again for on time. Tap the fast to mark the day.'], ['⏳', 'Suhoor & iftar countdown', 'Today’s page counts down to suhoor and iftar for your city.'], ['📖', 'Quran plan', 'See exactly which pages to read today to finish on time.'], ['✨', 'Last ten nights', 'A checklist for each night and the Laylatul Qadr dua.']];
ACT.tour = () => tourModal(TOUR);
/* ---------- ONBOARDING ---------- */
let OB = { step: 0, picks: {} };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center obart">${crescentArt()}</div><div class="kicker center">a Ramadan planner</div><h1 class="page-title center script" style="font-size:58px">Noor Nights</h1><p class="sub center">Fasting, prayer, Quran and reflection, one page a day.</p>
    <label class="f">Your name</label><input type="text" id="ob-name" value="${esc(s.name)}" placeholder="Amira">
    <div class="two"><div><label class="f">First day of fasting</label><input type="date" id="ob-start" value="${s.start}"></div><div><label class="f">Currency</label><select id="ob-cur">${CURRENCIES.map(c => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div><p class="small muted">Expected Feb 8, 2027. You can change it after the moon sighting.</p>${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="obh">Where do you pray?</h2><p class="sub">For suhoor and iftar times.</p><label class="f">City</label><select id="ob-city"><option value="">Choose a city</option>${CITIES.map(c => `<option ${c[0] === s.city ? 'selected' : ''}>${esc(c[0])}</option>`).join('')}</select>
    <button class="btn" data-act="geo" style="margin-top:8px">📍 Use my location</button><div class="small muted" id="ob-loc">${s.city ? 'Now: ' + esc(s.city) : ''}</div>
    <label class="f">Calculation method</label><select id="ob-method">${Object.entries(METHODS).map(([k, m]) => `<option value="${k}" ${k === s.method ? 'selected' : ''}>${esc(m[0])}</option>`).join('')}</select>
    <label class="f">Asr</label><select id="ob-asr"><option value="1">Standard (Shafi, Maliki, Hanbali)</option><option value="2" ${s.asr === 2 ? 'selected' : ''}>Hanafi</option></select>`;
  if (st === 2) body = `<h2 class="obh">Pick your goals</h2><p class="sub">Choose a few. You can add your own later.</p><div class="libgrid">${GOAL_PICKS.map(n => `<button class="${OB.picks[n] ? 'on' : ''}" data-act="obPick" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
    <label class="f">Finish the Quran</label><select id="ob-khatm">${[1, 2, 3].map(k => `<option value="${k}" ${num(s.khatm) === k ? 'selected' : ''}>${k}× this Ramadan</option>`).join('')}<option value="0" ${num(s.khatm) === 0 ? 'selected' : ''}>No page goal</option></select>`;
  if (st === 3) body = `<h2 class="obh">Pick your paper</h2>${themePicker(s.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 3 ? 'obNext' : 'obDone'}">${st < 3 ? 'Next' : 'Begin'}</button></div></div>`;
}
const crescentArt = () => `<svg viewBox="0 0 120 120" width="110" height="110"><path d="M78 14a48 48 0 1 0 28 72A40 40 0 1 1 78 14z" fill="var(--m1)" opacity=".85"/><circle cx="88" cy="30" r="3" fill="var(--m3)"/><circle cx="100" cy="48" r="2" fill="var(--m2)"/><circle cx="74" cy="44" r="2.4" fill="var(--m3)"/></svg>`;
function obGrab() { const s = S.settings;
  if ($('#ob-name')) { s.name = $('#ob-name').value.trim(); if ($('#ob-start').value) s.start = $('#ob-start').value; s.currency = $('#ob-cur').value; }
  if ($('#ob-method')) { const c = CITIES.find(x => x[0] === $('#ob-city').value); if (c) { s.city = c[0]; s.lat = c[1]; s.lng = c[2]; s.cityOk = true; } s.method = $('#ob-method').value; s.asr = +$('#ob-asr').value; }
  if ($('#ob-khatm')) { s.khatm = +$('#ob-khatm').value; s.planOk = true; } }
if (!Object.keys(OB.picks).length) GOAL_PICKS.slice(0, 3).forEach(n => OB.picks[n] = 1);
ACT.obPick = el => { OB.picks[el.dataset.n] = OB.picks[el.dataset.n] ? 0 : 1; el.classList.toggle('on'); };
ACT.obNext = () => { obGrab(); OB.step++; renderOnboarding(); };
ACT.obBack = () => { obGrab(); OB.step--; renderOnboarding(); };
ACT.obDone = () => { obGrab(); GOAL_PICKS.forEach(t => { if (OB.picks[t] && !S.goals.some(g => g.t === t)) S.goals.push({ id: 'g' + uid(), t, done: false }); });
  if (!S.eid.length) S.eid = EID_PICKS.map(t => ({ id: 'e' + uid(), t, done: false }));
  S.onboarded = true; S.settings.lastOpen = today(); OB = { step: 0, picks: {} }; save(false); go('/home'); render(); setTimeout(() => tourModal(TOUR), 300); };
