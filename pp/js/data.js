/* Pew & Page — data: Bible index, templates, default state, demo */
'use strict';
let BOOKS = []; /* from bible/meta.json: [name, abbr, group, chapters, [verses per chapter]] */
const BOOK_ALIASES = { psalm: 'Psalms', psa: 'Psalms', pss: 'Psalms', song: 'Song of Solomon', songs: 'Song of Solomon', sos: 'Song of Solomon', 'song of songs': 'Song of Solomon', canticles: 'Song of Solomon', qoh: 'Ecclesiastes', eccles: 'Ecclesiastes', jn: 'John', jhn: 'John', mt: 'Matthew', mk: 'Mark', mrk: 'Mark', lk: 'Luke', luk: 'Luke', rm: 'Romans', ro: 'Romans', phil: 'Philippians', php: 'Philippians', philem: 'Philemon', phm: 'Philemon', jas: 'James', jm: 'James', rev: 'Revelation', revelations: 'Revelation', apocalypse: 'Revelation', gn: 'Genesis', ex: 'Exodus', lv: 'Leviticus', nm: 'Numbers', dt: 'Deuteronomy', jdg: 'Judges', jgs: 'Judges', ru: 'Ruth', est: 'Esther', jb: 'Job', pr: 'Proverbs', prv: 'Proverbs', is: 'Isaiah', jr: 'Jeremiah', lm: 'Lamentations', ezk: 'Ezekiel', dn: 'Daniel', ho: 'Hosea', jl: 'Joel', am: 'Amos', ob: 'Obadiah', jon: 'Jonah', mi: 'Micah', na: 'Nahum', hb: 'Habakkuk', zep: 'Zephaniah', hg: 'Haggai', zec: 'Zechariah', ml: 'Malachi', heb: 'Hebrews', tit: 'Titus', jud: 'Jude' };
function bookIndex(s) {
  const k = String(s || '').toLowerCase().replace(/\./g, '').replace(/^(i{1,3}|first|second|third)\s+/, m => ({ i: '1 ', ii: '2 ', iii: '3 ', first: '1 ', second: '2 ', third: '3 ' }[m.trim()])).replace(/^([123])\s*/, '$1 ').replace(/\s+/g, ' ').trim();
  if (!k) return -1;
  const al = BOOK_ALIASES[k]; if (al) return BOOKS.findIndex(b => b[0] === al);
  const nm = k.match(/^([123]) (.+)$/); if (nm && BOOK_ALIASES[nm[2]]) { const j = BOOKS.findIndex(b => b[0] === nm[1] + ' ' + BOOK_ALIASES[nm[2]]); if (j >= 0) return j; }
  let i = BOOKS.findIndex(b => b[0].toLowerCase() === k || b[1].toLowerCase() === k);
  if (i < 0) i = BOOKS.findIndex(b => b[0].toLowerCase().replace(/\s/g, '').startsWith(k.replace(/\s/g, '')) && k.replace(/\s/g, '').length >= 2 + (/^\d/.test(k) ? 1 : 0));
  return i;
}
/* "John 3:16-18", "Ps 23", "1 Cor 13:4-7", "Gen 1-2", "Rom 8:28, 31" -> {b, c, v1, v2, c2} */
function parseRef(s) {
  const m = String(s || '').trim().match(/^((?:[123]|i{1,3})?\s*[a-z][a-z .]*?)\s*(\d+)(?:\s*[:.]\s*(\d+))?(?:\s*[-–]\s*(\d+)(?:\s*[:.]\s*(\d+))?)?/i);
  if (!m) return null;
  const b = bookIndex(m[1]); if (b < 0 || !BOOKS[b]) return null;
  const c = +m[2]; if (c < 1 || c > BOOKS[b][3]) return null;
  const r = { b, c, v1: m[3] ? +m[3] : 0, v2: 0, c2: 0 };
  if (m[4]) { if (m[5]) { r.c2 = +m[4]; r.v2 = +m[5]; } else if (m[3]) r.v2 = +m[4]; else r.c2 = +m[4]; }
  if (r.c2 && (r.c2 < c || r.c2 > BOOKS[b][3])) r.c2 = 0;
  const vmax = BOOKS[b][4][c - 1];
  if (r.v1 > vmax) return null; if (r.v2 && !r.c2) r.v2 = Math.min(r.v2, vmax);
  return r;
}
function refLabel(r) {
  if (!r) return ''; const n = BOOKS[r.b][0];
  if (r.c2) return `${n} ${r.c}${r.v1 ? ':' + r.v1 : ''}–${r.c2}${r.v2 ? ':' + r.v2 : ''}`;
  return `${n} ${r.c}${r.v1 ? ':' + r.v1 + (r.v2 && r.v2 !== r.v1 ? '–' + r.v2 : '') : ''}`;
}
const normRef = s => { const r = parseRef(s); return r ? refLabel(r) : String(s || '').trim(); };


