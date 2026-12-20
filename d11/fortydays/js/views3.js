/* ================= Forty Days: journal, calendar, print, settings, guide, onboarding ================= */
'use strict';
route('journal', () => { const L = [...LD().map(x => x.d), easter()].filter(d => { const x = S.days[d]; return x && (x.ref || x.grat || x.mood); }).reverse();
  return `${pageHead('Lent journal', `${plural(L.length, 'entry', 'entries')} · your reflections, gratitude and mood`, `<button class="btn" data-act="jCSV">${ic('download', 15)} CSV</button><button class="btn" data-act="doPrint">${ic('print', 15)} Print</button>`)}
  ${L.length ? `<div class="grid g2 top-start">${L.map(d => { const x = S.days[d]; return `<a class="card linkcard jcard" href="#/day/${d}"><div class="spread"><span class="kicker sm">${dayN(d) ? 'Day ' + dayN(d) : esc(namedDay(d) || '')} · ${fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric' })}</span><span>${MOODS[x.mood || 0]}</span></div><div class="small muted" style="margin:4px 0">${esc(promptFor(d))}</div>${x.ref ? `<p style="margin:4px 0">${esc(x.ref)}</p>` : ''}${x.grat ? `<div class="small">🤍 ${esc(x.grat)}</div>` : ''}</a>`; }).join('')}</div>` : `<div class="card">${emptyMsg('Write on any day page. Your reflections gather here.')}</div>`}`; });
ACT.jCSV = () => exportCSV('lent-journal.csv', [['Date', 'Day', 'Prompt', 'Reflection', 'Grateful for', 'Mood'], ...Object.keys(S.days).sort().filter(d => S.days[d].ref || S.days[d].grat).map(d => [d, dayN(d), promptFor(d), S.days[d].ref, S.days[d].grat, S.days[d].mood || ''])]);

/* ---------- calendar ---------- */
let CALM = '';
route('calendar', m => { const first = ym(parse(lentStart())), k = m && /^\d{4}-\d\d$/.test(m) ? m : (CALM || (inLent(NOW()) ? ym(parse(NOW())) : first)); CALM = k;
  const d0 = parse(k + '-01'), off = d0.getDay(), n = lastDayOf(d0.getFullYear(), d0.getMonth()), T = NOW();
  const cells = [...Array(off)].map(() => '<div class="cc out"></div>').concat([...Array(n)].map((_, i) => { const d = `${k}-${pad(i + 1)}`, li = lentInfo(d), nm = namedDay(d), sc = li ? dayScore(d) : 0;
    return `<a class="cc ${li ? 'lent' : ''} ${d === easter() ? 'east' : ''} ${d === T ? 'cur' : ''}" href="${li || d === easter() ? '#/day/' + d : '#/calendar/' + k}"><span class="dn">${i + 1}</span>${li && li.n ? `<span class="ln">${li.n}</span>` : ''}${nm ? `<small>${esc(nm)}</small>` : ''}${li && d <= T ? `<i class="cbar" style="width:${Math.round(sc * 100)}%"></i>` : ''}</a>`; })).join('');
  return `${pageHead('Calendar', `${monthName(k)} · Lent days are tinted`, `<a class="btn" href="#/calendar/${addYM(k, -1)}">${ic('left', 14)}</a><a class="btn" href="#/calendar/${addYM(k, 1)}">${ic('right', 14)}</a><button class="btn" data-act="icsAll">${ic('cal', 15)} Export</button>`)}
  <div class="card"><div class="calg">${DOW.map(x => `<div class="ch">${x}</div>`).join('')}${cells}</div></div>`; });
ACT.icsAll = () => { const ev = LD().filter(x => namedDay(x.d)).map(x => ({ uid: 'fd-' + x.d, title: namedDay(x.d), date: x.d, desc: readingFor(x.d)[0] })); ev.push({ uid: 'fd-' + easter(), title: 'Easter Sunday', date: easter(), desc: 'He is risen!' }); download(`lent-${S.settings.year}.ics`, buildICS(ev), 'text/calendar'); toast('Calendar file downloaded'); };

