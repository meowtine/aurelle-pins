/* Paycheck Path — data: state, paycheck engine, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Jordan's paychecks. Changes stay in this demo only.";
const PALETTE = ['#7cc4c4', '#f2cf63', '#b99ce0', '#f19ab3', '#f5b386', '#8fbde8', '#9fd19a', '#e8a0d8', '#c7b299', '#9aa3ad'];
const PAYCOLORS = ['#a8dcdc', '#f6e3a1', '#d5c2ee', '#f7c3d2', '#f9d2b5', '#c3dcf3'];
const FREQS = [['weekly', 'Every week'], ['biweekly', 'Every 2 weeks'], ['semimonthly', 'Twice a month'], ['monthly', 'Once a month'], ['irregular', 'Irregular (I add each one)']];
const BFREQ = [['monthly', 'Every month'], ['quarterly', 'Every 3 months'], ['yearly', 'Once a year'], ['once', 'Just once']];
const BCATS = [['housing', 'Rent / mortgage', '🏠'], ['utilities', 'Utilities', '💡'], ['phone', 'Phone & internet', '📱'], ['insurance', 'Insurance', '🛡️'], ['transport', 'Car & transport', '🚗'], ['debt', 'Debt payment', '💳'], ['subs', 'Subscriptions', '📺'], ['kids', 'Childcare & school', '🎒'], ['health', 'Health', '💊'], ['other', 'Other', '📄']];
const BC = k => BCATS.find(c => c[0] === k) || BCATS[9];
const SCATS = [['groceries', 'Groceries', '🛒', 'need'], ['gas', 'Gas & transport', '⛽', 'need'], ['eat', 'Eating out', '🍔', 'want'], ['coffee', 'Coffee & snacks', '☕', 'want'], ['shop', 'Shopping', '🛍️', 'want'], ['fun', 'Fun', '🎉', 'want'], ['home', 'Home', '🏠', 'need'], ['health', 'Health', '💊', 'need'], ['kids', 'Kids', '🧸', 'need'], ['pets', 'Pets', '🐾', 'need'], ['gifts', 'Gifts', '🎁', 'want'], ['self', 'Self care', '💅', 'want'], ['other', 'Other', '✨', 'want']];
const SC = k => SCATS.find(c => c[0] === k) || SCATS[12];
const TAXK = [['late', 'Late fee', '⏰'], ['sub', 'Forgotten subscription', '🔁'], ['impulse', 'Impulse buy regret', '🛍️'], ['lost', 'Lost / replaced it', '🔑'], ['rush', 'Rush shipping', '📦'], ['waste', 'Food that went bad', '🥬'], ['return', 'Missed a return', '↩️'], ['other', 'Other', '🌀']];
const TK = k => TAXK.find(c => c[0] === k) || TAXK[7];

function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'pastel', currency: 'USD', rounded: false, weekStart: 0, clock24: false, calm: false, bigText: false, lastBackup: 0, lastOpen: '', savePct: 10, weekendEarly: true, coolHours: 72, lead: 0, bufferGoal: 0 },
    incomes: [],   // {id,name,amount,freq,anchor,d1,d2,color}
    extras: [],    // {id,name,amount,date}  one-off / irregular paychecks
    checks: {},    // key -> {amt, got}
    bills: [],     // {id,name,amount,due,freq,month,date,cat,autopay}
    assign: {},    // occKey -> check key
    paid: {},      // occKey -> date
    spends: [],    // {id,d,amount,cat,note}
    funds: [],     // {id,name,emoji,target,saved,by}
    moved: {},     // checkKey -> {save:amt, f_<id>:amt}
    buffer: 0,     // saved toward one paycheck ahead
    wait: [],      // {id,name,price,added,link,state:'wait'|'bought'|'skipped',done}
    tax: []        // {id,d,amount,kind,note}
  };
}
const INC = id => S.incomes.find(i => i.id === id);
const BILL = id => S.bills.find(b => b.id === id);
const FUND = id => S.funds.find(f => f.id === id);

/* ---------- paydays ---------- */
function weekendShift(d) { if (!S.settings.weekendEarly) return d; const x = parse(d), w = x.getDay(); return w === 6 ? shift(d, -1) : w === 0 ? shift(d, -2) : d; }
function dayInMonth(y, m, d) { return ymd(new Date(y, m, d === 'last' || +d > lastDayOf(y, m) ? lastDayOf(y, m) : +d)); }
function paydaysOf(inc, from, to) {
  const out = []; if (!inc.anchor && (inc.freq === 'weekly' || inc.freq === 'biweekly')) return out;
  if (inc.freq === 'weekly' || inc.freq === 'biweekly') { const st = inc.freq === 'weekly' ? 7 : 14; let d = inc.anchor; const back = Math.ceil(daysBetween(from, d) / st); if (back > 0) d = shift(d, -back * st); while (d < from) d = shift(d, st); while (d <= to) { out.push(d); d = shift(d, st); } return out; }
  if (inc.freq === 'semimonthly' || inc.freq === 'monthly') { let x = new Date(parse(from).getFullYear(), parse(from).getMonth() - 1, 1); const end = addMonths(parse(to), 1);
    while (x <= end) { const ds = inc.freq === 'monthly' ? [inc.d1] : [inc.d1, inc.d2]; ds.forEach(dd => { const v = weekendShift(dayInMonth(x.getFullYear(), x.getMonth(), dd)); if (v >= from && v <= to) out.push(v); }); x = addMonths(x, 1); }
    return out.sort(); }
  return out;
}
let _ck = { sig: '', list: [] };
function CHECKS() {
  const sig = JSON.stringify([S.incomes, S.extras, S.settings.weekendEarly, today(), S.checks]); if (sig === _ck.sig) return _ck.list;
  const from = shift(today(), -150), to = shift(today(), 420), L = [];
  S.incomes.forEach((inc, i) => paydaysOf(inc, from, to).forEach(d => { const key = inc.id + '|' + d; const c = S.checks[key] || {}; L.push({ key, date: d, inc: inc.id, name: inc.name, plan: num(inc.amount), amt: c.amt !== undefined && c.amt !== '' ? num(c.amt) : num(inc.amount), got: !!c.got, color: inc.color || PAYCOLORS[i % PAYCOLORS.length] }); }));
  S.extras.forEach(x => { const key = 'x|' + x.id; const c = S.checks[key] || {}; L.push({ key, date: x.date, inc: '', name: x.name, plan: num(x.amount), amt: c.amt !== undefined && c.amt !== '' ? num(c.amt) : num(x.amount), got: !!c.got, extra: x.id, color: '#e3e8ee' }); });
  L.sort((a, b) => a.date.localeCompare(b.date) || a.key.localeCompare(b.key));
  L.forEach((c, i) => { c.n = i; c.color = PAYCOLORS[i % PAYCOLORS.length]; const nx = L.slice(i + 1).find(z => z.date > c.date); c.end = nx ? shift(nx.date, -1) : shift(c.date, 13); c.next = nx ? nx.date : shift(c.date, 14); });
  _ck = { sig, list: L }; return L;
}
const CHK = key => CHECKS().find(c => c.key === key);
function currentCheck(d = today()) { const L = CHECKS(); let c = null; for (const x of L) { if (x.date <= d) c = x; else break; } return c || L[0] || null; }
const upcomingChecks = (n = 8) => { const c = currentCheck(); const L = CHECKS(); const i = c ? L.indexOf(c) : 0; return L.slice(Math.max(0, i), Math.max(0, i) + n); };
const checkOf = d => currentCheck(d);
/* ---------- bills ---------- */
function billDates(b, from, to) {
  const out = [];
  if (b.freq === 'once') { if (b.date >= from && b.date <= to) out.push([b.id + '|once', b.date]); return out; }
  let x = new Date(parse(from).getFullYear(), parse(from).getMonth(), 1); const end = parse(to);
  while (x <= end) { const y = x.getFullYear(), m = x.getMonth(); let ok = b.freq === 'monthly' || (b.freq === 'yearly' && m === (+b.month || 1) - 1) || (b.freq === 'quarterly' && ((m - ((+b.month || 1) - 1)) % 3 + 3) % 3 === 0);
    if (ok) { const d = dayInMonth(y, m, b.due); if (d >= from && d <= to) out.push([b.id + '|' + (b.freq === 'yearly' ? y : ym(x)), d]); } x = addMonths(x, 1); }
  return out;
}
/* bills find a paycheck: the latest paycheck before the due date that can afford it */
let _oc = { sig: '', list: [] };
function allOccs() {
  const L = CHECKS(); const sig = JSON.stringify([_ck.sig, S.bills, S.assign, S.paid, S.settings.savePct, S.settings.lead]); if (sig === _oc.sig) return _oc.list;
  const from = shift(today(), -150), to = shift(today(), 420), O = [];
  S.bills.forEach(b => billDates(b, from, to).forEach(([key, date]) => O.push({ key, bill: b.id, b, date, amt: num(b.amount), check: '', paid: S.paid[key] || '' })));
  O.sort((a, b) => a.date.localeCompare(b.date) || b.amt - a.amt);
  const room = {}; L.forEach(c => room[c.key] = c.amt * (1 - num(S.settings.savePct) / 100));
  O.forEach(o => { const m = S.assign[o.key]; if (m && room[m] !== undefined) { o.check = m; room[m] -= o.amt; } });
  O.filter(o => !o.check).forEach(o => { const lim = shift(o.date, -(+S.settings.lead || 0)), lo = shift(o.date, -31);
    const C = L.filter(c => c.date <= lim && c.date >= lo).reverse();
    let pick = C.find(c => room[c.key] >= o.amt) || C.slice().sort((a, b) => room[b.key] - room[a.key])[0] || L.find(c => c.date >= shift(o.date, -45));
    if (pick) { o.check = pick.key; room[pick.key] -= o.amt; } });
  _oc = { sig, list: O }; return O;
}
function occs(from, to) { return allOccs().filter(o => o.date >= from && o.date <= to); }
function billsFor(c) { if (!c) return []; return allOccs().filter(o => o.check === c.key); }
/* ---------- funds ---------- */
function fundShare(f, c) { const left = Math.max(0, num(f.target) - num(f.saved)); if (left <= 0) return 0; const L = CHECKS().filter(x => x.date >= (c ? c.date : today()) && (!f.by || x.date <= f.by)); return r2(left / Math.max(1, L.length)); }
/* ---------- the plan for one paycheck ---------- */
function planFor(c) {
  if (!c) return null; const mv = S.moved[c.key] || {};
  const B = billsFor(c), bills = sum(B.map(o => o.amt));
  const save = mv.save !== undefined ? num(mv.save) : r2(c.amt * num(S.settings.savePct) / 100);
  const F = S.funds.map(f => ({ f, amt: mv['f_' + f.id] !== undefined ? num(mv['f_' + f.id]) : fundShare(f, c), moved: mv['f_' + f.id] !== undefined })).filter(x => x.amt > 0 || x.moved);
  const funds = sum(F.map(x => x.amt));
  const spending = r2(c.amt - bills - save - funds);
  const SP = S.spends.filter(s => s.d >= c.date && s.d <= c.end); const spent = r2(sum(SP.map(s => s.amount)));
  const left = r2(spending - spent);
  const isCur = currentCheck() && currentCheck().key === c.key;
  const daysLeft = isCur ? Math.max(1, daysBetween(today(), c.next)) : Math.max(1, daysBetween(c.date, c.next));
  const spentToday = isCur ? sum(SP.filter(s => s.d === today()).map(s => s.amount)) : 0;
  const safeToday = r2((left + spentToday) / daysLeft - spentToday);
  return { c, B, bills, save, saveMoved: mv.save !== undefined, F, funds, spending, SP, spent, left, daysLeft, safeToday, perDay: r2(spending / Math.max(1, daysBetween(c.date, c.next))), paidAll: B.every(o => o.paid) };
}
/* bonus paycheck months (3rd biweekly / 5th weekly) */
function bonusMonths() { const out = []; S.incomes.filter(i => i.freq === 'weekly' || i.freq === 'biweekly').forEach(inc => { const lim = inc.freq === 'weekly' ? 4 : 2; const by = {}; paydaysOf(inc, today().slice(0, 8) + '01', shift(today(), 365)).forEach(d => (by[d.slice(0, 7)] = by[d.slice(0, 7)] || []).push(d)); Object.entries(by).forEach(([m, L]) => { if (L.length > lim) out.push({ m, inc, d: L[L.length - 1] }); }); }); return out.sort((a, b) => a.d.localeCompare(b.d)); }
const monthlyBills = () => sum(S.bills.map(b => b.freq === 'monthly' ? num(b.amount) : b.freq === 'quarterly' ? num(b.amount) / 3 : b.freq === 'yearly' ? num(b.amount) / 12 : 0));
const monthlyIncome = () => sum(S.incomes.map(i => num(i.amount) * ({ weekly: 52 / 12, biweekly: 26 / 12, semimonthly: 2, monthly: 1 }[i.freq] || 0)));
const bufferGoal = () => num(S.settings.bufferGoal) || Math.round(monthlyBills() + sum(S.spends.filter(s => s.d >= shift(today(), -30)).map(s => s.amount)) || 1000);
const taxTotal = (days = 9999) => r2(sum(S.tax.filter(t => t.d >= shift(today(), -days)).map(t => t.amount)));
const waitReady = w => w.state === 'wait' && (Date.now() - w.added) / 36e5 >= (S.settings.coolHours || 72);
const savedByWaiting = () => r2(sum(S.wait.filter(w => w.state === 'skipped').map(w => num(w.price))));

