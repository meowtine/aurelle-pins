/* Noor Nights — data: state, Ramadan days, prayer times, Quran, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Amira's Ramadan, day 12. Changes stay in this demo only.";
const PALETTE = ['#a99be0', '#7cc8a8', '#f3a98a', '#e8c37a', '#7fa8d9', '#d98fb5', '#6fae8f', '#c9a27a', '#8a8f98', '#e07a7a'];
const ASHRA = [['Mercy', 'rahmah', '#b9aef0', 'Days 1–10 · the ten days of mercy'], ['Forgiveness', 'maghfirah', '#9fdcc0', 'Days 11–20 · the ten days of forgiveness'], ['Refuge from the Fire', 'najat', '#f6bfa3', 'Days 21–30 · the last ten nights']];
const PRAYERS = [['fajr', 'Fajr'], ['dhuhr', 'Dhuhr'], ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']];
const FAST = [['yes', '✓ Fasted', '#6fae8f'], ['excused', 'Excused', '#e8c37a'], ['missed', 'Missed', '#e07a7a']];
const METHODS = { MWL: ['Muslim World League', 18, 17], ISNA: ['ISNA (North America)', 15, 15], Egypt: ['Egyptian General Authority', 19.5, 17.5], Makkah: ['Umm al-Qura, Makkah', 18.5, '90'], Karachi: ['Karachi (Univ. of Islamic Sciences)', 18, 18], Gulf: ['Gulf region', 19.5, '90'], Turkey: ['Diyanet (Turkey)', 18, 17], Singapore: ['Singapore / Malaysia / Indonesia', 20, 18], France: ['France (UOIF 12°)', 12, 12] };
const CITIES = [['London', 51.5074, -0.1278], ['Birmingham', 52.4862, -1.8904], ['Manchester', 53.4808, -2.2426], ['New York', 40.7128, -74.006], ['Chicago', 41.8781, -87.6298], ['Houston', 29.7604, -95.3698], ['Los Angeles', 34.0522, -118.2437], ['Dallas', 32.7767, -96.797], ['Detroit', 42.3314, -83.0458], ['Toronto', 43.6532, -79.3832], ['Montreal', 45.5019, -73.5674],
  ['Sydney', -33.8688, 151.2093], ['Melbourne', -37.8136, 144.9631], ['Dubai', 25.2048, 55.2708], ['Riyadh', 24.7136, 46.6753], ['Makkah', 21.3891, 39.8579], ['Doha', 25.2854, 51.531], ['Cairo', 30.0444, 31.2357], ['Istanbul', 41.0082, 28.9784], ['Karachi', 24.8607, 67.0011], ['Lahore', 31.5204, 74.3587], ['Dhaka', 23.8103, 90.4125], ['Kuala Lumpur', 3.139, 101.6869], ['Jakarta', -6.2088, 106.8456], ['Singapore', 1.3521, 103.8198], ['Paris', 48.8566, 2.3522], ['Berlin', 52.52, 13.405], ['Amsterdam', 52.3676, 4.9041], ['Johannesburg', -26.2041, 28.0473], ['Lagos', 6.5244, 3.3792]];
const DHIKR = [['subhan', 'سُبْحَانَ اللَّهِ', 'SubhanAllah', 33], ['hamd', 'الْحَمْدُ لِلَّهِ', 'Alhamdulillah', 33], ['akbar', 'اللَّهُ أَكْبَرُ', 'Allahu Akbar', 34], ['tahlil', 'لَا إِلَٰهَ إِلَّا اللَّهُ', 'La ilaha illallah', 100], ['istighfar', 'أَسْتَغْفِرُ اللَّهَ', 'Astaghfirullah', 100], ['salawat', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', 'Salawat on the Prophet ﷺ', 100]];
const DUAS = [
  ['Laylatul Qadr', 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', "Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni", 'O Allah, You are Most Forgiving and You love forgiveness, so forgive me. (Tirmidhi)'],
  ['When breaking the fast', 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', "Dhahaba al-zama'u wabtallatil-'uruqu wa thabatal-ajru in sha' Allah", 'The thirst is gone, the veins are moistened, and the reward is certain, if Allah wills. (Abu Dawud)'],
  ['Good in both worlds', 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar", 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the Fire. (Quran 2:201)'],
  ['Accept from us', 'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ', "Rabbana taqabbal minna innaka antas-sami'ul-'alim", 'Our Lord, accept this from us. You are the All-Hearing, the All-Knowing. (Quran 2:127)'],
  ['For knowledge', 'رَبِّ زِدْنِي عِلْمًا', "Rabbi zidni 'ilma", 'My Lord, increase me in knowledge. (Quran 20:114)'],
  ['For parents', 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', 'Rabbir-hamhuma kama rabbayani saghira', 'My Lord, have mercy on them as they raised me when I was small. (Quran 17:24)']
];
const DEEDS = ['Give charity, even a small amount', 'Call a relative you have not spoken to in a while', 'Prepare iftar for someone', 'Smile at everyone you meet', 'Pray two extra rakah', 'Read the meaning of a surah you love', 'Make dua for 3 people by name', 'Help with chores without being asked', 'Give water or dates at the masjid',
  'Forgive someone in your heart', 'Learn a new dua', 'Send a kind message to a friend', 'Feed a bird or an animal', 'Avoid complaining all day', 'Visit or check on a neighbor', 'Donate clothes you no longer wear', 'Say SubhanAllah 100 times', 'Thank someone who serves you', 'Write down 5 blessings',
  'Pray on time all day', 'Read Surah Al-Mulk tonight', 'Give sadaqah on behalf of a parent', 'Clear a path or pick up litter', 'Teach someone something good', 'Make dua at iftar for the ummah', 'Spend 10 quiet minutes in dhikr', 'Reconnect with someone you fell out with', 'Pay for someone else', 'Pray qiyam tonight', 'Gift something for Eid'];
const PROMPTS = ['What do you want this Ramadan to change in you?', 'Which blessing do you take for granted?', 'What habit do you want to leave behind this month?', 'Who do you want to make dua for, and why?', 'What did fasting teach you today?', 'Which ayah touched your heart today?', 'How did you show patience today?', 'What are you most grateful for this week?',
  'Where did you feel close to Allah today?', 'What does mercy look like in your home?', 'Who could use your kindness right now?', 'What would you like to be forgiven for?', 'What did you learn about yourself while hungry?', 'Which prayer felt most present today?', 'What small good deed are you proud of?', 'How can you make your iftar table more generous?',
  'What worry can you hand over in dua?', 'What does forgiveness feel like when you give it?', 'Which name of Allah speaks to you this week?', 'What is one thing you want to keep after Ramadan?', 'What are your duas for the last ten nights?', 'How did you spend your time tonight?', 'What are you asking Allah for, most of all?',
  'What would make tonight special?', 'Who taught you about Ramadan as a child?', 'What has been hardest this month, and what helped?', 'How has your Quran reading changed you?', 'What do you want to tell yourself next Ramadan?', 'How will you carry this light into Shawwal?', 'Write a thank-you to Allah for this month.'];
const EID_PICKS = ['Plan Eid outfits', 'Buy Eid gifts', 'Prepare Eidi envelopes', 'Pay Zakat al-Fitr before Eid prayer', 'Plan Eid breakfast', 'Decorate the home', 'Find Eid prayer time and place', 'Send Eid greetings', 'Clean and tidy the house', 'Bake Eid treats'];
const GOAL_PICKS = ['Finish the Quran once', 'Pray all 5 prayers on time', 'Pray taraweeh every night', 'Memorize a new surah', 'Give sadaqah every day', 'Less phone, more dhikr', 'Pray qiyam in the last 10 nights', 'Make up missed fasts before next Ramadan'];
const QPAGES = 604;
function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(),
    settings: { currency: 'USD', name: '', start: '2027-02-08', len: 30, city: 'London', lat: 51.5074, lng: -0.1278, method: 'MWL', asr: 1, tz: 'auto', imsak: 10, khatm: 1, theme: 'lavender', calm: false, bigText: false, clock24: false, lastBackup: 0, lastOpen: '', weekStart: 1, fitr: 12, fitrN: 1, gram: { gold: 85, silver: 1 } },
    days: {},     // n -> {fast,pr:{fajr:1|2},tar,qiyam,pages,dhikr:{k:n},deeds:[i],sad,suhoor,iftar,ref,grat,mood}
    goals: [], duas: [], eid: [], gifts: [], qada: [], shop: [], sadaqah: [], nights: {}, six: [], zakat: { cash: 0, bank: 0, gold: 0, silver: 0, invest: 0, business: 0, owed: 0, debts: 0, gp: 75, sp: 0.9 }, juz: []
  };
}
/* ----- Ramadan day math ----- */
const ramDate = n => shift(S.settings.start, n - 1);
const ramDay = (d = today()) => daysBetween(S.settings.start, d) + 1; // 1..len inside Ramadan
const inRamadan = (d = today()) => { const n = ramDay(d); return n >= 1 && n <= S.settings.len; };
const curDay = () => { const n = ramDay(); return n < 1 ? 1 : n > S.settings.len ? S.settings.len : n; };
const ashraOf = n => ASHRA[Math.min(2, Math.floor((n - 1) / 10))];
const D = n => (S.days[n] = S.days[n] || { pr: {}, dhikr: {}, deeds: [] });
const DR = n => S.days[n] || { pr: {}, dhikr: {}, deeds: [] };
function hijriYear(d) { try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { year: 'numeric' }).formatToParts(parse(d)).find(p => p.type === 'year').value; } catch { return ''; } }
const ramHijri = n => `${n} Ramadan ${hijriYear(S.settings.start)} AH`;
function hijri(d) { try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(parse(d)).replace(/ AH$/, ' AH'); } catch { return ''; } }
const fastCount = k => Object.values(S.days).filter(x => x.fast === k).length;
const prayerCount = n => PRAYERS.filter(([k]) => DR(n).pr[k]).length;
const pagesTotal = () => sum(Object.values(S.days).map(x => num(x.pages)));
const pagesGoalPerDay = () => Math.ceil(QPAGES * Math.max(1, num(S.settings.khatm)) / S.settings.len);
const dhikrTotal = () => sum(Object.values(S.days).flatMap(x => Object.values(x.dhikr || {})));
const sadaqahTotal = () => sum(S.sadaqah.map(s => s.amt));
const qadaOwed = () => fastCount('missed') + fastCount('excused');
const qadaLeft = () => Math.max(0, qadaOwed() + num(S.settings.qadaPrev) - S.qada.length);
function streakPrayers() { let s = 0; for (let n = curDay(); n >= 1; n--) { if (prayerCount(n) === 5) s++; else if (n !== curDay()) break; } return s; }
/* ----- prayer times (astronomical, PrayTimes-style) ----- */
const dtr = d => d * Math.PI / 180, rtd = r => r * 180 / Math.PI;
const fixA = a => { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }, fixH = a => { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; };
function sunPos(jd) { const Dd = jd - 2451545, g = fixA(357.529 + .98560028 * Dd), q = fixA(280.459 + .98564736 * Dd), L = fixA(q + 1.915 * Math.sin(dtr(g)) + .02 * Math.sin(dtr(2 * g))), e = 23.439 - .00000036 * Dd;
  const RA = rtd(Math.atan2(Math.cos(dtr(e)) * Math.sin(dtr(L)), Math.cos(dtr(L)))) / 15; return { decl: rtd(Math.asin(Math.sin(dtr(e)) * Math.sin(dtr(L)))), eqt: q / 15 - fixH(RA) }; }