/* ---------- print ---------- */
route('print', (w = 'tracker') => { const L = LD(), s = S.settings;
  const tabs = `<div class="chips noprint">${[['tracker', '40-day tracker'], ['promises', 'Promise card'], ['prayers', 'Prayer list']].map(([k, l]) => `<a class="chip ${w === k ? 'on' : ''}" href="#/print/${k}">${l}</a>`).join('')}<button class="btn sm primary" data-act="doPrint">${ic('print', 14)} Print</button></div>`;
  let body = '';
  if (w === 'tracker') body = `<div class="psheet land"><div class="ptitle">Lent ${s.year} <span>forty days</span></div><div class="ptrk">${L.map(x => `<div class="pd ${x.sun ? 'sun' : ''}"><b>${x.n || (x.sun ? '☀' : '✝')}</b><small>${fmtDate(x.d, { month: 'short', day: 'numeric' })}</small>${S.promises.slice(0, 5).map(p => `<i class="${DR(x.d).k[p.id] === 1 ? 'k' : ''}" title="${esc(p.t)}"></i>`).join('')}</div>`).join('')}</div>
    <div class="small" style="margin-top:12px">${S.promises.slice(0, 5).map((p, i) => `<span style="margin-right:14px">${'①②③④⑤'[i]} ${esc(p.e)} ${esc(p.t)}</span>`).join('')}</div></div>`;
  if (w === 'promises') body = `<div class="psheet"><div class="ptitle">My Lenten promises <span>${esc(s.name)}</span></div>${['up', 'take', 'give'].map(k => `<h3 style="margin:18px 0 6px">${KIND[k][2]} I will ${KIND[k][0].toLowerCase()}</h3>${S.promises.filter(p => p.kind === k).map(p => `<div class="line" style="height:auto;padding:6px 0">${esc(p.e)} ${esc(p.t)}</div>`).join('') || '<span class="line"></span><span class="line"></span>'}`).join('')}<div style="margin-top:auto;padding-top:30px;font-style:italic">“${esc(VERSES[0][0])}” ${VERSES[0][1]}</div></div>`;
  if (w === 'prayers') body = `<div class="psheet"><div class="ptitle">Prayer list <span>Lent ${s.year}</span></div><table class="ptbl"><thead><tr><th>Request</th><th>For</th><th>Since</th><th>Answered</th></tr></thead><tbody>${S.prayers.map(p => `<tr><td>${esc(p.t)}</td><td>${esc(p.who || p.cat)}</td><td>${fmtDate(p.d)}</td><td>${p.ans ? '✓ ' + (p.ansD ? fmtDate(p.ansD) : '') : ''}</td></tr>`).join('')}${[...Array(Math.max(4, 12 - S.prayers.length))].map(() => '<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>').join('')}</tbody></table></div>`;
  return `${pageHead('Print', 'Printable pages from your planner')}${tabs}<div class="pwrap">${body}</div>`; });

/* ---------- settings ---------- */
route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack"><div class="card"><h3>✝️ Your Lent</h3>
    <label class="f">Name</label><input type="text" data-in="set" data-k="name" data-fid="sname" value="${esc(s.name)}">
    <label class="f">Tradition</label><select data-change="trad">${TRADITIONS.map(([k, l]) => `<option value="${k}" ${k === s.tradition ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <div class="two"><div><label class="f">Year</label><select data-change="year">${[2027, 2028, 2029, 2030].map(y => `<option ${y === s.year ? 'selected' : ''}>${y}</option>`).join('')}</select></div><div><label class="f">Currency</label><select data-change="set" data-k="currency">${CURRENCIES.map(c => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
    <div class="small muted" style="margin-top:8px">${namedDay(lentStart()) || 'Lent begins'} ${longDate(lentStart())} · Easter ${longDate(easter())}</div>
    <label class="f">Easter date override</label><input type="date" data-change="easterOv" value="${s.easterOverride || ''}"><div class="small muted">Leave empty to use the ${isOrth() ? 'Orthodox' : 'Western'} date.</div>
    <label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="fastNotes" ${s.fastNotes ? 'checked' : ''}> Show fasting days for my tradition</label></div>
    ${syncCard()}${lookCard()}</div><div class="stack">${backupCard()}<div class="card"><h3>📤 Export</h3><div class="row"><button class="btn" data-act="csvAll">Daily log CSV</button><button class="btn" data-act="icsAll">Calendar (.ics)</button><button class="btn" data-act="almsCSV">Alms CSV</button></div></div>${installCard()}</div></div>`; });
CHANGE.trad = el => { S.settings.tradition = el.value; save(); toast('Lent ' + S.settings.year + ': ' + longDate(lentStart()) + ' to Easter ' + fmtDate(easter(), { month: 'long', day: 'numeric' })); };
CHANGE.year = el => { S.settings.year = +el.value; S.settings.easterOverride = ''; save(); };
CHANGE.easterOv = el => { S.settings.easterOverride = el.value; save(); };
ACT.csvAll = () => exportCSV(`lent-${S.settings.year}-daily-log.csv`, [['Date', 'Day', 'Prayer', 'Fasting', 'Almsgiving', 'Read', ...S.promises.map(p => p.t), 'Mood'], ...LD().map(x => { const r = DR(x.d); return [x.d, x.n || namedDay(x.d), r.pray ? 1 : '', r.fast ? 1 : '', r.alms ? 1 : '', r.read ? 1 : '', ...S.promises.map(p => r.k[p.id] === 1 ? 'kept' : r.k[p.id] === 2 ? 'slipped' : ''), r.mood || '']; })]);

