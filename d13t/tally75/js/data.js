/* Tally 75 — data, presets, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Jess's challenge. Changes stay in this demo only.";
const PALETTE = ['#1e2a4f', '#e9738b', '#f2b84b', '#5aa6c9', '#7fb77e', '#c96b4a', '#8a6cd1', '#2f7d6d'];
const THEMES = [['tan', 'Tan', ['#f2e4d4', '#1e2a4f', '#e9738b']], ['blush', 'Blush', ['#f7e3e6', '#2b2140', '#d9577a']], ['sky', 'Sky', ['#e4edf5', '#1b2f55', '#f2a03d']], ['sage', 'Sage', ['#e6ece0', '#24372b', '#d98a3d']], ['midnight', 'Midnight (dark)', ['#151a2e', '#f4ead9', '#f08aa0']]];
const TASK_ICONS = ['🏋️', '🌳', '🥗', '🚫', '💧', '📖', '📸', '🧘', '🚶', '😴', '🍎', '✍️', '☀️', '📵', '🧴', '💊'];
/* kind: check = tap once, count = tap up to goal */
const PRESETS = {
  hard: { name: 'Hard mode', blurb: 'The full 75-day mental toughness plan. Miss a task and you start again at Day 1.', strict: true, tasks: [
    ['🏋️', 'Workout 1 · 45 min', 'check'], ['🌳', 'Workout 2 · 45 min outdoors', 'check'], ['🥗', 'Follow my diet', 'check'], ['🚫', 'No alcohol, no cheat meals', 'check'], ['💧', 'Drink 1 gallon of water', 'count', 16, 'cups'], ['📖', 'Read 10 pages', 'count', 10, 'pages'], ['📸', 'Progress photo', 'check']] },
  medium: { name: 'Medium mode', blurb: 'Daily workout, real food, lots of water, reading and a little quiet time.', strict: false, tasks: [
    ['🏋️', 'Workout · 45 min', 'check'], ['🥗', 'Eat healthy, no junk food', 'check'], ['💧', 'Drink 3 liters of water', 'count', 12, 'cups'], ['📖', 'Read 10 pages', 'count', 10, 'pages'], ['🧘', '10 minutes of mindfulness', 'check']] },
  soft: { name: 'Soft mode', blurb: 'A kinder version. Move every day, eat well, drink water, read. Rest days count.', strict: false, tasks: [
    ['🚶', 'Move 45 min (walks + rest days count)', 'check'], ['🍎', 'Eat well, drink only socially', 'check'], ['💧', 'Drink 3 liters of water', 'count', 12, 'cups'], ['📖', 'Read 10 pages', 'count', 10, 'pages']] },
  custom: { name: 'My own rules', blurb: 'Pick your own daily tasks. Keep it to 3 to 7 so you can do it every day.', strict: false, tasks: [
    ['🏋️', 'Workout · 30 min', 'check'], ['💧', 'Drink water', 'count', 8, 'cups'], ['📖', 'Read 10 pages', 'count', 10, 'pages']] }
};
const WORKOUT_TYPES = ['Strength', 'Walk', 'Run', 'HIIT', 'Yoga', 'Pilates', 'Cycling', 'Swim', 'Hike', 'Sports', 'Dance', 'Stretch', 'Other'];
const MOODS = [['😣', 'Rough'], ['😕', 'Meh'], ['🙂', 'Okay'], ['😊', 'Good'], ['🤩', 'Unstoppable']];
const QUOTES = ['Discipline is choosing what you want most over what you want now.', 'You don’t have to feel like it. You just have to do it.', 'One day at a time. One tally at a time.', 'Hard days count double in your head, but only once on the grid.', 'The only bad workout is the one you skipped.', 'Day 1 or one day. You decided.', 'Your future self is watching you right now.', 'Small promises kept every day build real confidence.', 'You are not starting over. You are starting with experience.', 'Progress, not perfection. But today, do the whole list.', 'Comfort is the enemy of change.', 'Show up for 45 minutes. Twice.'];
const mkTasks = key => PRESETS[key].tasks.map(([icon, t, kind, goal, unit]) => ({ id: 'k' + uid(), icon, t, kind, goal: goal || 1, unit: unit || '' }));

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'tan', calm: false, bigText: false, weekStart: 1, clock24: false, currency: 'USD', units: 'lb', lastOpen: '', lastBackup: 0 },
    ch: null, attempts: [], log: {}, books: [] };
}
function newChallenge(preset, start, tasks) { const p = PRESETS[preset] || PRESETS.custom; return { id: 'c' + uid(), preset, name: p.name, start, length: 75, strict: p.strict, tasks: tasks || mkTasks(preset), status: 'active', why: '', phase: 1, missAck: '' }; }