const DEMO_MSG = "✨ You're exploring the demo: Hannah's sermon notebook. Changes stay in this demo only.";
const PALETTE = ['#d9773f', '#7f9c6e', '#c9a14a', '#6f8fb0', '#b5728a', '#8a7a68', '#5f9c97', '#c96b5a'];
const THEMES = [['paper', 'Notebook paper', ['#f4eee3', '#d9773f', '#7f9c6e']], ['linen', 'Linen & sage', ['#eef1ea', '#6f8f62', '#c9a14a']], ['blush', 'Rose hymnal', ['#f8eeec', '#b5728a', '#d9a28a']], ['ink', 'Navy ink', ['#eef1f5', '#3d5a80', '#c9a14a']], ['night', 'Evening service', ['#1d1b18', '#e0a36f', '#9cb98c']]];
/* sermon note templates: which sections show */
const TPL = {
  std: ['Standard', '📝', 'Scripture, main points, notes, quotes, application, prayer', ['refs', 'points', 'body', 'quotes', 'apply', 'pray', 'ask']],
  quick: ['Quick 5-minute', '⚡', 'Big idea, one passage, three points, one step', ['refs', 'points', 'apply']],
  deep: ['Deep study', '🔎', 'Everything plus word study, cross references and questions', ['refs', 'points', 'body', 'words', 'cross', 'quotes', 'apply', 'pray', 'ask']],
  group: ['Small group', '👥', 'Notes plus discussion questions for your group', ['refs', 'points', 'body', 'disc', 'apply', 'pray']],
  kids: ['Kids & family', '🧸', 'What I heard, my favorite part, one thing I will do', ['refs', 'heard', 'fav', 'apply', 'pray']]
};
const SEC = { refs: ['📖', 'Scripture'], points: ['🔢', 'Main points'], body: ['✍️', 'Notes'], quotes: ['❝', 'Quotes I want to remember'], apply: ['🌱', 'Living it out this week'], pray: ['🙏', 'Prayer response'], ask: ['❓', 'Questions to dig into'], words: ['🔤', 'Word study'], cross: ['🔗', 'Cross references'], disc: ['💬', 'Discussion questions'], heard: ['👂', 'What I heard'], fav: ['⭐', 'My favorite part'] };
const SERVICE = ['Sunday morning', 'Sunday evening', 'Midweek', 'Bible study', 'Conference', 'Podcast / online', 'Youth', 'Chapel'];
const PROMPTS = ['What is one truth about God from this message?', 'What is one thing to stop, start or keep doing?', 'Who can you share this with this week?', 'Which verse will you carry into Monday?', 'What surprised you or challenged you?', 'How can you pray about this today?', 'What does this passage say about Jesus?'];
const VOTD = ['Psalm 119:105', 'Romans 10:17', 'James 1:22', 'Hebrews 4:12', 'Joshua 1:8', 'Colossians 3:16', 'Psalm 1:1-2', '2 Timothy 3:16-17', 'Isaiah 40:8', 'Matthew 7:24', 'Luke 11:28', 'Acts 17:11', 'Psalm 19:7-8', 'John 8:31-32'];
const TAGS = ['grace', 'faith', 'prayer', 'hope', 'love', 'identity', 'forgiveness', 'worship', 'family', 'purpose', 'anxiety', 'holiness', 'mission', 'gospel', 'wisdom', 'joy'];

