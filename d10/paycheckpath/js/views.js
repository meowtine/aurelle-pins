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
/* ===== Paycheck Path views ===== */
const UI = { spendCat: '' };
const ck = c => `<span class="ckchip" style="--c:${c.color}">${fmtDate(c.date)}</span>`;
const kenc = k => encodeURIComponent(k);
const step = (n, color, icon, title, amt, body = '', extra = '') => `<div class="pstep" style="--c:${color}"><div class="pnode">${n}</div><div class="ppill"><div class="pphead"><div><b class="ptl">${n}. ${title}</b>${extra}</div><b class="pamt">${amt}</b></div>${body}</div><span class="picon">${icon}</span></div>`;
function timeline(P, { compact = false } = {}) {
  const c = P.c, mv = S.moved[c.key] || {};
  const bills = P.B.length ? P.B.map(o => `<label class="row brow ${o.paid ? 'paid' : ''}"><input type="checkbox" data-change="paid" data-k="${o.key}" ${o.paid ? 'checked' : ''}><span class="t">${BC(o.b.cat)[2]} ${esc(o.b.name)} <small class="muted">due ${fmtDate(o.date)}${o.b.autopay ? ' · autopay' : ''}</small></span><b>${money(o.amt)}</b></label>`).join('') : '<div class="small muted">No bills due before the next paycheck 🎉</div>';
  const funds = P.F.length ? P.F.map(x => `<div class="row brow ${x.moved ? 'paid' : ''}"><span class="t">${x.f.emoji} ${esc(x.f.name)}</span><b>${money(x.amt)}</b>${x.moved ? '<span class="pill">moved ✓</span>' : `<button class="btn sm" data-act="moveFund" data-k="${kenc(c.key)}" data-id="${x.f.id}">Moved it</button>`}</div>`).join('') : '<div class="small muted">No sinking funds yet. <a href="#/funds">Add one</a></div>';
  return `<div class="ptimeline">
    ${step(1, '#a8dcdc', '💵', 'Paycheck in', money(c.amt), `<div class="small">${esc(c.name)} · ${longDate(c.date)}</div>${c.date <= today() ? (c.got ? '<span class="pill ok">arrived ✓</span>' : `<button class="btn sm" data-act="gotPaid" data-k="${kenc(c.key)}">It arrived</button> <button class="btn sm ghost" data-act="editAmt" data-k="${kenc(c.key)}">Different amount</button>`) : '<span class="small muted">coming</span>'}`)}
    ${step(2, '#f6e3a1', '🧾', 'Bills from this paycheck', money(P.bills), compact ? `<div class="small">${P.B.filter(o => o.paid).length} of ${P.B.length} paid</div>` : bills)}
    ${step(3, '#d5c2ee', '🐷', 'Pay yourself first', money(P.save), `<div class="small">${S.settings.savePct}% straight to savings / one-paycheck-ahead</div>${P.saveMoved ? '<span class="pill ok">moved ✓</span>' : `<button class="btn sm" data-act="moveSave" data-k="${kenc(c.key)}">Moved it</button>`}`)}
    ${step(4, '#f7c3d2', '🫙', 'Sinking funds', money(P.funds), compact ? `<div class="small">${P.F.length} funds</div>` : funds)}
    ${step(5, '#c3dcf3', '🛍️', 'Spending money', money(P.spending), `<div class="pbar"><i style="width:${clamp(pct(P.spent, Math.max(1, P.spending)), 0, 100)}%"></i></div><div class="small">${money(P.spent)} spent · <b class="${P.left < 0 ? 'bad' : ''}">${money(P.left)} left</b> · about ${money(P.perDay)} a day</div>`)}
  </div>`;
}
/* ---------- home ---------- */
route('home', () => {
  const c = currentCheck(); if (!c) return `${pageHead('Add your paycheck')}<div class="card"><p>Tell Paycheck Path when you get paid and everything else falls into place.</p><a class="btn primary" href="#/income">Add income</a></div>`;
  const P = planFor(c), s = S.settings, B = bonusMonths()[0], W = S.wait.filter(waitReady);
  const soon = upcomingChecks(3)[1];
  return `<div class="hello"><div><div class="kicker">${greeting()}${s.name ? ', ' + esc(s.name) : ''}</div><h1 class="page-title">Paycheck to paycheck,<br>step by step.</h1></div>
    <div class="row noprint"><a class="btn" href="#/calendar">${ic('cal', 15)} Bill calendar</a><button class="btn primary" data-act="newSpend">${ic('plus', 15)} Spend</button></div></div>
  ${c.date === today() && !c.got ? `<div class="card payday">🎉 <b>It’s payday!</b> Did ${money(c.amt)} arrive? <button class="btn sm primary" data-act="gotPaid" data-k="${kenc(c.key)}">Yes</button><button class="btn sm" data-act="editAmt" data-k="${kenc(c.key)}">Different amount</button></div>` : ''}
  <div class="grid home-grid"><div class="stack">
    <div class="card safe ${P.safeToday < 0 ? 'neg' : ''}"><div class="lbl">Safe to spend today</div><div class="safenum">${money(Math.max(0, P.safeToday))}</div>
      <div class="sub">${P.safeToday < 0 ? `Today is ${money(-P.safeToday)} over. That’s okay, tomorrow’s number adjusts. ` : ''}${money(P.left)} left until payday · ${plural(P.daysLeft, 'day')} to go</div>
      <form class="quick" data-form="quick"><input type="number" name="amt" step="0.01" min="0" inputmode="decimal" placeholder="${curSym()}0.00" data-fid="qamt"><div class="qcats">${SCATS.slice(0, 8).map(([k, l, e]) => `<button type="submit" name="cat" value="${k}" title="${l}" data-cat="${k}">${e}<small>${l.split(' ')[0]}</small></button>`).join('')}</div></form>
      <div class="small muted">Type the amount, tap what it was for. Done.</div></div>
    <div class="card"><div class="spread"><h3>This paycheck</h3><a class="btn sm" href="#/pay/${kenc(c.key)}">Details</a></div><div class="small muted" style="margin-bottom:10px">${longDate(c.date)} → ${longDate(c.end)}</div>${timeline(P)}</div>
  </div><div class="stack">
    <div class="card center next"><div class="lbl">Next payday</div><div class="bignum">${daysBetween(today(), c.next)}</div><div class="small">${plural(daysBetween(today(), c.next), 'day').replace(/^\d+ /, '')} · ${longDate(c.next)}</div>${soon ? `<div class="small muted" style="margin-top:6px">${esc(soon.name)} · ${money(soon.amt)}</div>` : ''}</div>
    ${B ? `<div class="card bonus"><b>✨ Bonus paycheck in ${monthName(B.m)}!</b><div class="small">${esc(B.inc.name)} pays ${B.inc.freq === 'weekly' ? '5' : '3'} times that month. Your bills are already covered by the others, so this one is free money: buffer, debt, or a treat.</div></div>` : ''}
    <a class="card linkcard" href="#/ahead"><div class="spread"><h3>🛟 One paycheck ahead</h3><b>${pct(S.buffer, bufferGoal())}%</b></div><div class="pbar"><i style="width:${clamp(pct(S.buffer, bufferGoal()), 0, 100)}%"></i></div><div class="small muted">${money(S.buffer)} of ${money(bufferGoal())}</div></a>
    <a class="card linkcard" href="#/wait"><div class="spread"><h3>⏳ Cool-off cart</h3><span class="pill">${S.wait.filter(w => w.state === 'wait').length}</span></div><div class="small">${W.length ? `<b>${W.length} ready to decide.</b> Still want ${esc(W[0].name)}?` : 'Want something? Park it here first.'}</div><div class="small muted">Saved by waiting: ${money(savedByWaiting())}</div></a>
    <a class="card linkcard" href="#/tax"><div class="spread"><h3>🌀 ADHD tax</h3><b>${money(taxTotal(30))}</b></div><div class="small muted">last 30 days · late fees, forgotten subscriptions, rush shipping…</div></a>
  </div></div>`;
});
document.addEventListener('click', e => { const b = e.target.closest('.qcats button'); if (b) UI.spendCat = b.dataset.cat; }, true);
function addSpend(amount, cat, note, d = today()) { S.spends.push({ id: 's' + uid(), d, amount: r2(amount), cat, note }); save(); const P = planFor(currentCheck()); toast(`${SC(cat)[2]} ${money(amount)} saved · ${money(Math.max(0, P.safeToday))} safe today`); }
FORMS.quick = (f) => { const a = num(f.amt.value); if (!a) { toast('Type the amount first'); return; } addSpend(a, UI.spendCat || 'other', ''); UI.spendCat = ''; };
function spendForm(s, isNew) { formModal(isNew ? 'New spend' : 'Edit spend', [{ name: 'amount', label: 'Amount', type: 'number', step: '0.01', value: s.amount, required: true, half: true }, { name: 'd', label: 'Date', type: 'date', value: s.d, half: true }, { name: 'cat', label: 'Category', type: 'select', value: s.cat, options: SCATS.map(([k, l, e]) => [k, e + ' ' + l]) }, { name: 'note', label: 'Note', value: s.note, placeholder: 'optional' }],
  d => { if (!num(d.amount)) return false; Object.assign(s, { amount: r2(d.amount), d: d.d || today(), cat: d.cat, note: d.note }); if (isNew) S.spends.push(s); save(); }, isNew ? {} : { del: () => { S.spends = S.spends.filter(x => x !== s); save(); } }); }