/* demo progress photo: soft gradient card with a simple figure, no stock photos */
function demoPhoto(day, slim) {
  const bg = ['#f6d9c8', '#f3d3da', '#dbe5ef', '#e3ead9'][day % 4], k = 1 - slim * .16, cx = 150;
  const body = `M150 74c-17 0-29 13-29 30s12 32 29 32 29-15 29-32-12-30-29-30z M150 142c-30 0-52 8-60 20-9 14-12 46-14 74-1 10 11 12 13 2l10-58c2 30-3 58-8 84-6 34-4 70 2 104h22l10-96h12l10 96h22c6-34 8-70 2-104-5-26-10-54-8-84l10 58c2 10 14 8 13-2-2-28-5-60-14-74-8-12-30-20-60-20z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#fbf4ec"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><ellipse cx="150" cy="384" rx="80" ry="7" fill="#1e2a4f" opacity=".07"/><g transform="translate(${cx} 0) scale(${k.toFixed(3)} 1) translate(${-cx} 0)"><path d="${body}" fill="#1e2a4f" opacity=".2"/></g><rect x="22" y="22" width="44" height="2" fill="#1e2a4f" opacity=".25"/><rect x="22" y="22" width="2" height="44" fill="#1e2a4f" opacity=".25"/><rect x="234" y="376" width="44" height="2" fill="#1e2a4f" opacity=".25"/><rect x="276" y="334" width="2" height="44" fill="#1e2a4f" opacity=".25"/></svg>`;
  return 'data:image/svg+xml;base64,' + btoa(svg);
}
function seedDemo() {
  S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Jess', theme: 'tan' });
  const start = shift(today(), -22); const c = newChallenge('hard', start);
  c.tasks.forEach((t, i) => t.id = 'k' + i); c.why = 'Prove to myself I can keep a promise for 75 days. Feel strong for my sister’s wedding in May.'; c.phase = 1;
  S.ch = c; S.attempts = [{ id: 'a1', start: shift(start, -19), end: shift(start, -2), days: 17, reason: 'Forgot to read on a work trip', preset: 'hard' }, { id: 'a2', start: shift(start, -40), end: shift(start, -31), days: 9, reason: 'Birthday dinner (had wine)', preset: 'hard' }];
  S.books = [{ id: 'b1', t: 'Atomic Habits', author: 'James Clear', done: true }, { id: 'b2', t: 'Can’t Hurt Me', author: 'David Goggins', done: false, cur: true }];
  const types = ['Strength', 'Walk', 'Run', 'HIIT', 'Yoga', 'Pilates', 'Cycling', 'Hike'];
  const notes = { 1: 'Day 1 again. This time I wrote the rules on my mirror.', 5: 'Legs are sore but I did both. Rain walk was weirdly great.', 12: 'Almost skipped reading. Read in the car before going in.', 18: 'Clothes fit better. Nobody noticed but me and that is fine.', 22: 'Meal prep Sunday made this week so easy.' };
  const imgs = {}; let w = 168.4;
  for (let i = 0; i <= 22; i++) {
    const d = shift(start, i), day = i + 1, done = {}; const isToday = i === 22;
    c.tasks.forEach((t, j) => { if (isToday && j > 2) return; done[t.id] = t.kind === 'count' ? t.goal : true; });
    if (isToday) done.k4 = 9;
    const L = { done, note: notes[day] || '', mood: Math.min(4, 2 + (i % 3 === 0 ? 1 : 0) + (i > 15 ? 1 : 0)), wo: isToday ? [{ type: 'Strength', min: 45, out: false }] : [{ type: types[i % 8], min: 45 + (i % 3) * 5, out: false }, { type: ['Walk', 'Run', 'Hike', 'Cycling'][i % 4], min: 45, out: true }], pages: isToday ? 0 : 10 + (i % 4) * 3, book: i < 9 ? 'b1' : 'b2', weight: '' };
    if (i % 3 === 0) { w -= .6 + (i % 2) * .3; L.weight = Math.round(w * 10) / 10; }
    if (!isToday) { const id = 'idemo' + day; imgs[id] = demoPhoto(day, Math.min(1, i / 22)); L.photo = id; }
    S.log[d] = L;
  }
  S._demoImgs = imgs;
}
