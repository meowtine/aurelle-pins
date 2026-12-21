/* Dose & Bloom — data, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Jess's 16 weeks of data. Changes stay in this demo only.";
const PALETTE = ['#38b48b', '#7cc4f0', '#f29bb7', '#b59cf2', '#f2b45a', '#5ec7c0', '#ef7b6c', '#9fb58a', '#8a8f98', '#e3a6d0'];
const THEMES = [['mint', 'Fresh mint', ['#f3f8f5', '#38b48b', '#c9f0de']], ['blush', 'Blush', ['#fbf3f4', '#e0708f', '#ffd9e2']], ['lilac', 'Lilac', ['#f6f3fb', '#8b6fe0', '#e3dafc']], ['sky', 'Clear sky', ['#f1f6fb', '#3d8fd6', '#d3e7fa']], ['night', 'Night', ['#13181a', '#4fd1a5', '#25302d']]];
const SITES = [['abdUL', 'Belly · upper left', 45, 42], ['abdUR', 'Belly · upper right', 55, 42], ['abdLL', 'Belly · lower left', 45, 52], ['abdLR', 'Belly · lower right', 55, 52], ['thL', 'Left thigh', 43.8, 72], ['thR', 'Right thigh', 56.2, 72], ['armL', 'Back of left arm', 29.5, 36], ['armR', 'Back of right arm', 70.5, 36]];
const SITEM = Object.fromEntries(SITES.map(s => [s[0], s]));
const MEDS = ['Semaglutide', 'Tirzepatide', 'Liraglutide', 'Dulaglutide', 'Compounded semaglutide', 'Compounded tirzepatide', 'Other'];
const EFFECTS = [['nausea', 'Nausea', '🤢'], ['constip', 'Constipation', '🧱'], ['diarr', 'Diarrhea', '💨'], ['fatigue', 'Tired', '😴'], ['head', 'Headache', '🤕'], ['reflux', 'Heartburn / reflux', '🔥'], ['burps', 'Sulfur burps', '🥚'], ['site', 'Injection-site reaction', '📍'], ['dizzy', 'Dizzy', '💫'], ['noapp', 'No appetite', '🍽️'], ['hair', 'Hair shedding', '💇'], ['mood', 'Low mood', '🌧️']];
const EFM = Object.fromEntries(EFFECTS.map(e => [e[0], e]));
const MEAS = [['waist', 'Waist'], ['hips', 'Hips'], ['chest', 'Chest'], ['arm', 'Upper arm'], ['thigh', 'Thigh'], ['neck', 'Neck']];
const NSV_IDEAS = ['Jeans fit better', 'Climbed stairs without getting winded', 'Slept through the night', 'Blood pressure went down', 'Food noise is quieter', 'Fit in an airplane seat comfortably', 'Played with the kids longer', 'Rings fit again', 'Walked 10,000 steps', 'Less joint pain'];

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'mint', sound: true, calm: false, bigText: false, lastBackup: 0, lastOpen: '', lastSync: 0, currency: 'USD', weekStart: 1, clock24: false,
      unit: 'lb', len: 'in', water: 'oz', heightIn: 66, start: 0, startDate: '', goal: 0, protein: 100, waterGoal: 80, fiber: 25, showBMI: true },
    plan: { med: 'Semaglutide', brand: '', every: 7, day: 1, time: '19:00', dose: 0.25, unit: 'mg', steps: [], supply: { left: '', perUnit: 4, refillAt: 2, cost: 0 } },
    shots: [], weights: [], meas: [], effects: [], days: {}, nsv: [], visits: [], photos: [], notes: [] };
}
const dayRec = d => (S.days[d] = S.days[d] || { p: 0, w: 0, f: 0, noise: 0, hunger: 0, meals: [] });
function seedDemo() {
  S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Jess', theme: 'mint', heightIn: 65, start: 224, goal: 165, startDate: shiftD(-112), protein: 100, waterGoal: 80 });
  Object.assign(S.plan, { med: 'Tirzepatide', every: 7, day: new Date().getDay() === 0 ? 1 : (new Date().getDay() + 2) % 7, time: '19:00', dose: 7.5, steps: [{ dose: 2.5, from: shiftD(-112) }, { dose: 5, from: shiftD(-84) }, { dose: 7.5, from: shiftD(-28) }, { dose: 10, from: shiftD(28) }], supply: { left: 3, perUnit: 4, refillAt: 2, cost: 199 } });
  const sites = SITES.map(s => s[0]); let w = 224;
  for (let i = 16; i >= 0; i--) { const d = shiftD(-i * 7 - 2); const dose = i >= 12 ? 2.5 : i >= 4 ? 5 : 7.5; S.shots.push({ id: 'x' + uid(), d, t: '19:10', dose, med: 'Tirzepatide', site: sites[(16 - i) % 8], pain: 1 + (i % 3 === 0 ? 1 : 0), notes: i === 4 ? 'First 7.5 dose' : '' }); }
  for (let i = 112; i >= 0; i -= 3) { const wk = (112 - i) / 7; w = 224 - wk * (wk < 4 ? 1.6 : 1.25) + Math.sin(i) * .8; S.weights.push({ id: 'w' + uid(), d: shiftD(-i), v: r1(w) }); }
  [[112, 44, 48, 43], [84, 42.5, 47, 42], [56, 41, 46, 41], [28, 39.5, 44.5, 40], [0, 38.5, 43.5, 39]].forEach(([i, a, b, c]) => S.meas.push({ id: 'm' + uid(), d: shiftD(-i), waist: a, hips: b, chest: c }));
  for (let i = 30; i >= 0; i--) { const d = shiftD(-i); const r = dayRec(d); r.p = 70 + ((i * 13) % 45); r.w = 48 + ((i * 7) % 40); r.f = 14 + ((i * 5) % 14); r.noise = 1 + (i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 0); r.hunger = 2 + (i % 3); if (i < 3) r.meals = [{ t: '08:00', n: 'Greek yogurt + berries', p: 20 }, { t: '12:30', n: 'Chicken salad wrap', p: 32 }]; }
  S.shots.forEach((s, j) => { if (j > S.shots.length - 7) { S.effects.push({ id: 'e' + uid(), d: ymd(addDays(parse(s.d), 1)), k: 'nausea', sev: j === S.shots.length - 4 ? 3 : 2, notes: '' }); if (j % 2) S.effects.push({ id: 'e' + uid(), d: ymd(addDays(parse(s.d), 2)), k: 'fatigue', sev: 2, notes: '' }); } });
  S.effects.push({ id: 'e' + uid(), d: shiftD(-5), k: 'constip', sev: 2, notes: 'More fiber + water helped' });
  S.nsv = [{ id: 'n' + uid(), d: shiftD(-60), t: 'Food noise is quieter' }, { id: 'n' + uid(), d: shiftD(-31), t: 'Jeans fit better' }, { id: 'n' + uid(), d: shiftD(-9), t: 'Climbed 3 flights of stairs, no break!' }];
  S.visits = [{ id: 'v' + uid(), d: shiftD(-28), t: 'Dr. Patel · dose check', notes: 'Moved to 7.5 mg. A1c 5.9.', qs: '' }, { id: 'v' + uid(), d: shiftD(24), t: 'Dr. Patel · 3-month follow-up', notes: '', qs: 'Ask about going to 10 mg\nAsk about strength training\nLabs: A1c, lipids' }];
}
function shiftD(n) { return ymd(addDays(new Date(), n)); }
const r1 = v => Math.round(num(v) * 10) / 10;
