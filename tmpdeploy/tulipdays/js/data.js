/* Tulip Days — data: state, helpers, prompts, holidays, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Mia's January 2027 pages. Changes stay in this demo only.";
const PALETTE = ['#9cc36b', '#f08aa6', '#f5b971', '#f2d96b', '#7cc3d9', '#a99be0', '#e58f7b', '#6fae8f', '#c9a27a', '#8a8f98'];
const MOODS = [['😣', 'Rough', '#9aa3b5'], ['😕', 'Meh', '#a99be0'], ['😐', 'Okay', '#f2d96b'], ['🙂', 'Good', '#9cc36b'], ['😄', 'Great', '#f08aa6']];
const WEATHER = [['sun', '☀️'], ['part', '⛅'], ['cloud', '☁️'], ['rain', '🌧️'], ['storm', '⛈️'], ['snow', '❄️'], ['fog', '🌫️'], ['wind', '💨']];
const STICKERS = ['🌷', '🌸', '🌼', '🌿', '🍀', '🍓', '🍒', '🍋', '🍑', '🧁', '🍰', '☕', '🍵', '🧃', '📚', '✏️', '🎀', '💌', '⭐', '✨', '🌙', '☁️', '🌈', '🦋', '🐝', '🐞', '🐈', '🐶', '🐰', '🎂', '🎉', '🎵', '💪', '🏃', '🧘', '🛁', '🧺', '✈️', '🏠', '❤️', '💚', '💛', '💜', '🩷', '🍂', '❄️', '☀️', '🌻'];
const SECTIONS = [['top', '⭐ Top 3'], ['sched', '🕘 Schedule'], ['todo', '✅ To-do'], ['habits', '🌱 Habits'], ['mood', '🙂 Mood, energy & weather'], ['water', '💧 Water & sleep'], ['grat', '🌷 Three good things'], ['prompt', '✏️ Daily question'], ['notes', '📝 Notes'], ['doodle', '🖍️ Doodle space'], ['photo', '📷 Photo of the day']];
const HABIT_PICKS = [['💧', 'Drink water'], ['📖', 'Read 10 pages'], ['🚶', 'Walk outside'], ['🧘', 'Stretch'], ['🛏️', 'In bed by 11'], ['📵', 'No phone in bed'], ['🥗', 'Eat a veggie'], ['💊', 'Vitamins'], ['✍️', 'Journal'], ['🧹', '10-min tidy'], ['🙏', 'Pray / meditate'], ['💰', 'No-spend day']];
const PROMPTS = [
  'What made you smile today?', 'One thing you want to remember about today:', 'What did you learn today?', 'Who made your day better, and how?', 'What are you looking forward to this week?',
  'Describe today in three words.', 'What was the best thing you ate today?', 'What is something you did for yourself today?', 'What would make tomorrow great?', 'What song fits today?',
  'A small win from today:', 'What are you proud of right now?', 'What is taking up space in your head? Write it out.', 'Where did you feel calm today?', 'What did you notice outside today?',
  'What would you tell yourself from one year ago?', 'What are you grateful for in your home?', 'What did you say no to, or wish you had?', 'What made you laugh today?', 'What is one thing you can let go of?',
  'Who do you want to reach out to this week?', 'What did you spend your best energy on?', 'What is a tiny habit you want to keep?', 'What does a perfect lazy Sunday look like?', 'What are you curious about lately?',
  'What did you do today that future you will thank you for?', 'What made today different from yesterday?', 'Write about a place you love.', 'What did you read, watch or hear today?', 'What do you need more of this week?',
  'What is the kindest thing someone did for you recently?', 'What is a goal you are quietly working on?', 'What would you do with a free afternoon?', 'Describe the sky today.', 'What is one thing you want to do before this month ends?',
  'What are you excited to wear, cook or make soon?', 'What drained you today, and what filled you back up?', 'Write a thank-you note to someone (you do not have to send it).', 'What surprised you today?', 'What does "a good day" mean to you right now?',
  'What is something you are getting better at?', 'What is one thing in your bag or desk that tells your story?', 'What smell, sound or taste stood out today?', 'What did you finish today?', 'What would make your space feel cozier?',
  'What is a memory from this time last year?', 'What are three things you love about yourself?', 'What do you want this year to feel like?', 'What is the next small step on a big goal?', 'What can you celebrate today, even if it is small?',
  'Who would you like to spend more time with?', 'What did you create today?', 'What advice would you give a friend having your day?', 'What are you looking forward to tomorrow?', 'Draw or write your mood as weather.',
  'What made you feel brave lately?', 'What did your body need today?', 'What did you buy, and was it worth it?', 'What is a quote or phrase stuck in your head?', 'What is one promise to yourself for this week?'
];
const promptFor = d => PROMPTS[(dayOfYear(d) - 1 + parse(d).getFullYear()) % PROMPTS.length];
const dayOfYear = d => { const x = parse(d); return Math.round((x - new Date(x.getFullYear(), 0, 1)) / 864e5) + 1; };
const daysInYear = y => (new Date(y, 1, 29).getMonth() === 1 ? 366 : 365);
function isoWeek(d) { const x = parse(d); const t = new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); }
function moonOf(d) { // 0..7
  const x = parse(d); x.setHours(12); const age = ((x.getTime() / 864e5 - 10957.26) % 29.530588 + 29.530588) % 29.530588;
  const i = Math.floor((age / 29.530588) * 8 + .5) % 8; return ['🌑 New moon', '🌒 Waxing crescent', '🌓 First quarter', '🌔 Waxing gibbous', '🌕 Full moon', '🌖 Waning gibbous', '🌗 Last quarter', '🌘 Waning crescent'][i];
}
/* holidays (US + popular observances), any year */
function nthDow(y, m, dow, n) { if (n > 0) { const f = new Date(y, m, 1); const d = 1 + (dow - f.getDay() + 7) % 7 + (n - 1) * 7; return ymd(new Date(y, m, d)); } const l = new Date(y, m + 1, 0); return ymd(new Date(y, m, l.getDate() - (l.getDay() - dow + 7) % 7)); }
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return ymd(new Date(y, mo - 1, da)); }
const _hol = {};
function holidaysOf(y) {
  if (_hol[y]) return _hol[y];
  const L = [[`${y}-01-01`, '🎉 New Year’s Day'], [nthDow(y, 0, 1, 3), 'MLK Day'], [`${y}-02-14`, '💌 Valentine’s Day'], [nthDow(y, 1, 1, 3), 'Presidents’ Day'], [`${y}-03-17`, '🍀 St. Patrick’s Day'], [easter(y), '🐣 Easter'],
    [`${y}-04-22`, '🌍 Earth Day'], [nthDow(y, 4, 0, 2), '💐 Mother’s Day'], [nthDow(y, 4, 1, -1), 'Memorial Day'], [`${y}-06-19`, 'Juneteenth'], [nthDow(y, 5, 0, 3), '👔 Father’s Day'], [`${y}-07-04`, '🎆 Independence Day'],
    [nthDow(y, 8, 1, 1), 'Labor Day'], [`${y}-10-31`, '🎃 Halloween'], [nthDow(y, 10, 4, 4), '🦃 Thanksgiving'], [`${y}-12-24`, 'Christmas Eve'], [`${y}-12-25`, '🎄 Christmas'], [`${y}-12-31`, '🥂 New Year’s Eve']];
  const o = {}; L.forEach(([d, t]) => (o[d] = o[d] || []).push(t)); return (_hol[y] = o);
}
const holidaysOn = d => (S.settings.holidays ? holidaysOf(parse(d).getFullYear())[d] || [] : []);