ACT.newSpend = () => spendForm({ id: 's' + uid(), d: today(), amount: '', cat: 'groceries', note: '' }, true);
ACT.editSpend = el => spendForm(S.spends.find(s => s.id === el.dataset.id), false);
CHANGE.paid = el => { if (el.checked) S.paid[el.dataset.k] = today(); else delete S.paid[el.dataset.k]; save(); if (el.checked) toast('Paid ✓ One less thing.'); };
const KC = el => decodeURIComponent(el.dataset.k);
ACT.gotPaid = el => { const k = KC(el); S.checks[k] = Object.assign({}, S.checks[k], { got: true }); save(); confetti(); toast('Payday! Now walk the path: bills, savings, funds, spending. 💸'); };
ACT.editAmt = el => { const k = KC(el), c = CHK(k); formModal('How much arrived?', [{ name: 'amt', label: 'Amount', type: 'number', step: '0.01', value: c.amt, required: true }], d => { S.checks[k] = { amt: r2(d.amt), got: true }; save(); }); };
ACT.moveSave = el => { const k = KC(el), P = planFor(CHK(k)); S.moved[k] = Object.assign({}, S.moved[k], { save: P.save }); S.buffer = r2(S.buffer + P.save); save(); toast(`${money(P.save)} moved to savings ✓`); };
ACT.moveFund = el => { const k = KC(el), f = FUND(el.dataset.id), P = planFor(CHK(k)); const x = P.F.find(z => z.f === f); S.moved[k] = Object.assign({}, S.moved[k], { ['f_' + f.id]: x.amt }); f.saved = r2(num(f.saved) + x.amt); save(); toast(`${money(x.amt)} into ${f.name} ✓`); if (num(f.saved) >= num(f.target)) confetti(); };
/* ---------- paychecks ---------- */
route('checks', () => { const U = upcomingChecks(8);
  return `${pageHead('Paychecks', 'Every bill gets paid from the paycheck right before it is due. Tap one to see its plan.', `<a class="btn" href="#/income">${ic('money', 15)} Income</a>`)}
  <div class="ptimeline big">${U.map((c, i) => { const P = planFor(c); return `<a class="pstep linkstep" style="--c:${c.color}" href="#/pay/${kenc(c.key)}"><div class="pnode">${i + 1}</div><div class="ppill"><div class="pphead"><div><b class="ptl">${i === 0 ? 'NOW · ' : ''}${fmtDate(c.date, { weekday: 'short', month: 'short', day: 'numeric' })}</b><div class="small">${esc(c.name)} · ${money(c.amt)}${c.extra ? ' · one-off' : ''}</div></div><b class="pamt">${money(P.spending)}<small>spending money</small></b></div>
    <div class="cksum"><span>🧾 ${plural(P.B.length, "bill")} · ${money(P.bills)}</span><span>🐷 ${money(P.save)}</span><span>🫙 ${money(P.funds)}</span>${P.spending < 0 ? '<span class="bad">⚠️ short — move a bill to another paycheck</span>' : ''}</div></div></a>`; }).join('')}</div>`; });
