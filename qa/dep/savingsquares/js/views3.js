/* Saving Squares — share cards, reminders, printables, settings, guide, tour, onboarding */
'use strict';
/* ---------- share cards ---------- */
async function chCanvas(c, done) {
  await (document.fonts ? document.fonts.ready : Promise.resolve());
  const W = 1080, H = 1350; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#fdf6ef'; x.fillRect(0, 0, W, H);
  x.fillStyle = c.color; x.font = '700 118px Fredoka, Nunito, sans-serif'; x.textAlign = 'center'; x.fillText(pinTitle(c), W / 2, 190);
  x.fillStyle = '#6b5a5f'; x.font = '600 46px Caveat, cursive'; x.fillText(done ? 'I did it! 🎉' : `${cPct(c)}% there · ${c.name}`, W / 2, 262);
  const cells = c.cells.length ? c.cells : Array.from({ length: 40 }, (_, i) => ({ a: '', d: i < Math.round(cPct(c) / 2.5) }));
  const cols = c.cells.length > 160 ? 20 : c.cells.length > 100 ? 12 : 8; const gap = cols > 12 ? 4 : 10; const cw = (W - 160 - gap * (cols - 1)) / cols; const rows = Math.ceil(cells.length / cols); const ch = Math.min(cw * .78, (H - 520) / rows - gap);
  cells.forEach((q, i) => { const cx = 80 + (i % cols) * (cw + gap), cy = 320 + Math.floor(i / cols) * (ch + gap); x.fillStyle = q.d ? c.color : '#ffffff'; x.strokeStyle = q.d ? c.color : '#e8d6d6'; x.lineWidth = 3; roundRect(x, cx, cy, cw, ch, Math.min(14, cw / 5)); x.fill(); x.stroke();
    if (cols <= 12 && q.a !== '') { x.fillStyle = q.d ? '#fff' : '#9b8a8e'; x.font = `700 ${Math.min(30, cw / 3.2)}px Nunito, sans-serif`; x.fillText(amtLabel(q.a), cx + cw / 2, cy + ch / 2 + 10); } });
  x.fillStyle = '#3b2f33'; x.font = '800 64px Nunito, sans-serif'; x.fillText(`${$m(cSaved(c))} saved`, W / 2, H - 120); x.fillStyle = '#9b8a8e'; x.font = '600 30px Nunito, sans-serif'; x.fillText('Saving Squares', W / 2, H - 64);
  return cv; }
function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function showCard(cv, name) { const url = cv.toDataURL('image/png'); const m = modal(`<h2>Your card</h2><img id="cardimg" src="${url}" style="width:100%;max-width:340px;display:block;margin:0 auto;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.12)"><div class="actions"><button class="btn" data-x="close">Close</button>${navigator.share ? '<button class="btn" data-x="share">Share</button>' : ''}<button class="btn primary" data-x="dl">Save image</button></div>`);
  m.addEventListener('click', async e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'close') closeModal();
    if (b.dataset.x === 'dl') { const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
    if (b.dataset.x === 'share') { try { const blob = await (await fetch(url)).blob(); await navigator.share({ files: [new File([blob], name, { type: 'image/png' })] }); } catch (e) { } } }); }
const slug = s => s.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
ACT.shareCh = async el => { const c = CH(el.dataset.c); showCard(await chCanvas(c), `saving-squares-${slug(c.name)}.png`); };
async function finishCard(c) { if (!c) return; showCard(await chCanvas(c, true), `saving-squares-${slug(c.name)}-done.png`); }

