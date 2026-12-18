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

/* ================= Kitchen Table ================= */
const me = () => { const u = typeof SYNC !== 'undefined' && SYNC.user ? S.people.find(p => p.uid && p.uid === SYNC.user.uid) : null; return u || S.people.find(p => p.id === localStorage.getItem('kt_me')) || S.people[0] || newPerson('Me', 0); };
const validYM = k => /^\d{4}-\d{2}$/.test(k || '');
const monthNav = (base, k) => `<a class="btn" href="#/${base}/${addYM(k, -1)}" title="Previous month">${ic('left', 15)}</a><a class="btn ${k === thisMonth() ? 'primary' : ''}" href="#/${base}/${thisMonth()}">${MON[+k.slice(5) - 1]} ${k.slice(0, 4)}</a><a class="btn" href="#/${base}/${addYM(k, 1)}" title="Next month">${ic('right', 15)}</a>`;
const av = (p, s = 30) => `<span class="av" style="--c:${p.color};width:${s}px;height:${s}px;font-size:${s * .55}px" title="${esc(p.name)}">${p.emoji}</span>`;
const bar = (v, max, c = 'var(--m1)', over = false) => `<div class="pbar ${over ? 'over' : ''}"><i style="width:${max > 0 ? clamp(v / max * 100, 0, 100) : 0}%;background:${c}"></i></div>`;
const locked = t => S.settings.lockBefore && t.date <= S.settings.lockBefore;
function txRow(t) {
  const e = ENV(t.cat), p = P(t.who), lk = locked(t);
  const label = t.kind === 'in' ? '💰 Income' : t.kind === 'settle' ? `🤝 ${esc(p.name)} → ${esc(P(t.to).name)}` : `${e.emoji} ${esc(e.name)}`;
  return `<a class="lrow tx clickrow" href="#" data-act="editTx" data-id="${t.id}">${av(p, 30)}<span class="t"><b>${esc(t.note || (t.kind === 'in' ? 'Income' : e.name))}</b>${t.photo ? ' 🧾' : ''}${lk ? ' 🔒' : ''}<br><span class="small muted">${fmtDate(t.date, { weekday: 'short', month: 'short', day: 'numeric' })} · ${label}${t.kind === 'out' ? ` · ${t.split === 'mine' ? 'just ' + esc(p.name) : t.split === 'custom' ? 'custom split' : 'shared'}` : ''}</span></span><span class="amt ${t.kind}">${t.kind === 'in' ? '+' : t.kind === 'settle' ? '' : '−'}${money(t.amt)}</span></a>`;
}
/* ---------- HOME ---------- */
route('home', k => {
  k = validYM(k) ? k : thisMonth(); const inc = incomeIn(k), out = spentIn(k), plannedInc = incomeOf(), budgeted = sum(S.envs.map(e => num(e.budget)));
  const ow = whoOwes(), t = today(), soon = shift(t, 14);
  const up = [...S.bills.flatMap(b => [thisMonth(), addYM(thisMonth(), 1)].map(m => ({ d: billDue(b, m), t: `${b.emoji || '📄'} ${b.name}`, a: -num(b.amt), paid: billPaid(b, m) }))).filter(x => !x.paid),
    ...S.incomes.flatMap(i => paydays(i, t, soon).map(d => ({ d, t: `💰 ${P(i.who).name} payday`, a: num(i.amt) })))].filter(x => x.d >= t && x.d <= soon).sort((a, b) => a.d.localeCompare(b.d)).slice(0, 7);
  const envs = S.envs.map(e => ({ e, left: envLeft(e, k) })).sort((a, b) => a.left / (num(a.e.budget) || 1) - b.left / (num(b.e.budget) || 1)).slice(0, 5);
  const people = S.people.map(p => { const paid = sum(txsIn(k).filter(x => x.kind === 'out' && x.who === p.id).map(x => x.amt)); const share = sum(txsIn(k).map(x => sharesOf(x)[p.id] || 0)); const fl = funLeft(p, k);
    return `<div class="card pcard" style="--c:${p.color}"><div class="row">${av(p, 40)}<div><h3 style="margin:0">${esc(p.name)}</h3><div class="small muted">${money0(incomeOf(p.id))}/mo income · ${Math.round((pctMap()[p.id] || 0) * 100)}% of shared</div></div></div>
      <div class="kv"><span>Paid this month</span><b>${money(paid)}</b></div><div class="kv"><span>Their share</span><b>${money(share)}</b></div>
      <div class="kv"><span>Fun money left</span><b class="${fl < 0 ? 'bad' : ''}">${money(fl)}</b></div>${bar(num(p.fun) - fl, num(p.fun), p.color, fl < 0)}</div>`; }).join('');
  return `<div class="hello"><div><div class="kicker">${greeting()}, ${esc(me().name)}</div><h1 class="page-title">${esc(S.settings.household)}</h1><div class="sub">${monthName(k)} at the kitchen table</div></div><div class="row noprint">${monthNav('home', k)}<button class="btn primary" data-act="addTx">${ic('plus', 15)} Add spending</button></div></div>
  <div class="grid g4 statgrid"><div class="card stat"><span class="lbl">Money in</span><b>${money0(inc)}</b><span class="small muted">planned ${money0(plannedInc)}</span></div><div class="card stat"><span class="lbl">Spent</span><b>${money0(out)}</b><span class="small muted">of ${money0(budgeted)} budgeted</span></div>
   <div class="card stat"><span class="lbl">Left this month</span><b class="${inc - out < 0 ? 'bad' : 'ok'}">${money0(inc - out)}</b><span class="small muted">in minus out</span></div><div class="card stat"><span class="lbl">Saved so far</span><b>${money0(sum(S.goals.map(goalSaved)))}</b><span class="small muted">${plural(S.goals.length, 'goal')}</span></div></div>
  <div class="grid home-grid top-start" style="margin-top:16px"><div class="stack">
   <div class="card settle"><h3>🤝 Settle up</h3>${ow ? `<div class="owe">${av(P(ow.from), 44)}<div class="arrow"><b>${money(ow.amt)}</b><span>${esc(P(ow.from).name)} owes ${esc(P(ow.to).name)}</span></div>${av(P(ow.to), 44)}</div><div class="row" style="justify-content:center"><button class="btn primary" data-act="settleNow">Record settle-up</button><a class="btn" href="#/settle">See how</a></div>` : `<div class="center" style="padding:10px"><b class="ok">You’re all square ✓</b><div class="small muted">Nobody owes anybody right now.</div></div>`}</div>
   <div class="grid g2">${people}</div>
   <div class="card"><div class="spread"><h3 style="margin:0">🧾 Latest</h3><a class="btn sm" href="#/log/${k}">See all</a></div>${txsIn(k).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map(txRow).join('') || emptyMsg('No spending logged this month yet.')}</div></div>
  <div class="stack"><div class="card"><h3>📅 Next 2 weeks</h3>${up.map(x => `<div class="lrow"><span class="tag">${fmtDate(x.d, { month: 'short', day: 'numeric' })}</span><span class="t">${esc(x.t)}</span><b class="${x.a > 0 ? 'ok' : ''}">${x.a > 0 ? '+' : ''}${money0(x.a)}</b></div>`).join('') || emptyMsg('Nothing due.')}</div>
   <div class="card"><div class="spread"><h3 style="margin:0">✉️ Envelopes to watch</h3><a class="btn sm" href="#/budget/${k}">Budget</a></div>${envs.map(({ e, left }) => `<div style="margin-top:8px"><div class="spread small"><span>${e.emoji} ${esc(e.name)}</span><b class="${left < 0 ? 'bad' : ''}">${money0(left)} left</b></div>${bar(num(e.budget) - left, num(e.budget), left < 0 ? 'var(--no)' : 'var(--m2)', left < 0)}</div>`).join('') || emptyMsg('Set up your envelopes.')}</div>
   <div class="card"><div class="spread"><h3 style="margin:0">🐷 Saving for</h3><a class="btn sm" href="#/savings">All goals</a></div>${S.goals.slice(0, 3).map(g => `<div style="margin-top:8px"><div class="spread small"><span>${g.emoji} ${esc(g.name)}</span><span>${money0(goalSaved(g))} / ${money0(g.target)}</span></div>${bar(goalSaved(g), num(g.target), 'var(--ok)')}</div>`).join('') || emptyMsg('No goals yet.')}</div></div></div>`;
});
/* ---------- TRANSACTION FORM ---------- */
function txForm(t, isNew) {
  if (!isNew && locked(t)) { toast('🔒 This entry is settled and locked. Unlock in Settle up.'); return; }
  const ppl = S.people, sh = t.share || Object.fromEntries(ppl.map(p => [p.id, Math.round((pctMap()[p.id] || 0) * 100)]));
  const kindSel = `<div class="seg" role="tablist">${[['out', '💸 Spending'], ['in', '💰 Income']].map(([v, l]) => `<label><input type="radio" name="kind" value="${v}" ${t.kind === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  const m = formModal(isNew ? 'Add to the log' : 'Edit entry', [
    { type: 'html', html: kindSel },
    { name: 'amt', type: 'number', label: 'Amount', value: t.amt, step: '0.01', min: 0, required: true, half: true }, { name: 'date', type: 'date', label: 'Date', value: t.date, half: true, required: true },
    { name: 'note', label: 'What for', value: t.note, placeholder: 'Groceries at Costco' },
    { name: 'cat', type: 'select', label: 'Envelope', value: t.cat, options: [['', '— none —'], ...S.envs.map(e => [e.id, `${e.emoji} ${e.name}`])], half: true }, { name: 'who', type: 'select', label: 'Paid by', value: t.who, options: ppl.map(p => [p.id, `${p.emoji} ${p.name}`]), half: true },
    { type: 'html', html: `<div class="outonly"><label class="f">Who is it for?</label><div class="seg">${SPLITS.map(([v, l]) => `<label><input type="radio" name="split" value="${v}" ${t.split === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
      <div class="customsplit" ${t.split === 'custom' ? '' : 'hidden'}>${ppl.map(p => `<div class="row"><span style="width:110px">${p.emoji} ${esc(p.name)}</span><input type="number" name="sh_${p.id}" value="${sh[p.id] ?? 0}" min="0" max="100" style="width:90px"> %</div>`).join('')}</div></div>` },
    { type: 'html', html: `<label class="f">Receipt</label><div class="row"><button type="button" class="btn sm" data-x="photo">${t.photo ? '🧾 Replace photo' : '📷 Add receipt photo'}</button>${t.photo ? `<img data-img="${t.photo}" class="rthumb">` : ''}<span class="small muted" id="phmsg"></span></div>` }
  ], async d => {
    if (!(num(d.amt) > 0)) { toast('Type an amount'); return false; }
    const share = d.split === 'custom' ? Object.fromEntries(ppl.map(p => [p.id, num(d['sh_' + p.id])])) : null;
    if (share && Math.round(sum(Object.values(share))) !== 100) { toast('Custom split must add up to 100%'); return false; }
    Object.assign(t, { kind: d.kind || 'out', amt: r2(d.amt), date: d.date, note: d.note, cat: d.kind === 'in' ? '' : d.cat, who: d.who, split: d.kind === 'in' ? 'mine' : (d.split || 'shared'), share, photo: m._photo !== undefined ? m._photo : t.photo });
    if (isNew) { t.by = me().id; S.txs.push(t); }
    const e = ENV(t.cat); save(); if (t.kind === 'out' && t.cat) { const l = envLeft(e, t.date.slice(0, 7)); toast(l < 0 ? `⚠️ ${e.name} is ${money0(-l)} over` : `Saved ✓ ${money0(l)} left in ${e.name}`); } else toast('Saved ✓');
  }, { del: isNew ? null : { msg: 'Delete this entry?', fn: () => { S.txs = S.txs.filter(x => x.id !== t.id); save(); } } });
  hydrateImages(m);
  const sync = () => { const k = $('[name=kind]:checked', m).value, s = ($('[name=split]:checked', m) || {}).value; $('.outonly', m).hidden = k === 'in'; $('[name=cat]', m).closest('div').style.display = k === 'in' ? 'none' : ''; $('.customsplit', m).hidden = s !== 'custom'; $('label.f', $('[name=who]', m).closest('div')).textContent = k === 'in' ? 'Earned by' : 'Paid by'; };
  m.addEventListener('change', sync); sync();
  m.addEventListener('click', e => { if (e.target.closest('[data-x=photo]')) pickFile('image/*', async f => { try { m._photo = await putImg(await fileToImage(f, 1400, .75)); $('#phmsg', m).textContent = '✓ photo attached'; } catch { toast('That image could not be opened'); } }); });
}
const newTx = (o = {}) => ({ id: 'x' + uid(), date: today(), amt: '', kind: 'out', cat: '', who: me().id, split: 'shared', share: null, note: '', photo: '', ...o });
ACT.addTx = el => txForm(newTx(el && el.dataset.cat ? { cat: el.dataset.cat } : {}), true);
ACT.addIncome = () => txForm(newTx({ kind: 'in', split: 'mine', note: 'Paycheck' }), true);
ACT.editTx = (el, e) => { e && e.preventDefault(); const t = S.txs.find(x => x.id === el.dataset.id); t && txForm(t, false); };
/* ---------- LOG ---------- */
let LF = { who: '', cat: '', kind: '', q: '' };
route('log', k => {
  k = validYM(k) ? k : thisMonth(); const q = LF.q.toLowerCase();
  const T = txsIn(k).filter(t => (!LF.who || t.who === LF.who) && (!LF.cat || t.cat === LF.cat) && (!LF.kind || t.kind === LF.kind) && (!q || (t.note || '').toLowerCase().includes(q) || ENV(t.cat).name.toLowerCase().includes(q))).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const byDay = {}; T.forEach(t => (byDay[t.date] = byDay[t.date] || []).push(t));
  return `${pageHead('Money log', `${plural(T.length, 'entry', 'entries')} · out ${money0(sum(T.filter(t => t.kind === 'out').map(t => t.amt)))} · in ${money0(sum(T.filter(t => t.kind === 'in').map(t => t.amt)))}`, `${monthNav('log', k)}<button class="btn" data-act="csvLog" data-k="${k}">CSV</button><button class="btn" data-act="addIncome">+ Income</button><button class="btn primary" data-act="addTx">${ic('plus', 15)} Spending</button>`)}
  <div class="card filters"><input type="search" data-in="lfq" data-fid="lfq" value="${esc(LF.q)}" placeholder="Search…"><select data-change="lf" data-k="who"><option value="">Everyone</option>${S.people.map(p => `<option value="${p.id}" ${LF.who === p.id ? 'selected' : ''}>${p.emoji} ${esc(p.name)}</option>`).join('')}</select>
   <select data-change="lf" data-k="cat"><option value="">All envelopes</option>${S.envs.map(e => `<option value="${e.id}" ${LF.cat === e.id ? 'selected' : ''}>${e.emoji} ${esc(e.name)}</option>`).join('')}</select><select data-change="lf" data-k="kind"><option value="">All kinds</option><option value="out" ${LF.kind === 'out' ? 'selected' : ''}>Spending</option><option value="in" ${LF.kind === 'in' ? 'selected' : ''}>Income</option><option value="settle" ${LF.kind === 'settle' ? 'selected' : ''}>Settle-ups</option></select></div>
  <div class="card">${Object.keys(byDay).map(d => `<div class="dayh">${fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' })}</div>${byDay[d].map(txRow).join('')}`).join('') || emptyMsg('Nothing here yet. Tap “Spending” to log your first purchase.')}</div>`;
});
INPUT.lfq = el => { LF.q = el.value; clearTimeout(INPUT.lfq._t); INPUT.lfq._t = setTimeout(render, 250); };
CHANGE.lf = el => { LF[el.dataset.k] = el.value; render(); };
ACT.csvLog = el => { const k = el.dataset.k; exportCSV(`kitchen-table-${k}.csv`, [['Date', 'Kind', 'Amount', 'What', 'Envelope', 'Paid by', 'Split', 'Settled to'], ...txsIn(k).sort((a, b) => a.date.localeCompare(b.date)).map(t => [t.date, t.kind, t.amt, t.note, t.cat ? ENV(t.cat).name : '', P(t.who).name, t.split || '', t.to ? P(t.to).name : ''])]); };
/* ---------- BUDGET ---------- */
route('budget', k => {
  k = validYM(k) ? k : thisMonth(); const inc = incomeOf(), budgeted = sum(S.envs.map(e => num(e.budget))), left = inc - budgeted;
  const groups = GROUPS.map(([g, gl, tgt]) => { const E = S.envs.filter(e => e.group === g); const gb = sum(E.map(e => num(e.budget))), gs = sum(E.map(e => spentIn(k, e.id)));
    return `<div class="card"><div class="spread"><h3 style="margin:0">${gl}</h3><span class="small muted">${money0(gs)} spent of ${money0(gb)} · ${inc ? Math.round(gb / inc * 100) : 0}% of income (aim ${tgt}%)</span></div>
    <div class="envs">${E.map(e => { const l = envLeft(e, k), sp = spentIn(k, e.id); return `<div class="env ${l < 0 ? 'neg' : ''}"><button class="eico" data-act="editEnv" data-id="${e.id}" title="Edit">${e.emoji}</button><div class="emid"><div class="spread"><b>${esc(e.name)}</b><span class="small ${l < 0 ? 'bad' : 'muted'}">${l < 0 ? money0(-l) + ' over' : money0(l) + ' left'}${e.rollover ? ' · rolls over' : ''}${e.owner && e.owner !== 'shared' ? ' · ' + esc(P(e.owner).name) : ''}</span></div>${bar(sp, num(e.budget) + Math.max(0, l - (num(e.budget) - sp)), l < 0 ? 'var(--no)' : 'var(--m2)', l < 0)}<div class="small muted">${money(sp)} spent</div></div>
      <label class="bud"><span class="small muted">budget</span><input type="number" min="0" step="1" value="${num(e.budget)}" data-change="envBud" data-id="${e.id}" inputmode="decimal"></label><button class="btn sm noprint" data-act="addTx" data-cat="${e.id}" title="Add spending">+</button></div>`; }).join('') || emptyMsg('No envelopes here yet.')}</div></div>`; }).join('');
  return `${pageHead('Budget envelopes', `Give every dollar a job · ${monthName(k)}`, `${monthNav('budget', k)}<button class="btn primary" data-act="newEnv">${ic('plus', 15)} Envelope</button>`)}
  <div class="card plan"><div class="planrow"><div class="stat"><span class="lbl">Monthly income</span><b>${money0(inc)}</b></div><span class="op">−</span><div class="stat"><span class="lbl">Budgeted</span><b>${money0(budgeted)}</b></div><span class="op">=</span><div class="stat"><span class="lbl">${left >= 0 ? 'Left to assign' : 'Over-assigned'}</span><b class="${left < 0 ? 'bad' : left === 0 ? 'ok' : ''}">${money0(left)}</b></div></div>
  <div class="split503">${GROUPS.map(([g, gl, tgt], i) => { const v = sum(S.envs.filter(e => e.group === g).map(e => num(e.budget))); return `<i style="flex:${Math.max(v, 1)};background:${['var(--m1)', 'var(--m2)', 'var(--ok)'][i]}" title="${gl}"><span class="gl">${gl.split(' ')[0]}&nbsp;</span>${inc ? Math.round(v / inc * 100) : 0}%</i>`; }).join('')}</div><div class="small muted">Needs · Wants · Savings & debt. The classic 50 / 30 / 20 rule is a good place to start.</div></div>
  ${S.envs.length ? '' : `<div class="card"><h3>Quick start</h3><div class="libgrid">${ENV_PICKS.map(([e, n, g]) => `<button data-act="quickEnv" data-e="${e}" data-n="${esc(n)}" data-g="${g}"><span>${e}</span>${esc(n)}</button>`).join('')}</div></div>`}
  <div class="stack" style="margin-top:16px">${groups}</div>`;
});
CHANGE.envBud = el => { const e = S.envs.find(x => x.id === el.dataset.id); e.budget = Math.max(0, num(el.value)); save(); };
function envForm(e, isNew) { formModal(isNew ? 'New envelope' : 'Edit envelope', [{ name: 'name', label: 'Name', value: e.name, required: true }, { name: 'emoji', label: 'Emoji', value: e.emoji, half: true }, { name: 'budget', type: 'number', label: 'Monthly budget', value: e.budget, min: 0, half: true },
  { name: 'group', type: 'select', label: 'Group', value: e.group, options: GROUPS.map(([g, l]) => [g, l]), half: true }, { name: 'owner', type: 'select', label: 'Whose', value: e.owner || 'shared', options: [['shared', 'Shared'], ...S.people.map(p => [p.id, p.name])], half: true },
  { type: 'checkbox', name: 'rollover', label: 'Roll leftovers into next month', value: e.rollover }],
  d => { Object.assign(e, { name: d.name, emoji: d.emoji || '✉️', budget: num(d.budget), group: d.group, owner: d.owner, rollover: d.rollover }); if (isNew) S.envs.push(e); save(); },
  { del: isNew ? null : { msg: 'Delete this envelope? Entries keep their amounts but lose the envelope.', fn: () => { S.envs = S.envs.filter(x => x.id !== e.id); save(); } } }); }
ACT.newEnv = () => envForm({ id: 'e' + uid(), name: '', emoji: '✉️', budget: 0, group: 'needs', owner: 'shared', rollover: false }, true);
ACT.editEnv = el => envForm(S.envs.find(e => e.id === el.dataset.id), false);
ACT.quickEnv = el => { S.envs.push({ id: 'e' + uid(), name: el.dataset.n, emoji: el.dataset.e, group: el.dataset.g, budget: 0, owner: 'shared', rollover: false }); save(); };