route('pay', key => { const c = CHK(decodeURIComponent(key || '')); if (!c) return emptyMsg('Paycheck not found');
  const P = planFor(c), L = CHECKS(), near = L.slice(Math.max(0, c.n - 2), c.n + 4);
  return `${pageHead(`Paycheck · ${fmtDate(c.date, { month: 'long', day: 'numeric' })}`, `${esc(c.name)} · covers ${fmtDate(c.date)} to ${fmtDate(c.end)}`, `<button class="btn" data-act="editAmt" data-k="${kenc(c.key)}">Edit amount</button>`)}
  <div class="grid g2 top-start"><div class="card">${timeline(P)}</div><div class="stack">
    <div class="card"><h3>🧾 Move bills between paychecks</h3><p class="small muted">Too tight? Move a bill to the paycheck before. Due dates stay the same.</p>${P.B.map(o => `<div class="lrow"><span class="t">${esc(o.b.name)} <small class="muted">${money(o.amt)} · due ${fmtDate(o.date)}</small></span><select data-change="moveBill" data-k="${o.key}" style="max-width:150px">${near.map(x => `<option value="${x.key}" ${x.key === c.key ? 'selected' : ''} ${x.date > o.date ? 'disabled' : ''}>${fmtDate(x.date)}${x.date > o.date ? ' (too late)' : ''}</option>`).join('')}</select></div>`).join('') || emptyMsg('No bills here.')}</div>
    <div class="card"><h3>🛍️ Spending this paycheck</h3>${P.SP.slice().reverse().map(s => `<div class="lrow clickrow" data-act="editSpend" data-id="${s.id}"><span>${SC(s.cat)[2]}</span><span class="t">${esc(s.note || SC(s.cat)[1])} <small class="muted">${fmtDate(s.d)}</small></span><b>${money(s.amount)}</b></div>`).join('') || emptyMsg('Nothing spent yet.')}</div></div></div>`; });