/* ---------- reminders ---------- */
function icsItems(list) { const out = []; list.forEach(c => c.cells.forEach((x, i) => { if (x.due && !x.d && x.due >= today() && out.length < 500) out.push({ uid: c.id + '-' + i, date: x.due, title: `💗 Save ${amtLabel(x.a)} · ${c.name}`, desc: 'Colour in your square in Saving Squares' }); })); return out; }
ACT.icsCh = el => { const c = CH(el.dataset.c); const it = icsItems([c]); if (!it.length) { toast('No upcoming squares to remind you about'); return; } download(`saving-squares-${slug(c.name)}.ics`, buildICS(it), 'text/calendar'); toast(`${it.length} reminders downloaded. Open the file to add them to your calendar ✓`); };
ACT.icsAll = () => { const it = icsItems(activeCh()); S.funds.forEach(f => f.due && f.due >= today() && it.push({ uid: f.id, date: f.due, title: `${f.emoji} ${f.name} is due (${$m(f.amount)})`, rrule: `FREQ=MONTHLY;INTERVAL=${f.every || 12}` })); S.goals.forEach(g => g.by && g.by >= today() && it.push({ uid: g.id, date: g.by, title: `${g.emoji} ${g.name} target date` }));
  const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']; const nx = ymd(addDays(new Date(), (S.settings.remindDay - new Date().getDay() + 7) % 7)); it.push({ uid: 'weekly-savings', date: nx, title: '💗 Weekly savings check-in', rrule: 'FREQ=WEEKLY;BYDAY=' + BY[S.settings.remindDay] });
  download('saving-squares-reminders.ics', buildICS(it), 'text/calendar'); toast(`${it.length} reminders downloaded ✓`); };

