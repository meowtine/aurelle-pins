/* Kitchen Table — data: state, money engine, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Sam & Alex's family budget. Changes stay in this demo only.";
const PALETTE = ['#e0483e', '#2f6fb3', '#3f9a6b', '#e8a13a', '#8a63c9', '#d9649a', '#4aa7b5', '#8b6b4a', '#6b7280', '#c0a020'];
const GROUPS = [['needs', 'Needs', 50], ['wants', 'Wants', 30], ['savings', 'Savings & debt', 20]];
const FREQ = [['weekly', 'Every week', 52], ['biweekly', 'Every 2 weeks', 26], ['semi', 'Twice a month', 24], ['monthly', 'Every month', 12]];
const SPLITS = [['shared', 'Shared'], ['mine', 'Just for me'], ['custom', 'Custom split']];
const ENV_PICKS = [['🏠', 'Rent / mortgage', 'needs'], ['🛒', 'Groceries', 'needs'], ['💡', 'Utilities', 'needs'], ['🚗', 'Car & gas', 'needs'], ['🧒', 'Kids & childcare', 'needs'], ['🩺', 'Health', 'needs'], ['🛡️', 'Insurance', 'needs'], ['📱', 'Phone & internet', 'needs'],
  ['🍽️', 'Eating out', 'wants'], ['🎉', 'Fun & date night', 'wants'], ['🛍️', 'Shopping', 'wants'], ['📺', 'Subscriptions', 'wants'], ['🎁', 'Gifts', 'wants'], ['✈️', 'Travel', 'wants'], ['🐾', 'Pets', 'needs'], ['🏋️', 'Fitness', 'wants'],
  ['🐷', 'Savings', 'savings'], ['💳', 'Extra debt payment', 'savings'], ['🚨', 'Emergency fund', 'savings']];

function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(), _del: {},
    settings: { household: 'Our home', currency: 'USD', rounded: false, theme: 'ink', weekStart: 1, split: 'income', pct: 50, lockBefore: '', calm: false, bigText: false, lastBackup: 0, lastOpen: '', clock24: false, _u: 0 },
    people: [],    // {id,name,emoji,color,fun,uid}
    envs: [],      // {id,name,emoji,group,budget,rollover,owner:'shared'|pid}
    txs: [],       // {id,date,amt,kind:'out'|'in'|'settle',cat,who,split,share,note,photo,billId,goalId,to,by}
    incomes: [],   // {id,who,name,amt,freq,next}
    bills: [],     // {id,name,emoji,amt,due,cat,who:'shared'|pid,autopay,sub,paid:[ym]}
    goals: [],     // {id,name,emoji,target,date,log:[{d,amt,who}]}
    debts: [],     // {id,name,bal,apr,min}
    accounts: [],  // {id,name,kind:'asset'|'debt',bal,snaps:{ym:bal}}
    wishes: [],    // {id,name,price,added,who,link,bought}
    dates: []      // money dates {id,date,wins,worries,plan,done:[]}
  };
}
const P = id => S.people.find(p => p.id === id) || { id: '', name: 'Someone', emoji: '🙂', color: '#6b7280', fun: 0 };
const ENV = id => S.envs.find(e => e.id === id) || { id: '', name: 'Uncategorized', emoji: '❔', group: 'wants', budget: 0 };
const inMonth = (d, k) => d && d.slice(0, 7) === k;
const monthlyOf = (amt, freq) => num(amt) * ((FREQ.find(f => f[0] === freq) || FREQ[3])[2]) / 12;
function incomeOf(pid) { return sum(S.incomes.filter(i => !pid || i.who === pid).map(i => monthlyOf(i.amt, i.freq))); }
/* split percentages (fraction per person) */
function pctMap() {
  const ids = S.people.map(p => p.id); const m = {}; if (!ids.length) return m;
  if (S.settings.split === 'income') { const tot = incomeOf(); if (tot > 0) { ids.forEach(id => m[id] = incomeOf(id) / tot); return m; } }
  if (S.settings.split === 'custom' && ids.length === 2) { m[ids[0]] = clamp(num(S.settings.pct), 0, 100) / 100; m[ids[1]] = 1 - m[ids[0]]; return m; }
  ids.forEach(id => m[id] = 1 / ids.length); return m;
}
function sharesOf(t) { // pid -> amount this person "consumed"
  const o = {}; if (t.kind !== 'out') return o;
  if (t.split === 'mine') { o[t.who] = num(t.amt); return o; }
  const pm = t.split === 'custom' && t.share ? Object.fromEntries(Object.entries(t.share).map(([k, v]) => [k, num(v) / 100])) : pctMap();
  for (const id in pm) o[id] = num(t.amt) * pm[id]; return o;
}
/* balances: positive = is owed money */
function balances() {
  const b = {}; S.people.forEach(p => b[p.id] = 0);
  S.txs.forEach(t => {
    if (t.kind === 'out' && t.split !== 'mine') { b[t.who] = (b[t.who] || 0) + num(t.amt); const sh = sharesOf(t); for (const id in sh) b[id] = (b[id] || 0) - sh[id]; }
    if (t.kind === 'settle') { b[t.who] = (b[t.who] || 0) + num(t.amt); b[t.to] = (b[t.to] || 0) - num(t.amt); }
  });
  return b;
}
function whoOwes() { const b = balances(), ids = Object.keys(b).filter(id => S.people.some(p => p.id === id)); if (ids.length < 2) return null; ids.sort((x, y) => b[x] - b[y]); const debtor = ids[0], cred = ids[ids.length - 1], amt = r2(Math.min(-b[debtor], b[cred])); return amt >= .01 ? { from: debtor, to: cred, amt } : null; }
const txsIn = k => S.txs.filter(t => inMonth(t.date, k));
const spentIn = (k, cat) => sum(txsIn(k).filter(t => t.kind === 'out' && (!cat || t.cat === cat)).map(t => t.amt));
const incomeIn = k => sum(txsIn(k).filter(t => t.kind === 'in').map(t => t.amt));
function envLeft(e, k) { // with rollover
  let carry = 0;
  if (e.rollover) { const first = S.txs.filter(t => t.cat === e.id).map(t => t.date.slice(0, 7)).sort()[0] || k; let m = monthsBetween(first, k) > 12 ? addYM(k, -12) : first; while (m < k) { carry += num(e.budget) - spentIn(m, e.id); m = addYM(m, 1); } }
  return num(e.budget) + carry - spentIn(k, e.id);
}
function funLeft(p, k) { return num(p.fun) - sum(txsIn(k).filter(t => t.kind === 'out' && t.split === 'mine' && t.who === p.id).map(t => t.amt)); }
function billDue(b, k) { const [y, m] = k.split('-').map(Number); return `${k}-${pad(Math.min(b.due || 1, lastDayOf(y, m - 1)))}`; }
const billPaid = (b, k) => (b.paid || []).includes(k);
function paydays(inc, from, to) { // dates in range
  const out = []; if (!inc.next) return out; let d = inc.next; let guard = 0;
  const step = x => inc.freq === 'weekly' ? shift(x, 7) : inc.freq === 'biweekly' ? shift(x, 14) : inc.freq === 'semi' ? (+x.slice(8) < 15 ? x.slice(0, 8) + '15' : ymd(new Date(+x.slice(0, 4), +x.slice(5, 7), 1))) : ymd(addMonths(parse(x), 1));
  const back = x => inc.freq === 'weekly' ? shift(x, -7) : inc.freq === 'biweekly' ? shift(x, -14) : inc.freq === 'semi' ? (+x.slice(8) > 1 && +x.slice(8) <= 15 ? x.slice(0, 8) + '01' : x.slice(0, 8) + '15') : ymd(addMonths(parse(x), -1));
  while (d > from && guard++ < 400) d = back(d); guard = 0;
  while (d <= to && guard++ < 400) { if (d >= from) out.push(d); d = step(d); } return out;
}
function goalSaved(g) { return sum((g.log || []).map(l => l.amt)); }
function goalMonthly(g) { const left = num(g.target) - goalSaved(g); if (left <= 0 || !g.date) return 0; const m = Math.max(1, monthsBetween(thisMonth(), g.date.slice(0, 7))); return left / m; }
/* debt payoff simulation */
function simulate(order, extra) {
  const D = S.debts.filter(d => num(d.bal) > 0).map(d => ({ ...d, b: num(d.bal) }));
  if (!D.length) return { months: 0, interest: 0, plan: [] };
  const sortF = order === 'avalanche' ? (a, b) => num(b.apr) - num(a.apr) : order === 'snowball' ? (a, b) => a.b - b.b : () => 0;
  let m = 0, interest = 0; const plan = {}; const budget = sum(D.map(d => num(d.min))) + num(extra);
  while (D.some(d => d.b > .005) && m < 600) {
    m++; D.forEach(d => { if (d.b > 0) { const i = d.b * num(d.apr) / 1200; d.b += i; interest += i; } });
    let pool = budget; D.forEach(d => { if (d.b > 0) { const p = Math.min(d.b, num(d.min)); d.b -= p; pool -= p; } });
    D.filter(d => d.b > 0).sort(sortF).forEach(d => { if (pool <= 0) return; const p = Math.min(d.b, pool); d.b -= p; pool -= p; });
    D.forEach(d => { if (d.b <= .005 && !plan[d.id]) plan[d.id] = m; });
  }
  return { months: m, interest, plan, stuck: m >= 600 };
}
function netWorth() { return sum(S.accounts.map(a => a.kind === 'debt' ? -num(a.bal) : num(a.bal))) - sum(S.debts.filter(d => !S.accounts.some(a => a.debtId === d.id)).map(d => num(d.bal))); }
const PERSON_COLORS = ['#2f6fb3', '#e0483e', '#3f9a6b', '#e8a13a', '#8a63c9'];
function newPerson(name, i) { return { id: 'p' + uid(), name, emoji: ['🧑', '👩', '🧒', '👧', '👦'][i % 5], color: PERSON_COLORS[i % 5], fun: 0, uid: '' }; }