CHANGE.moveBill = el => { S.assign[el.dataset.k] = el.value; save(); toast('Bill moved ✓'); };
/* ---------- bill calendar ---------- */
route('calendar', (k = thisMonth()) => { const y = +k.slice(0, 4), m = +k.slice(5) - 1, first = `${k}-01`, last = `${k}-${pad(lastDayOf(y, m))}`;
  const O = occs(first, last), C = CHECKS().filter(c => c.date >= first && c.date <= last), ws = S.settings.weekStart;
  const lead = (new Date(y, m, 1).getDay() - ws + 7) % 7; const cells = [...Array(lead).fill(''), ...[...Array(lastDayOf(y, m))].map((_, i) => `${k}-${pad(i + 1)}`)];
  const covering = CHECKS().filter(c => c.end >= first && c.date <= last);
  return `${pageHead('Bill calendar', 'Each pay period has its own color. Bills wear the color of the paycheck that pays them.', `<a class="btn" href="#/calendar/${addYM(k, -1)}">${ic('left', 15)}</a><b class="mname">${monthName(k)}</b><a class="btn" href="#/calendar/${addYM(k, 1)}">${ic('right', 15)}</a>`)}
  <div class="legend">${covering.map(c => `<span class="ckchip" style="--c:${c.color}">💵 ${fmtDate(c.date)} · ${esc(c.name)}</span>`).join('')}</div>
  <div class="cal"><div class="calhead">${[...Array(7)].map((_, i) => `<div>${DOW[(i + ws) % 7]}</div>`).join('')}</div><div class="calgrid">${cells.map(d => { if (!d) return '<div class="cday empty"></div>'; const pc = checkOf(d); const pays = C.filter(c => c.date === d), bs = O.filter(o => o.date === d);
    return `<div class="cday ${d === today() ? 'today' : ''}" style="--c:${pc ? pc.color : 'transparent'}"><span class="dn">${+d.slice(8)}</span>${pays.map(c => `<a class="cpay" href="#/pay/${kenc(c.key)}">💵 ${money0(c.amt)}</a>`).join('')}${bs.map(o => { const pcol = (CHK(o.check) || {}).color || '#eee'; return `<div class="cbill ${o.paid ? 'paid' : ''}" style="--b:${pcol}" title="${esc(o.b.name)} · paid from ${o.check ? fmtDate(CHK(o.check).date) : '?'}">${esc(o.b.name)} <b>${money0(o.amt)}</b></div>`; }).join('')}</div>`; }).join('')}</div></div>`; });