/* ---------- demo ---------- */
function seedDemo() {
  const t = today(), td = parse(t);
  Object.assign(S.settings, { name: 'Jordan', theme: 'pastel', savePct: 10 });
  // biweekly Friday paycheck anchored so the current one started a few days ago
  let a = t; while (parse(a).getDay() !== 5) a = shift(a, -1);
  S.incomes = [{ id: 'i1', name: 'Paycheck', amount: 2150, freq: 'biweekly', anchor: a, d1: 1, d2: 15, color: PAYCOLORS[0] }, { id: 'i2', name: 'Etsy shop', amount: 220, freq: 'monthly', anchor: '', d1: 25, d2: 15, color: PAYCOLORS[2] }];
  const B = (name, amount, due, cat, o = {}) => S.bills.push(Object.assign({ id: 'b' + uid(), name, amount, due, freq: 'monthly', month: 1, date: '', cat, autopay: false }, o));
  B('Rent', 1350, 1, 'housing'); B('Car payment', 289, 12, 'transport', { autopay: true }); B('Car insurance', 118, 20, 'insurance', { autopay: true }); B('Electric', 84, 17, 'utilities'); B('Phone', 55, 8, 'phone', { autopay: true }); B('Internet', 60, 22, 'phone');
  B('Student loan', 210, 26, 'debt'); B('Credit card', 120, 14, 'debt'); B('Spotify', 11.99, 3, 'subs', { autopay: true }); B('Netflix', 15.49, 19, 'subs', { autopay: true }); B('Gym', 29, 5, 'health', { autopay: true }); B('Renters insurance', 168, 15, 'insurance', { freq: 'yearly', month: td.getMonth() + 2 > 12 ? 1 : td.getMonth() + 2 });
  CHECKS().filter(c => c.date <= t).forEach(c => { S.checks[c.key] = { amt: c.inc === 'i1' ? 2150 : 220, got: true }; });
  occs(shift(t, -60), t).forEach(o => { if (o.date < t) S.paid[o.key] = o.date; });
  S.funds = [{ id: 'f1', name: 'Car repairs', emoji: '🔧', target: 600, saved: 260, by: '' }, { id: 'f2', name: 'Christmas gifts', emoji: '🎄', target: 500, saved: 120, by: `${td.getFullYear()}-11-30` }, { id: 'f3', name: 'Vet visit', emoji: '🐶', target: 250, saved: 180, by: shift(t, 60) }];
  const cur = currentCheck(); const sp = [[0, 46.2, 'groceries', 'Trader Joe’s'], [0, 6.5, 'coffee', ''], [1, 38, 'gas', ''], [1, 14.9, 'eat', 'Tacos'], [2, 23.4, 'shop', 'Target run'], [3, 61.8, 'groceries', ''], [3, 9.99, 'fun', 'Movie rental'], [4, 18, 'pets', 'Dog food']];
  sp.forEach(([k, amount, cat, note]) => { const d = shift(cur.date, k); if (d <= t) S.spends.push({ id: 's' + uid(), d, amount, cat, note }); });
  for (let k = 3; k <= 40; k += 3) S.spends.push({ id: 's' + uid(), d: shift(cur.date, -k), amount: [32.5, 12, 54.1, 7.25, 41, 19.9][k % 6], cat: ['groceries', 'coffee', 'groceries', 'eat', 'gas', 'shop'][k % 6], note: '' });
  S.moved[cur.key] = { save: r2(2150 * .1) };
  S.buffer = 640; S.settings.bufferGoal = 2400;
  S.wait = [{ id: 'w1', name: 'Wireless earbuds', price: 79, added: Date.now() - 80 * 36e5, link: '', state: 'wait' }, { id: 'w2', name: 'Cute planner stickers', price: 24, added: Date.now() - 20 * 36e5, link: '', state: 'wait' }, { id: 'w3', name: 'Air fryer', price: 119, added: Date.now() - 9 * 864e5, state: 'skipped', done: shift(t, -6) }, { id: 'w4', name: 'Running shoes', price: 95, added: Date.now() - 12 * 864e5, state: 'bought', done: shift(t, -9) }];
  S.tax = [{ id: 'x1', d: shift(t, -40), amount: 35, kind: 'late', note: 'Credit card, forgot the date' }, { id: 'x2', d: shift(t, -25), amount: 14.99, kind: 'sub', note: 'Free trial turned paid' }, { id: 'x3', d: shift(t, -11), amount: 12, kind: 'rush', note: '' }, { id: 'x4', d: shift(t, -5), amount: 22, kind: 'waste', note: 'Forgot the salad stuff' }];
  S.onboarded = true;
}