function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', year: 2027, theme: 'pistachio', weekStart: 1, clock24: false, hourFrom: 6, hourTo: 22, waterGoal: 8, holidays: true, calm: false, bigText: false, lastBackup: 0, lastOpen: '', currency: 'USD', rounded: false,
      sections: { top: true, sched: true, todo: true, habits: true, mood: true, water: true, grat: true, prompt: true, notes: true, doodle: true, photo: true } },
    days: {},     // date -> {top:[3], sched:{hh:text}, todos:[{id,t,done}], notes, grat:[3], answer, mood, energy, weather, water, sleep, habits:{hid:1}, stickers:[], doodle:imgId, photo:imgId, hl}
    habits: [],   // {id,name,emoji,color,dow:[0..6]}
    events: [],   // {id,date,title,time,emoji,yearly}
    inbox: [],    // {id,t,done}
    lists: [],    // {id,name,emoji,items:[{id,t,done}]}
    goals: { word: '', year: [], months: {}, weeks: {} }  // year:[{id,t,done}], months: ym -> {focus,goals:[{id,t,done}]}, weeks: ws -> {focus,notes}
  };
}
const DAY = d => S.days[d] || {};
function dayW(d) { // writable
  const x = S.days[d] || (S.days[d] = {});
  x.top = x.top || ['', '', '']; x.sched = x.sched || {}; x.todos = x.todos || []; x.grat = x.grat || ['', '', '']; x.habits = x.habits || {}; x.stickers = x.stickers || [];
  return x;
}
function hasContent(d) { const x = S.days[d]; if (!x) return false; return !!(x.notes || x.hl || x.answer || x.mood || x.doodle || x.photo || (x.todos || []).length || (x.top || []).some(Boolean) || (x.grat || []).some(Boolean) || Object.values(x.sched || {}).some(Boolean) || (x.stickers || []).length); }
function prune(d) { if (S.days[d] && !hasContent(d) && !Object.keys(S.days[d].habits || {}).length && !S.days[d].water && !S.days[d].weather && !S.days[d].sleep && !S.days[d].energy) delete S.days[d]; }
const habitDue = (h, d) => !h.dow || !h.dow.length || h.dow.includes(parse(d).getDay());
function habitStreak(h, upto = today()) { let n = 0, d = upto; if (!DAY(d).habits || !DAY(d).habits[h.id]) d = shift(d, -1); for (let i = 0; i < 1000; i++) { if (!habitDue(h, d)) { d = shift(d, -1); continue; } if ((DAY(d).habits || {})[h.id]) { n++; d = shift(d, -1); } else break; } return n; }
function habitRate(h, from, to) { if (to > today()) to = today(); let due = 0, done = 0; for (let d = from; d <= to; d = shift(d, 1)) { if (!habitDue(h, d)) continue; due++; if ((DAY(d).habits || {})[h.id]) done++; } return due ? done / due : 0; }
function eventsOn(d) { const md = d.slice(5); return S.events.filter(e => e.yearly ? e.date.slice(5) === md && e.date <= d : e.date === d).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')); }
function yearsSince(e, d) { return parse(d).getFullYear() - parse(e.date).getFullYear(); }
function writingStreak(upto = today()) { let n = 0, d = upto; if (!hasContent(d)) d = shift(d, -1); while (hasContent(d) && n < 3000) { n++; d = shift(d, -1); } return n; }
const monthGoals = k => S.goals.months[k] || (S.goals.months[k] = { focus: '', goals: [] });
const weekInfo = ws => S.goals.weeks[ws] || (S.goals.weeks[ws] = { focus: '', notes: '' });

/* ---------- demo ---------- */
function svgScene(kind) {
  const S2 = {
    cafe: `<rect width="400" height="300" fill="#f6efe4"/><rect y="200" width="400" height="100" fill="#c9a27a"/><ellipse cx="200" cy="215" rx="90" ry="18" fill="#a88762"/><path d="M150 150h100l-10 60h-80z" fill="#fff"/><path d="M250 165a18 18 0 0 1 0 30" fill="none" stroke="#fff" stroke-width="10"/><ellipse cx="200" cy="152" rx="50" ry="8" fill="#8a5a3c"/><path d="M185 140c0-12 12-12 10-26M205 140c0-12 12-12 10-26" stroke="#d8cbb8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="330" cy="80" r="30" fill="#9cc36b" opacity=".6"/><circle cx="70" cy="60" r="22" fill="#f08aa6" opacity=".5"/>`,
    tulips: `<rect width="400" height="300" fill="#eef5e4"/><rect y="230" width="400" height="70" fill="#d8c3a5"/><path d="M150 230l20-80 30 0 20 80z" fill="#f5b971"/>${[[160, 90, '#f08aa6'], [200, 70, '#f6a5bb'], [240, 95, '#e85d84']].map(([x, y, c]) => `<path d="M${x} ${y + 40}q-4 40 0 70" stroke="#6fae8f" stroke-width="5" fill="none"/><path d="M${x - 18} ${y}q0 40 18 42q18-2 18-42l-9 10-9-14-9 14z" fill="${c}"/>`).join('')}<path d="M175 180q-25-10-30-40q25 10 30 40z" fill="#7fb069"/>`,
    snow: `<rect width="400" height="300" fill="#dfe9f3"/><path d="M0 200q100-40 200 0t200 0v100H0z" fill="#fff"/><path d="M60 200l50-90 50 90z" fill="#6fae8f"/><path d="M240 210l40-70 40 70z" fill="#8fbf9f"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 67) % 400}" cy="${(i * 41) % 190}" r="${2 + i % 3}" fill="#fff"/>`).join('')}`,
    book: `<rect width="400" height="300" fill="#fbf3ea"/><path d="M80 90q60-20 120 0v150q-60-20-120 0z" fill="#fff" stroke="#c9a27a" stroke-width="3"/><path d="M200 90q60-20 120 0v150q-60-20-120 0z" fill="#fff" stroke="#c9a27a" stroke-width="3"/>${[110, 130, 150, 170, 190].map(y => `<path d="M100 ${y}h80M220 ${y}h80" stroke="#ddd" stroke-width="4"/>`).join('')}<circle cx="330" cy="240" r="26" fill="#f2d96b"/><path d="M320 240h20" stroke="#fff" stroke-width="4"/>`
  };
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${S2[kind]}</svg>`);
}
function demoDoodle() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M120 300q-5-70 0-130" stroke="#6fae8f" stroke-width="6"/><path d="M90 140q0 50 30 52q30-2 30-52l-15 16-15-22-15 22z" fill="#f08aa6" stroke="#c65a7a" stroke-width="4"/><path d="M120 250q-40-10-45-55q40 10 45 55z" fill="#9cc36b" stroke="#6fae8f" stroke-width="4"/>
  <path d="M230 300q5-60 0-110" stroke="#6fae8f" stroke-width="6"/><path d="M205 175q0 40 25 42q25-2 25-42l-12 13-13-18-13 18z" fill="#f5b971" stroke="#d48b3c" stroke-width="4"/>
  <path d="M330 120q40-50 80 0q40-50 80 0q0 60-80 110q-80-50-80-110z" fill="#ffd6e0" stroke="#e85d84" stroke-width="4"/>
  <path d="M560 300c30-60 90-60 120 0" stroke="#7cc3d9" stroke-width="7"/><circle cx="620" cy="150" r="46" fill="#f2d96b" stroke="#d9b84a" stroke-width="4"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<path d="M${620 + Math.cos(r) * 60} ${150 + Math.sin(r) * 60}l${Math.cos(r) * 18} ${Math.sin(r) * 18}" stroke="#d9b84a" stroke-width="5"/>`; }).join('')}
  <path d="M70 360q180 20 360 0" stroke="#9cc36b" stroke-width="14" opacity=".45"/><path d="M90 352h300" stroke="#3b4a3a" stroke-width="3"/></g>
</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function seedDemo() {
  S.onboarded = true; S.settings.name = 'Mia'; S.settings.lastBackup = Date.now();
  const H = [['💧', 'Drink water', PALETTE[4]], ['📖', 'Read 10 pages', PALETTE[5]], ['🚶', 'Walk outside', PALETTE[0]], ['🧘', 'Stretch', PALETTE[1]], ['🛏️', 'In bed by 11', PALETTE[2]]].map(([emoji, name, color]) => ({ id: 'h' + uid(), name, emoji, color, dow: [] }));
  S.habits = H;
  const t = today(), y = parse(t).getFullYear(), m0 = `${y}-${t.slice(5, 7)}-01`;
  S.events = [{ id: 'e' + uid(), date: shift(t, 2), title: 'Dentist', time: '09:30', emoji: '🦷', yearly: false }, { id: 'e' + uid(), date: `${y - 30}-${t.slice(5, 7)}-${pad(Math.min(28, +t.slice(8) + 5))}`, title: 'Mom’s birthday', time: '', emoji: '🎂', yearly: true },
    { id: 'e' + uid(), date: shift(t, 0), title: 'Pottery class', time: '18:30', emoji: '🏺', yearly: false }, { id: 'e' + uid(), date: shift(t, 9), title: 'Brunch with Jess', time: '11:00', emoji: '🥞', yearly: false }, { id: 'e' + uid(), date: `${y - 3}-${t.slice(5, 7)}-${pad(Math.min(28, +t.slice(8) + 12))}`, title: 'Anniversary', time: '', emoji: '💞', yearly: true }];
  const HL = ['Slow start, cozy coffee and a long walk', 'Finally organized the spice drawer', 'Lunch with Jess, laughed so much', 'Rainy day, read half my book', 'First pottery class! Wobbly bowl', 'Big work deadline done', 'Farmers market tulips 🌷', 'Movie night at home', 'Called Grandma for an hour', 'Snow! Built a tiny snowman', 'Tried a new soup recipe', 'Early night, felt great', 'Morning yoga + clean desk'];
  const NOTES = ['Want this year to feel slower and softer. More walks, fewer tabs open.', 'Ideas for the living room: plant shelf, warm lamp, new rug?', 'Booked the dentist. Paid the car insurance.', 'Book notes: “small steps every day” kept coming up.', 'Clay was so calming. Signed up for 6 more weeks!', '', 'Tulips are the best $8 I spent all week.', '', 'Grandma’s tip: soup is better the second day.', 'Snow day photos for the scrapbook.', '', '', 'Plan for the weekend: library, laundry, call Dad.'];
  for (let i = 0; i < 13; i++) {
    const d = shift(t, i - 12); const x = dayW(d);
    x.hl = HL[i]; x.notes = NOTES[i]; x.mood = [4, 3, 5, 3, 5, 4, 5, 4, 5, 4, 3, 4, 4][i]; x.energy = [3, 4, 4, 2, 4, 3, 5, 3, 4, 4, 3, 5, 4][i]; x.weather = ['sun', 'cloud', 'part', 'rain', 'cloud', 'sun', 'sun', 'cloud', 'part', 'snow', 'snow', 'part', 'sun'][i];
    x.water = [6, 8, 5, 7, 8, 4, 8, 6, 7, 8, 5, 8, 6][i]; x.sleep = [7, 8, 6.5, 7.5, 8, 6, 8, 7, 7.5, 8, 7, 8.5, 7.5][i];
    H.forEach((h, j) => { if ((i * 7 + j * 3) % 5 !== 0 || i >= 11) x.habits[h.id] = 1; });
    x.grat = [['coffee in bed', 'a sunny window', 'new socks'], ['clean kitchen', 'Jess texting me', 'pasta'], ['laughing at lunch', 'warm scarf', 'payday'], ['rain sounds', 'a good book', 'soup'], ['pottery!', 'kind teacher', 'tea'], ['deadline done', 'takeout', 'hot shower'], ['tulips', 'market chat', 'sunshine'], ['popcorn', 'blanket', 'quiet night'], ['Grandma', 'old photos', 'cookies'], ['snow', 'mittens', 'cocoa'], ['new recipe', 'leftovers', 'podcast'], ['early night', 'clean sheets', 'calm'], ['yoga', 'clear desk', 'plan for the weekend']][i];
    x.stickers = [['☕'], ['🧺'], ['🍝', '💛'], ['🌧️', '📚'], ['🏺', '✨'], ['🎉'], ['🌷', '🌷'], ['🍿'], ['💌'], ['❄️', '⛄'], ['🍲'], ['🌙'], ['🧘', '🌿']][i];
    x.top = i === 12 ? ['Finish the January budget', 'Yoga before work', 'Pick up the dry cleaning'] : ['Morning walk', 'Reply to emails', 'Read 10 pages'];
    x.todos = [{ id: 't' + uid(), t: 'Laundry', done: true }, { id: 't' + uid(), t: 'Water the plants', done: i !== 12 }, { id: 't' + uid(), t: 'Grocery list', done: i < 11 }];
    x.answer = i % 2 ? 'Getting outside before lunch. It changes everything.' : '';
  }
  const x = dayW(t);
  x.sched = { '07': 'Yoga 🧘', '09': 'Team check-in', '10': 'Deep work: budget', '12': 'Lunch walk', '15': 'Call with Dad', '17': 'Leave by 5:45', '21': 'Read + tea' };
  x.todos = [{ id: 't' + uid(), t: 'Finish January budget', done: true }, { id: 't' + uid(), t: 'Book flights for May', done: false }, { id: 't' + uid(), t: 'Return library books', done: false }, { id: 't' + uid(), t: 'Text Jess about brunch', done: true }, { id: 't' + uid(), t: 'Order birthday gift for Mom', done: false }];
  x.notes = 'Plan for the weekend: library, laundry, call Dad.\nIdea: start a little “good news” list for the year.';
  x.answer = 'A clear desk and a full water bottle by 10am.';
  S._demoImgs = { idoodle: demoDoodle(), iphoto1: svgScene('tulips'), iphoto2: svgScene('cafe'), iphoto3: svgScene('snow'), iphoto4: svgScene('book') };
  x.doodle = 'idoodle'; x.photo = 'iphoto1'; dayW(shift(t, -1)).photo = 'iphoto4'; dayW(shift(t, -3)).photo = 'iphoto3'; dayW(shift(t, -6)).photo = 'iphoto1'; dayW(shift(t, -12)).photo = 'iphoto2';
  dayW(shift(t, -3)).doodle = 'idoodle';
  S.inbox = [{ id: 'i' + uid(), t: 'Find a pottery studio for Saturdays', done: false }, { id: 'i' + uid(), t: 'Plan May trip itinerary', done: false }, { id: 'i' + uid(), t: 'Frame the beach photo', done: false }, { id: 'i' + uid(), t: 'Learn to make sourdough', done: false }];
  S.lists = [{ id: 'L' + uid(), name: 'Books to read', emoji: '📚', items: ['The Little Prince', 'Tomorrow, and Tomorrow, and Tomorrow', 'Braiding Sweetgrass', 'Anxious People'].map((t, i) => ({ id: 'x' + uid(), t, done: i === 0 })) },
    { id: 'L' + uid(), name: '2027 bucket list', emoji: '🌈', items: ['See the tulip fields', 'Learn pottery', 'Weekend by the sea', 'Run a 5K', 'Fill every page of this planner'].map((t, i) => ({ id: 'x' + uid(), t, done: i === 1 })) },
    { id: 'L' + uid(), name: 'Gift ideas', emoji: '🎁', items: ['Mom: tulip bulbs + vase', 'Dad: coffee subscription', 'Jess: pottery mug'].map(t => ({ id: 'x' + uid(), t, done: false })) }];
  S.goals.word = 'Bloom';
  S.goals.year = ['Read 24 books', 'Walk 8,000 steps a day', 'Save for the May trip', 'Write a page every day'].map((t, i) => ({ id: 'g' + uid(), t, done: false }));
  const mk = t.slice(0, 7); S.goals.months[mk] = { focus: 'Fresh start, gentle routines', goals: ['Set up morning routine', 'Declutter the closet', 'Read 2 books', 'No takeout on weekdays'].map((tt, i) => ({ id: 'g' + uid(), t: tt, done: i === 0 })) };
  S.goals.weeks[weekStartOf(t)] = { focus: 'Rest well, finish the budget', notes: '' };
}
