/* Clean Enough — data: state, task library, reset stations, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Mia's home. Changes stay in this demo only.";
const PALETTE = ['#c98b8b', '#8a6a4f', '#d9a45b', '#7f9c8a', '#8f8fbf', '#d07a5f', '#6f9fb5', '#b98aa6', '#a3a36b', '#6b6460'];
const ENERGY = [[1, 'Low', '🪫'], [2, 'Medium', '🔋'], [3, 'High', '⚡']];
const EN = e => ENERGY.find(x => x[0] === +e) || ENERGY[0];
const EVERY = [[1, 'Every day'], [2, 'Every 2 days'], [3, 'Every 3 days'], [7, 'Every week'], [14, 'Every 2 weeks'], [30, 'Every month'], [60, 'Every 2 months'], [90, 'Every 3 months'], [180, 'Twice a year'], [365, 'Once a year'], [0, 'Just once']];
const everyLabel = n => (EVERY.find(e => e[0] === +n) || [0, `Every ${n} days`])[1];

/* room templates: [key, name, emoji, tasks [title, everyDays, mins, energy, guestReady]] */
const ROOM_LIB = [
  ['kitchen', 'Kitchen', '🍳', [['Wipe the counters', 1, 5, 1, 1], ['Run the dishwasher', 1, 5, 1], ['Empty the dishwasher', 1, 5, 1], ['Wash the hand-wash dishes', 1, 10, 2], ['Wipe the stovetop', 3, 5, 1, 1], ['Take out trash & recycling', 3, 5, 1], ['Scrub the sink', 7, 5, 1, 1], ['Wipe appliance fronts', 7, 5, 1, 1], ['Sweep the floor', 3, 5, 2, 1], ['Toss old food from the fridge', 7, 10, 2], ['Clean the microwave', 14, 10, 2], ['Mop the floor', 14, 15, 3], ['Wipe cabinet fronts', 30, 15, 2], ['Deep clean the fridge', 30, 30, 3], ['Descale kettle / coffee maker', 30, 10, 1], ['Clean the oven', 90, 45, 3]]],
  ['bath', 'Bathroom', '🛁', [['Wipe sink & counter', 3, 3, 1, 1], ['Swish the toilet bowl', 3, 3, 1, 1], ['Wipe the mirror', 7, 3, 1, 1], ['Fresh hand towel', 7, 2, 1, 1], ['Empty the bin', 7, 2, 1], ['Restock TP & soap', 7, 2, 1, 1], ['Wipe the outside of the toilet', 7, 5, 2], ['Scrub shower / tub', 14, 20, 3], ['Mop the floor', 14, 10, 2], ['Wash the bath mat', 30, 5, 1], ['Wash the shower curtain', 90, 10, 2]]],
  ['bed', 'Bedroom', '🛏️', [['Make the bed', 1, 2, 1], ['Clothes off the floor', 1, 5, 1], ['Put away clean laundry', 3, 10, 1], ['Clear the nightstand', 7, 5, 1], ['Change the sheets', 7, 15, 2], ['Vacuum the floor', 7, 10, 2], ['Dust surfaces', 14, 10, 2], ['Wash pillows', 90, 10, 1], ['Rotate the mattress', 180, 15, 3]]],
  ['living', 'Living room', '🛋️', [['10-minute tidy', 1, 10, 1, 1], ['Fluff pillows & fold throws', 3, 3, 1, 1], ['Clear the coffee table', 3, 5, 1, 1], ['Vacuum floor & rug', 7, 15, 2, 1], ['Dust surfaces & TV', 14, 10, 2], ['Wipe remotes & switches', 30, 5, 1], ['Vacuum the couch', 30, 15, 2], ['Wash the throws', 30, 5, 1]]],
  ['entry', 'Entryway', '🚪', [['Shoes in their place', 3, 3, 1, 1], ['Clear the drop zone', 7, 10, 2, 1], ['Sweep the entry', 7, 5, 1, 1], ['Shake out the doormat', 14, 3, 1, 1]]],
  ['laundry', 'Laundry', '🧺', [['Start a load', 3, 5, 1], ['Clean the lint trap', 7, 2, 1], ['Wipe the machines', 30, 10, 2], ['Hot cleaning cycle (washer)', 30, 5, 1]]],
  ['office', 'Desk / office', '💻', [['Clear the desk', 3, 10, 2], ['Sort mail & papers', 7, 15, 2], ['Empty the bin', 7, 2, 1], ['Wipe keyboard & screen', 14, 5, 1], ['Clear downloads & desktop files', 30, 10, 1]]],
  ['dining', 'Dining', '🍽️', [['Clear the table', 1, 5, 1, 1], ['Wipe table & chairs', 7, 5, 1, 1], ['Sweep under the table', 7, 5, 1]]],
  ['kids', 'Kids & play', '🧸', [['10-minute toy reset', 1, 10, 1], ['Sort the toy bins', 30, 20, 2], ['Wipe the toys', 30, 15, 2]]],
  ['pantry', 'Pantry', '🥫', [['Check the staples list', 14, 5, 1], ['Toss expired food', 30, 15, 2], ['Wipe the shelves', 90, 20, 2]]],
  ['car', 'Car', '🚗', [['Trash out of the car', 7, 5, 1], ['Wipe the dash', 30, 5, 1], ['Vacuum the car', 30, 20, 3]]],
  ['outdoor', 'Outdoor', '🪴', [['Water the plants', 3, 5, 1], ['Bins to the curb', 7, 5, 1], ['Sweep porch / balcony', 14, 10, 2, 1], ['Tidy the garage', 30, 30, 3]]],
  ['home', 'Whole home', '🏠', [['Collect trash from every room', 7, 10, 2], ['Wipe door handles & switches', 14, 10, 1], ['Dust the baseboards', 60, 30, 3], ['Change the HVAC filter', 90, 10, 2], ['Wash the windows', 90, 45, 3], ['Test smoke alarms', 180, 10, 1]]]
];
const LIB_COUNT = ROOM_LIB.reduce((a, r) => a + r[3].length, 0);

