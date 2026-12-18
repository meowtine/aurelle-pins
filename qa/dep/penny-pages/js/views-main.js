/* Penny Pages — Today, Spending, Envelopes, Bills, Paychecks, Accounts */
'use strict';
const hl = (txt, c = 'y') => `<span class="hl hl-${c}">${txt}</span>`;
const pageHead = (title, sub = '', actions = '') => `<div class="page-head"><div><div class="page-title">${title}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div><div class="row noprint">${actions}</div></div>`;
const envBar = (spent, limit, color) => { const p = limit > 0 ? Math.min(100, spent / limit * 100) : 0; return `<div class="hbar"><i style="width:${p}%;background:${color}"></i></div>`; };
const monthNav = (base, k) => `<a class="btn sm" href="#/${base}/${ym(addMonths(parse(k + '-01'), -1))}">←</a><span class="btn sm ghost" style="pointer-events:none">${monthName(k)}</span><a class="btn sm" href="#/${base}/${ym(addMonths(parse(k + '-01'), 1))}">→</a>`;

/* ---------- TODAY ---------- */
route('today', () => {
  const s = safeToSpend(); const t = today();
  const over = s.leftToday < 0;
  const name = S.settings.name ? `, ${esc(S.settings.name)}` : '';
  const hour = new Date().getHours(); const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Hi' : 'Good evening';
  const payPrompt = paycheckPrompt();
  const fresh = freshStartCard();
  const next = upcomingBills(21).filter(x => !x.paid).slice(0, 4);
  const k = ym(new Date()); const byEnv = spentByEnv(k);
  const envs = S.envelopes.filter(e => e.limit > 0).map(e => ({ e, spent: byEnv[e.id] || 0 })).sort((a, b) => (b.spent / b.e.limit) - (a.spent / a.e.limit)).slice(0, 5);
  const ready = S.wait.filter(w => w.status === 'waiting' && waitReady(w));
  const hero = `<div class="card hero" id="hero">
    <div class="small muted upper">Safe to spend today</div>
    <div class="bignum ${over ? 'soft' : ''}">${hl(money(Math.max(0, s.leftToday)), over ? 'p' : 'y')}</div>
    <div class="sub">${over ? (s.perDay < 0 ? `Bills, goals and your cushion need ${money(-(s.untilPay + s.spentToday))} more than your balance before payday, so there is no spending money until then. That's okay, tap "How is this worked out?" to see the numbers.` : `You're ${money(-s.leftToday)} past today's amount. That's okay, the next days adjust a little.`) : `${money(s.untilPay)} until payday · ${s.days} day${s.days > 1 ? 's' : ''} (${fmtDate(s.pay, { weekday: 'short', month: 'short', day: 'numeric' })})`}</div>
    <div class="row" style="margin-top:12px"><button class="btn primary big" data-act="quickSpend">＋ I spent money</button><button class="btn" data-act="quickIncome">＋ Money in</button><button class="btn ghost sm" data-act="why">How is this worked out?</button></div>
  </div>`;
  if (S.settings.focus) return `${pageHead(`${greet}${name} ✏️`, fmtLong(t), `<button class="btn sm" data-act="toggleFocus">Show everything</button>`)}
    <div class="focuswrap">${payPrompt}${hero}${next[0] ? `<div class="card"><h3>Next bill</h3>${billRow(next[0])}</div>` : ''}<div class="center small muted">Focus mode shows only what matters right now.</div></div>`;
  return `${pageHead(`${greet}${name} ✏️`, fmtLong(t), `<button class="btn sm" data-act="toggleFocus" title="Hide everything except today's number">😮‍💨 Too much right now</button>`)}
  ${fresh}${payPrompt}
  <div class="grid today-grid">
    <div class="stack">${hero}
      <div class="card"><h3><span class="hand">Today's 3 tiny money tasks</span><span class="small muted">${tinyDone()}/3</span></h3>${tinyTasks().map(x => `<label class="check ${x.done ? 'done' : ''}"><input type="checkbox" data-act="tiny" data-k="${x.k}" ${x.done ? 'checked' : ''}><span class="t">${x.text}</span>${x.go ? `<a class="btn sm" href="${x.go}">Go</a>` : ''}</label>`).join('')}</div>
      <div class="card"><h3><span class="hand">Envelopes this month</span><a class="btn sm" href="#/budget">All →</a></h3>${envs.length ? envs.map(({ e, spent }) => `<div class="envrow"><div class="spread"><span>${e.emoji} ${esc(e.name)}</span><span class="small"><b>${money(Math.max(0, e.limit - spent))}</b> <span class="muted">left of ${money(e.limit)}</span></span></div>${envBar(spent, e.limit, e.color)}</div>`).join('') : emptyMsg('Set envelope amounts on the Budget page.')}</div>
    </div>
    <div class="stack">
      <div class="card"><h3><span class="hand">Bills coming up</span><a class="btn sm" href="#/bills">All →</a></h3>${next.length ? next.map(billRow).join('') : emptyMsg('No bills in the next 3 weeks 🎉')}</div>
      <div class="card"><h3><span class="hand">Payday</span><a class="btn sm" href="#/pay">Plan →</a></h3><div class="countdown"><b>${s.days}</b><span>day${s.days > 1 ? 's' : ''} until ${fmtDate(s.pay, { weekday: 'long', month: 'short', day: 'numeric' })}</span></div>${S.pay.amount ? `<div class="small muted">Expected ${money(S.pay.amount)}</div>` : ''}</div>
      <div class="card"><h3><span class="hand">No-spend streak</span><a class="btn sm" href="#/nospend">Challenge →</a></h3><div class="row"><div class="countdown"><b>${noSpendStreak()}</b><span>day${noSpendStreak() === 1 ? '' : 's'} in a row</span></div></div><div class="small muted">${noSpendDays(k).length} no-spend days this month. Missed days never reset your total.</div></div>
      <div class="card"><h3><span class="hand">Wait list</span><a class="btn sm" href="#/wait">Open →</a></h3>${ready.length ? `<div class="small">⏰ ${ready.length} item${ready.length > 1 ? 's are' : ' is'} ready to decide.</div>` : `<div class="small muted">Want something? Park it for ${S.settings.waitHours} hours first.</div>`}<div class="small" style="margin-top:6px">You've skipped ${hl(money(impulseSaved()), 'g')} of impulse buys.</div><button class="btn sm" style="margin-top:8px" data-act="addWait">＋ I want to buy…</button></div>
      <div class="card"><h3><span class="hand">Money brain dump</span></h3><form class="addline" data-form="dump"><input type="text" name="q" placeholder="e.g. Venmo Sam for pizza"><button class="btn">Add</button></form>${S.dump.slice(-4).reverse().map(d => `<div class="check"><input type="checkbox" data-act="dumpDone" data-id="${d.id}"><span class="t">${esc(d.text)}</span></div>`).join('')}</div>
    </div>
  </div>`;
});
function billRow(x) {
  const late = x.date < today();
  return `<div class="billrow ${x.paid ? 'paid' : ''}"><div class="bdate ${late ? 'late' : ''}"><b>${parse(x.date).getDate()}</b><span>${DOW[parse(x.date).getDay()]}</span></div><div class="t"><b>${esc(x.b.name)}</b><div class="small muted">${late ? 'was due ' : 'due '}${fmtDate(x.date)}${x.b.autopay ? ' · autopay' : ''}</div></div><b class="money">${money(x.b.amount)}</b>${x.paid ? `<button class="btn sm" data-act="unpay" data-id="${x.b.id}" data-d="${x.date}">✓ Paid</button>` : `<button class="btn sm primary" data-act="pay" data-id="${x.b.id}" data-d="${x.date}">Mark paid</button>`}</div>`;
}
/* paycheck arrived? one gentle question */
function paycheckPrompt() {
  if (!S.pay.next) return '';
  const lp = lastPayday(); const t = today();
  if (lp > t || lp < (S.pay.since || ymd(new Date(S.created))) || daysBetween(lp, t) > 10) return '';
  const got = S.tx.some(x => x.kind === 'income' && x.date >= ymd(addDays(parse(lp), -3)));
  if (got || S.settings.payAsked === lp || S.settings.paySnooze === t) return '';
  return `<div class="card ask"><div class="row" style="justify-content:space-between"><div><b>💰 Did your paycheck arrive?</b><div class="small muted">Payday was ${fmtDate(lp, { weekday: 'long', month: 'short', day: 'numeric' })}.</div></div><div class="row"><input type="number" inputmode="decimal" id="payamt" value="${S.pay.amount || ''}" placeholder="Amount" style="width:130px"><button class="btn primary" data-act="gotPaid" data-d="${lp}">Yes, add it</button><button class="btn sm ghost" data-act="notYet" data-d="${lp}">Not yet</button></div></div></div>`;
}
/* welcome-back flow after time away: never shows red, one question at a time */
function freshStartCard() {
  const last = S.settings.prevOpen; if (!last || IS_DEMO) return '';
  const away = daysBetween(last, today()); if (away < 4 || S.settings.freshDone === today()) return '';
  return `<div class="card ask"><b>👋 Welcome back! It's been ${away} days.</b><div class="small muted">No catching up on every receipt. Just tell me what's in your account now and we'll start fresh from here.</div><div class="row" style="margin-top:8px"><button class="btn primary" data-act="freshStart">Start fresh (1 minute)</button><button class="btn sm ghost" data-act="freshSkip">Not now</button></div></div>`;
}
function tinyTasks() {
  const t = today(); const d = (S.settings.tiny || {})[t] || {};
  const list = [
    { k: 'log', text: 'Log anything you spent today (even $0 is a win)', go: '' },
    upcomingBills(7).some(x => !x.paid) ? { k: 'bill', text: 'Peek at this week\'s bills', go: '#/bills' } : { k: 'goal', text: 'Look at one savings goal', go: '#/goals' },
    S.wait.some(w => w.status === 'waiting' && waitReady(w)) ? { k: 'wait', text: 'Decide on one wait-list item', go: '#/wait' } : { k: 'win', text: 'Write down one money win', go: '' }
  ];
  return list.map(x => ({ ...x, done: !!d[x.k] }));
}
const tinyDone = () => tinyTasks().filter(x => x.done).length;