/* ---------- bills ---------- */
route('bills', () => { const mb = monthlyBills(), mi = monthlyIncome(); const B = S.bills.slice().sort((a, b) => (a.freq === 'monthly' ? 0 : 1) - (b.freq === 'monthly' ? 0 : 1) || (a.due === 'last' ? 32 : +a.due) - (b.due === 'last' ? 32 : +b.due));
  return `${pageHead('Bills', `${S.bills.length} bills · about ${money(mb)} a month · ${pct(mb, mi)}% of your income`, `<button class="btn primary" data-act="newBill">${ic('plus', 15)} Bill</button>`)}
  <div class="card"><div class="tblwrap"><table class="tbl"><tr><th>Bill</th><th>Due</th><th>How often</th><th>Next paid from</th><th class="n">Amount</th></tr>${B.map(b => { const o = occs(today(), shift(today(), 400)).find(x => x.bill === b.id); const c = o && CHK(o.check);
    return `<tr class="clickrow" data-act="editBill" data-id="${b.id}"><td>${BC(b.cat)[2]} <b>${esc(b.name)}</b>${b.autopay ? ' <span class="tag">autopay</span>' : ''}</td><td>${b.freq === 'once' ? fmtDate(b.date) : b.due === 'last' ? 'last day' : ordinal(b.due)}${b.freq === 'yearly' || b.freq === 'quarterly' ? ' · ' + MON[(+b.month || 1) - 1] : ''}</td><td>${(BFREQ.find(f => f[0] === b.freq) || [])[1]}</td><td>${c ? ck(c) : '—'}</td><td class="n">${money(b.amount)}</td></tr>`; }).join('') || `<tr><td colspan="5">${emptyMsg('No bills yet.')}</td></tr>`}</table></div></div>`; });
