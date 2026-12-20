/* ================= Dopamine Diner: history, printable menu, settings, guide, onboarding ================= */
'use strict';
let HR = 7;
route('history', () => { const from = shift(today(), -(HR - 1)), L = S.log.filter(l => l.d >= from), days = [...Array(HR)].map((_, i) => shift(from, i));
  const top = Object.entries(L.reduce((a, l) => (a[l.t] = (a[l.t] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const best = Object.values(L.filter(l => l.after && l.before).reduce((a, l) => { (a[l.t] = a[l.t] || { t: l.t, e: l.e, n: 0, s: 0 }); a[l.t].n++; a[l.t].s += l.after - l.before; return a; }, {})).map(x => ({ ...x, avg: x.s / x.n })).sort((a, b) => b.avg - a.avg).slice(0, 5);
  const max = Math.max(1, ...days.map(d => S.log.filter(l => l.d === d).length));
  return `${pageHead('History', `${plural(L.length, 'order')} in the last ${HR} days`, `<button class="btn" data-act="hCSV">${ic('download', 15)} CSV</button>`)}
  <div class="chips">${[[7, '7 days'], [30, '30 days'], [90, '90 days']].map(([v, l]) => `<button class="chip ${HR === v ? 'on' : ''}" data-act="hr" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="grid g4 statgrid">${[['Orders', L.length], ['Streak', streak() + ' 🔥'], ['Avg mood lift', (lift(L) >= 0 ? '+' : '') + lift(L).toFixed(1)], ['Minutes of joy', sum(L.map(l => Math.min(num(l.min), 240)))]].map(([l, v]) => `<div class="card stat"><span class="lbl">${l}</span><b>${v}</b></div>`).join('')}</div>
  <div class="card" style="margin-top:16px"><h3>📊 Orders per day</h3><div class="bars">${days.map(d => { const n = S.log.filter(l => l.d === d).length; return `<div class="bar" title="${fmtDate(d)}: ${n}"><i style="height:${n / max * 100}%"></i><small>${HR <= 7 ? DOW[parse(d).getDay()] : parse(d).getDate() === 1 || d === from ? fmtDate(d) : ''}</small></div>`; }).join('')}</div></div>
  <div class="grid g2 top-start" style="margin-top:16px"><div class="card"><h3>🏆 Most ordered</h3>${top.map(([t, n]) => { const l = L.find(x => x.t === t); return `<div class="kv"><span>${esc(l.e)} ${esc(t)}</span><b>${n}×</b></div>`; }).join('') || emptyMsg('Order something to see it here.')}</div>
    <div class="card"><h3>✨ Best mood boosters</h3>${best.map(x => `<div class="kv"><span>${esc(x.e)} ${esc(x.t)}</span><b>${x.avg >= 0 ? '+' : ''}${x.avg.toFixed(1)}</b></div>`).join('') || emptyMsg('Rate how you feel after an order to find your best boosters.')}</div></div>
  <div class="card" style="margin-top:16px"><h3>🧾 All orders</h3>${[...L].sort((a, b) => b.at - a.at).map(l => `<div class="lrow"><span class="orbb sm" style="--c:${SEC[l.sec][4]}">${esc(l.e)}</span><div class="t"><b>${esc(l.t)}</b><div class="small muted">${fmtDate(l.d, { weekday: 'short', month: 'short', day: 'numeric' })}${l.after ? ` · ${MOODS5[l.before] || ''} → ${MOODS5[l.after]}` : ''}${l.note ? ' · ' + esc(l.note) : ''}</div></div><button class="x" data-act="delLog" data-id="${l.id}" title="Delete">✕</button></div>`).join('') || emptyMsg('No orders yet.')}</div>`; });
ACT.hr = el => { HR = +el.dataset.v; render(); };
ACT.delLog = async el => { if (await confirmBox('Delete this order?', 'Delete')) { S.log = S.log.filter(l => l.id !== el.dataset.id); save(); } };
ACT.hCSV = () => exportCSV('dopamine-diner-orders.csv', [['Date', 'Time', 'Dish', 'Course', 'Minutes', 'Feeling', 'Mood before', 'Mood after', 'Note'], ...S.log.map(l => [l.d, new Date(l.at).toLocaleTimeString(), l.t, SEC[l.sec][1], l.min, l.feel || '', l.before || '', l.after || '', l.note || ''])]);

/* ---------- printable menu ---------- */
route('print', (style = 'classic') => `${pageHead('Printable menu', 'Stick it on the fridge or your desk')}
  <div class="chips noprint">${[['classic', 'Classic menu'], ['cards', 'Card style']].map(([k, l]) => `<a class="chip ${style === k ? 'on' : ''}" href="#/print/${k}">${l}</a>`).join('')}<button class="btn sm primary" data-act="doPrint">${ic('print', 14)} Print</button></div>
  <div class="pwrap"><div class="psheet pmenu ${style}"><div class="pmh"><div class="pms">${S.settings.name ? esc(S.settings.name) + '’s' : 'my'}</div><div class="pmt">dopamine menu</div></div>
  <div class="pmg">${SECS.map(([k, l, d, e]) => `<div class="pmsec"><h4>${l}</h4><div class="pmd">${d}</div>${S.items.filter(i => i.sec === k).map(i => `<div class="pmi"><span>${esc(i.t)}</span><i></i><em>${minTxt(i.min)}</em></div>`).join('') || '<div class="pmi"><span>&nbsp;</span></div>'}</div>`).join('')}</div></div></div>`);

/* ---------- settings ---------- */
route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack"><div class="card"><h3>🍽️ Your diner</h3><label class="f">Name</label><input type="text" data-in="set" data-k="name" data-fid="sname" value="${esc(s.name)}">
    <label class="f">Daily treat goal</label><select data-change="setn" data-k="dailyGoal">${[1, 2, 3, 4, 5, 6, 8].map(n => `<option ${num(s.dailyGoal) === n ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="sound" ${s.sound ? 'checked' : ''}> Chime when a timer ends</label></div>${syncCard()}${lookCard()}</div>
    <div class="stack">${backupCard()}<div class="card"><h3>📤 Export</h3><button class="btn" data-act="hCSV">Orders CSV</button><button class="btn" data-act="menuCSV">Menu CSV</button></div>${installCard()}</div></div>`; });
ACT.menuCSV = () => exportCSV('dopamine-menu.csv', [['Course', 'Dish', 'Minutes', 'Energy', 'Cost', 'Good for'], ...S.items.map(i => [SEC[i.sec][1], i.t, i.min, ENERGY[i.en], COST[i.cost], i.tags.join(' ')])]);

const GUIDE = [['What is a dopamine menu?', 'A list of small things that give you a healthy boost, sorted like a restaurant menu, so you don’t have to think when your brain is foggy.'], ['How are you feeling?', 'Tap a feeling on the Today page. Chef’s picks change to match your energy right now.'],
  ['Order a dish', 'Tap Order, rate how you feel, and start a timer. When it ends, rate how you feel after.'], ['Courses', 'Appetizers are quick hits, Entrées are bigger joys, Sides make boring tasks better, Desserts are tempting but easy to overdo, Specials are rare treats.'],
  ['Surprise me', 'Can’t choose? Spin and let the chef pick.'], ['History', 'See your streak, your most-ordered dishes and which ones lift your mood the most.'],
  ['Printable menu', 'Print your menu for the fridge or your desk.'], ['Sync & backup', 'Sign in with the same account on each device. Download a backup from Settings any time.']];
route('help', () => guidePage('How to use your dopamine menu', GUIDE));
const TOUR = [['🍽️', 'Welcome to Dopamine Diner', 'Your menu of feel-good things, ready when your brain needs a boost.'], ['🙂', 'How do you feel?', 'Tap a feeling and the chef suggests what fits.'], ['⏲️', 'Order and enjoy', 'Start a timer so a dessert doesn’t turn into three hours.'], ['✨', 'Learn what works', 'Rate your mood before and after. Your best boosters rise to the top.']];
ACT.tour = () => tourModal(TOUR);

/* ---------- onboarding ---------- */
let OB = { step: 0, picks: {} };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center">${LOGO.replace('width="38" height="38"', 'width="90" height="90"')}</div><div class="kicker center">welcome to</div><h1 class="page-title center" style="font-size:46px">Dopamine Diner</h1><p class="sub center">A menu of little joys for the days your brain needs a boost.</p><label class="f">Your name</label><input type="text" id="ob-name" value="${esc(s.name)}" placeholder="Maya">${onbSyncNote()}`;
  if (st >= 1 && st <= 3) { const groups = [['app'], ['ent', 'side'], ['des', 'spec']][st - 1];
    body = `<h2 class="obh">Build your menu</h2><p class="sub">Tap what makes you feel good. Add your own later.</p>${groups.map(k => `<div class="sech small">${SEC[k][3]} ${SEC[k][1]} <span class="muted">· ${SEC[k][2]}</span></div><div class="libchips">${LIB.filter(l => l[2] === k).map(l => `<button class="chip ${OB.picks[l[1]] ? 'on' : ''}" data-act="obPick" data-n="${esc(l[1])}">${l[0]} ${esc(l[1])}</button>`).join('')}</div>`).join('')}`; }
  if (st === 4) body = `<h2 class="obh">Pick your flavor</h2>${themePicker(s.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 4 ? 'obNext' : 'obDone'}">${st < 4 ? 'Next' : 'Open my diner'}</button></div></div>`;
}
ACT.obPick = el => { OB.picks[el.dataset.n] = OB.picks[el.dataset.n] ? 0 : 1; el.classList.toggle('on'); };
ACT.obNext = () => { if ($('#ob-name')) S.settings.name = $('#ob-name').value.trim(); OB.step++; renderOnboarding(); };
ACT.obBack = () => { OB.step--; renderOnboarding(); };
ACT.obDone = () => { for (const t in OB.picks) if (OB.picks[t] && !S.items.some(i => i.t === t)) { const l = LIB.find(x => x[1] === t); if (l) S.items.push(libItem(l)); }
  if (!S.items.length) [0, 1, 2, 15, 21, 30, 40, 48].forEach(i => S.items.push(libItem(LIB[i])));
  S.onboarded = true; S.settings.lastOpen = today(); OB = { step: 0, picks: {} }; save(false); go('/home'); render(); setTimeout(() => tourModal(TOUR), 300); };
