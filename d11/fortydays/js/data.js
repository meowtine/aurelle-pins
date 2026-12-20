/* Forty Days — data, constants, liturgical calendar, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Grace's Lent, day 12. Changes stay in this demo only.";
const PALETTE = ['#a99be0', '#f2a7c3', '#8fd3c1', '#f5c28b', '#8bb4f0', '#c99be0', '#7cc8a8', '#e8a07a', '#8a8f98', '#e07a8f'];
const THEMES = [['rise', 'Morning rise', ['#f6f2ff', '#b9a8f5', '#f7b9d4']], ['mint', 'Spring mint', ['#f1fbf7', '#8fd3c1', '#a9c8f5']], ['blush', 'Easter blush', ['#fff5f3', '#f5a9a0', '#f7d48b']], ['ash', 'Ash & violet', ['#f4f3f7', '#6d5fa8', '#c9c3d9']], ['night', 'Vigil night', ['#16152a', '#c9b8ff', '#f7b9d4']]];
const TRADITIONS = [['catholic', 'Catholic'], ['protestant', 'Protestant / non-denominational'], ['anglican', 'Anglican / Episcopal / Lutheran / Methodist'], ['orthodox', 'Orthodox (Great Lent)']];

/* ---------- Easter computus ---------- */
function easterWestern(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return ymd(new Date(y, mo - 1, da)); }
function easterOrthodox(y) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, mo = Math.floor((d + e + 114) / 31), da = ((d + e + 114) % 31) + 1; return ymd(addDays(new Date(y, mo - 1, da), 13)); }
const isOrth = () => S.settings.tradition === 'orthodox';
const easter = () => S.settings.easterOverride || (isOrth() ? easterOrthodox(S.settings.year) : easterWestern(S.settings.year));
const lentStart = () => { const e = parse(easter()); return ymd(addDays(e, isOrth() ? -48 : -46)); };
const palmSunday = () => ymd(addDays(parse(easter()), -7));
/* every day from the first day of Lent to Holy Saturday */
function lentDays() {
  const s = lentStart(), e = easter(), out = []; let n = 0;
  for (let d = s; d < e; d = shift(d, 1)) {
    const dte = daysBetween(d, e), dow = parse(d).getDay();
    const holy = dte <= 7, sun = !isOrth() && dow === 0;
    let num = 0;
    if (isOrth()) { if (dte >= 9) num = ++n; } else if (!sun) num = ++n;
    out.push({ d, dte, dow, sun, holy, n: num });
  }
  return out;
}
let _ldCache = null, _ldKey = '';
function LD() { const k = S.settings.year + S.settings.tradition + (S.settings.easterOverride || ''); if (k !== _ldKey) { _ldKey = k; _ldCache = lentDays(); } return _ldCache; }
const lentInfo = d => LD().find(x => x.d === d);
const inLent = d => d >= lentStart() && d < easter();
/* named days */
function namedDay(d) {
  const e = easter(), dte = daysBetween(d, e);
  if (dte === 0) return 'Easter Sunday';
  if (isOrth()) {
    if (dte === 48) return 'Clean Monday'; if (dte === 8) return 'Lazarus Saturday'; if (dte === 7) return 'Palm Sunday';
    if (dte === 3) return 'Holy Thursday'; if (dte === 2) return 'Holy Friday'; if (dte === 1) return 'Holy Saturday';
    if (dte > 0 && dte < 7) return 'Holy Week';
    if (d.slice(5) === '04-07') return 'Annunciation (Julian)';
    return '';
  }
  if (dte === 46) return 'Ash Wednesday'; if (dte === 7) return 'Palm Sunday'; if (dte === 3) return 'Maundy Thursday'; if (dte === 2) return 'Good Friday'; if (dte === 1) return 'Holy Saturday';
  if (dte > 3 && dte < 7) return 'Holy Week';
  const lent = LD(), ix = lent.findIndex(x => x.d === d);
  if (ix >= 0 && lent[ix].sun) { const k = lent.filter(x => x.sun && x.d <= d).length; return k === 4 ? '4th Sunday of Lent · Laetare' : ['', '1st', '2nd', '3rd', '4th', '5th'][k] + ' Sunday of Lent'; }
  if (d.slice(5) === '03-19') return 'St. Joseph'; if (d.slice(5) === '03-25') return 'The Annunciation'; if (d.slice(5) === '03-17') return "St. Patrick's Day";
  return '';
}
/* fasting guidance by tradition */
function fastNote(d) {
  const e = easter(), dte = daysBetween(d, e), dow = parse(d).getDay(), t = S.settings.tradition;
  if (!S.settings.fastNotes || !inLent(d)) return '';
  if (t === 'catholic') { if (dte === 46 || dte === 2) return 'Day of fasting & abstinence'; if (dow === 5) return 'Friday · abstain from meat'; return ''; }
  if (t === 'anglican') { if (dte === 46 || dte === 2) return 'Traditional day of fasting'; if (dow === 5) return 'Friday · a day of self-denial'; return ''; }
  if (t === 'orthodox') { if (dte === 2) return 'Strict fast'; if (dte === 7) return 'Fish permitted'; if (dow === 6 || dow === 0) return 'Wine & oil permitted'; return 'Lenten fast · no meat, dairy or eggs'; }
  if (dte === 46 || dte === 2) return 'Many Christians fast today'; return '';
}

