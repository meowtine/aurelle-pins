/* Dopamine Diner — data, menu library, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Maya's menu. Changes stay in this demo only.";
const PALETTE = ['#ff9a6b', '#ff7eb3', '#b78cff', '#ffd166', '#6fd3b5', '#7cb7ff', '#ff6b6b', '#a3d977', '#8a8f98', '#f7a1c4'];
const THEMES = [['peach', 'Peach fizz', ['#fff1e8', '#ff8a5c', '#ff7eb3']], ['berry', 'Berry soda', ['#fbf0ff', '#a66bff', '#ff7eb3']], ['lime', 'Lime sorbet', ['#f3fbe9', '#5bbf6a', '#ffd166']], ['sky', 'Blue raspberry', ['#eef6ff', '#4f8dff', '#b78cff']], ['night', 'Late-night diner', ['#1a1524', '#ff9a6b', '#b78cff']]];
const SECS = [['app', 'Appetizers', 'Quick hits · 5 to 15 minutes', '🥟', '#ffb08a'], ['ent', 'Entrées', 'Bigger joy · 30 minutes or more', '🍝', '#ff8fbf'], ['side', 'Sides', 'Add to a boring task', '🍟', '#ffd166'], ['des', 'Desserts', 'Sweet but sneaky · enjoy with a limit', '🍰', '#c3a0ff'], ['spec', 'Specials', 'Once in a while · plan ahead', '⭐', '#7fd8bd']];
const SEC = Object.fromEntries(SECS.map(s => [s[0], s]));
const FEELS = [['tired', '🥱', 'Tired', '#ffd9a8', ['calm', 'sensory'], 1], ['stressed', '😣', 'Stressed', '#ffc2d6', ['calm', 'outside', 'sensory'], 2], ['bored', '😶', 'Bored', '#d9c7ff', ['create', 'social', 'move', 'play'], 3], ['low', '😔', 'Low', '#bfe3ff', ['social', 'sensory', 'outside', 'calm'], 2], ['restless', '⚡', 'Restless', '#ffe08a', ['move', 'outside', 'play'], 3], ['okay', '🙂', 'Okay', '#bdf0dc', [], 3]];
const ENERGY = ['', 'Low energy', 'Some energy', 'High energy'];
const COST = ['Free', '$', '$$'];
const TAGS = [['calm', 'Calm'], ['move', 'Move'], ['social', 'Social'], ['create', 'Create'], ['sensory', 'Senses'], ['outside', 'Outside'], ['play', 'Play']];
/* [emoji, name, section, minutes, energy 1-3, cost 0-2, tags] */
const LIB = [
  ['💃', 'Dance to one song', 'app', 4, 3, 0, 'move'], ['☕', 'Make a fancy coffee or tea', 'app', 10, 1, 0, 'sensory calm'], ['🌞', 'Step outside for sunlight', 'app', 5, 1, 0, 'outside calm'], ['🧊', 'Splash cold water on your face', 'app', 2, 1, 0, 'sensory'], ['🍓', 'Eat a favorite snack slowly', 'app', 5, 1, 0, 'sensory'],
  ['📞', 'Voice note a friend', 'app', 5, 2, 0, 'social'], ['🧘', 'Stretch for 5 minutes', 'app', 5, 1, 0, 'move calm'], ['🎵', 'Play a hype song loud', 'app', 4, 2, 0, 'sensory'], ['🕯️', 'Light a candle', 'app', 2, 1, 0, 'sensory calm'], ['🫧', 'Blow bubbles', 'app', 5, 1, 0, 'play'],
  ['🐶', 'Pet an animal', 'app', 10, 1, 0, 'calm sensory'], ['✍️', 'Doodle for 10 minutes', 'app', 10, 1, 0, 'create'], ['🧩', 'One quick puzzle', 'app', 10, 2, 0, 'play'], ['🪴', 'Water the plants', 'app', 5, 1, 0, 'calm'], ['🤸', '20 jumping jacks', 'app', 2, 3, 0, 'move'],
  ['🚶', 'Walk around the block', 'ent', 30, 2, 0, 'move outside'], ['🎨', 'Paint or craft something', 'ent', 45, 2, 1, 'create'], ['🍳', 'Cook a new recipe', 'ent', 60, 2, 1, 'create sensory'], ['🛁', 'Long bath with music', 'ent', 40, 1, 0, 'calm sensory'], ['🎮', 'Play a cozy game', 'ent', 45, 1, 0, 'play'],
  ['🏃', 'Workout class or run', 'ent', 45, 3, 0, 'move'], ['📚', 'Read in a cozy spot', 'ent', 40, 1, 0, 'calm'], ['🧶', 'Knit, crochet or sew', 'ent', 45, 1, 0, 'create calm'], ['🌳', 'Visit a park', 'ent', 60, 2, 0, 'outside'], ['👯', 'Coffee date with a friend', 'ent', 60, 2, 1, 'social'],
  ['🎹', 'Play an instrument', 'ent', 30, 2, 0, 'create'], ['🧹', 'Reset one room with a podcast', 'ent', 30, 2, 0, 'move'], ['🚲', 'Bike ride', 'ent', 45, 3, 0, 'move outside'], ['📸', 'Photo walk', 'ent', 40, 2, 0, 'create outside'], ['🌱', 'Garden', 'ent', 45, 2, 0, 'outside calm'],
  ['🎧', 'Podcast while folding laundry', 'side', 20, 1, 0, 'sensory'], ['🎶', 'Playlist for chores', 'side', 30, 1, 0, 'sensory'], ['🍬', 'Gum or a mint during work', 'side', 30, 1, 0, 'sensory'], ['👟', 'Walking pad while emailing', 'side', 30, 2, 0, 'move'], ['🧸', 'Fidget toy', 'side', 20, 1, 0, 'sensory'],
  ['💻', 'Body double on video', 'side', 60, 1, 0, 'social'], ['🕯️', 'Scented candle at the desk', 'side', 60, 1, 0, 'sensory calm'], ['📺', 'Comfort show in the background', 'side', 30, 1, 0, 'sensory'], ['🥤', 'Fun drink with a straw', 'side', 15, 1, 0, 'sensory'], ['⏲️', 'Race a timer', 'side', 15, 2, 0, 'play'],
  ['📱', 'Scroll social media', 'des', 15, 1, 0, 'sensory'], ['🎬', 'One episode of a show', 'des', 30, 1, 0, 'calm'], ['🛍️', 'Window shop online (no buying)', 'des', 15, 1, 0, 'play'], ['🍫', 'Sweet treat', 'des', 5, 1, 1, 'sensory'], ['🕹️', 'Phone game', 'des', 15, 1, 0, 'play'],
  ['▶️', 'YouTube rabbit hole', 'des', 20, 1, 0, 'sensory'], ['🛒', 'Shopping trip', 'des', 45, 2, 2, 'outside'], ['🍿', 'Snack and a movie', 'des', 120, 1, 1, 'calm'],
  ['🎟️', 'Concert or live show', 'spec', 180, 3, 2, 'social'], ['🚗', 'Day trip somewhere new', 'spec', 360, 3, 2, 'outside'], ['💆', 'Massage or spa day', 'spec', 90, 1, 2, 'calm sensory'], ['🏖️', 'Beach or lake day', 'spec', 240, 2, 1, 'outside'], ['🍽️', 'Dinner out with friends', 'spec', 120, 2, 2, 'social'],
  ['🖼️', 'Museum or gallery', 'spec', 120, 2, 1, 'create'], ['🎳', 'Bowling, mini golf or arcade', 'spec', 90, 3, 1, 'play social'], ['🏕️', 'Weekend camping', 'spec', 1440, 3, 1, 'outside'], ['🎂', 'Bake something fancy', 'spec', 120, 2, 1, 'create'], ['🧗', 'Try a new class', 'spec', 90, 3, 2, 'move']
];
const MOODS5 = ['', '😞', '😕', '😐', '🙂', '🤩'];
function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'peach', sound: true, dailyGoal: 3, calm: false, bigText: false, lastBackup: 0, lastOpen: '', lastSync: 0, currency: 'USD', weekStart: 1 },
    items: [], log: [], active: null, feel: { d: '', k: '' } };
}
const libItem = (l, extra = {}) => ({ id: 'm' + uid(), e: l[0], t: l[1], sec: l[2], min: l[3], en: l[4], cost: l[5], tags: l[6].split(' '), fav: false, ...extra });
function seedDemo() { S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Maya', theme: 'peach' });
  const pick = [0, 1, 2, 5, 6, 7, 9, 11, 14, 15, 16, 17, 18, 21, 24, 30, 31, 33, 35, 36, 40, 41, 43, 48, 49, 51, 52]; S.items = pick.map(i => libItem(LIB[i], { fav: [0, 2, 15, 21].includes(i) }));
  const t = Date.now(); const day = n => ymd(new Date(t - n * 864e5)); let k = 0;
  for (let n = 13; n >= 0; n--) { const cnt = n === 0 ? 2 : 1 + ((n * 7) % 3); for (let j = 0; j < cnt; j++) { const it = S.items[(n * 5 + j * 3 + k++) % S.items.length]; const b = 1 + ((n + j) % 3); S.log.push({ id: 'l' + uid(), d: day(n), at: Math.min(t - (cnt - j) * 54e5, parse(day(n)).getTime() + (9 + j * 4) * 36e5), mid: it.id, t: it.t, e: it.e, sec: it.sec, min: it.min, before: b, after: Math.min(5, b + 1 + ((n + j) % 2)), feel: FEELS[(n + j) % 6][0] }); } }
  S.feel = { d: day(0), k: 'bored' };
}