/* "Reset" stations: one numbered station at a time (the ADHD room reset) */
const FIVE = [['Trash', ['Grab a bag', 'Every wrapper, cup and tissue goes in']], ['Dishes', ['Carry every dish and cup to the kitchen']], ['Laundry', ['Dirty clothes in the hamper', 'Clean clothes in one pile to fold later']], ['Things with a home', ['Put back anything that has a spot']], ['Things without a home', ['Put them all in one basket. Decide later. That counts!']], ['Surfaces & floor', ['Quick wipe of flat surfaces', 'Floor clear? You did it']]];
const RESETS = {
  bed: [['Floor', ['Pick up towels', 'Pick up clothes', 'Trash in the bin', 'Anything else back to its home']], ['Bed', ['Take off everything that isn’t bedding', 'Make the bed (just pull the cover up!)']], ['Desk / vanity', ['Clear the top', 'Throw away trash & empty products', 'Wipe it down']], ['Nightstand', ['Dishes & cups out', 'Put away what doesn’t live here', 'Charger in place']], ['Shelves', ['Put things back upright', 'Wipe dust if you have energy']], ['Closet', ['Hang up or fold what is on the chair', 'Shoes on the floor rack', 'Close the doors. Done!']]],
  kitchen: [['Trash', ['Empty anything full', 'New bag in the bin']], ['Dishes', ['Load the dishwasher', 'Soak the tough pans']], ['Counters', ['Put food away', 'Clear things that don’t live here', 'Wipe counters']], ['Stove', ['Wipe spills', 'Pans to the sink']], ['Sink', ['Empty it', 'Quick scrub & rinse']], ['Floor', ['Sweep the crumbs', 'Spot wipe sticky spots']]],
  bath: [['Floor', ['Towels & clothes up', 'Trash in the bin']], ['Counter', ['Products back in place', 'Toss empties']], ['Sink & mirror', ['Wipe the sink', 'Wipe the mirror']], ['Toilet', ['Swish the bowl', 'Wipe the seat & handle']], ['Shower', ['Bottles lined up', 'Squeegee or wipe the glass']], ['Restock', ['TP, soap, fresh towel']]],
  living: [['Trash', ['Wrappers, cups, tissues']], ['Dishes', ['Every cup and plate to the kitchen']], ['Basket run', ['Things that live in other rooms go in a basket', 'Drop them off on your way']], ['Couch', ['Fluff the pillows', 'Fold the throw']], ['Surfaces', ['Clear the coffee table', 'Remotes together']], ['Floor', ['Pick up the floor', 'Vacuum if you have energy']]],
  office: [['Trash', ['Old papers & wrappers out']], ['Dishes', ['Cups to the kitchen']], ['Papers', ['One pile: to do, to file, to recycle']], ['Desk top', ['Clear and wipe']], ['Cables', ['Chargers coiled']], ['Tomorrow', ['Put out one thing for tomorrow']]],
  entry: [['Shoes', ['Pairs together on the rack']], ['Bags & coats', ['Hang them up']], ['Drop zone', ['Mail to the desk', 'Keys in the bowl']], ['Floor', ['Sweep & shake the mat']]],
  kids: [['Floor', ['Toys in the bins (by type is a bonus)']], ['Bed', ['Stuffies on the bed, cover pulled up']], ['Clothes', ['Hamper or drawer']], ['Books', ['Back on the shelf']], ['Art', ['Markers capped, papers in the folder']]]
};
const resetFor = key => RESETS[key] || FIVE;
const DECLUTTER = ['Expired medicine', 'Old makeup & skincare', 'Socks without a partner', 'Junk drawer', 'Takeout menus & old mail', 'Mugs you never use', 'Food storage lids without a box', 'Old phone cables & chargers', 'Clothes that don’t fit', 'Shoes you never wear', 'Expired pantry food', 'Free t-shirts', 'Old towels (donate to a shelter)', 'Pens that don’t work', 'Kids’ outgrown clothes', 'Old magazines', 'Duplicate kitchen tools', 'Hotel toiletries', 'Gift bags & wrapping overflow', 'Under the bathroom sink', 'Purse / backpack clean out', 'Car glovebox', 'Old receipts', 'Broken things you meant to fix', 'Old candles', 'Craft supplies you won’t use', 'Books you won’t reread', 'Spices past their best', 'Phone photos: delete 50', 'One whole shelf of your choice'];
const SUPPLY_LIB = ['All-purpose spray', 'Dish soap', 'Dishwasher tabs', 'Sponges', 'Paper towels', 'Toilet paper', 'Hand soap', 'Laundry detergent', 'Trash bags', 'Glass cleaner', 'Toilet cleaner', 'Microfiber cloths', 'Vacuum bags / filters', 'Disinfecting wipes'];
const LAUNDRY = ['To wash', 'Washing', 'Drying', 'To fold', 'Put away'];
const REWARD_IDEAS = [['☕', 'Fancy coffee', 60], ['📺', 'Guilt-free episode', 40], ['🛁', 'Long bath', 80], ['🍦', 'Ice cream run', 100], ['📚', 'New book', 250], ['💅', 'Nails done', 400]];