/* ---------- printables ---------- */
let PR = { c: '', blank: 1000, mix: 'classic' };
route('print', () => { const list = S.challenges.filter(c => !c.archived && c.cells.length); const c = CH(PR.c) || list[0]; const blank = makeChallenge('grid', { target: PR.blank, mix: PR.mix, seed: 42 });
  return `${pageHead('Printables', 'Print on A4 or US Letter, or save as PDF. Colour in squares by hand.', `<button class="btn primary" data-act="doPrint">${ic('print', 15)} Print</button>`)}
  <div class="card noprint row" style="margin-bottom:14px">${list.length ? `<label class="f" style="margin:0">Challenge</label><select data-change="prSet" data-k="c" style="width:auto">${list.map(x => `<option value="${x.id}" ${x === c ? 'selected' : ''}>${x.emoji} ${esc(x.name)}</option>`).join('')}</select>` : ''}<label class="f" style="margin:0">Blank chart total</label><select data-change="prSet" data-k="blank" style="width:auto">${[500, 1000, 2000, 5000, 10000].map(v => `<option ${PR.blank === v ? 'selected' : ''} value="${v}">${moneyShort(v)}</option>`).join('')}</select><select data-change="prSet" data-k="mix" style="width:auto">${Object.keys(MIX).map(k => `<option value="${k}" ${PR.mix === k ? 'selected' : ''}>${MIX[k].join(' · ')}</option>`).join('')}</select></div>
  <div class="printsheets">
  ${c ? `<div class="sheet"><div class="savetitle center" style="color:${c.color}">${esc(pinTitle(c))}</div><div class="hand center">${esc(c.name)}${c.reward ? ' · reward: ' + esc(c.reward) : ''}</div>${squaresHTML(c, { print: true })}<div class="small center" style="margin-top:10px">Colour in a square each time you save</div></div>` : ''}
  <div class="sheet"><div class="savetitle center" style="color:#e8638c">SAVE ${moneyShort(PR.blank)}</div><div class="hand center">savings challenge</div>${squaresHTML(blank, { print: true })}</div>
  <div class="sheet"><h2 class="hand center">Savings goal tracker</h2>${[0, 1].map(() => `<div class="pgoal"><div class="row"><b>Goal:</b><span class="line"></span><b>Amount:</b><span class="line sm"></span><b>By:</b><span class="line sm"></span></div><div class="ptrack">${Array.from({ length: 20 }, (_, i) => `<i><small>${(i + 1) * 5}%</small></i>`).join('')}</div></div>`).join('')}
    <h2 class="hand center" style="margin-top:24px">No-spend month</h2><div class="nscal">${Array.from({ length: 31 }, (_, i) => `<i>${i + 1}</i>`).join('')}</div></div>
  <div class="sheet"><h2 class="hand center">Sinking funds</h2><table class="ptbl"><tr><th>Fund</th><th>Need</th><th>Due</th><th>Monthly</th>${MON.map(m => `<th>${m}</th>`).join('')}</tr>${[...S.funds.map(f => [f.emoji + ' ' + esc(f.name), $m(f.amount), f.due ? fmtDate(f.due) : '', $m(fundPlan(f).monthly)]), ...Array(Math.max(4, 10 - S.funds.length)).fill(['', '', '', ''])].map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}${MON.map(() => '<td></td>').join('')}</tr>`).join('')}</table>
    <h2 class="hand center" style="margin-top:24px">Savings log</h2><table class="ptbl"><tr><th>Date</th><th>Amount</th><th>For</th><th>Total</th></tr>${Array(14).fill('<tr><td></td><td></td><td></td><td></td></tr>').join('')}</table></div>
  </div>`; });
CHANGE.prSet = el => { PR[el.dataset.k] = el.dataset.k === 'blank' ? +el.value : el.value; render(); };
ACT.doPrint = () => window.print();
ACT.printCh = el => { PR.c = el.dataset.c; go('/print'); setTimeout(() => window.print(), 600); };

/* ---------- settings ---------- */
const THEMES = [['pink', 'Pink squares', ['#fdf6ef', '#e8638c', '#f8d7e0', '#3b2f33']], ['mint', 'Mint', ['#f3faf6', '#3fa37c', '#d5efe2', '#263a31']], ['lilac', 'Lilac', ['#f8f5fc', '#8f6fd1', '#e6ddf6', '#342b45']], ['peach', 'Peach', ['#fff6ef', '#e8875a', '#fbe0cf', '#40302a']], ['sky', 'Sky', ['#f3f8fd', '#4f8fd8', '#d9e8f8', '#26344a']], ['dark', 'Night', ['#1f1b1d', '#f07da0', '#3a2f34', '#f4e9ec']]];
function themePicker(cur) { return `<div class="palette">${THEMES.map(([k, l, c]) => `<label><input type="radio" name="theme" value="${k}" ${cur === k ? 'checked' : ''} data-in="theme"><span class="swatches">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${l}</label>`).join('')}</div>`; }
INPUT.theme = el => { S.settings.theme = el.value; if (!S.onboarded && !IS_DEMO) { renderOnboarding(); return; } save(); };
function pickFile(accept, fn) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => { if (i.files.length) fn(i.files[0]); }; i.click(); }
route('settings', () => { const s = S.settings; return `${pageHead('Settings')}
  <div class="grid g2 top-start"><div class="stack">
  <div class="card"><h3>💗 You</h3><label class="f">Your name</label><input type="text" data-in="set" data-k="name" data-fid="sname" value="${esc(s.name)}">
    <div class="two"><div><label class="f">Currency</label><select data-change="set" data-k="currency">${CURRENCIES.map(c => `<option ${s.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div><label class="f">Week starts on</label><select data-change="setn" data-k="weekStart"><option value="1" ${s.weekStart === 1 ? 'selected' : ''}>Monday</option><option value="0" ${s.weekStart === 0 ? 'selected' : ''}>Sunday</option></select></div></div></div>
  <div class="card"><h3>${ic('bell')} Reminders</h3><div class="small muted">Download every upcoming square, sinking-fund due date and a weekly check-in to your phone calendar. Works even when the app is closed.</div><label class="f">Weekly check-in on</label><select data-change="setn" data-k="remindDay">${DOW.map((d, i) => `<option value="${i}" ${s.remindDay === i ? 'selected' : ''}>${d}</option>`).join('')}</select><button class="btn" style="margin-top:10px" data-act="icsAll">${ic('cal', 15)} Add reminders to my calendar</button></div>
  <div class="card"><h3>💾 Backup & export</h3><div class="small muted">Save everything to a file, or open a backup on a new device. CSV opens in Excel, Numbers or Google Sheets.</div><div class="row" style="margin-top:10px"><button class="btn" data-act="backup">Download backup</button><button class="btn" data-act="restore">Open a backup</button><button class="btn" data-act="csvAll">Export CSV</button></div>
    <div class="row" style="margin-top:14px"><button class="btn danger" data-act="reset">Erase everything</button></div><div class="small muted" style="margin-top:10px">Saving Squares v${APP.version}</div></div></div>
  <div class="stack">${syncCard()}
  <div class="card"><h3>🎨 Theme</h3>${themePicker(s.theme)}<label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="calm" ${s.calm ? 'checked' : ''}> Calm mode (no confetti or animations)</label><label class="row"><input type="checkbox" data-change="setb" data-k="bigText" ${s.bigText ? 'checked' : ''}> Bigger text</label></div>
  <div class="card"><h3>📲 Install the app</h3><div class="small">iPhone/iPad: Safari → Share → <b>Add to Home Screen</b>. Android: Chrome menu → <b>Install app</b>. Computer: the install icon in the address bar.</div>${window._installPrompt ? '<button class="btn sm" style="margin-top:8px" data-act="install">Install now</button>' : ''}</div></div></div>`; });
