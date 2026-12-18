/* Kitchen Table — calendar, reports, wish list, money dates, household, settings, guide, onboarding */
'use strict';
/* ---------- CALENDAR ---------- */
function moneyEvents(from, to) {
  const ev = [];
  for (let m = from.slice(0, 7); m <= to.slice(0, 7); m = addYM(m, 1)) S.bills.forEach(b => { const d = billDue(b, m); if (d >= from && d <= to) ev.push({ d, kind: 'bill', t: `${b.emoji || '📄'} ${b.name}`, a: -num(b.amt), paid: billPaid(b, m), id: b.id, k: m }); });
  S.incomes.forEach(i => paydays(i, from, to).forEach(d => ev.push({ d, kind: 'pay', t: `💰 ${P(i.who).name}`, a: num(i.amt) })));
  S.dates.forEach(x => { if (x.date >= from && x.date <= to) ev.push({ d: x.date, kind: 'date', t: '💬 Money date', a: 0, id: x.id }); });
  S.goals.forEach(g => { if (g.date && g.date >= from && g.date <= to) ev.push({ d: g.date, kind: 'goal', t: `${g.emoji} ${g.name} goal`, a: 0 }); });
  return ev.sort((a, b) => a.d.localeCompare(b.d) || b.a - a.a);
}
route('calendar', k => {
  k = validYM(k) ? k : thisMonth(); const [y, m] = k.split('-').map(Number); const first = `${k}-01`, last = `${k}-${pad(lastDayOf(y, m - 1))}`;
  const ev = moneyEvents(first, last), ws = S.settings.weekStart ?? 1, lead = (parse(first).getDay() - ws + 7) % 7;
  const spent = {}; txsIn(k).filter(t => t.kind === 'out').forEach(t => spent[t.date] = (spent[t.date] || 0) + num(t.amt));
  const cells = [...Array(lead)].map(() => '<div class="cday blank"></div>').join('') + [...Array(lastDayOf(y, m - 1))].map((_, i) => { const d = `${k}-${pad(i + 1)}`; const e = ev.filter(x => x.d === d);
    return `<div class="cday ${d === today() ? 'today' : ''}"><span class="dn">${i + 1}</span>${e.map(x => `<div class="cev ${x.kind}${x.paid ? ' paid' : ''}" title="${esc(x.t)}">${esc(x.t)}${x.a ? ` <b>${money0(Math.abs(x.a))}</b>` : ''}</div>`).join('')}${spent[d] ? `<div class="cspent">−${money0(spent[d])}</div>` : ''}</div>`; }).join('');
  const billsTot = sum(ev.filter(x => x.kind === 'bill').map(x => -x.a)), payTot = sum(ev.filter(x => x.kind === 'pay').map(x => x.a));
  return `${pageHead('Money calendar', `${monthName(k)} · ${money0(payTot)} coming in · ${money0(billsTot)} in bills`, monthNav('calendar', k))}
  <div class="card calcard"><div class="cgrid">${[...Array(7)].map((_, i) => `<div class="cdow">${DOW[(i + ws) % 7]}</div>`).join('')}${cells}</div>
  <div class="row small legend"><span class="cev pay">Payday</span><span class="cev bill">Bill due</span><span class="cev bill paid">Bill paid</span><span class="cev date">Money date</span><span class="cspent">Spent that day</span></div></div>
  <div class="card" style="margin-top:16px"><h3>📋 This month, in order</h3>${ev.map(x => `<div class="lrow"><span class="tag">${fmtDate(x.d)}</span><span class="t">${esc(x.t)}${x.paid ? ' <span class="small ok">paid ✓</span>' : ''}</span>${x.kind === 'bill' ? `<button class="btn sm" data-act="payBill" data-id="${x.id}" data-k="${x.k}">${x.paid ? 'Unpay' : 'Mark paid'}</button>` : ''}<b class="${x.a > 0 ? 'ok' : ''}">${x.a ? (x.a > 0 ? '+' : '−') + money0(Math.abs(x.a)) : ''}</b></div>`).join('') || emptyMsg('Add bills and paychecks to see them here.')}
  <div class="row" style="margin-top:10px"><button class="btn sm" data-act="icsMoney">${ic('download', 14)} Add to my phone calendar (.ics)</button></div></div>`;
});
ACT.icsMoney = () => {
  const items = [];
  S.bills.forEach(b => items.push({ uid: b.id, date: billDue(b, thisMonth()), title: `${b.name} due (${money0(b.amt)})`, rrule: 'FREQ=MONTHLY' }));
  S.incomes.forEach(i => paydays(i, today(), shift(today(), 365)).forEach((d, n) => items.push({ uid: i.id + n, date: d, title: `${P(i.who).name} payday` })));
  download('kitchen-table-money.ics', buildICS(items), 'text/calendar'); toast('Calendar file downloaded');
};
/* ---------- REPORTS ---------- */
route('reports', k => {
  k = validYM(k) ? k : thisMonth(); const tx = txsIn(k).filter(t => t.kind === 'out'), out = sum(tx.map(t => t.amt)), inc = incomeIn(k) || incomeOf();
  const byEnv = S.envs.map(e => ({ e, s: spentIn(k, e.id) })).filter(x => x.s > 0 || num(x.e.budget) > 0).sort((a, b) => b.s - a.s);
  const unc = sum(tx.filter(t => !S.envs.some(e => e.id === t.cat)).map(t => t.amt));
  const grp = GROUPS.map(([g, l, target]) => { const s = sum(tx.filter(t => ENV(t.cat).group === g).map(t => t.amt)); return { g, l, target, s, p: inc ? s / inc * 100 : 0 }; });
  const months = [...Array(6)].map((_, i) => addYM(k, i - 5)), mx = Math.max(1, ...months.map(m => Math.max(spentIn(m), incomeIn(m))));
  const trend = `<svg class="trend" viewBox="0 0 600 200" preserveAspectRatio="none">${months.map((m, i) => { const x = 20 + i * 97, hi = incomeIn(m) / mx * 160, ho = spentIn(m) / mx * 160;
    return `<rect x="${x}" y="${175 - hi}" width="34" height="${hi}" rx="4" class="tin"/><rect x="${x + 38}" y="${175 - ho}" width="34" height="${ho}" rx="4" class="tout"/><text x="${x + 36}" y="194" text-anchor="middle">${MON[+m.slice(5) - 1]}</text>`; }).join('')}</svg>`;
  const people = S.people.map(p => { const paid = sum(tx.filter(t => t.who === p.id).map(t => t.amt)), share = sum(tx.map(t => sharesOf(t)[p.id] || 0)), mine = sum(tx.filter(t => t.who === p.id && t.split === 'mine').map(t => t.amt));
    return `<div class="lrow">${av(p, 32)}<span class="t"><b>${esc(p.name)}</b><br><span class="small muted">paid ${money0(paid)} · share ${money0(share)} · personal ${money0(mine)}</span></span>${bar(paid, out, p.color)}</div>`; }).join('');
  const top = Object.entries(tx.reduce((o, t) => { const n = (t.note || '').trim(); if (n) o[n] = (o[n] || 0) + num(t.amt); return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const subs = S.bills.filter(b => b.sub);
  return `${pageHead('Reports', `${monthName(k)} · ${money0(out)} spent`, `${monthNav('reports', k)}<button class="btn" data-act="doPrint">${ic('print', 15)} Print</button>`)}
  <div class="grid g2 top-start"><div class="stack">
   <div class="card"><h3>✉️ Spending by envelope</h3>${byEnv.map(({ e, s }) => `<div style="margin-top:9px"><div class="spread small"><span>${e.emoji} ${esc(e.name)}</span><span><b>${money0(s)}</b> <span class="muted">/ ${money0(e.budget)}</span></span></div>${bar(s, Math.max(num(e.budget), s), s > num(e.budget) ? 'var(--no)' : 'var(--m2)', s > num(e.budget))}</div>`).join('')}${unc ? `<div class="spread small" style="margin-top:9px"><span>❔ Uncategorized</span><b>${money0(unc)}</b></div>` : ''}${byEnv.length || unc ? '' : emptyMsg('Nothing spent this month yet.')}</div>
   <div class="card"><h3>📐 50 / 30 / 20 check</h3><div class="small muted">Share of take-home pay (${money0(inc)}).</div>${grp.map(x => `<div style="margin-top:10px"><div class="spread small"><span>${x.l}</span><span><b>${Math.round(x.p)}%</b> <span class="muted">target ${x.target}%</span></span></div>${bar(x.p, 100, x.g === 'needs' ? 'var(--m1)' : x.g === 'wants' ? 'var(--m3)' : 'var(--ok)', x.g !== 'savings' && x.p > x.target)}</div>`).join('')}</div>
  </div><div class="stack">
   <div class="card"><h3>📈 Last 6 months</h3>${trend}<div class="row small legend"><span><i class="dot tin"></i> Money in</span><span><i class="dot tout"></i> Spent</span></div></div>
   <div class="card"><h3>👥 Who paid what</h3>${people || emptyMsg('Add your people first.')}</div>
   <div class="card"><h3>🏷️ Top places</h3>${top.map(([n, a]) => `<div class="kv"><span>${esc(n)}</span><b>${money0(a)}</b></div>`).join('') || emptyMsg('Add a note to your spending to see where it goes.')}</div>
   <div class="card"><h3>📺 Subscriptions</h3>${subs.map(b => `<div class="kv"><span>${b.emoji || '📺'} ${esc(b.name)}</span><b>${money(b.amt)}/mo</b></div>`).join('') || emptyMsg('Mark bills as subscriptions to track them.')}${subs.length ? `<div class="kv"><span><b>Per year</b></span><b>${money0(sum(subs.map(b => b.amt)) * 12)}</b></div>` : ''}</div>
  </div></div>`;
});
/* ---------- WISH LIST (30-day rule) ---------- */
const WAIT = 30;
route('wishlist', () => {
  const open = S.wishes.filter(w => !w.bought), done = S.wishes.filter(w => w.bought);
  const card = w => { const left = WAIT - daysBetween(w.added, today()), ready = left <= 0;
    return `<div class="card wish ${ready ? 'ready' : ''}"><div class="spread"><div><b>${esc(w.name)}</b><div class="small muted">${av(P(w.who), 20)} ${esc(P(w.who).name)} · added ${fmtDate(w.added)}${w.link ? ` · <a href="${esc(w.link)}" target="_blank" rel="noopener">link</a>` : ''}</div></div><b class="big">${money0(w.price)}</b></div>
      ${bar(clamp(WAIT - left, 0, WAIT), WAIT, ready ? 'var(--ok)' : 'var(--m3)')}<div class="spread small" style="margin-top:6px"><span>${ready ? '✅ 30 days are up. Still want it?' : `⏳ ${plural(left, 'day')} to wait`}</span>
      <span class="row"><button class="btn sm" data-act="editWish" data-id="${w.id}">Edit</button><button class="btn sm" data-act="dropWish" data-id="${w.id}">Don’t need it</button>${ready ? `<button class="btn sm primary" data-act="buyWish" data-id="${w.id}">Buy it</button>` : ''}</span></div></div>`; };
  const skipped = sum(S.wishes.filter(w => w.skipped).map(w => w.price));
  return `${pageHead('Wish list', 'Wait 30 days before buying anything big. Most wants fade.', `<button class="btn primary" data-act="newWish">${ic('plus', 15)} Add a want</button>`)}
  ${skipped ? `<div class="card win">🎉 You skipped <b>${money0(skipped)}</b> of impulse buys by waiting.</div>` : ''}
  <div class="grid g2">${open.map(card).join('') || emptyMsg('Nothing on the list. Add the next thing you want to buy.')}</div>
  ${done.length ? `<h3 class="sech">Bought</h3><div class="card">${done.map(w => `<div class="kv"><span>${esc(w.name)}</span><b>${money0(w.price)}</b></div>`).join('')}</div>` : ''}`;
});
function wishForm(w, isNew) { formModal(isNew ? 'Add a want' : 'Edit', [{ name: 'name', label: 'What is it?', value: w.name, required: true }, { name: 'price', type: 'number', step: '0.01', label: 'Price', value: w.price, required: true, half: true }, { name: 'who', type: 'select', label: 'Who wants it', value: w.who, options: S.people.map(p => [p.id, p.name]), half: true }, { name: 'link', type: 'url', label: 'Link (optional)', value: w.link }],
  d => { Object.assign(w, { name: d.name.trim(), price: num(d.price), who: d.who, link: d.link.trim() }); if (isNew) S.wishes.push(w); save(); }, isNew ? {} : { del: () => { S.wishes = S.wishes.filter(x => x !== w); save(); } }); }
ACT.newWish = () => wishForm({ id: 'w' + uid(), name: '', price: '', added: today(), who: me().id, link: '', bought: false }, true);
ACT.editWish = el => wishForm(S.wishes.find(w => w.id === el.dataset.id), false);
ACT.dropWish = el => { const w = S.wishes.find(x => x.id === el.dataset.id); w.bought = true; w.skipped = true; save(); toast(`Nice. ${money0(w.price)} stays in your pocket 💪`); };
ACT.buyWish = el => { const w = S.wishes.find(x => x.id === el.dataset.id);
  formModal(`Buy ${w.name}`, [{ name: 'amt', type: 'number', step: '0.01', label: 'Paid', value: w.price, required: true, half: true }, { name: 'cat', type: 'select', label: 'Envelope', value: (S.envs.find(e => /shop/i.test(e.name)) || {}).id, options: S.envs.map(e => [e.id, `${e.emoji} ${e.name}`]), half: true }, { name: 'who', type: 'select', label: 'Paid by', value: w.who, options: S.people.map(p => [p.id, p.name]), half: true }, { name: 'split', type: 'select', label: 'Split', value: 'shared', options: SPLITS.filter(s => s[0] !== 'custom'), half: true }],
    d => { S.txs.push({ id: 'x' + uid(), date: today(), amt: num(d.amt), kind: 'out', cat: d.cat, who: d.who, split: d.split, note: w.name, by: me().id }); w.bought = true; save(); toast('Logged in spending ✓'); }); };
/* ---------- MONEY DATES ---------- */
const AGENDA = ['Look back at last month', 'Settle up', 'Check the bills coming up', 'Plan next month’s envelopes', 'Check our savings goals', 'Talk about one big want', 'Celebrate a win'];
route('dates', id => {
  const x = S.dates.find(d => d.id === id);
  if (x) { const k = x.date.slice(0, 7), pk = addYM(k, -1), ow = whoOwes();
    return `${pageHead('Money date', longDate(x.date), `<a class="btn" href="#/dates">All dates</a><button class="btn" data-act="doPrint">${ic('print', 15)} Print</button>`)}
    <div class="grid g2 top-start"><div class="stack"><div class="card"><h3>📋 Agenda</h3>${AGENDA.map((a, i) => `<label class="row agenda"><input type="checkbox" data-change="agenda" data-id="${x.id}" data-i="${i}" ${(x.done || []).includes(i) ? 'checked' : ''}> ${a}</label>`).join('')}</div>
     <div class="card"><h3>🧮 The numbers</h3><div class="kv"><span>${monShort(pk)} money in</span><b>${money0(incomeIn(pk))}</b></div><div class="kv"><span>${monShort(pk)} spent</span><b>${money0(spentIn(pk))}</b></div><div class="kv"><span>Over budget</span><b class="bad">${S.envs.filter(e => spentIn(pk, e.id) > num(e.budget)).map(e => e.emoji + ' ' + esc(e.name)).join(', ') || '<span class="ok">nothing 🎉</span>'}</b></div>
      <div class="kv"><span>Settle up</span><b>${ow ? `${esc(P(ow.from).name)} → ${esc(P(ow.to).name)} ${money(ow.amt)}` : 'all square ✓'}</b></div><div class="kv"><span>Saved toward goals</span><b>${money0(sum(S.goals.map(goalSaved)))}</b></div><div class="kv"><span>Debt left</span><b>${money0(sum(S.debts.map(d => num(d.bal))))}</b></div></div></div>
    <div class="stack">${[['wins', '🎉 Wins'], ['worries', '😬 Worries'], ['plan', '✅ Our plan for next month']].map(([f, l]) => `<div class="card"><h3>${l}</h3><textarea rows="4" data-in="dateTxt" data-id="${x.id}" data-f="${f}" data-fid="dt-${f}">${esc(x[f] || '')}</textarea></div>`).join('')}
     <button class="btn danger sm" data-act="delDate" data-id="${x.id}" style="align-self:flex-start">Delete this date</button></div></div>`; }
  const list = [...S.dates].sort((a, b) => b.date.localeCompare(a.date));
  return `${pageHead('Money dates', 'A short, kind check-in about money, once a month. Snacks recommended.', `<button class="btn primary" data-act="newDate">${ic('plus', 15)} Plan a money date</button>`)}
  <div class="grid g2">${list.map(d => `<a class="card clickrow" href="#/dates/${d.id}"><div class="spread"><b>${longDate(d.date)}</b><span class="tag">${(d.done || []).length}/${AGENDA.length}</span></div><div class="small muted" style="margin-top:6px">${esc((d.wins || d.plan || 'No notes yet').slice(0, 120))}</div></a>`).join('') || emptyMsg('Plan your first money date. It takes 30 minutes.')}</div>`;
});
ACT.newDate = () => formModal('Plan a money date', [{ name: 'date', type: 'date', label: 'When', value: shift(today(), 7), required: true }], d => { const x = { id: 'm' + uid(), date: d.date, wins: '', worries: '', plan: '', done: [] }; S.dates.push(x); save(false); go('/dates/' + x.id); });
CHANGE.agenda = el => { const x = S.dates.find(d => d.id === el.dataset.id), i = +el.dataset.i; x.done = (x.done || []).filter(j => j !== i); if (el.checked) x.done.push(i); save(false); if (x.done.length === AGENDA.length) { confetti(); toast('Money date done 💛'); } };
INPUT.dateTxt = el => { const x = S.dates.find(d => d.id === el.dataset.id); x[el.dataset.f] = el.value; save(false); };
ACT.delDate = async el => { if (await confirmBox('Delete this money date and its notes?', 'Delete')) { S.dates = S.dates.filter(d => d.id !== el.dataset.id); save(false); go('/dates'); } };
/* ---------- HOUSEHOLD ---------- */
const fmtCode = c => (c || '').replace(/(.{4})(?=.)/g, '$1-');
route('household', () => {
  const m = me(), signed = typeof SYNC !== 'undefined' && SYNC.user, hh = signed && SYNC.hh;
  const people = S.people.map(p => `<div class="card pcard" style="--c:${p.color}"><div class="spread"><div class="row">${av(p, 42)}<div><b>${esc(p.name)}</b><div class="small muted">${p.uid ? (signed && p.uid === SYNC.user.uid ? '🔗 linked to your account' : '🔗 has their own login') : 'not linked to a login yet'}</div></div></div><button class="btn sm" data-act="editPerson" data-id="${p.id}">Edit</button></div>
    <div class="kv"><span>Fun money / month</span><b>${money0(p.fun)}</b></div><div class="kv"><span>Income</span><b>${money0(incomeOf(p.id))}/mo</b></div>${p.id === m.id ? '<div class="small ok" style="margin-top:6px">⭐ This is you on this device</div>' : `<button class="btn sm" style="margin-top:8px" data-act="iAm" data-id="${p.id}">This is me</button>`}</div>`).join('');
  let invite;
  if (IS_DEMO) invite = `<div class="small muted">In your own copy, your partner signs in with their own account and joins with your invite code.</div>`;
  else if (!signed) invite = `<div class="small">Each of you gets your own login. First turn on sync, then share your invite code.</div><button class="btn primary" style="margin-top:10px" data-act="syncLogin">Sign in to invite</button>`;
  else invite = `<div class="small">Send this code to your partner. They open this same web address, sign in with <b>their own</b> Google or email, tap <b>My partner invited me</b> and type it in.</div>
    <div class="invite"><code id="invcode">${fmtCode(SYNC.hid)}</code><button class="btn sm" data-act="copyInvite">Copy</button></div>
    ${hh ? `<h4 style="margin:14px 0 4px">Who can open this budget</h4>${hh.members.map(u => { const p = S.people.find(x => x.uid === u); return `<div class="kv"><span>${p ? av(p, 22) + ' ' + esc(p.name) : '👤 Someone (not linked to a person yet)'}${u === hh.owner ? ' <span class="tag">owner</span>' : ''}${u === SYNC.user.uid ? ' <span class="tag">you</span>' : ''}</span>${SYNC.user.uid === hh.owner && u !== hh.owner ? `<button class="btn sm" data-act="kickMember" data-u="${u}">Remove</button>` : ''}</div>`; }).join('')}` : ''}
    <details style="margin-top:12px"><summary class="small">Join your partner's budget instead</summary><div class="small muted" style="margin-top:6px">This replaces the budget on this device with theirs.</div><div class="row" style="margin-top:6px"><input type="text" id="joincode" placeholder="XXXX-XXXX-XXXX" autocapitalize="characters"><button class="btn" data-act="joinHH">Join</button></div></details>`;
  return `${pageHead('Our household', 'The people sharing this budget', `<button class="btn" data-act="newPerson">${ic('plus', 15)} Add person</button>`)}
  <div class="grid g2 top-start"><div class="stack"><div class="card"><h3>🏡 Household</h3><label class="f">Name</label><input type="text" value="${esc(S.settings.household)}" data-in="set" data-k="household"></div><div class="grid g2">${people}</div></div>
  <div class="stack"><div class="card"><h3>💌 Invite your partner</h3>${invite}</div>
   <div class="card"><h3>⚖️ How you split</h3><div class="small">Shared costs are split <b>${S.settings.split === 'income' ? 'by income' : S.settings.split === 'custom' ? 'by a custom %' : '50 / 50'}</b> right now.</div><a class="btn sm" style="margin-top:8px" href="#/income">Change split</a></div></div></div>`;
});
function personForm(p, isNew) { formModal(isNew ? 'Add person' : 'Edit person', [{ name: 'name', label: 'Name', value: p.name, required: true, half: true }, { name: 'emoji', label: 'Emoji', value: p.emoji, half: true }, { name: 'fun', type: 'number', step: '1', label: 'Fun money per month', hint: 'theirs to spend, no questions', value: p.fun }, { name: 'color', type: 'colors', label: 'Color', value: p.color, colors: PALETTE }],
  d => { Object.assign(p, { name: d.name.trim(), emoji: d.emoji.trim() || '🙂', fun: num(d.fun), color: d.color || p.color }); if (isNew) S.people.push(p); save(); },
  isNew || S.people.length < 2 ? {} : { del: { msg: `Remove ${p.name}? Their past spending stays in the log.`, fn: () => { S.people = S.people.filter(x => x !== p); save(); } } }); }
ACT.newPerson = () => personForm(newPerson('', S.people.length), true);
ACT.editPerson = el => personForm(S.people.find(p => p.id === el.dataset.id), false);
ACT.iAm = el => { const p = S.people.find(x => x.id === el.dataset.id); localStorage.setItem('kt_me', p.id);
  if (typeof SYNC !== 'undefined' && SYNC.user) { S.people.forEach(x => { if (x.uid === SYNC.user.uid) x.uid = ''; }); p.uid = SYNC.user.uid; }
  save(); toast(`Hi ${p.name} 👋`); };
ACT.copyInvite = () => { const c = fmtCode(SYNC.hid); (navigator.clipboard ? navigator.clipboard.writeText(`Join our Kitchen Table budget: open ${location.origin}${location.pathname}, sign in, tap "My partner invited me" and enter ${c}`) : Promise.reject()).then(() => toast('Invite copied ✓'), () => toast(c)); };
ACT.kickMember = async el => { if (await confirmBox('Remove this login from your budget? They will no longer see or change it.', 'Remove')) SYNC.kick(el.dataset.u); };
ACT.joinHH = async () => { const r = await SYNC.join($('#joincode').value, true); if (r !== true) toast(r); };
function whoAreYou() { // after a partner joins: link their login to a person
  if (typeof SYNC === 'undefined' || !SYNC.user || !S.people.length || S.people.some(p => p.uid === SYNC.user.uid) || $('#modal-root .ov')) return;
  const free = S.people.filter(p => !p.uid); if (!free.length) return;
  const m = modal(`<h2>👋 Which one are you?</h2><p class="small">So your spending, fun money and settle-ups show up as yours.</p><div class="grid" style="gap:10px">${free.map(p => `<button class="btn" data-x="${p.id}">${av(p, 26)} ${esc(p.name)}</button>`).join('')}</div>`);
  m.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; closeModal(); ACT.iAm({ dataset: { id: x.dataset.x } }); });
}
/* ---------- SETTINGS ---------- */
route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack">
  <div class="card"><h3>🏡 Basics</h3><div class="two"><div><label class="f">Household name</label><input type="text" value="${esc(s.household)}" data-in="set" data-k="household"></div><div><label class="f">Currency</label><select data-change="set" data-k="currency">${CURRENCIES.map(c => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
   <div class="two"><div><label class="f">Week starts on</label><select data-change="setn" data-k="weekStart"><option value="0">Sunday</option><option value="1" ${s.weekStart === 1 ? 'selected' : ''}>Monday</option></select></div><div><label class="f">Amounts</label><select data-change="setb2" data-k="rounded"><option value="0">With cents</option><option value="1" ${s.rounded ? 'selected' : ''}>Rounded</option></select></div></div>
   <div class="row" style="margin-top:12px"><a class="btn sm" href="#/household">People & invite</a><a class="btn sm" href="#/income">Split method</a><a class="btn sm" href="#/settle">Lock old entries</a></div></div>
  <div class="card"><h3>📥 Import from your bank</h3><div class="small muted">Download a CSV from your bank and drop it here. New rows land in the log as uncategorized so you can sort them.</div><button class="btn" style="margin-top:10px" data-act="importCSV">${ic('upload', 15)} Import CSV</button></div>
  <div class="card"><h3>📤 Export</h3><div class="row"><button class="btn" data-act="csvAll">${ic('download', 15)} All spending (.csv)</button><button class="btn" data-act="icsMoney">Bills & paydays (.ics)</button></div></div>
  </div><div class="stack">${syncCard()}${lookCard()}${backupCard()}${installCard()}</div></div>`; });
ACT.csvAll = () => exportCSV('kitchen-table-all.csv', [['Date', 'Kind', 'Amount', 'What', 'Envelope', 'Group', 'Paid by', 'Split', 'To'], ...[...S.txs].sort((a, b) => a.date.localeCompare(b.date)).map(t => [t.date, t.kind, t.amt, t.note, ENV(t.cat).name, ENV(t.cat).group, P(t.who).name, t.split || '', t.to ? P(t.to).name : ''])]);
ACT.importCSV = () => pickFile('.csv,text/csv', async f => {
  const rows = parseCSV(await f.text()).filter(r => r.some(c => String(c).trim())); if (rows.length < 2) { toast('That file looks empty'); return; }
  const h = rows[0].map(c => String(c).toLowerCase()); const col = re => h.findIndex(c => re.test(c));
  const di = col(/date|posted/), ai = col(/amount|debit|withdraw/), ci = col(/credit|deposit/), ni = col(/desc|payee|merchant|memo|name|detail/);
  if (di < 0 || ai < 0) { toast('Could not find Date and Amount columns'); return; }
  const seen = new Set(S.txs.map(t => `${t.date}|${r2(t.amt)}|${(t.note || '').toLowerCase()}`)); let n = 0, skip = 0;
  rows.slice(1).forEach(r => { const d = parseDateAny(r[di]); let a = parseAmount(r[ai]); if (ci >= 0 && (!a || isNaN(a))) a = parseAmount(r[ci]) ? -Math.abs(parseAmount(r[ci])) : a; if (!d || isNaN(a) || !a) return;
    const kind = a < 0 ? 'out' : 'in', amt = r2(Math.abs(a)), note = ni >= 0 ? String(r[ni]).trim().slice(0, 80) : ''; const key = `${d}|${amt}|${note.toLowerCase()}`; if (seen.has(key)) { skip++; return; } seen.add(key);
    // most bank exports show spending as negative; if everything is positive, treat as spending
    S.txs.push({ id: 'x' + uid(), date: d, amt, kind, cat: '', who: me().id, split: kind === 'out' ? 'shared' : 'mine', note, by: me().id, imp: 1 }); n++; });
  if (n && S.txs.filter(t => t.imp).every(t => t.kind === 'in')) S.txs.forEach(t => { if (t.imp) { t.kind = 'out'; t.split = 'shared'; } });
  S.txs.forEach(t => delete t.imp); save(); toast(`Imported ${n} rows${skip ? `, skipped ${skip} duplicates` : ''}`);
});
/* ---------- GUIDE + TOUR ---------- */
const GUIDE = [
  ['Two logins, one budget', 'Each of you signs in with your own Google or email. Open Our household, copy the invite code and send it to your partner. Their changes and yours land in the same budget, live.'],
  ['Log spending in 5 seconds', 'Tap Add spending, type the amount and pick the envelope. Who paid and how it is split are filled in for you. Snap the receipt if you like.'],
  ['Fair splits', 'Split shared costs 50/50, by income (whoever earns more pays more) or by any % you choose. Single purchases can be just for one of you or split their own way.'],
  ['Settle up', 'Kitchen Table keeps a running balance of who owes whom. Record the transfer when you settle, then lock old months so nobody edits them by accident.'],
  ['Envelopes', 'Give every dollar a job. Envelopes are grouped into needs, wants and savings so you can see your 50/30/20 at a glance. Turn on rollover to carry leftovers to next month.'],
  ['Fun money', 'Each of you gets a no-questions-asked amount every month. Spending marked "just for me" comes out of it and never touches the settle-up.'],
  ['Bills and paydays', 'Add each bill once with its due day. The money calendar shows every bill and payday, and one tap marks a bill paid and logs it.'],
  ['Savings and sinking funds', 'Save for the beach trip, the couch or an emergency fund together. See how much to set aside each month to make it by your date.'],
  ['Debt payoff plan', 'Add your debts and compare avalanche and snowball. Move the slider to see how an extra payment gets you debt-free sooner and saves interest.'],
  ['Net worth', 'List what you own and owe and take a snapshot each month to watch it grow.'],
  ['Wish list', 'Park big wants for 30 days. If you still want it, buy it in one tap. If not, it counts toward the money you saved by waiting.'],
  ['Money dates', 'Once a month, sit down together with the agenda, the numbers and a place for wins, worries and the plan.'],
  ['Reports, import and backup', 'See spending by envelope, person and month. Import your bank CSV, export everything and keep a backup file.']
];
route('help', () => guidePage('How to run your home budget together', GUIDE));
const TOUR = [['🍽️', 'Welcome to Kitchen Table', 'One budget for the two of you, with a login each.'], ['➕', 'Add spending', 'Tap Add spending any time. It is split between you automatically.'], ['🤝', 'Settle up', 'Home always shows who owes whom, and how much.'], ['✉️', 'Envelopes', 'Plan the month on Budget. Every dollar gets a job.'], ['💌', 'Invite your partner', 'Our household → copy your invite code and send it over.']];
ACT.tour = () => tourModal(TOUR);
/* ---------- ONBOARDING ---------- */
let OB = { step: 0, names: ['', ''], picks: {} };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center obart">🍽️💸🫶</div><div class="kicker center">a shared budget for</div><h1 class="page-title center" style="font-size:54px">Kitchen Table</h1><p class="sub center">Plan money together, each with your own login.</p>
    <label class="f">What do you call your home?</label><input type="text" id="ob-hh" value="${esc(s.household === 'Our home' ? '' : s.household)}" placeholder="The Parkers">
    <div class="two"><div><label class="f">Your name</label><input type="text" id="ob-n0" value="${esc(OB.names[0])}" placeholder="Sam"></div><div><label class="f">Your partner</label><input type="text" id="ob-n1" value="${esc(OB.names[1])}" placeholder="Alex"></div></div>
    <label class="f">Currency</label><select id="ob-cur">${CURRENCIES.map(c => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select>${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="obh">How do you split shared costs?</h2><p class="sub">You can change it any time.</p><div class="splitpick">${[['even', '⚖️ 50 / 50', 'Everything shared down the middle.'], ['income', '💼 By income', 'Whoever earns more pays a bigger share.'], ['custom', '🎚️ Custom %', 'Pick your own split, like 60 / 40.']].map(([k, l, d]) => `<label class="${s.split === k ? 'on' : ''}"><input type="radio" name="ob-split" value="${k}" ${s.split === k ? 'checked' : ''}><b>${l}</b><span class="small">${d}</span></label>`).join('')}</div>
    <div class="two"><div><label class="f">${esc(OB.names[0] || 'You')}: take-home per month</label><input type="number" id="ob-i0" inputmode="decimal" value="${OB.i0 || ''}" placeholder="3,500"></div><div><label class="f">${esc(OB.names[1] || 'Partner')}: take-home per month</label><input type="number" id="ob-i1" inputmode="decimal" value="${OB.i1 || ''}" placeholder="4,200"></div></div><p class="small muted">Optional. Used for the income split and your 50/30/20 check.</p>`;
  if (st === 2) body = `<h2 class="obh">Pick your envelopes</h2><p class="sub">The spending categories you share. Add amounts later on Budget.</p><div class="libgrid">${ENV_PICKS.map(([e, n]) => `<button class="${OB.picks[n] ? 'on' : ''}" data-act="obPick" data-n="${esc(n)}"><span>${e}</span>${esc(n)}</button>`).join('')}</div>`;
  if (st === 3) body = `<h2 class="obh">Pick your paper</h2>${themePicker(s.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 3 ? 'obNext' : 'obDone'}">${st < 3 ? 'Next' : 'Open our budget'}</button></div></div>`;
}
function obGrab() { const s = S.settings;
  if ($('#ob-hh')) { s.household = $('#ob-hh').value.trim() || 'Our home'; OB.names = [$('#ob-n0').value.trim(), $('#ob-n1').value.trim()]; s.currency = $('#ob-cur').value; }
  const sp = $('input[name=ob-split]:checked'); if (sp) { s.split = sp.value; OB.i0 = $('#ob-i0').value; OB.i1 = $('#ob-i1').value; } }
if (!Object.keys(OB.picks).length) ['Rent / mortgage', 'Groceries', 'Utilities', 'Car & gas', 'Eating out', 'Fun & date night', 'Savings'].forEach(n => OB.picks[n] = 1);
ACT.obPick = el => { OB.picks[el.dataset.n] = OB.picks[el.dataset.n] ? 0 : 1; el.classList.toggle('on'); };
document.addEventListener('change', e => { if (e.target.name === 'ob-split') $$('.splitpick label').forEach(l => l.classList.toggle('on', $('input', l).checked)); });
ACT.obNext = () => { obGrab(); if (OB.step === 0 && !OB.names[0]) { toast('Type your name first'); return; } OB.step++; renderOnboarding(); };
ACT.obBack = () => { obGrab(); OB.step--; renderOnboarding(); };
ACT.obDone = () => { obGrab();
  if (!S.people.length) { OB.names.filter(Boolean).forEach((n, i) => S.people.push(newPerson(n, i))); if (!S.people.length) S.people.push(newPerson('Me', 0)); }
  const t = today(); [OB.i0, OB.i1].forEach((a, i) => { if (num(a) > 0 && S.people[i]) S.incomes.push({ id: 'i' + uid(), who: S.people[i].id, name: `${S.people[i].name} · Paycheck`, amt: num(a), freq: 'monthly', next: `${addYM(thisMonth(), 1)}-01` }); });
  ENV_PICKS.forEach(([e, n, g]) => { if (OB.picks[n] && !S.envs.some(x => x.name === n)) S.envs.push({ id: 'e' + uid(), name: n, emoji: e, group: g, budget: 0, rollover: false, owner: 'shared' }); });
  if (typeof SYNC !== 'undefined' && SYNC.user && S.people[0]) S.people[0].uid = SYNC.user.uid;
  localStorage.setItem('kt_me', S.people[0].id);
  S.onboarded = true; S.settings.lastOpen = t; OB = { step: 0, names: ['', ''], picks: {} }; save(false); go('/budget'); render(); setTimeout(() => tourModal(TOUR), 300); };