/* ---------- demo ---------- */
function seedDemo() {
  S.onboarded = true; S.settings.household = 'Sam & Alex'; S.settings.lastBackup = Date.now(); S.settings.split = 'income';
  const sam = { ...newPerson('Sam', 0), emoji: '👩', fun: 150 }, alex = { ...newPerson('Alex', 1), emoji: '🧔', fun: 150 }; S.people = [sam, alex];
  const t = today(), k = thisMonth(), pk = addYM(k, -1);
  const mk = (emoji, name, group, budget, o = {}) => ({ id: 'e' + uid(), name, emoji, group, budget, rollover: false, owner: 'shared', ...o });
  const E = { rent: mk('🏠', 'Rent', 'needs', 1850), groc: mk('🛒', 'Groceries', 'needs', 750, { rollover: true }), util: mk('💡', 'Utilities', 'needs', 240), car: mk('🚗', 'Car & gas', 'needs', 320), kids: mk('🧒', 'Kids & daycare', 'needs', 900), phone: mk('📱', 'Phone & internet', 'needs', 140),
    eat: mk('🍽️', 'Eating out', 'wants', 250), date: mk('🎉', 'Date night', 'wants', 120), shop: mk('🛍️', 'Household & shopping', 'wants', 200), subs: mk('📺', 'Subscriptions', 'wants', 55), gift: mk('🎁', 'Gifts', 'wants', 80, { rollover: true }), save: mk('🐷', 'Savings', 'savings', 600), debt: mk('💳', 'Extra debt payment', 'savings', 250) };
  S.envs = Object.values(E);
  S.incomes = [{ id: 'i' + uid(), who: sam.id, name: 'Sam · Clinic paycheck', amt: 2150, freq: 'biweekly', next: shift(t, 2) }, { id: 'i' + uid(), who: alex.id, name: 'Alex · Design studio', amt: 3600, freq: 'monthly', next: `${addYM(k, 1)}-01` }];
  const B = (emoji, name, amt, due, cat, who, o = {}) => ({ id: 'b' + uid(), name, emoji, amt, due, cat: cat.id, who, autopay: false, sub: false, paid: [], ...o });
  S.bills = [B('🏠', 'Rent', 1850, 1, E.rent, 'shared', { paid: [pk, k] }), B('💡', 'Electric', 96, 12, E.util, 'shared', { paid: [pk, k] }), B('🚿', 'Water', 48, 18, E.util, 'shared', { paid: [pk] }), B('📶', 'Internet', 70, 20, E.phone, 'shared', { autopay: true, paid: [pk] }),
    B('📱', 'Phones', 70, 22, E.phone, 'shared', { autopay: true, paid: [pk] }), B('🧒', 'Daycare', 900, 5, E.kids, 'shared', { paid: [pk, k] }), B('🎬', 'Netflix', 15.49, 9, E.subs, 'shared', { sub: true, autopay: true, paid: [pk, k] }), B('🎵', 'Spotify Duo', 16.99, 15, E.subs, 'shared', { sub: true, autopay: true, paid: [pk] }),
    B('🚗', 'Car insurance', 132, 25, E.car, 'shared', { autopay: true, paid: [pk] }), B('🏋️', 'Sam · Gym', 39, 3, E.shop, sam.id, { sub: true, paid: [pk, k] })];
  const T = []; const add = (d, amt, cat, who, note, o = {}) => T.push({ id: 'x' + uid(), date: d, amt, kind: 'out', cat: cat ? cat.id : '', who: who.id, split: 'shared', note, by: who.id, ...o });
  // last month (full)
  [[1, 1850, E.rent, alex, 'Rent'], [3, 132.4, E.groc, sam, 'Trader Joe’s'], [5, 900, E.kids, sam, 'Daycare'], [6, 48, E.eat, alex, 'Tacos'], [9, 15.49, E.subs, alex, 'Netflix'], [10, 168.2, E.groc, alex, 'Costco'], [12, 96, E.util, sam, 'Electric'], [14, 62, E.car, sam, 'Gas'], [15, 16.99, E.subs, sam, 'Spotify'],
   [16, 84, E.date, alex, 'Dinner + movie'], [17, 141.8, E.groc, sam, 'Groceries'], [18, 48, E.util, alex, 'Water'], [20, 70, E.phone, sam, 'Internet'], [21, 55, E.shop, sam, 'Target run'], [22, 70, E.phone, alex, 'Phones'], [24, 155.3, E.groc, alex, 'Groceries'], [25, 132, E.car, alex, 'Car insurance'], [27, 39, E.eat, sam, 'Pizza night'], [28, 600, E.save, alex, 'To savings']]
    .forEach(([d, a, c, w, n]) => add(`${pk}-${pad(d)}`, a, c, w, n));
  add(`${pk}-08`, 64, E.shop, sam, 'New shoes', { split: 'mine' }); add(`${pk}-19`, 45, E.eat, alex, 'Lunch w/ team', { split: 'mine' });
  for (let i = 5; i >= 2; i--) { const m = addYM(k, -i); [[1, 1850, E.rent, alex, 'Rent'], [4, 146.2 + i * 7, E.groc, sam, 'Groceries'], [5, 900, E.kids, sam, 'Daycare'], [11, 96 + i * 4, E.util, alex, 'Electric'], [13, 171.5 - i * 6, E.groc, alex, 'Costco'], [16, 64 + i * 3, E.car, sam, 'Gas'], [19, 58 + i * 9, E.eat, alex, 'Dinner out'], [23, 139.9, E.groc, sam, 'Groceries'], [26, 132, E.car, alex, 'Car insurance'], [27, 70, E.phone, sam, 'Internet'], [28, 600, E.save, alex, 'To savings']].forEach(([d, a, c, w, n]) => add(`${m}-${pad(d)}`, a, c, w, n)); }
  // this month to date
  const td = +t.slice(8);
  [[1, 1850, E.rent, alex, 'Rent'], [2, 118.6, E.groc, sam, 'Trader Joe’s'], [3, 39, E.shop, sam, 'Gym', { split: 'mine' }], [5, 900, E.kids, sam, 'Daycare'], [6, 54, E.eat, alex, 'Thai takeout'], [7, 162.9, E.groc, alex, 'Costco'], [8, 58, E.car, sam, 'Gas'], [9, 15.49, E.subs, alex, 'Netflix'],
   [10, 72, E.date, sam, 'Bowling date 🎳'], [11, 96, E.util, alex, 'Electric'], [11, 38, E.gift, sam, 'Birthday gift for Mia'], [12, 86.4, E.groc, sam, 'Groceries'], [12, 28, E.eat, alex, 'Coffee + bagels', { split: 'mine' }], [13, 46.5, E.shop, alex, 'Hardware store']]
    .filter(r => r[0] <= td).forEach(([d, a, c, w, n, o]) => add(`${k}-${pad(d)}`, a, c, w, n, o || {}));
  S.incomes.forEach(i => paydays(i, pk + '-01', t).forEach(d => T.push({ id: 'x' + uid(), date: d, amt: i.amt, kind: 'in', cat: '', who: i.who, note: 'Paycheck', by: i.who })));
  if (td >= 13) T.push({ id: 'x' + uid(), date: `${k}-13`, amt: 300, kind: 'in', cat: '', who: alex.id, note: 'Freelance logo', by: alex.id });
  S.incomes.forEach(i => paydays(i, addYM(k, -5) + '-01', shift(pk + '-01', -1)).forEach(d => T.push({ id: 'x' + uid(), date: d, amt: i.amt, kind: 'in', cat: '', who: i.who, note: 'Paycheck', by: i.who })));
  const pEnd = `${pk}-${pad(lastDayOf(+pk.slice(0, 4), +pk.slice(5) - 1))}`;
  for (let m = addYM(k, -5); m <= pk; m = addYM(m, 1)) { const e = `${m}-${pad(lastDayOf(+m.slice(0, 4), +m.slice(5) - 1))}`; S.txs = T.filter(x => x.date <= e); const ow = whoOwes(); if (ow) T.push({ id: 'x' + uid(), date: e, amt: ow.amt, kind: 'settle', who: ow.from, to: ow.to, note: 'Settled up', by: ow.from }); }
  S.txs = T; S.settings.lockBefore = pEnd;
  S.goals = [{ id: 'g' + uid(), name: 'Emergency fund', emoji: '🚨', target: 10000, date: '2027-12-31', log: [{ d: shift(t, -200), amt: 4200, who: alex.id }, { d: shift(t, -40), amt: 600, who: alex.id }] },
    { id: 'g' + uid(), name: 'Beach trip in July', emoji: '🏖️', target: 2400, date: '2027-06-30', log: [{ d: shift(t, -60), amt: 500, who: sam.id }, { d: shift(t, -10), amt: 250, who: alex.id }] },
    { id: 'g' + uid(), name: 'New couch', emoji: '🛋️', target: 1200, date: '2027-04-30', log: [{ d: shift(t, -30), amt: 380, who: sam.id }] }];
  S.debts = [{ id: 'd' + uid(), name: 'Visa card', bal: 3240, apr: 22.9, min: 95 }, { id: 'd' + uid(), name: 'Car loan', bal: 11800, apr: 6.4, min: 310 }, { id: 'd' + uid(), name: 'Student loan', bal: 18400, apr: 4.5, min: 210 }];
  S.accounts = [{ id: 'a' + uid(), name: 'Joint checking', kind: 'asset', bal: 3820, snaps: {} }, { id: 'a' + uid(), name: 'High-yield savings', kind: 'asset', bal: 5980, snaps: {} }, { id: 'a' + uid(), name: '401(k)s', kind: 'asset', bal: 28600, snaps: {} }, { id: 'a' + uid(), name: 'Car (value)', kind: 'asset', bal: 15500, snaps: {} }];
  const nw = [41200, 42900, 44100, 45800, 46700, 48300]; for (let i = 5; i >= 0; i--) { const m = addYM(k, -i - 1); S.accounts[0].snaps[m] = 1; } S.settings.nwHist = Object.fromEntries(nw.map((v, i) => [addYM(k, i - 6), v]));
  S.wishes = [{ id: 'w' + uid(), name: 'Stand mixer', price: 329, added: shift(t, -24), who: sam.id, link: '', bought: false }, { id: 'w' + uid(), name: 'Bike trailer for Mia', price: 189, added: shift(t, -8), who: alex.id, link: '', bought: false }, { id: 'w' + uid(), name: 'Noise-cancelling headphones', price: 249, added: shift(t, -2), who: alex.id, link: '', bought: false }];
  S.dates = [{ id: 'm' + uid(), date: shift(t, -26), wins: 'Paid off the dentist bill, stayed under on groceries', worries: 'Car needs tires soon', plan: 'Start a car sinking fund, $50/paycheck', done: [] }];
}
const THEMES = [['ink', 'Sketchbook', ['#fffefa', '#1d1d1f', '#e0483e']], ['blueprint', 'Blueprint', ['#f3f7fc', '#23446e', '#e8a13a']], ['sage', 'Sage kitchen', ['#f6f8f2', '#3d5a45', '#c8794a']], ['blush', 'Blush', ['#fff7f6', '#5a3a42', '#d9649a']], ['night', 'Late night', ['#191b22', '#eceae4', '#ff7b6b']]];
