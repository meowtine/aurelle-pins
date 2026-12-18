/* Ta-Da List — data: state, parsing, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Alex's to-do list. Changes stay in this demo only.";
const PALETTE = ['#f26a21', '#2f9e8f', '#f2b134', '#d9577b', '#6c7fd8', '#8a5cc2', '#5aa05a', '#c9713f', '#3f8fc9', '#7a6a5f'];
const BUCKETS = [['inbox', 'Brain dump', '🧠'], ['today', 'Today', '☀️'], ['week', 'This week', '📅'], ['later', 'Later', '🕰️'], ['someday', 'Someday', '☁️']];
const BK = k => BUCKETS.find(b => b[0] === k) || BUCKETS[0];
const ENERGY = [[1, 'Low', '🪫'], [2, 'Medium', '🔋'], [3, 'High', '⚡']];
const EN = e => ENERGY.find(x => x[0] === +e) || ENERGY[1];
const REPS = [['', 'Does not repeat'], ['daily', 'Every day'], ['weekdays', 'Weekdays'], ['weekly', 'Every week'], ['monthly', 'Every month']];
const STEP_TPL = [[/e-?mail|reply|inbox|message|text /i, ['Open the email', 'Write 2 messy sentences', 'Read it once', 'Send it']], [/call|phone|appointment|book |schedule|dentist|doctor/i, ['Find the number or website', 'Write down what to say', 'Call or book it', 'Put the date in the calendar']],
  [/clean|tidy|declutter|dishes|vacuum|organi[sz]e/i, ['Set a 10-minute timer', 'Trash first', 'Put things back where they live', 'Quick wipe', 'Stop when the timer ends']], [/write|report|essay|draft|blog|post|proposal|presentation|slides/i, ['Open a blank doc and name it', 'Write a messy outline', 'Write the first paragraph badly', 'Fill in one section', 'Fix it later']],
  [/shop|buy|order|groceries|amazon/i, ['Make the list', 'Check what you already have', 'Order it or go']], [/pay|bill|tax|bank|invoice|budget/i, ['Log in', 'Check the amount and date', 'Pay it', 'Save the confirmation']],
  [/laundry|wash /i, ['Gather the clothes', 'Start the wash', 'Move to the dryer', 'Fold while watching something', 'Put away']], [/study|homework|learn|read/i, ['Get the book or link open', 'Read for 10 minutes', 'Write 3 things you learned']]];
const STEP_DEF = ['Get what you need in front of you', 'Do the tiniest first step', 'Work for 10 minutes', 'Decide the next step'];
const suggestSteps = t => (STEP_TPL.find(([re]) => re.test(t + ' ')) || [0, STEP_DEF])[1];
const TREAT_IDEAS = [['🎵', 'One song dance break', 5], ['☕', 'Fancy coffee', 15], ['📱', '15 min guilt-free scrolling', 10], ['🍫', 'A little treat', 10], ['🛁', 'Bath with a face mask', 25], ['🎮', 'An hour of games', 30], ['🛍️', 'Small online order', 60]];

function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'orange', weekStart: 1, clock24: false, calm: false, bigText: false, lastBackup: 0, lastOpen: '', currency: 'USD', rounded: true, freeHours: 4, mustMax: 3, sound: true, defEst: 15 },
    tasks: [],    // {id,title,list,bucket,must,due,est,energy,steps[{t,done}],notes,rep,done,doneAt,actual,created,tday,order}
    lists: [],    // {id,name,emoji,color}
    treats: [],   // {id,emoji,name,cost}
    spent: 0, claimed: [],
    weeks: {}     // weekStart -> {wins:[text], done:[bool]}
  };
}
const T = id => S.tasks.find(t => t.id === id);
const LST = id => S.lists.find(l => l.id === id);
function newTask(o = {}) { return Object.assign({ id: 't' + uid(), title: '', list: '', bucket: 'inbox', must: false, due: '', est: '', energy: 2, steps: [], notes: '', rep: '', done: '', doneAt: 0, actual: 0, created: today(), tday: '', order: Date.now() }, o); }
const openTasks = () => S.tasks.filter(t => !t.done);
const isToday = t => !t.done && (t.bucket === 'today' || (t.due && t.due <= today()));
const todayTasks = () => openTasks().filter(isToday).sort((a, b) => (b.must - a.must) || (a.order - b.order));
const fromBefore = t => (t.due && t.due < today()) || (t.bucket === 'today' && t.tday && t.tday < today());
const doneOn = d => S.tasks.filter(t => t.done === d);
const estOf = t => num(t.est) || S.settings.defEst || 15;
const pts = t => t.must ? 3 : 1;
const ptsTotal = () => sum(S.tasks.filter(t => t.done).map(pts));
const ptsLeft = () => ptsTotal() - S.spent;
/* time blindness: how long things really take vs your guess */
function guessRatio() { const L = S.tasks.filter(t => t.done && num(t.est) && num(t.actual)).slice(-40); if (L.length < 3) return 1; return Math.round(sum(L.map(t => t.actual)) / sum(L.map(t => num(t.est))) * 10) / 10; }
/* quick add parser: "call mom 10m #home @tomorrow !" */
const WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
function parseQuick(line) {
  let s = ' ' + line.trim() + ' ', o = {};
  if (/\s!\s|!$|^!/.test(line.trim()) || /\s!(?=\s)/.test(s)) { o.must = true; s = s.replace(/\s!(?=\s)/g, ' '); }
  s = s.replace(/\s~?(\d{1,3})\s?(m|min|mins|minutes)(?=\s)/i, (_, n) => { o.est = +n; return ' '; }).replace(/\s~?(\d(?:\.\d)?)\s?(h|hr|hrs|hours?)(?=\s)/i, (_, n) => { o.est = Math.round(+n * 60); return ' '; });
  s = s.replace(/\s#([\w-]+)(?=\s)/, (m, n) => { const l = S.lists.find(x => x.name.toLowerCase().replace(/\s+/g, '') === n.toLowerCase() || x.name.toLowerCase().startsWith(n.toLowerCase())); if (l) { o.list = l.id; return ' '; } return m; });
  s = s.replace(/\s@([\w/-]+)(?=\s)/i, (m, w) => { const d = dueWord(w); if (d) { o.due = d; return ' '; } return m; });
  o.title = s.replace(/\s+/g, ' ').trim(); return o;
}
function dueWord(w) { w = w.toLowerCase(); if (w === 'today') return today(); if (w === 'tomorrow' || w === 'tmr' || w === 'tmrw') return shift(today(), 1); if (w === 'nextweek') return shift(weekStartOf(today()), 7);
  const i = WD.findIndex(x => w.startsWith(x)); if (i >= 0) { const d = (i - parse(today()).getDay() + 7) % 7 || 7; return shift(today(), d); }
  const m = w.match(/^(\d{1,2})\/(\d{1,2})$/); if (m) { let y = +today().slice(0, 4); let d = `${y}-${pad(m[1])}-${pad(m[2])}`; if (d < today()) d = `${y + 1}-${pad(m[1])}-${pad(m[2])}`; return d; } if (/^\d{4}-\d{2}-\d{2}$/.test(w)) return w; return ''; }
function nextRep(t) { const d = t.due || today(); if (t.rep === 'daily') return shift(d, 1); if (t.rep === 'weekly') return shift(d, 7); if (t.rep === 'monthly') return ymd(addMonths(parse(d), 1)); if (t.rep === 'weekdays') { let x = shift(d, 1); while ([0, 6].includes(parse(x).getDay())) x = shift(x, 1); return x; } return ''; }
function completeTask(t, actual) {
  t.done = today(); t.doneAt = Date.now(); if (actual) t.actual = actual;
  if (t.rep) { const n = newTask(Object.assign({}, t, { id: 't' + uid(), done: '', doneAt: 0, actual: 0, due: nextRep(t), steps: t.steps.map(s => ({ t: s.t, done: false })), bucket: 'week', tday: '', created: today() })); S.tasks.push(n); }
}

/* ---------- demo ---------- */
function seedDemo() {
  const t = today(); Object.assign(S.settings, { name: 'Alex', theme: 'orange', freeHours: 5 });
  S.lists = [{ id: 'l1', name: 'Home', emoji: '🏠', color: PALETTE[0] }, { id: 'l2', name: 'Work', emoji: '💼', color: PALETTE[4] }, { id: 'l3', name: 'Errands', emoji: '🚗', color: PALETTE[1] }, { id: 'l4', name: 'Me', emoji: '🌱', color: PALETTE[3] }];
  const A = (title, o = {}) => { const x = newTask(Object.assign({ title, created: shift(t, -3) }, o)); S.tasks.push(x); return x; };
  A('Reply to Sam about the Friday deadline', { list: 'l2', bucket: 'today', must: true, est: 10, energy: 1, tday: t, steps: [{ t: 'Open the email', done: true }, { t: 'Write 2 messy sentences', done: false }, { t: 'Send it', done: false }] });
  A('Finish the Q1 slides', { list: 'l2', bucket: 'today', must: true, est: 60, energy: 3, tday: t, steps: [{ t: 'Open a blank doc and name it', done: true }, { t: 'Write a messy outline', done: true }, { t: 'Fill in one section', done: false }, { t: 'Charts', done: false }] });
  A('Call the dentist', { list: 'l1', bucket: 'today', must: true, est: 10, energy: 2, tday: shift(t, -1) });
  A('Laundry: towels', { list: 'l1', bucket: 'today', est: 20, energy: 1, tday: t });
  A('Pick up the prescription', { list: 'l3', bucket: 'today', est: 25, energy: 2, tday: t });
  A('Pay the electric bill', { list: 'l1', bucket: 'week', due: shift(t, -2), est: 5, energy: 1 });
  A('10 min walk outside', { list: 'l4', bucket: 'today', est: 10, energy: 1, rep: 'daily', due: t, tday: t });
  A('Book a haircut', { list: 'l4', bucket: 'week', due: shift(t, 2), est: 5 });
  A('Return the Amazon package', { list: 'l3', bucket: 'week', due: shift(t, 3), est: 15, notes: 'Label is in my email' });
  A('Plan Mia’s birthday dinner', { list: 'l4', bucket: 'week', est: 30, energy: 2 });
  A('Update my resume', { list: 'l2', bucket: 'later', est: 90, energy: 3 });
  A('Clean out the car', { list: 'l1', bucket: 'later', est: 30, energy: 2 });
  A('Learn to make sourdough', { list: 'l4', bucket: 'someday' }); A('Organize the photo library', { bucket: 'someday', est: 120 });
  ['Cancel the free trial', 'Text Jordan back', 'Buy dog food', 'Look up flights for June', 'Fix the squeaky door'].forEach(x => A(x, { bucket: 'inbox', created: t }));
  // done history with estimates vs actual
  const H = [['Answer 3 emails', 10, 14, 'l2'], ['Grocery order', 15, 20, 'l3'], ['Dishes', 10, 12, 'l1'], ['Team check-in notes', 20, 35, 'l2'], ['Call insurance', 15, 30, 'l1'], ['Stretch', 10, 10, 'l4'], ['Expense report', 30, 55, 'l2'], ['Water plants', 5, 5, 'l1'], ['Email landlord', 5, 9, 'l1'], ['Make lunches', 15, 20, 'l1'], ['Read 20 pages', 20, 25, 'l4'], ['Draft blog post', 45, 80, 'l2']];
  for (let d = 12; d >= 0; d--) { const n = d === 0 ? 2 : d % 4 === 0 ? 1 : 2 + d % 3; for (let j = 0; j < n; j++) { const [ti, e, a, l] = H[(d * 3 + j) % H.length]; A(ti, { list: l, bucket: 'today', est: e, actual: a, done: shift(t, -d), doneAt: Date.now() - d * 864e5 - j * 36e5, must: j === 0 }); } }
  S.treats = TREAT_IDEAS.map(([e, n, c], i) => ({ id: 'r' + i, emoji: e, name: n, cost: c })); S.claimed = [{ d: shift(t, -3), name: 'Fancy coffee', cost: 15 }]; S.spent = 15;
  S.weeks[weekStartOf(t)] = { wins: ['Finish the Q1 slides', 'Call the dentist', 'Walk 5 days'], done: [false, false, true] };
  S.onboarded = true;
}