/* ---------- reading plan (references only; read in any translation) ---------- */
const READINGS = [
  ['Joel 2:12-18; Matthew 6:1-6, 16-21', 'Return to me with all your heart'], ['Luke 9:22-25', 'Take up your cross daily'], ['Isaiah 58:1-9', 'The fast that God chooses'], ['Luke 5:27-32', 'Jesus calls Levi'],
  ['Matthew 4:1-11', 'Jesus in the wilderness'], ['Matthew 25:31-46', 'The least of these'], ['Matthew 6:7-15', 'The Lord’s Prayer'], ['Jonah 3; Luke 11:29-32', 'The sign of Jonah'], ['Matthew 7:7-12', 'Ask, seek, knock'], ['Ezekiel 18:21-28', 'Turn and live'], ['Matthew 5:43-48', 'Love your enemies'],
  ['Matthew 17:1-9', 'The Transfiguration'], ['Luke 6:36-38', 'Be merciful'], ['Matthew 23:1-12', 'The humble will be exalted'], ['Matthew 20:17-28', 'To serve, not to be served'], ['Luke 16:19-31', 'The rich man and Lazarus'], ['Matthew 21:33-46', 'The cornerstone'], ['Luke 15:1-3, 11-32', 'The prodigal son'],
  ['John 4:5-42', 'Living water'], ['Luke 4:24-30', 'No prophet in his hometown'], ['Matthew 18:21-35', 'Forgive seventy times seven'], ['Matthew 5:17-19', 'Fulfilling the law'], ['Luke 11:14-23', 'A house divided'], ['Mark 12:28-34', 'The greatest commandment'], ['Luke 18:9-14', 'The Pharisee and the tax collector'],
  ['John 9:1-41', 'Once blind, now I see'], ['John 4:43-54', 'Go, your son will live'], ['John 5:1-16', 'Healing at the pool'], ['John 5:17-30', 'The Son gives life'], ['John 5:31-47', 'Testimony about Jesus'], ['John 7:1-30', 'Jesus at the festival'], ['Psalm 51', 'Create in me a clean heart'],
  ['John 11:1-45', 'Lazarus, come out'], ['John 8:1-11', 'Go and sin no more'], ['John 8:21-30', 'The one who sent me'], ['John 8:31-42', 'The truth will set you free'], ['John 8:51-59', 'Before Abraham was, I am'], ['John 10:31-42', 'Believe the works'], ['John 11:45-56', 'One man for the people'],
  ['Matthew 21:1-11; Psalm 22', 'Hosanna! The King comes'], ['John 12:1-11', 'Mary anoints Jesus'], ['John 13:21-38', 'Jesus foretells betrayal'], ['Matthew 26:14-25', 'Thirty pieces of silver'], ['John 13:1-15', 'Jesus washes their feet'], ['John 18:1–19:42', 'The Passion'], ['Psalm 16; Matthew 27:57-66', 'Waiting at the tomb']
];
const EASTER_READING = ['John 20:1-18', 'He is risen!'];
const EXTRA_READINGS = [['Psalm 25', 'Show me your ways'], ['Psalm 130', 'Out of the depths']];
function readingFor(d) { const dte = daysBetween(d, easter()); if (dte === 0) return EASTER_READING; const i = 46 - dte; return i >= 0 ? READINGS[i] : EXTRA_READINGS[(-i - 1) % 2]; }