function julian(y, m, d) { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
function tzFor(d) { const s = S.settings; return s.tz === 'auto' ? -parse(d).getTimezoneOffset() / 60 + (new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8), 12).getTimezoneOffset() - parse(d).getTimezoneOffset()) / -60 : num(s.tz); }
function prayerTimes(d) {
  const s = S.settings, [y, m, dd] = d.split('-').map(Number), lat = num(s.lat), lng = num(s.lng), M = METHODS[s.method] || METHODS.MWL;
  const jd = julian(y, m, dd) - lng / (15 * 24);
  const mid = t => fixH(12 - sunPos(jd + t).eqt);
  const angT = (a, t, ccw) => { const p = sunPos(jd + t), noon = mid(t); const x = (-Math.sin(dtr(a)) - Math.sin(dtr(p.decl)) * Math.sin(dtr(lat))) / (Math.cos(dtr(p.decl)) * Math.cos(dtr(lat))); const T = rtd(Math.acos(clamp(x, -1, 1))) / 15; return { v: noon + (ccw ? -T : T), bad: Math.abs(x) > 1 }; };
  const asrT = (f, t) => { const p = sunPos(jd + t); const a = -rtd(Math.atan(1 / (f + Math.tan(dtr(Math.abs(lat - p.decl)))))); return angT(a, t).v; };
  const fajr = angT(M[1], 5 / 24, true), sunrise = angT(.833, 6 / 24, true), dhuhr = mid(12 / 24), asr = asrT(num(s.asr) === 2 ? 2 : 1, 13 / 24), sunset = angT(.833, 18 / 24);
  let isha = typeof M[2] === 'string' ? { v: sunset.v + num(M[2]) / 60 } : angT(M[2], 18 / 24);
  const night = 24 - (sunset.v - sunrise.v); let fj = fajr.v;
  if (fajr.bad || sunrise.v - fajr.v > night * M[1] / 60) fj = sunrise.v - night * M[1] / 60; // high latitude: angle-based
  if (typeof M[2] !== 'string' && (isha.bad || isha.v - sunset.v > night * M[2] / 60)) isha = { v: sunset.v + night * M[2] / 60 };
  const adj = tzFor(d) - lng / 15; const T = { fajr: fj, sunrise: sunrise.v, dhuhr: dhuhr + 1 / 60, asr, maghrib: sunset.v, isha: isha.v };
  const out = {}; for (const k in T) out[k] = fixH(T[k] + adj); out.imsak = fixH(out.fajr - num(s.imsak) / 60); return out;
}
const hm = h => { const t = Math.round(h * 60) % 1440; return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`; };
const ptime = h => fmtTime(hm(h));
/* ----- demo ----- */
function seedDemo() {
  const s = S.settings; S.onboarded = true; s.name = 'Amira'; s.lastBackup = Date.now(); s.start = shift(today(), -11); s.city = 'London'; s.lat = 51.5074; s.lng = -0.1278; s.method = 'MWL'; s.khatm = 1;
  S.goals = GOAL_PICKS.slice(0, 6).map((t, i) => ({ id: 'g' + uid(), t, done: i === 4 }));
  const refl = ['I want more patience with my kids and more presence in salah.', 'Water. I never thank Allah for a simple glass of cold water.', 'Scrolling before Fajr. Replacing it with the morning adhkar.', '', 'Hunger made me softer. I noticed how quickly I get irritated.', '“Indeed, with hardship comes ease.” I needed that today.', '', 'My mum’s laugh on the phone.', 'Sitting on the prayer mat after Isha, just quiet.', '', 'Inviting the new neighbors to iftar.'];
  const suh = ['Oats, dates, banana', 'Eggs, toast, yogurt', 'Overnight oats + chia', 'Labneh, cucumber, bread', 'Porridge + honey', 'Eggs + avocado toast', 'Yogurt, granola, dates', 'Foul + pita', 'Oats, dates, banana', 'Smoothie + boiled eggs', 'Cheese, olives, bread', 'Overnight oats'];
  const ift = ['Lentil soup + samosas', 'Chicken biryani', 'Harira + dates', 'Pasta bake', 'Grilled fish + rice', 'Pizza night', 'Lamb stew', 'Mum’s for iftar 💛', 'Chickpea curry', 'Fattoush + kebabs', 'Shepherd’s pie', 'Neighbors’ iftar 🏡'];
  for (let n = 1; n <= 12; n++) { const x = D(n), full = n < 12;
    x.fast = n === 6 ? 'excused' : full || n === 12 ? 'yes' : ''; x.pr = {}; PRAYERS.forEach(([k], i) => { if (full || i < 2) x.pr[k] = (n + i) % 4 === 0 ? 2 : 1; }); if (n === 9 && full) delete x.pr.asr;
    x.tar = full && n !== 6 && n !== 10; x.pages = full ? [20, 22, 18, 20, 24, 10, 20, 26, 20, 16, 20][n - 1] : 8; x.dhikr = { subhan: 33, hamd: 33, akbar: 34, istighfar: n % 2 ? 100 : 70 }; if (!full) x.dhikr = { subhan: 33, hamd: 12 };
    x.deeds = full && n % 3 !== 1 ? [0] : []; x.ref = refl[n - 1] || ''; x.suhoor = suh[n - 1]; x.iftar = ift[n - 1]; x.mood = [4, 3, 4, 5, 3, 3, 4, 5, 5, 4, 5, 4][n - 1]; x.grat = n % 2 ? 'Family iftar together' : ''; }
  D(13).suhoor = 'Eggs + toast'; D(13).iftar = 'Soup + salad'; D(14).iftar = 'BBQ chicken';
  S.sadaqah = [{ id: 's' + uid(), d: shift(today(), -10), amt: 10, to: 'Local food bank', note: '' }, { id: 's' + uid(), d: shift(today(), -7), amt: 25, to: 'Water well appeal', note: '' }, { id: 's' + uid(), d: shift(today(), -3), amt: 5, to: 'Masjid iftar box', note: '' }, { id: 's' + uid(), d: shift(today(), -1), amt: 15, to: 'Orphan sponsorship', note: '' }];
  S.juz = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  S.duas = [{ id: 'u' + uid(), t: 'For my family', txt: 'Ya Allah, keep my family close to You and to each other, and grant my parents health.', fav: true }, { id: 'u' + uid(), t: 'New job', txt: 'Make the right door open for Yusuf, and give us contentment with what You choose.', fav: false }];
  S.eid = EID_PICKS.slice(0, 8).map((t, i) => ({ id: 'e' + uid(), t, done: i === 0 || i === 5 }));
  S.gifts = [{ id: 'f' + uid(), who: 'Mum', gift: 'Prayer shawl', amt: 40, done: true }, { id: 'f' + uid(), who: 'Yusuf', gift: 'Watch', amt: 120, done: false }, { id: 'f' + uid(), who: 'Nieces (Eidi)', gift: '£20 each × 3', amt: 60, done: false }];
  S.shop = [{ id: 'h' + uid(), t: 'Dates (Medjool)', done: true }, { id: 'h' + uid(), t: 'Red lentils', done: false }, { id: 'h' + uid(), t: 'Rose water', done: false }, { id: 'h' + uid(), t: 'Samosa pastry', done: true }];
  S.zakat = { cash: 1200, bank: 8400, gold: 40, silver: 0, invest: 3500, business: 0, owed: 500, debts: 1800, gp: 75, sp: 0.9 };
  S.settings.cityOk = true; S.settings.planOk = true;
  S.settings.qadaPrev = 2; S.qada = [{ id: 'q' + uid(), d: shift(today(), -60) }];
}
const THEMES = [['lavender', 'Lavender moon', ['#fbfaff', '#4b3f7a', '#b9aef0']], ['mint', 'Mint tea', ['#f7fcf9', '#2f5d4f', '#9fdcc0']], ['peach', 'Peach dusk', ['#fffaf6', '#6b3f2f', '#f6bfa3']], ['sand', 'Desert sand', ['#faf6ee', '#5c4a2e', '#d8b36a']], ['night', 'Night sky', ['#171a2b', '#ece9ff', '#c9b8ff']]];