/* ---------- guide ---------- */
const GUIDE = [['Today', 'Open the app each day. Tap Kept or Slipped for each give-up, tick your take-ups, and read the passage.'], ['Promises', 'Pick what you will give up (fasting), take up (prayer) and give (almsgiving). Give a give-up a daily cost and the app adds up what you save.'],
  ['40-day tracker', 'Every day of Lent as a circle that fills as you keep your promises. Sundays and Holy Week are marked.'], ['Reading plan', 'One short Scripture passage a day from Ash Wednesday to Easter. Read it in your own Bible or app.'],
  ['Almsgiving', 'Log gifts, set a goal, and give what your fast saved with one tap.'], ['Prayer list', 'Keep requests, tap Prayed, and mark them answered. Answered prayers stay as a record of God’s faithfulness.'],
  ['Stations & Holy Week', 'Pray the 14 Stations of the Cross, and follow a checklist for each day of Holy Week plus your Easter prep.'], ['40 bags', 'The classic Lent declutter challenge: one area of your home a day.'],
  ['Traditions', 'Catholic, Protestant, Anglican and Orthodox calendars. Orthodox uses Great Lent from Clean Monday to Orthodox Easter.'], ['Sync & backup', 'Sign in on each device with the same account. Download a backup from Settings any time.']];
route('help', () => guidePage('How to use your Lent planner', GUIDE));
const TOUR = [['✝️', 'Welcome to Forty Days', 'A calm companion from Ash Wednesday to Easter.'], ['🌿', 'Make your promises', 'Give up, take up, give. Tap Kept or Slipped each day.'], ['📖', 'Read a little each day', 'One short passage and one reflection question.'], ['🤍', 'Give what you save', 'Your fast adds up into your almsgiving.'], ['🌅', 'Easter is coming', 'Watch the days fill in on your 40-day tracker.']];
ACT.tour = () => tourModal(TOUR);

/* ---------- onboarding ---------- */
let OB = { step: 0, picks: {} };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center">${DOVE.replace('width="38" height="38"', 'width="84" height="84"')}</div><div class="kicker center">a Lent ${s.year} planner</div><h1 class="page-title center" style="font-size:48px">Forty Days</h1><p class="sub center">Prayer, fasting and almsgiving, one gentle day at a time.</p>
    <label class="f">Your name</label><input type="text" id="ob-name" value="${esc(s.name)}" placeholder="Grace">
    <label class="f">Tradition</label><select id="ob-trad">${TRADITIONS.map(([k, l]) => `<option value="${k}" ${k === s.tradition ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <label class="f">Currency</label><select id="ob-cur">${CURRENCIES.map(c => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select>${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="obh">Your Lenten promises</h2><p class="sub">Pick one or two from each. You can change them any time.</p>${['up', 'take', 'give'].map(k => `<div class="sech small">${KIND[k][2]} ${KIND[k][0]}</div><div class="libchips">${LIB[k].map(([e, t]) => `<button class="chip ${OB.picks[k + '|' + t] ? 'on' : ''}" data-act="obPick" data-n="${esc(k + '|' + t)}">${e} ${esc(t)}</button>`).join('')}</div>`).join('')}`;
  if (st === 2) body = `<h2 class="obh">Pick your look</h2>${themePicker(s.theme)}<div class="small muted" style="margin-top:12px">Lent ${s.year}: ${longDate(lentStart())} to Easter ${longDate(easter())}.</div>`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 2 ? 'obNext' : 'obDone'}">${st < 2 ? 'Next' : 'Begin'}</button></div></div>`;
}
function obGrab() { const s = S.settings; if ($('#ob-name')) { s.name = $('#ob-name').value.trim(); s.tradition = $('#ob-trad').value; s.currency = $('#ob-cur').value; } }
ACT.obPick = el => { OB.picks[el.dataset.n] = OB.picks[el.dataset.n] ? 0 : 1; el.classList.toggle('on'); };
ACT.obNext = () => { obGrab(); OB.step++; renderOnboarding(); };
ACT.obBack = () => { obGrab(); OB.step--; renderOnboarding(); };
ACT.obDone = () => { obGrab(); for (const key in OB.picks) { if (!OB.picks[key]) continue; const [k, t] = key.split('|'); const it = LIB[k].find(x => x[1] === t); if (it && !S.promises.some(p => p.t === t)) S.promises.push({ id: 'p' + uid(), kind: k, t, e: it[0], cost: it[2] || 0 }); }
  S.onboarded = true; S.settings.lastOpen = today(); OB = { step: 0, picks: {} }; save(false); go('/home'); render(); setTimeout(() => tourModal(TOUR), 300); };