INPUT.set = el => { S.settings[el.dataset.k] = el.value; save(false); };
CHANGE.set = el => { S.settings[el.dataset.k] = el.value; save(); };
CHANGE.setn = el => { S.settings[el.dataset.k] = +el.value; save(); };
CHANGE.setb = el => { S.settings[el.dataset.k] = el.checked; save(); };
ACT.install = () => { window._installPrompt && window._installPrompt.prompt(); };
ACT.backup = () => exportBackup();
ACT.restore = () => pickFile('.json,application/json', f => importBackup(f));
ACT.csvAll = () => exportCSV('saving-squares-deposits.csv', [['Date', 'Amount', 'Type', 'Name', 'Note'], ...deposits().map(x => [x.date, x.amount, { c: 'Challenge', g: 'Goal', f: 'Sinking fund' }[x.src], x.name, x.note || '']), ...S.spends.map(x => [x.date, -x.amount, 'Envelope spend', (S.envelopes.find(e => e.id === x.env) || {}).name || '', x.note])]);
ACT.reset = async () => { if (await confirmBox('Erase everything on this device?', 'Erase')) { S = defaultState(); if (IS_DEMO) seedDemo(); else S.onboarded = false; await DB.set('kv', KEY(), S); render(); toast('Erased'); } };

/* ---------- guide ---------- */
const GUIDE = [
  ['Colour in your squares', 'Every challenge is a grid of squares with amounts. Each time you save that amount, tap the square and it fills with colour. Tap again to undo.'],
  [`${LIBRARY.length} challenges`, '100 envelopes (½×, 2×, 4×), 52-week and reverse (up to ×10), 26 paychecks, 365-day penny, $1,000 in 30 days, $5K/$10K/$20K, Christmas club, vacation fund, bingo, dice, Weather Wednesday, round-ups, $5 bills, no-spend month, kids’ piggy, denomination ladder and a plan builder for anything else.'],
  ['Random draw', 'For envelope and square challenges, tap Random envelope and we pick one for you.'],
  ['Pace & catch-up', 'Dated challenges show if you’re ahead or behind and give you a catch-up plan.'],
  ['Thermometer & milestones', 'Confetti at 25, 50, 75 and 100%. Add a reward to look forward to.'],
  ['Goals', 'Savings jars with countdowns and how much you need each week or month to hit the date.'],
  ['Sinking funds', 'Set aside a little every month for bills you know are coming (insurance, gifts, the vet). Record spending from the fund when the bill arrives.'],
  ['Cash envelopes', 'Give every dollar a job each month. Move what’s left at the end of the month into a goal with one tap.'],
  ['Streaks, badges & levels', 'Save something every week to grow your streak. Earn 20 badges and climb 10 levels from Piggy starter to Savings legend.'],
  ['Calendar & reminders', 'See every deposit and upcoming square on the calendar, and add reminders to your phone calendar.'],
  ['Insights', 'Monthly chart, averages, a what-if calculator and a high-yield savings projection.'],
  ['Printables', 'Print any challenge, a blank “Save $X” chart, a goal tracker, a no-spend calendar and a sinking-funds sheet.'],
  ['Sync', 'Sign in with the same account on your phone, tablet and computer. Everything stays in sync and works offline.']
];
route('help', () => `${pageHead('Guide', 'How to get the most out of Saving Squares', `<button class="btn" data-act="tour">Take the tour</button>`)}<div class="grid g2">${GUIDE.map(([t, d]) => `<div class="card"><h3>${esc(t)}</h3><p class="small" style="margin:0">${esc(d)}</p></div>`).join('')}</div>`);
const TOUR = [['💗', 'Welcome to Saving Squares', 'Savings challenges you colour in, square by square.'], ['🟪', 'Tap a square when you save', 'It fills with colour. Your thermometer rises and confetti pops at every milestone.'], ['🎯', 'Goals, funds & envelopes', 'Save for big dreams, set aside for bills and budget your cash in one place.'], ['🔥', 'Keep the streak', 'Save something every week to grow your streak, earn badges and level up.']];
function tour(i = 0) { const t = TOUR[i]; const m = modal(`<div class="center"><div class="touric" style="font-size:38px">${t[0]}</div><h2>${t[1]}</h2><p>${t[2]}</p><div class="steps">${TOUR.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><div class="actions" style="justify-content:center"><button class="btn" data-x="skip">Skip</button><button class="btn primary" data-x="next">${i < TOUR.length - 1 ? 'Next' : 'Start saving'}</button></div></div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'next' && i < TOUR.length - 1) tour(i + 1); else closeModal(); }); }
ACT.tour = () => tour(0);

/* ---------- onboarding ---------- */
const OB_START = [['grid', '💗 Save $1,000 squares', { target: 1000, mix: 'classic' }], ['52w', '📅 52-week challenge', {}], ['env100', '✉️ 100 envelopes', {}], ['1k30', '⚡ $1,000 in 30 days', {}], ['nospend', '🚫 No-spend month', { daily: 15 }], ['', '✨ I’ll pick later', {}]];
let OB = { step: 0, k: 'grid', goal: '' };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step; let body = '';
  if (st === 0) body = `<div class="hand">Welcome to</div><div class="savetitle" style="font-size:60px">SAVING SQUARES</div><p class="sub">Savings challenges you colour in, square by square. Set up in a minute.</p>
    <label class="f">Your name</label><input type="text" id="ob-name" value="${esc(S.settings.name)}" placeholder="First name"><label class="f">Currency</label><select id="ob-cur">${CURRENCIES.map(c => `<option ${S.settings.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select>${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="hand">Pick your first challenge</h2><p class="sub">You can add as many as you like later. There are ${LIBRARY.length} to choose from.</p><div class="optgrid">${OB_START.map(([k, l]) => `<button class="${OB.k === k ? 'on' : ''}" data-act="obK" data-k="${k}">${l}</button>`).join('')}</div><label class="f">What are you saving for? (optional)</label><input type="text" id="ob-goal" value="${esc(OB.goal)}" placeholder="Emergency fund, a trip, a new car…">`;
  if (st === 2) body = `<h2 class="hand">Pick a look</h2>${themePicker(S.settings.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 2 ? 'obNext' : 'obDone'}">${st < 2 ? 'Next' : 'Start saving'}</button></div></div>`;
}
function obGrab() { const n = $('#ob-name'); if (n) S.settings.name = n.value.trim(); const c = $('#ob-cur'); if (c) S.settings.currency = c.value; const g = $('#ob-goal'); if (g) OB.goal = g.value.trim(); }
ACT.obK = el => { obGrab(); OB.k = el.dataset.k; renderOnboarding(); };
ACT.obNext = () => { obGrab(); OB.step++; renderOnboarding(); };
ACT.obBack = () => { obGrab(); OB.step--; renderOnboarding(); };
ACT.obDone = () => { obGrab();
  let made = null;
  if (!S.challenges.length && OB.k) { const o = OB_START.find(x => x[0] === OB.k); made = makeChallenge(OB.k, o[2]); if (OB.goal) made.reward = OB.goal; S.challenges.push(made); S.settings.pin = made.id; }
  if (OB.goal && !made && !S.goals.some(g => g.name === OB.goal)) S.goals.push({ id: 'g' + uid(), name: OB.goal, emoji: '🎯', target: 1000, by: '', color: '#7cc4a4', dep: [] });
  S.onboarded = true; S.settings.lastOpen = today(); OB = { step: 0, k: 'grid', goal: '' }; save(false); go('/home'); render(); setTimeout(() => tour(0), 300); };
