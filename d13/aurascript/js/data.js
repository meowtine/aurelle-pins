/* Aura Script — data, affirmations, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Jade's manifestation journal. Changes stay in this demo only.";
const PALETTE = ['#e9a8c4', '#f4c38a', '#b9a3e3', '#8fc7d9', '#9fd3b0', '#f2a091', '#d9b8f0', '#f7d77c', '#a3b8f0', '#e8b0a0'];
const THEMES = [['aura', 'Aura', ['#fdf3ee', '#f6daae', '#e4c8dc']], ['lilac', 'Lilac dream', ['#f6f1fb', '#d9c6f2', '#f3c9dc']], ['sunset', 'Sunset', ['#fff4ec', '#f8b98f', '#f3a5b5']], ['ocean', 'Ocean calm', ['#eef6f8', '#a8d8e6', '#c9c3f0']], ['cosmic', 'Cosmic (dark)', ['#14111f', '#6c4bb5', '#e58fb5']]];
const AREAS = [['love', 'Love', '💗'], ['money', 'Money', '💸'], ['career', 'Career', '✨'], ['health', 'Health', '🌿'], ['self', 'Self-love', '🪞'], ['home', 'Home', '🏡'], ['travel', 'Travel', '🌍'], ['peace', 'Peace', '🕊️']];
const AREA = Object.fromEntries(AREAS.map(a => [a[0], a]));
const FEELS = [['radiant', 'Radiant', '#f7c873', '#f39bb6'], ['grateful', 'Grateful', '#f6c9a0', '#e7a8d6'], ['hopeful', 'Hopeful', '#a8d8f0', '#d8b8f2'], ['calm', 'Calm', '#b8e0d2', '#a9c4ef'], ['meh', 'Meh', '#d9d4e4', '#e9d9cf'], ['anxious', 'Anxious', '#c9c1e8', '#a9b4d0'], ['low', 'Low', '#aab6cf', '#c6b2c9']];
const FEEL = Object.fromEntries(FEELS.map(f => [f[0], f]));
const A = (a, t) => ({ a, t });
const AFFS = [
  A('love', 'I am deeply loved, exactly as I am.'), A('love', 'Love flows to me easily and often.'), A('love', 'I attract relationships that feel safe and joyful.'), A('love', 'My heart is open to giving and receiving love.'), A('love', 'The right people find their way to me.'), A('love', 'I am a magnet for kind, loyal love.'), A('love', 'I deserve a love that feels like home.'), A('love', 'I am loved in ways I never imagined.'),
  A('money', 'Money comes to me in expected and unexpected ways.'), A('money', 'I am a magnet for abundance.'), A('money', 'I always have more than enough.'), A('money', 'My income grows every month.'), A('money', 'I am worthy of financial freedom.'), A('money', 'I receive money with gratitude and spend it with joy.'), A('money', 'Wealth flows to me because I add value.'), A('money', 'I am open to new streams of income.'), A('money', 'Every dollar I spend comes back multiplied.'), A('money', 'I am good with money and money is good to me.'),
  A('career', 'I am doing work that lights me up.'), A('career', 'Opportunities find me at the perfect time.'), A('career', 'I am confident, capable and ready.'), A('career', 'My ideas are valuable and people pay for them.'), A('career', 'I am building something I’m proud of.'), A('career', 'Success comes naturally to me.'), A('career', 'I say yes to growth and it says yes back.'), A('career', 'I am exactly where I need to be, on my way to more.'),
  A('health', 'My body is healthy, strong and full of energy.'), A('health', 'I wake up rested and grateful.'), A('health', 'Every cell in my body vibrates with health.'), A('health', 'I nourish my body with love.'), A('health', 'I move my body because I love it.'), A('health', 'I am calm, grounded and well.'), A('health', 'Healing is happening in me right now.'),
  A('self', 'I am enough. I have always been enough.'), A('self', 'I trust myself.'), A('self', 'I am becoming the woman I dreamed of.'), A('self', 'I choose myself, every day.'), A('self', 'I am proud of who I am becoming.'), A('self', 'My light is meant to be seen.'), A('self', 'I release what no longer serves me.'), A('self', 'I am worthy of everything I desire.'), A('self', 'I am the main character of my life.'), A('self', 'I speak to myself with kindness.'),
  A('home', 'My home is peaceful, beautiful and mine.'), A('home', 'The perfect home is on its way to me.'), A('home', 'I live in a space that feels like a deep breath.'), A('home', 'My home is filled with laughter and love.'),
  A('travel', 'I travel the world with ease and joy.'), A('travel', 'Adventure finds me everywhere I go.'), A('travel', 'I can afford every trip I dream of.'), A('travel', 'New places open my heart.'),
  A('peace', 'I am safe. I am calm. I am here.'), A('peace', 'Everything is working out for me.'), A('peace', 'I let go and let it flow.'), A('peace', 'The universe has my back.'), A('peace', 'What is meant for me will not pass me by.'), A('peace', 'I trust the timing of my life.'), A('peace', 'I am grateful for what I have and excited for what’s coming.'), A('peace', 'I am aligned with my highest good.'), A('peace', 'Good things are happening for me right now.'), A('self', 'I am allowed to want more.'), A('money', 'I am ready to receive more than I asked for.'), A('career', 'My work is valued and well paid.'), A('love', 'I attract people who celebrate me.'), A('health', 'My energy is bright and steady.')];
const SCRIPT_PROMPTS = ['It’s one year from today and I just…', 'Dear Universe, thank you so much for…', 'My dream day, from the moment I wake up:', 'I can’t believe it finally happened! Let me tell you how…', 'Dear diary, today I celebrated…', 'The version of me who already has it feels…', 'Thank you for the call I got today. It said…', 'Walking into my new home, the first thing I notice is…'];
const METHODS = [['369', '3·6·9 method', 'Write it 3× in the morning, 6× in the afternoon, 9× at night.', [3, 6, 9]], ['555', '55 × 5', 'Write it 55 times a day for 5 days.', [55]], ['17', '17-second focus', 'Hold the thought for 17 seconds, 4 times a day.', [4]]];
const METH = Object.fromEntries(METHODS.map(m => [m[0], m]));
const PRACTICES = [['grat', '3 gratitudes', '🙏'], ['aff', 'Say my affirmations', '💬'], ['script', 'Script my future', '✍️'], ['vis', 'Visualize 5 minutes', '🌈'], ['act', 'One aligned action', '🚀']];

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'aura', calm: false, bigText: false, word: '', voice: true, practices: ['grat', 'aff', 'script', 'vis', 'act'], lastOpen: '', lastBackup: 0, clock24: false, currency: 'USD', weekStart: 1 },
    checkins: {}, desires: [], scripts: [], grat: {}, done: {}, affs: [], fav: [], methods: [], moons: [], letters: [] };
}
function seedDemo() {
  S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Jade', theme: 'aura', word: 'Overflow' });
  const D = n => shift(today(), -n);
  S.desires = [
    { id: 'd1', area: 'career', title: 'My shop makes $5k a month', st: 'I am so grateful my shop brings in $5,000 every month, doing work I love.', feel: 'Free, proud, light', d: D(40), status: 'on', color: '#f4c38a', ev: [{ d: D(3), t: 'Got my biggest order ever: 14 items in one day!' }, { d: D(12), t: 'A stranger shared my shop on TikTok.' }, { d: D(25), t: 'Saw the number 555 three times.' }] },
    { id: 'd2', area: 'travel', title: 'Two weeks in Italy', st: 'I am sipping espresso in Positano with the people I love.', feel: 'Dreamy, alive', d: D(60), status: 'on', color: '#8fc7d9', ev: [{ d: D(8), t: 'Flight prices to Rome dropped 40%.' }] },
    { id: 'd3', area: 'love', title: 'Deeper friendships', st: 'I have a circle of women who truly get me.', feel: 'Held, seen', d: D(90), status: 'done', doneOn: D(10), color: '#e9a8c4', ev: [{ d: D(30), t: 'Joined a pottery class and clicked with Mia.' }, { d: D(10), t: 'First girls’ night with my new friends!' }] },
    { id: 'd4', area: 'health', title: 'Strong & glowing', st: 'My body feels strong, rested and glowing.', feel: 'Energized', d: D(20), status: 'on', color: '#9fd3b0', ev: [] },
    { id: 'd5', area: 'money', title: 'Pay off my credit card', st: 'My credit card balance is $0 and I feel so free.', feel: 'Relieved, powerful', d: D(120), status: 'done', doneOn: D(35), color: '#b9a3e3', ev: [{ d: D(35), t: 'Paid the last $480. It’s gone!' }] }];
  S.scripts = [{ id: 's1', d: D(1), des: 'd1', p: SCRIPT_PROMPTS[3], t: 'I woke up to 22 orders overnight. I made coffee, packed everything with my favorite playlist on, and still had the whole afternoon free. This month I hit $5,000 and I cried a little in the best way.' },
    { id: 's2', d: D(4), des: 'd2', p: SCRIPT_PROMPTS[0], t: 'It’s one year from today and I’m writing this from a little balcony over the sea. We ate lemon pasta and laughed until midnight.' },
    { id: 's3', d: D(9), des: '', p: SCRIPT_PROMPTS[1], t: 'Thank you for the friends who feel like sisters, for the work that pays me to be creative, and for this soft, steady life.' }];
  const G = [['Morning sun on my desk', 'Mia’s voice note', 'A new 5-star review'], ['Warm socks', 'Mom’s soup', 'Finishing my to-do list'], ['Rain on the window', 'A sale while I slept', 'My cat on my lap'], ['Long walk', 'Good hair day', 'A free coffee'], ['Quiet morning', 'Packing orders', 'Pottery class'], ['Clean sheets', 'Laughing with my sister', 'Paying a bill early']];
  G.forEach((g, i) => { S.grat[D(i)] = g; });
  for (let i = 0; i < 14; i++) { const d = D(i); if (i === 0) { S.done[d] = ['grat', 'aff']; continue; } if (i % 5 === 3) continue; S.done[d] = PRACTICES.map(p => p[0]).filter((_, k) => (i + k) % 4); S.checkins[d] = { f: FEELS[(i * 3) % 5][0], e: 3 + (i % 3) }; }
  S.checkins[today()] = { f: 'radiant', e: 4 };
  S.affs = ['I am so proud of the business I’m building.'];
  S.fav = [9, 30, 52, 58];
  const m = { id: 'm1', m: '369', aff: 'My shop brings in $5,000 every month, easily.', start: D(11), len: 33, log: {} };
  for (let i = 0; i <= 11; i++) m.log[D(i)] = i === 0 ? [3, 2, 0] : i === 6 ? [3, 6, 0] : [3, 6, 9];
  S.methods = [m];
  S.moons = [{ id: 'n1', d: D(20), type: 'new', t: 'I set the intention to say yes to new friendships and to price my work with confidence.' }, { id: 'n2', d: D(6), type: 'full', t: 'Releasing: comparing myself to bigger shops. Releasing guilt about resting.' }];
  S.letters = [{ id: 'l1', d: D(50), open: shift(today(), 140), to: 'Me in May', t: 'Hey you. I hope you remember how scared you were to start. Look at you now.' }, { id: 'l2', d: D(200), open: D(5), to: 'Me, this winter', t: 'Did you go to Italy yet? If not, book it. You deserve it. Love, past you.' }];
}