/* KJV (public domain) */
const VERSES = [['Create in me a clean heart, O God; and renew a right spirit within me.', 'Psalm 51:10'], ['Rend your heart, and not your garments, and turn unto the LORD your God.', 'Joel 2:13'], ['Man shall not live by bread alone, but by every word that proceedeth out of the mouth of God.', 'Matthew 4:4'],
  ['Draw nigh to God, and he will draw nigh to you.', 'James 4:8'], ['Come unto me, all ye that labour and are heavy laden, and I will give you rest.', 'Matthew 11:28'], ['Be still, and know that I am God.', 'Psalm 46:10'], ['The LORD is my shepherd; I shall not want.', 'Psalm 23:1'],
  ['If any man will come after me, let him deny himself, and take up his cross daily, and follow me.', 'Luke 9:23'], ['For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.', 'John 3:16'],
  ['I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.', 'John 8:12'], ['Thy word is a lamp unto my feet, and a light unto my path.', 'Psalm 119:105'], ['But he was wounded for our transgressions, he was bruised for our iniquities.', 'Isaiah 53:5'],
  ['Greater love hath no man than this, that a man lay down his life for his friends.', 'John 15:13'], ['Not my will, but thine, be done.', 'Luke 22:42'], ['I am the resurrection, and the life.', 'John 11:25'], ['Search me, O God, and know my heart.', 'Psalm 139:23'],
  ['Wait on the LORD: be of good courage, and he shall strengthen thine heart.', 'Psalm 27:14'], ['God is our refuge and strength, a very present help in trouble.', 'Psalm 46:1'], ['Cast thy burden upon the LORD, and he shall sustain thee.', 'Psalm 55:22']];
const EASTER_VERSE = ['He is not here: for he is risen, as he said.', 'Matthew 28:6'];
function verseFor(d) { if (d === easter()) return EASTER_VERSE; const i = Math.max(0, daysBetween(lentStart(), d)); return VERSES[i % VERSES.length]; }

const PROMPTS = ['What do I hope God will change in me these forty days?', 'What is one thing that pulls my attention away from God?', 'Where did I feel hungry today, and what was I really hungry for?', 'Who needs my mercy right now?', 'What does the wilderness look like in my life?', 'How did I serve someone today?', 'Which line of the Lord’s Prayer is hardest for me to pray?',
  'What am I holding on to that I need to let go?', 'What am I asking God for, honestly?', 'Where do I need to turn around?', 'Who is hard for me to love? Pray for them by name.', 'Where have I seen God’s glory lately?', 'Where have I been quick to judge?', 'What would humility look like for me tomorrow?',
  'How can I serve without being noticed?', 'Who is the Lazarus at my gate?', 'What have I built my life on?', 'When have I been the prodigal, and when the older brother?', 'What is my soul thirsty for?', 'Where have I rejected something good because it was familiar?', 'Who do I need to forgive?',
  'What small rule of life is helping me this Lent?', 'What divides my heart?', 'How do I love God with all my mind?', 'Where am I proud of my own goodness?', 'What have I been blind to?', 'What am I waiting for God to heal?', 'What would I say if Jesus asked, “Do you want to be well?”',
  'Where do I find life when I am tired?', 'Who has been a witness of faith to me?', 'What am I afraid of?', 'Write your own Psalm 51 in a few lines.', 'What in me needs to come out of the tomb?', 'What shame can I hand to Jesus today?', 'What does it mean that I belong to God?',
  'Which truth sets me free?', 'How has God been faithful to me before?', 'What good works have I seen this week?', 'What is costly about following Jesus for me?', 'What do I want to say to Jesus as he enters Jerusalem?', 'What can I pour out for Jesus, like Mary?', 'Where have I let Jesus down, and how does he still love me?',
  'Where am I tempted to trade faithfulness for something small?', 'Whose feet can I wash this week?', 'Sit at the foot of the cross. What do you see?', 'What does waiting in silence teach me?'];
const promptFor = d => { const i = Math.max(0, daysBetween(lentStart(), d)); return PROMPTS[i % PROMPTS.length]; };