function newNote(o = {}) { return Object.assign({ id: 'n' + uid(), date: today(), service: 'Sunday morning', church: S.settings.church || '', speaker: S.settings.pastor || '', series: '', title: '', tpl: S.settings.defTpl || 'std', refs: [], points: ['', '', ''], body: '', quotes: [], apply: [], pray: '', ask: '', words: '', cross: '', disc: [], heard: '', fav: '', big: '', tags: [], star: 0, created: Date.now() }, o); }
function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(), notes: [], att: {}, lastRead: { b: 42, c: 1 },
    settings: { name: '', church: '', pastor: '', theme: 'paper', calm: false, bigText: false, weekStart: 0, defTpl: 'std', lord: 'the LORD', year: new Date().getFullYear(), lastOpen: '', lastBackup: 0 } };
}
function seedDemo() {
  S = defaultState(); const s = S.settings; S.onboarded = true; s.name = 'Hannah'; s.church = 'Grace Community Church'; s.pastor = 'Pastor Daniel Reyes';
  const sun = (k) => { const d = new Date(); d.setDate(d.getDate() - d.getDay() - 7 * k); return ymd(d); };
  const N = (k, o) => S.notes.push(newNote(Object.assign({ date: sun(k) }, o)));
  N(0, { series: 'Rooted', title: 'Planted by Streams of Water', refs: ['Psalm 1:1-3', 'Jeremiah 17:7-8'], big: 'Fruit grows from roots you can’t see.', tags: ['faith', 'wisdom'], star: 1,
    points: ['Delight comes before fruit', 'Roots grow in the dry season', 'God is the gardener, not me'], body: 'A tree doesn’t strain to bear fruit. It stays near the water.\n\nDelight = choosing to come back to the Word even when it feels dry.\nJer 17: the tree “does not fear when heat comes.” Drought is not the end of the story.',
    quotes: ['You can’t rush roots.', 'Hurry is the enemy of fruit.'], apply: [{ t: 'Read Psalm 1 every morning this week', done: 1 }, { t: 'Phone stays in the kitchen until after my quiet time', done: 0 }, { t: 'Text Mia and ask how I can pray for her', done: 0 }],
    pray: 'Lord, make me patient with slow growth. Keep me near the water.', ask: 'What does “meditate day and night” look like for a working mom?' });
  N(1, { series: 'Rooted', title: 'Abide', refs: ['John 15:1-11'], big: 'Abiding is staying, not striving.', tags: ['prayer', 'identity'], points: ['Jesus is the vine, I am a branch', 'Pruning is not punishment', 'Joy is the result of abiding'], body: 'Branches don’t try harder. They stay connected.\nPruning: God cuts what is good to make room for what is best.', apply: [{ t: 'Five minutes of silence before I pray', done: 1 }, { t: 'Name one thing God might be pruning', done: 1 }], quotes: ['Fruit is the overflow of connection.'], pray: 'Teach me to stay.' });
  N(2, { series: 'Rooted', title: 'The Soil of the Heart', refs: ['Mark 4:1-20'], big: 'The seed is good. Tend the soil.', tags: ['faith', 'gospel'], points: ['Hard path: hearing without receiving', 'Rocky soil: joy without roots', 'Thorny soil: worry chokes the Word', 'Good soil: hear, accept, bear fruit'], body: 'Worries of this life = thorns. What are my thorns right now?\nGood soil is not perfect soil, it is surrendered soil.', apply: [{ t: 'Write my worries and pray through them Monday', done: 1 }], tpl: 'deep', words: 'Logos (word) - the message itself, not just sounds.', cross: 'Luke 8:4-15, Isaiah 55:10-11' });
  N(3, { series: 'Unshakable: Hope for Hard Days', title: 'Hope in the Waiting', refs: ['Isaiah 9:2-7'], big: 'Waiting with hope is not wasted time.', tags: ['hope'], points: ['Light shines in deep darkness', 'A child is given', 'His kingdom will have no end'], apply: [{ t: 'Read one promise of God with the kids at dinner', done: 1 }], speaker: 'Pastor Daniel Reyes', star: 1 });
  N(4, { series: 'Unshakable: Hope for Hard Days', title: 'Peace That Guards', refs: ['Philippians 4:6-7'], big: 'Peace is a guard, not a feeling.', tags: ['anxiety', 'prayer'], points: ['Worry less, pray more', 'Thanksgiving changes the request', 'Peace guards heart and mind'], apply: [{ t: 'Invite the neighbors to Easter service', done: 0 }], speaker: 'Guest: Rev. Ana Lim', tpl: 'quick' });
  N(6, { series: 'Ephesians: Grace Upon Grace', title: 'Saved by Grace', refs: ['Ephesians 2:1-10'], big: 'You are God’s workmanship.', tags: ['grace', 'identity'], points: ['Dead in sin', 'But God', 'Created for good works'], apply: [{ t: 'Memorize Ephesians 2:8-9', done: 1 }], tpl: 'group', disc: ['Which word in v. 4-5 stands out to you?', 'Where do you try to earn what is already given?'] });
  N(1, { date: ymd(addDays(parse(sun(1)), 3)), service: 'Midweek', series: '', title: 'Women’s study: Ruth 1', refs: ['Ruth 1:16-17'], big: 'Loyal love in a bitter season.', tags: ['family', 'love'], speaker: 'Leader: Kate', tpl: 'group', disc: ['When have you felt like Naomi?'] });
  N(2, { service: 'Sunday morning', title: 'Kids church: David and Goliath', refs: ['1 Samuel 17:45'], tpl: 'kids', heard: 'David was small but God was big.', fav: 'He picked 5 stones!', apply: [{ t: 'Be brave and say sorry to my brother', done: 1 }], speaker: 'Ms. Joy (Leo’s class)', tags: ['faith'] });
  for (let k = 0; k < 10; k++) if (k !== 5) S.att[sun(k)] = 1;
  s.lastOpen = today();
}