function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'cocoa', weekStart: 1, clock24: false, calm: false, bigText: false, lastBackup: 0, lastOpen: '', currency: 'USD', rounded: true, defMins: 15, zonesOn: true, ptsPerMin: 1, sound: true },
    rooms: [],     // {id,key,name,emoji,color}
    tasks: [],     // {id,room,title,every,mins,energy,guest,last,who,snooze,notes}
    members: [],   // {id,name,emoji,color}
    log: [],       // {id,d,task,title,room,mins,who,pts,kind}
    zones: [],     // [{name, rooms:[ids]}] 5 zones, one per week
    laundry: [],   // {id,name,stage,at}
    supplies: [],  // {id,name,status:'ok'|'low'|'out'}
    rewards: [],   // {id,emoji,name,cost}
    spent: 0,      // points spent on rewards
    claimed: [],   // {d,name,cost}
    declutter: { start: '', done: [] },
    plan: null     // {made,mins,energy,ids:[],i,started}
  };
}
const ROOM = id => S.rooms.find(r => r.id === id) || { id: '', name: 'Anywhere', emoji: '✨', color: PALETTE[0], key: '' };
const TK = id => S.tasks.find(t => t.id === id);
const MEM = id => S.members.find(m => m.id === id);
function newTask(o = {}) { return Object.assign({ id: 't' + uid(), room: (S.rooms[0] || {}).id || '', title: '', every: 7, mins: 5, energy: 1, guest: false, last: '', who: '', snooze: '', notes: '' }, o); }
function addRoomFromLib(key, name) {
  const L = ROOM_LIB.find(r => r[0] === key); if (!L) return null;
  const r = { id: 'r' + uid(), key, name: name || L[1], emoji: L[2], color: PALETTE[S.rooms.length % PALETTE.length] };
  S.rooms.push(r);
  L[3].forEach(([title, every, mins, energy, guest]) => S.tasks.push(newTask({ room: r.id, title, every, mins, energy, guest: !!guest })));
  return r;
}
/* readiness: no "overdue" shame. A task is fresh, then ready. */
const sinceDays = t => t.last ? daysBetween(t.last, today()) : 9999;
const isOneOff = t => !+t.every;
const isSnoozed = t => t.snooze && t.snooze > today();
function isReady(t) { if (isSnoozed(t)) return false; if (isOneOff(t)) return !t.last; return !t.last || sinceDays(t) >= +t.every; }
const readyScore = t => !t.last ? 1.2 : isOneOff(t) ? 1 : sinceDays(t) / Math.max(1, +t.every);
const nextDate = t => isOneOff(t) ? '' : t.last ? shift(t.last, +t.every) : today();
function freshness(t) { if (isOneOff(t)) return t.last ? 1 : .5; if (!t.last) return .35; const d = sinceDays(t), e = Math.max(1, +t.every); return d <= e ? 1 - .5 * d / e : Math.max(0, .5 - .5 * (d - e) / e); }
function roomFresh(id) { const T = S.tasks.filter(t => t.room === id && !isOneOff(t)); return T.length ? Math.round(sum(T.map(freshness)) / T.length * 100) : 100; }
function homeFresh() { const T = S.tasks.filter(t => !isOneOff(t)); return T.length ? Math.round(sum(T.map(freshness)) / T.length * 100) : 100; }
const readyTasks = () => S.tasks.filter(isReady).sort((a, b) => readyScore(b) - readyScore(a));
/* zones: 5 zones, one per week of the month */
function zoneIndex(d = today()) { const day = parse(d).getDate(); return Math.min(4, Math.floor((day - 1) / 7)); }
const curZone = () => S.zones[zoneIndex()] || { name: '', rooms: [] };
/* points */
const ptsTotal = () => sum(S.log.map(l => l.pts));
const ptsLeft = () => ptsTotal() - S.spent;
const level = () => Math.floor(ptsTotal() / 150) + 1;
const LEVELS = ['Crumb Catcher', 'Dish Dabbler', 'Counter Captain', 'Reset Rookie', 'Sparkle Starter', 'Tidy Tornado', 'Dust Buster', 'Calm Keeper', 'Home Hero', 'Clean Enough Legend'];
const levelName = n => LEVELS[Math.min(LEVELS.length - 1, n - 1)];
function logDone(t, mins, who, kind = 'task') {
  const m = Math.max(1, Math.round(num(mins) || num(t && t.mins) || 5));
  const e = { id: 'l' + uid(), d: today(), task: t ? t.id : '', title: t ? t.title : kind, room: t ? t.room : '', mins: m, who: who || (t && t.who) || (S.members[0] || {}).id || '', pts: Math.round(m * (S.settings.ptsPerMin || 1) * (t ? (+t.energy === 3 ? 1.5 : 1) : 1)), kind };
  S.log.push(e); if (t) { t.last = today(); t.snooze = ''; } return e;
}
const minsOn = d => sum(S.log.filter(l => l.d === d).map(l => l.mins));
const weekMins = () => { const ws = weekStartOf(today()); return sum(S.log.filter(l => l.d >= ws).map(l => l.mins)); };
const showedUp = () => { const ws = weekStartOf(today()); return new Set(S.log.filter(l => l.d >= ws).map(l => l.d)).size; };