/* ---------- promise library ---------- */
const LIB = {
  up: [['📱', 'Social media scrolling', 0], ['🍰', 'Sweets & desserts', 3], ['☕', 'Coffee shop drinks', 5], ['🍷', 'Alcohol', 6], ['🛍️', 'Online shopping', 10], ['🍔', 'Fast food', 8], ['🍿', 'Snacking between meals', 2], ['😤', 'Complaining', 0], ['🤫', 'Gossip', 0], ['📺', 'Streaming & TV', 0], ['🎮', 'Video games', 0], ['🥤', 'Soda', 2], ['⏰', 'Hitting snooze', 0], ['🌙', 'Phone in bed', 0], ['🥩', 'Meat on Fridays', 0]],
  take: [['📖', 'Daily Scripture reading'], ['🙏', 'Morning prayer'], ['📿', 'Pray the Rosary'], ['🕯️', 'Evening examen'], ['🚶', 'A daily prayer walk'], ['✍️', 'Gratitude journal'], ['⛪', 'Weekday church or Mass'], ['💌', 'Call or write to someone'], ['🤍', 'One act of kindness a day'], ['🧠', 'Memorize a verse a week'], ['🔇', '10 minutes of silence'], ['🎵', 'Worship music instead of podcasts']],
  give: [['🥫', 'Donate to a food bank'], ['💸', 'Give what I save'], ['🤝', 'Volunteer each week'], ['👕', '40 bags in 40 days'], ['⛪', 'Extra church offering'], ['🏡', 'Help a neighbor'], ['✉️', 'Encouraging notes'], ['🧸', 'Sponsor a child']]
};
const KIND = { up: ['Give up', 'fast', '🚫'], take: ['Take up', 'prayer', '🌱'], give: ['Give', 'almsgiving', '🤍'] };
const BAGS = ['Junk drawer', 'Kitchen counters', 'Fridge & freezer', 'Pantry', 'Spice cabinet', 'Under the kitchen sink', 'Tupperware', 'Mugs & cups', 'Bathroom cabinet', 'Makeup & toiletries', 'Towels & linens', 'Medicine cabinet', 'Closet: tops', 'Closet: bottoms', 'Shoes', 'Coats & jackets', 'Bags & purses', 'Jewelry & accessories', 'Socks & underwear', 'Nightstand',
  'Under the bed', 'Bookshelf', 'Paperwork & mail', 'Desk', 'Cords & chargers', 'Kids’ toys', 'Kids’ clothes', 'Craft supplies', 'Entryway', 'Living room', 'DVDs, games & media', 'Garage', 'Car', 'Laundry room', 'Cleaning supplies', 'Holiday decor', 'Linen closet', 'Digital photos', 'Email inbox', 'Phone apps'];
const STATIONS = [['Jesus is condemned to death', 'Mark 15:1-15'], ['Jesus takes up his cross', 'John 19:16-17'], ['Jesus falls the first time', 'Isaiah 53:4-6'], ['Jesus meets his mother', 'Luke 2:34-35'], ['Simon of Cyrene helps carry the cross', 'Mark 15:21'], ['Veronica wipes the face of Jesus', 'Isaiah 53:2-3'], ['Jesus falls the second time', 'Psalm 22:7-8'],
  ['Jesus meets the women of Jerusalem', 'Luke 23:27-31'], ['Jesus falls the third time', 'Philippians 2:6-8'], ['Jesus is stripped of his garments', 'John 19:23-24'], ['Jesus is nailed to the cross', 'Luke 23:33-34'], ['Jesus dies on the cross', 'Luke 23:44-46'], ['Jesus is taken down from the cross', 'John 19:38'], ['Jesus is laid in the tomb', 'Matthew 27:59-60']];
const STATION_PRAYER = 'We adore you, O Christ, and we praise you, because by your holy cross you have redeemed the world.';
const HOLY = [
  ['palm', -7, 'Palm Sunday', 'Jesus enters Jerusalem', ['Go to the Palm Sunday service', 'Read the Passion story', 'Keep a palm cross at home', 'Plan Holy Week with family']],
  ['mon', -6, 'Holy Monday', 'Jesus clears the temple', ['Clean a space in my home as prayer', 'Read John 12:1-11']],
  ['tue', -5, 'Holy Tuesday', 'Teaching in the temple', ['Read John 12:20-36', 'Write a note of encouragement']],
  ['wed', -4, 'Spy Wednesday', 'Judas agrees to betray', ['Go to confession or reconciliation', 'Read Matthew 26:14-25']],
  ['thu', -3, 'Maundy Thursday', 'The Last Supper', ['Evening service', 'Share a simple meal with family', 'Wash feet or serve someone', 'Pray one hour (“could you not watch one hour?”)']],
  ['fri', -2, 'Good Friday', 'The cross', ['Fast today', 'Pray at 3 pm', 'Walk the Stations of the Cross', 'Good Friday service', 'Keep a quiet day']],
  ['sat', -1, 'Holy Saturday', 'Waiting at the tomb', ['Dye Easter eggs', 'Prepare the Easter meal', 'Easter Vigil service', 'Rest in silence']],
  ['sun', 0, 'Easter Sunday', 'He is risen!', ['Sunrise or Easter service', 'Easter meal together', 'Share your Lent story with someone', 'Pick a habit to keep after Lent']]];
const EASTER_PREP = ['Plan the Easter menu', 'Order or buy groceries', 'Easter baskets', 'Easter outfits', 'Invite family or friends', 'Church service times', 'Egg hunt supplies', 'Decorate the table', 'Bake hot cross buns'];
const PRAYER_CATS = ['Family', 'Friends', 'Church', 'Healing', 'Work', 'World', 'Myself', 'Thanksgiving'];
const MOODS = ['', '😔', '😕', '🙂', '😊', '🤍'];