const ordinal = n => { n = +n; const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
function billForm(b, isNew) { formModal(isNew ? 'New bill' : 'Edit bill', [{ name: 'name', label: 'Name', value: b.name, required: true }, { name: 'amount', label: 'Amount', type: 'number', step: '0.01', value: b.amount, required: true, half: true }, { name: 'cat', label: 'Type', type: 'select', value: b.cat, options: BCATS.map(([k, l, e]) => [k, e + ' ' + l]), half: true },
  { name: 'freq', label: 'How often', type: 'select', value: b.freq, options: BFREQ, half: true }, { name: 'due', label: 'Due day of month', type: 'select', value: b.due, options: [...[...Array(31)].map((_, i) => [i + 1, ordinal(i + 1)]), ['last', 'Last day']], half: true },
  { name: 'month', label: 'Month (yearly / every 3 months)', type: 'select', value: b.month, options: MONTHS.map((m, i) => [i + 1, m]), half: true }, { name: 'date', label: 'Date (just once)', type: 'date', value: b.date, half: true }, { name: 'autopay', label: 'It’s on autopay', type: 'checkbox', value: b.autopay }],
  d => { if (!d.name || !num(d.amount)) return false; if (d.freq === 'once' && !d.date) { toast('Pick the date'); return false; } Object.assign(b, { name: d.name, amount: r2(d.amount), cat: d.cat, freq: d.freq, due: d.due === 'last' ? 'last' : +d.due, month: +d.month, date: d.date, autopay: d.autopay }); if (isNew) S.bills.push(b); save(); },
  isNew ? {} : { del: () => { S.bills = S.bills.filter(x => x !== b); save(); } }); }
ACT.newBill = () => billForm({ id: 'b' + uid(), name: '', amount: '', cat: 'other', freq: 'monthly', due: 1, month: 1, date: '', autopay: false }, true);
ACT.editBill = el => billForm(BILL(el.dataset.id), false);
/* ---------- income ---------- */
route('income', () => `${pageHead('Income', `About ${money(monthlyIncome())} a month`, `<button class="btn" data-act="newExtra">${ic('plus', 15)} One-off paycheck</button><button class="btn primary" data-act="newIncome">${ic('plus', 15)} Income</button>`)}
  <div class="grid g2 top-start">${S.incomes.map(i => `<div class="card"><div class="spread"><h3>💵 ${esc(i.name)}</h3><button class="btn sm" data-act="editIncome" data-id="${i.id}">Edit</button></div><div class="stat"><b class="sm">${money(i.amount)}</b><span class="lbl">${(FREQS.find(f => f[0] === i.freq) || [])[1]}</span></div>
    <div class="small muted" style="margin-top:10px">Next paydays</div><div class="row" style="margin-top:4px">${CHECKS().filter(c => c.inc === i.id && c.date >= today()).slice(0, 6).map(ck).join('') || '<span class="small muted">none</span>'}</div></div>`).join('')}
  ${S.extras.length ? `<div class="card"><h3>✨ One-off paychecks</h3>${S.extras.map(x => `<div class="lrow clickrow" data-act="editExtra" data-id="${x.id}"><span class="t">${esc(x.name)} <small class="muted">${fmtDate(x.date)}</small></span><b>${money(x.amount)}</b></div>`).join('')}</div>` : ''}</div>`);
function incomeForm(i, isNew) { formModal(isNew ? 'New income' : 'Edit income', [{ name: 'name', label: 'Name', value: i.name, required: true, placeholder: 'Paycheck' }, { name: 'amount', label: 'Usual amount (after tax)', type: 'number', step: '0.01', value: i.amount, required: true, half: true }, { name: 'freq', label: 'How often', type: 'select', value: i.freq, options: FREQS, half: true },
  { name: 'anchor', label: 'A recent or next payday (weekly / every 2 weeks)', type: 'date', value: i.anchor }, { name: 'd1', label: 'Payday (monthly / first of twice)', type: 'select', value: i.d1, options: [...[...Array(31)].map((_, k) => [k + 1, ordinal(k + 1)]), ['last', 'Last day']], half: true }, { name: 'd2', label: 'Second payday (twice a month)', type: 'select', value: i.d2, options: [...[...Array(31)].map((_, k) => [k + 1, ordinal(k + 1)]), ['last', 'Last day']], half: true }],
  d => { if ((d.freq === 'weekly' || d.freq === 'biweekly') && !d.anchor) { toast('Pick a payday date'); return false; } Object.assign(i, { name: d.name, amount: r2(d.amount), freq: d.freq, anchor: d.anchor, d1: d.d1 === 'last' ? 'last' : +d.d1, d2: d.d2 === 'last' ? 'last' : +d.d2 }); if (isNew) S.incomes.push(i); save(); },
  isNew || S.incomes.length > 1 ? (isNew ? {} : { del: () => { S.incomes = S.incomes.filter(x => x !== i); save(); } }) : {}); }
ACT.newIncome = () => incomeForm({ id: 'i' + uid(), name: '', amount: '', freq: 'biweekly', anchor: today(), d1: 1, d2: 15 }, true);
ACT.editIncome = el => incomeForm(INC(el.dataset.id), false);
function extraForm(x, isNew) { formModal(isNew ? 'One-off paycheck' : 'Edit paycheck', [{ name: 'name', label: 'Name', value: x.name, required: true, placeholder: 'Side gig, tax refund…' }, { name: 'amount', label: 'Amount', type: 'number', step: '0.01', value: x.amount, required: true, half: true }, { name: 'date', label: 'Date', type: 'date', value: x.date, required: true, half: true }],
  d => { Object.assign(x, { name: d.name, amount: r2(d.amount), date: d.date }); if (isNew) S.extras.push(x); save(); }, isNew ? {} : { del: () => { S.extras = S.extras.filter(z => z !== x); save(); } }); }
ACT.newExtra = () => extraForm({ id: 'e' + uid(), name: '', amount: '', date: today() }, true);
ACT.editExtra = el => extraForm(S.extras.find(x => x.id === el.dataset.id), false);