/* plan builder: minutes + energy -> list that fits */
function buildPlan(mins, energy, roomId = '', guest = false) {
  let pool = S.tasks.filter(t => !isSnoozed(t) && +t.energy <= +energy && (!roomId || t.room === roomId) && (!guest || t.guest) && (!isOneOff(t) || !t.last));
  const ready = pool.filter(isReady).sort((a, b) => readyScore(b) - readyScore(a) || a.mins - b.mins);
  const zr = new Set(curZone().rooms || []);
  ready.sort((a, b) => (zr.has(b.room) - zr.has(a.room)) || readyScore(b) - readyScore(a));
  const out = []; let left = +mins;
  for (const t of ready) { if (+t.mins <= left) { out.push(t.id); left -= +t.mins; } if (left < 2) break; }
  if (left >= 2) { const extra = pool.filter(t => !out.includes(t.id) && !isOneOff(t)).sort((a, b) => readyScore(b) - readyScore(a)); for (const t of extra) { if (+t.mins <= left) { out.push(t.id); left -= +t.mins; } if (left < 2) break; } }
  return out;
}

/* ---------- demo ---------- */
function seedDemo() {
  const t = today();
  Object.assign(S.settings, { name: 'Mia', theme: 'cocoa' });
  S.members = [{ id: 'm1', name: 'Mia', emoji: '🌷', color: PALETTE[0] }, { id: 'm2', name: 'Dan', emoji: '🧢', color: PALETTE[6] }, { id: 'm3', name: 'Lily', emoji: '🦄', color: PALETTE[7] }];
  ['kitchen', 'bath', 'bed', 'living', 'entry', 'laundry', 'office', 'kids', 'home'].forEach(k => addRoomFromLib(k));
  S.rooms.find(r => r.key === 'kids').name = 'Lily’s room';
  // spread realistic "last done" dates
  let n = 0; S.tasks.forEach(x => { n++; const e = +x.every || 30; const f = (n * 37 % 100) / 100; const ago = Math.round(e * (f * 1.35)); if (n % 9 !== 4) x.last = shift(t, -Math.min(ago, 200)); x.who = ['m1', 'm1', 'm2', 'm3', 'm1', 'm2'][n % 6]; if (/toy|Stuffies/.test(x.title)) x.who = 'm3'; });
  S.tasks.push(newTask({ room: S.rooms[6].id, title: 'Shred the old tax papers', every: 0, mins: 20, energy: 2, who: 'm1' }));
  const R = k => S.rooms.find(r => r.key === k).id;
  S.zones = [{ name: 'Kitchen & dining', rooms: [R('kitchen')] }, { name: 'Bathrooms', rooms: [R('bath')] }, { name: 'Bedrooms', rooms: [R('bed'), R('kids')] }, { name: 'Living & entry', rooms: [R('living'), R('entry')] }, { name: 'Catch-up week', rooms: [R('office'), R('home')] }];
  // 3 weeks of log
  const pickT = i => S.tasks[(i * 13) % S.tasks.length];
  for (let d = 20; d >= 1; d--) { const c = d % 5 === 0 ? 0 : 1 + (d % 3); for (let j = 0; j < c; j++) { const x = pickT(d * 3 + j); S.log.push({ id: 'l' + uid(), d: shift(t, -d), task: x.id, title: x.title, room: x.room, mins: +x.mins, who: x.who || 'm1', pts: +x.mins, kind: 'task' }); } }
  [['Make the bed', 'm1'], ['Run the dishwasher', 'm2'], ['10-minute toy reset', 'm3']].forEach(([n2, w]) => { const x = S.tasks.find(q => q.title === n2); if (x) { x.last = t; S.log.push({ id: 'l' + uid(), d: t, task: x.id, title: x.title, room: x.room, mins: +x.mins, who: w, pts: +x.mins, kind: 'task' }); } });
  S.log.push({ id: 'l' + uid(), d: shift(t, -2), task: '', title: 'Bedroom reset', room: R('bed'), mins: 18, who: 'm1', pts: 18, kind: 'reset' });
  S.laundry = [{ id: 'w1', name: 'Darks', stage: 2, at: Date.now() - 50 * 60000 }, { id: 'w2', name: 'Towels', stage: 3, at: Date.now() - 26 * 3600000 }, { id: 'w3', name: 'Lily’s clothes', stage: 0, at: Date.now() }];
  S.supplies = SUPPLY_LIB.slice(0, 10).map((n2, i) => ({ id: 's' + i, name: n2, status: i === 2 ? 'out' : i === 4 || i === 7 ? 'low' : 'ok' }));
  S.rewards = REWARD_IDEAS.map(([e, n2, c], i) => ({ id: 'w' + i, emoji: e, name: n2, cost: c }));
  S.claimed = [{ d: shift(t, -6), name: 'Fancy coffee', cost: 60 }]; S.spent = 60;
  S.declutter = { start: shift(t, -9), done: [0, 1, 2, 3, 5, 6, 8] };
  S.onboarded = true;
}