function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', tradition: 'catholic', year: 2027, easterOverride: '', theme: 'rise', currency: 'USD', rounded: false, fastNotes: true, weekStart: 0, calm: false, bigText: false, lastBackup: 0, lastOpen: '', lastSync: 0, almsGoal: 100, clock24: false, demoToday: '' },
    promises: [],          // {id, kind:'up'|'take'|'give', t, e, cost}
    days: {},              // date -> {k:{pid:1|2}, pray, fast, alms, read, ref, grat, mood}
    alms: [],              // {id, d, amt, to, note}
    prayers: [],           // {id, t, who, cat, d, ans, ansD, note, n}
    stations: [],          // dates walked
    stDone: {},            // station index -> 1 (current walk)
    holy: {},              // item key -> 1
    prep: [],              // {id, t, done}
    bags: {}               // index -> date
  };
}
const NOW = () => (IS_DEMO && S.settings.demoToday) || today();
function seedDemo() {
  S = defaultState(); const s = S.settings;
  Object.assign(s, { name: 'Grace', tradition: 'catholic', theme: 'rise', demoToday: '' });
  S.onboarded = true;
  const L = LD(); s.demoToday = L.find(x => x.n === 12).d;
  S.promises = [{ id: 'p1', kind: 'up', t: 'Social media scrolling', e: '📱', cost: 0 }, { id: 'p2', kind: 'up', t: 'Coffee shop drinks', e: '☕', cost: 5 }, { id: 'p3', kind: 'take', t: 'Daily Scripture reading', e: '📖' }, { id: 'p4', kind: 'take', t: 'Evening examen', e: '🕯️' }, { id: 'p5', kind: 'give', t: 'Give what I save', e: '💸' }];
  const T = s.demoToday; let i = 0;
  for (const x of L) { if (x.d >= T) break; i++;
    const slip = i === 4 || i === 9; S.days[x.d] = { k: { p1: slip ? 2 : 1, p2: 1, p3: i === 3 ? 0 : 1, p4: i === 7 ? 0 : 1, p5: i % 4 === 2 ? 0 : 1 }, pray: true, fast: i % 6 !== 0, alms: i % 4 === 0, read: i % 5 !== 0, mood: [4, 3, 5, 4, 4][i % 5], ref: i % 2 ? '' : ['Asked for a softer heart today.', 'Noticed how often I reach for my phone when I feel bored.', 'Grateful for a quiet morning prayer.', 'Forgave my sister in my heart. Still working on it.', 'The reading about mercy hit hard.', 'Kept my promise even on a long day.', 'Felt close to God on my walk.'][(i / 2 | 0) % 7], grat: ['Sunshine', 'Mom’s call', 'Warm soup', 'Choir practice', 'A good book'][i % 5] }; }
  S.days[T] = { k: { p1: 1 }, pray: true, fast: false, alms: false, read: false, mood: 0, ref: '', grat: '' };
  S.alms = [{ id: 'a1', d: shift(T, -10), amt: 25, to: 'St. Vincent food pantry', note: '' }, { id: 'a2', d: shift(T, -5), amt: 15, to: 'Coffee money saved', note: 'Week 1 savings' }, { id: 'a3', d: shift(T, -2), amt: 20, to: 'Parish rice bowl', note: '' }];
  S.prayers = [{ id: 'r1', t: 'Healing for Dad’s knee surgery', who: 'Dad', cat: 'Healing', d: shift(T, -11), ans: false, n: 9 }, { id: 'r2', t: 'Wisdom for the new job decision', who: 'Me', cat: 'Work', d: shift(T, -9), ans: false, n: 6 }, { id: 'r3', t: 'Peace for Anna’s family', who: 'Anna', cat: 'Friends', d: shift(T, -8), ans: true, ansD: shift(T, -1), n: 5 }, { id: 'r4', t: 'Our parish youth retreat', who: 'Church', cat: 'Church', d: shift(T, -3), ans: false, n: 2 }];
  S.stations = [shift(T, -4)]; S.stDone = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 };
  S.bags = { 0: shift(T, -11), 1: shift(T, -10), 2: shift(T, -9), 6: shift(T, -7), 12: shift(T, -6), 13: shift(T, -4), 22: shift(T, -2) };
  S.prep = EASTER_PREP.slice(0, 6).map((t, j) => ({ id: 'e' + j, t, done: j < 2 }));
}