/* ---------- SPENDING (transactions) ---------- */
let txFilter = { q: '', env: '', kind: '' };
route('spend', (k) => {
  k = k || ym(new Date());
  let list = monthTx(k).slice().sort((a, b) => b.date.localeCompare(a.date) || (b.id > a.id ? 1 : -1));
  if (txFilter.q) { const q = txFilter.q.toLowerCase(); list = list.filter(t => (t.merchant + ' ' + t.note + ' ' + envLabel(t.env)).toLowerCase().includes(q)); }
  if (txFilter.env) list = list.filter(t => (t.env || '') === (txFilter.env === '_' ? '' : txFilter.env));
  if (txFilter.kind) list = list.filter(t => t.kind === txFilter.kind);
  const days = {}; list.forEach(t => (days[t.date] = days[t.date] || []).push(t));
  return `${pageHead(`Spending`, `${monthName(k)} · spent ${hl(money(monthSpent(k)))} · in ${money(monthIncome(k))}`, `${monthNav('spend', k)}<button class="btn primary" data-act="quickSpend">＋ Add</button>`)}
  <div class="card"><div class="row filt"><input type="search" class="x" placeholder="Search shops, notes…" value="${esc(txFilter.q)}" data-in="txq" data-fid="txq" style="flex:2;min-width:160px">
    <select data-in="txenv" style="flex:1;min-width:140px"><option value="">All envelopes</option>${S.envelopes.map(e => `<option value="${e.id}" ${txFilter.env === e.id ? 'selected' : ''}>${e.emoji} ${esc(e.name)}</option>`).join('')}<option value="_" ${txFilter.env === '_' ? 'selected' : ''}>📦 Uncategorized</option></select>
    <select data-in="txkind" style="flex:1;min-width:120px"><option value="">Everything</option>${Object.entries(KINDS).map(([v, l]) => `<option value="${v}" ${txFilter.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <button class="btn sm" data-act="importCSV">⬆ Import bank CSV</button><button class="btn sm" data-act="exportCSV" data-k="${k}">⬇ CSV</button></div></div>
  <div class="card" style="margin-top:16px">${Object.keys(days).length ? Object.entries(days).map(([d, ts]) => `<div class="dayhead"><b>${fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric' })}</b><span class="small muted">${money(sum(ts.filter(t => t.kind === 'spend').map(t => t.amount)))} spent</span></div>${ts.map(txRow).join('')}`).join('') : emptyMsg(txFilter.q || txFilter.env || txFilter.kind ? 'Nothing matches.' : 'No money logged this month yet. Tap ＋ Add or import your bank CSV.')}</div>`;
});
function txRow(t) {
  const sign = t.kind === 'income' || t.kind === 'refund' ? '+' : t.kind === 'transfer' ? '↔' : '−';
  return `<div class="txrow" data-act="editTx" data-id="${t.id}"><span class="txe">${t.kind === 'spend' || t.kind === 'refund' ? (envOf(t.env) || { emoji: '📦' }).emoji : t.kind === 'income' ? '💰' : '🔁'}</span><div class="t"><b>${esc(t.merchant || KINDS[t.kind])}</b><div class="small muted">${t.kind === 'spend' || t.kind === 'refund' ? esc(envLabel(t.env).replace(/^\S+ /, '')) : KINDS[t.kind]}${t.note ? ' · ' + esc(t.note) : ''}${acctOf(t.acct) && S.accounts.length > 1 ? ' · ' + esc(acctOf(t.acct).name) : ''}</div></div><b class="money ${t.kind === 'income' || t.kind === 'refund' ? 'pos' : ''}">${sign}${money(t.amount).replace('-', '')}</b></div>`;
}
INPUT.txq = el => { txFilter.q = el.value; render(); };
INPUT.txenv = el => { txFilter.env = el.value; render(); };
INPUT.txkind = el => { txFilter.kind = el.value; render(); };

/* ---------- BUDGET (envelopes) ---------- */
route('budget', (k) => {
  k = k || ym(new Date());
  const byEnv = spentByEnv(k); const planned = sum(S.envelopes.map(e => e.limit));
  const billsM = r2(sum(billsBetween(k + '-01', ym(addMonths(parse(k + '-01'), 1)) + '-01').map(x => x.b.amount)));
  const income = monthIncome(k) || r2(S.pay.amount * paydays(10, k + '-01').filter(p => p.startsWith(k)).length);
  const free = r2(income - billsM - planned);
  return `${pageHead('Budget', `Envelopes for ${monthName(k)}. Each one is a little pot for the month.`, `${monthNav('budget', k)}<button class="btn primary" data-act="editEnv">＋ Envelope</button>`)}
  <div class="grid g4 stats">
    <div class="card stat"><span>Money in</span><b>${money(income)}</b><small class="muted">${monthIncome(k) ? 'logged' : 'expected'}</small></div>
    <div class="card stat"><span>Bills</span><b>${money(billsM)}</b></div>
    <div class="card stat"><span>Envelopes</span><b>${money(planned)}</b></div>
    <div class="card stat"><span>Not given a job</span><b>${hl(money(free), free < 0 ? 'p' : 'g')}</b><small class="muted">${free < 0 ? 'plan is a bit more than income' : 'could go to a goal'}</small></div>
  </div>
  <div class="envgrid">${S.envelopes.map(e => { const sp = r2(byEnv[e.id] || 0); const left = r2(e.limit - sp); return `<div class="card env" data-act="editEnv" data-id="${e.id}"><div class="spread"><span class="envname"><span class="envdot" style="background:${e.color}">${e.emoji}</span>${esc(e.name)}</span><span class="small muted">${money(e.limit)}</span></div><div class="envleft">${hl(money(Math.max(0, left)), left < 0 ? 'p' : 'y')} <span class="small muted">${left < 0 ? `over by ${money(-left)}` : 'left'}</span></div>${envBar(sp, e.limit, e.color)}<div class="small muted">${money(sp)} spent</div></div>`; }).join('')}
  ${byEnv[''] ? `<div class="card env"><div class="envname"><span class="envdot">📦</span>Uncategorized</div><div class="envleft">${money(byEnv[''])} <span class="small muted">spent</span></div><a class="small" href="#/spend/${k}" data-act="filterUncat">Sort these →</a></div>` : ''}</div>`;
});

/* ---------- BILLS ---------- */
route('bills', () => {
  const up = upcomingBills(35); const od = overdueBills();
  const monthly = b => b.freq === 'weekly' ? b.amount * 52 / 12 : b.freq === 'biweekly' ? b.amount * 26 / 12 : b.freq === 'yearly' ? b.amount / 12 : b.freq === 'quarterly' ? b.amount / 3 : b.amount;
  const subs = S.bills.filter(b => b.sub);
  return `${pageHead('Bills & subscriptions', `About ${hl(money(sum(S.bills.map(monthly))))} a month in bills.`, `<button class="btn sm" data-act="billsICS">📅 Add to my calendar</button><button class="btn primary" data-act="editBill">＋ Bill</button>`)}
  <div class="grid g2 top-start">
    <div class="card"><h3><span class="hand">Next 5 weeks</span></h3>${od.length ? `<div class="small muted" style="margin-bottom:4px">Still open from before:</div>${od.map(billRow).join('')}<hr class="dash">` : ''}${up.length ? up.map(billRow).join('') : emptyMsg('No bills yet. Add rent, phone, streaming…')}</div>
    <div class="stack">
      <div class="card"><h3><span class="hand">All bills</span></h3>${S.bills.length ? `<table class="tbl"><tr><th>Bill</th><th>How often</th><th style="text-align:right">Amount</th></tr>${S.bills.map(b => `<tr data-act="editBill" data-id="${b.id}" class="clickrow"><td>${esc(b.name)}${b.autopay ? ' <span class="pill">autopay</span>' : ''}${b.sub ? ' <span class="pill">sub</span>' : ''}</td><td class="small">${FREQ_LABEL[b.freq]}</td><td style="text-align:right" class="money">${money(b.amount)}</td></tr>`).join('')}</table>` : emptyMsg('Nothing here yet.')}</div>
      <div class="card"><h3><span class="hand">Subscriptions</span></h3>${subs.length ? `<div class="row"><div class="stat"><span>Per month</span><b>${money(sum(subs.map(monthly)))}</b></div><div class="stat" style="margin-left:24px"><span>Per year</span><b>${hl(money(sum(subs.map(monthly)) * 12), 'p')}</b></div></div><div class="small muted" style="margin-top:6px">Tick "subscription" on a bill to count it here. Any you forgot you had?</div>` : emptyMsg('Mark a bill as a subscription to see what they cost you a year.')}</div>
    </div>
  </div>`;
});
const FREQ_LABEL = { weekly: 'Weekly', biweekly: 'Every 2 weeks', monthly: 'Monthly', quarterly: 'Every 3 months', yearly: 'Yearly' };

/* ---------- PAYCHECKS ---------- */
route('pay', () => {
  const pds = paydays(5);
  const plan = pds.slice(0, 4).map((p, i) => { const end = pds[i + 1] || ymd(stepPay(parse(p), S.pay.freq)); const bills = billsBetween(p, end); const total = r2(sum(bills.map(x => x.b.amount))); return { p, end, bills, total }; });
  const incomes = S.tx.filter(t => t.kind === 'income').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  return `${pageHead('Paychecks', 'Every paycheck gets a job: bills first, then the rest is yours.', `<button class="btn" data-act="editPay">⚙️ Pay schedule</button><button class="btn primary" data-act="quickIncome">＋ I got paid</button>`)}
  ${S.pay.next ? `<div class="paygrid">${plan.map(({ p, end, bills, total }, i) => `<div class="card paycard ${i === 0 && p <= today() ? 'now' : ''}"><div class="spread"><b class="hand big">${fmtDate(p, { weekday: 'short', month: 'short', day: 'numeric' })}</b><span class="small muted">${money(S.pay.amount)}</span></div><div class="small muted">covers bills until ${fmtDate(ymd(addDays(parse(end), -1)))}</div><div class="paybills">${bills.length ? bills.map(x => `<div class="spread small"><span>${x.paid ? '✓ ' : ''}${esc(x.b.name)} <span class="muted">${fmtDate(x.date)}</span></span><span class="money">${money(x.b.amount)}</span></div>`).join('') : '<div class="small muted">No bills 🎉</div>'}</div><div class="spread payleft"><span>Left for living</span><b>${hl(money(S.pay.amount - total), S.pay.amount - total < 0 ? 'p' : 'g')}</b></div></div>`).join('')}</div>` : `<div class="card">${emptyMsg('Set your pay schedule so I can plan each paycheck.')}<button class="btn primary" data-act="editPay">Set pay schedule</button></div>`}
  <div class="card" style="margin-top:16px"><h3><span class="hand">Money in (latest)</span></h3>${incomes.length ? incomes.map(txRow).join('') : emptyMsg('Nothing logged yet.')}</div>`;
});

/* ---------- ACCOUNTS ---------- */
route('accounts', () => `${pageHead('Accounts', 'No bank login. Just tell me balances now and then. Safe-to-spend uses accounts marked "spend from".', `<button class="btn primary" data-act="editAcct">＋ Account</button>`)}
  <div class="grid g3">${S.accounts.map(a => `<div class="card acct"><div class="spread"><b>${esc(a.name)}</b><span class="pill">${(ACCT_TYPES.find(x => x[0] === a.type) || [, ''])[1]}</span></div><div class="envleft">${hl(money(acctBalance(a)), acctBalance(a) < 0 ? 'p' : 'b')}</div><div class="small muted">${a.spend ? '✓ counted in safe-to-spend' : 'not counted in safe-to-spend'}</div><div class="row" style="margin-top:10px"><button class="btn sm primary" data-act="fixBal" data-id="${a.id}">Update balance</button><button class="btn sm" data-act="editAcct" data-id="${a.id}">Edit</button></div></div>`).join('') || emptyMsg('Add the account you spend from.')}</div>`);
