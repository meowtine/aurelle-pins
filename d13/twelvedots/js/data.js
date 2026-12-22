/* Twelve Dots — data, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Maya's 12 weeks. Changes stay in this demo only.";
const PALETTE = ['#f0562a', '#1f1f1f', '#2f7d6d', '#3a63c9', '#d9a21b', '#b05a8a', '#6d6a64', '#8a5cd6', '#4aa3c4', '#c23b3b'];
const THEMES = [['stone', 'Stone', ['#e8e7e3', '#1f1f1f', '#f0562a']], ['paper', 'Paper', ['#fbfaf7', '#1f1f1f', '#2f7d6d']], ['sage', 'Sage', ['#e7ece6', '#22302a', '#d9a21b']], ['blush', 'Blush', ['#f4e9e6', '#2a1f1f', '#c84d6a']], ['graphite', 'Graphite (dark)', ['#1c1d1f', '#f2f1ed', '#f0562a']]];
const AREAS = [['🏃', 'Health'], ['💼', 'Career'], ['💰', 'Money'], ['❤️', 'Relationships'], ['🌱', 'Growth'], ['🏡', 'Home'], ['🎨', 'Creative'], ['🧘', 'Mind'], ['🚀', 'Business'], ['🎯', 'Other']];
const DOWS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
const BLOCKS = [['strategic', 'Strategic block', '3 hours of deep work on your most important tactics, no interruptions.', '🎯'], ['buffer', 'Buffer block', '30–60 minutes for email, calls and small admin, batched.', '📥'], ['breakout', 'Breakout block', '3 hours off, doing something just for you, to recharge.', '🌿']];
const BLK = Object.fromEntries(BLOCKS.map(b => [b[0], b]));
const QUOTES = ['A year is too long to feel urgent. Twelve weeks is not.', 'You don’t need more time. You need fewer goals.', 'Every week is 1/12 of your year.', 'Execution is the single greatest market differentiator.', 'Progress, not perfection: 85% is winning.', 'Small actions, done weekly, become big results.', 'What gets measured gets done.', 'Plan the week. Work the plan. Review the week.'];
const RETRO_Q = [['proud', 'What am I most proud of from these 12 weeks?'], ['worked', 'What worked? Which tactics moved the needle?'], ['didnt', 'What didn’t work, and why?'], ['learned', 'What did I learn about myself?'], ['keep', 'What will I keep doing next cycle?'], ['change', 'What will I change or stop?']];

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'stone', calm: false, bigText: false, weekStart: 1, clock24: false, currency: 'USD', target: 85, lastOpen: '', lastBackup: 0 },
    vision: { life: '', three: '', words: '' },
    cycles: [], cur: '' };
}
function newCycle(start, name) { return { id: 'c' + uid(), name: name || '', start, goals: [], log: {}, weeks: {}, blocks: [], retro: {}, closed: false }; }
function seedDemo() {
  S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Maya', theme: 'stone', target: 85 });
  S.vision = { life: 'I run a small creative business I love, work four days a week, travel twice a year and feel strong in my body.', three: 'My shop pays me a full-time income, I’ve run a half marathon and we own a little house with a garden.', words: 'Calm · Brave · Consistent' };
  const t = new Date(); const mon = addDays(t, -((t.getDay() + 6) % 7)); const start = ymd(addDays(mon, -28));
  const prev = newCycle(ymd(addDays(parse(start), -91)), 'Autumn sprint'); prev.closed = true;
  prev.goals = [{ id: 'gp1', t: 'Finish my shop branding', area: 'Business', color: '#f0562a', why: '', lag: { label: 'Brand pieces done', unit: '', start: 0, target: 6, cur: 6, log: [] }, tactics: [{ id: 'tp1', t: 'Design 2 hours', per: 3, days: [], weeks: [] }] }];
  prev.retro = { proud: 'Logo, palette and packaging are done and I love them.', worked: 'Tuesday + Thursday design mornings.', didnt: 'Trying to post every day.', learned: 'I work best before noon.', keep: 'Morning strategic blocks', change: 'Fewer goals: 3 max', score: 81 };
  for (let w = 1; w <= 12; w++) prev.weeks[w] = { score: [72, 78, 80, 86, 75, 82, 88, 79, 84, 81, 86, 83][w - 1] };
  const c = newCycle(start, 'Winter launch');
  c.goals = [
    { id: 'g1', t: 'Launch my Etsy shop with 20 listings', area: 'Business', color: '#f0562a', why: 'So my side hustle can start paying for itself.', lag: { label: 'Listings live', unit: '', start: 0, target: 20, cur: 9, log: [] }, tactics: [
      { id: 't1', t: 'List 2 new products', per: 2, days: [], weeks: [] }, { id: 't2', t: 'Photograph products (strategic block)', per: 1, days: [2], weeks: [] }, { id: 't3', t: 'Post 3 Reels', per: 3, days: [], weeks: [] }] },
    { id: 'g2', t: 'Run a 10K without stopping', area: 'Health', color: '#2f7d6d', why: 'I want to feel strong and proud of my body.', lag: { label: 'Longest run', unit: 'km', start: 3, target: 10, cur: 6.5, log: [] }, tactics: [
      { id: 't4', t: 'Run (Mon / Wed / Sat)', per: 3, days: [1, 3, 6], weeks: [] }, { id: 't5', t: 'Stretch 10 minutes', per: 5, days: [], weeks: [] }] },
    { id: 'g3', t: 'Save $3,000 for the house fund', area: 'Money', color: '#3a63c9', why: 'Our first home by 2029.', lag: { label: 'Saved', unit: '$', start: 0, target: 3000, cur: 1150, log: [] }, tactics: [
      { id: 't6', t: 'Move $250 to savings on payday', per: 1, days: [5], weeks: [] }, { id: 't7', t: 'No-spend day', per: 2, days: [], weeks: [] }] }];
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const todayS = today();
  for (let d = 0; d < 32; d++) { const day = ymd(addDays(parse(start), d)); if (day > todayS) break; const dow = parse(day).getDay();
    c.goals.forEach(g => g.tactics.forEach(tc => { if (day === todayS) { if (tc.id === 't5' || tc.id === 't3') c.log[tc.id + '|' + day] = 1; return; }
      if (tc.days.length) { if (tc.days.includes(dow) && rnd() < .86) c.log[tc.id + '|' + day] = 1; } else if (rnd() < tc.per / 7 * .95) c.log[tc.id + '|' + day] = 1; })); }
  c.weeks[1] = { wins: 'Set up the shop and listed my first 3 products!', lessons: 'Photos take longer than I think.', focus: 'Batch photos on Tuesday.', wam: 'Accountability call with Jess: on track.' };
  c.weeks[2] = { wins: 'Ran 5K for the first time.', lessons: 'Evenings are hard, mornings work.', focus: 'Reels: plan them on Sunday.' };
  c.weeks[3] = { wins: 'First sale 🎉', lessons: 'Skipped stretching most days.', focus: 'Stretch right after the run.' };
  c.weeks[4] = { wins: '9 listings live. Saved $1,150 so far.', lessons: 'One no-spend day slipped.', focus: 'Two no-spend days, written in the calendar.' };
  c.goals[0].lag.log = [[start, 0], [ymd(addDays(parse(start), 7)), 3], [ymd(addDays(parse(start), 14)), 5], [ymd(addDays(parse(start), 21)), 7], [ymd(addDays(parse(start), 28)), 9]].map(([d, v]) => ({ d, v }));
  c.goals[1].lag.log = [[start, 3], [ymd(addDays(parse(start), 7)), 4], [ymd(addDays(parse(start), 14)), 5], [ymd(addDays(parse(start), 21)), 6], [ymd(addDays(parse(start), 28)), 6.5]].map(([d, v]) => ({ d, v }));
  c.goals[2].lag.log = [[start, 0], [ymd(addDays(parse(start), 7)), 250], [ymd(addDays(parse(start), 14)), 500], [ymd(addDays(parse(start), 21)), 900], [ymd(addDays(parse(start), 28)), 1150]].map(([d, v]) => ({ d, v }));
  const wk = (n, d) => (n - 1) * 7 + d;
  c.blocks = [{ id: 'b1', type: 'strategic', dow: 2, t: '09:00', note: 'Product photos + listings' }, { id: 'b2', type: 'buffer', dow: 1, t: '13:00', note: 'Etsy messages, email' }, { id: 'b3', type: 'buffer', dow: 4, t: '13:00', note: '' }, { id: 'b4', type: 'breakout', dow: 0, t: '10:00', note: 'Farmers market + long walk' }];
  S.cycles = [prev, c]; S.cur = c.id; void wk;
}
