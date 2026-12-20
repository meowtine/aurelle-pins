/* Keyhaven — data, constants, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring a demo vault with sample logins (master password: demo-vault-2027). Changes stay in this demo only.";
const PALETTE = ['#6b7bff', '#a78bfa', '#f59ac0', '#5cc8b0', '#f6b26b', '#7cb7f5', '#e07a8f', '#8a8f98', '#9bd36b', '#c79bf2'];
const THEMES = [['cloud', 'Cloud', ['#f4f6fd', '#6b7bff', '#c8b6ff']], ['blush', 'Blush', ['#fdf5f8', '#e2709a', '#ffc6d9']], ['mint', 'Mint', ['#f2fbf8', '#2fa58a', '#a9ead8']], ['sand', 'Linen', ['#faf7f2', '#b07d48', '#f0d6b4']], ['night', 'Midnight', ['#12142a', '#8f9bff', '#c8b6ff']]];
const TYPES = {
  login: ['🔑', 'Login', [['title', 'Name', 'text', 'Netflix'], ['url', 'Website', 'url', 'netflix.com'], ['user', 'Username or email', 'text', ''], ['pass', 'Password', 'secret', ''], ['totp', '2FA secret (optional)', 'secretOpt', 'Base32 key from the site'], ['notes', 'Notes', 'textarea', '']]],
  card: ['💳', 'Card', [['title', 'Name', 'text', 'Travel Visa'], ['holder', 'Name on card', 'text', ''], ['num', 'Card number', 'secret', ''], ['exp', 'Expiry (MM/YY)', 'text', ''], ['cvv', 'Security code', 'secret', ''], ['pin', 'PIN', 'secretOpt', ''], ['notes', 'Notes', 'textarea', '']]],
  bank: ['🏦', 'Bank account', [['title', 'Name', 'text', 'Checking'], ['bank', 'Bank', 'text', ''], ['acct', 'Account number', 'secret', ''], ['route', 'Routing / sort code', 'text', ''], ['pin', 'PIN or phone code', 'secretOpt', ''], ['notes', 'Notes', 'textarea', '']]],
  wifi: ['📶', 'Wi-Fi', [['title', 'Network name', 'text', 'Home Wi-Fi'], ['pass', 'Password', 'secret', ''], ['sec', 'Security', 'select', 'WPA2', ['WPA2', 'WPA3', 'WPA', 'WEP', 'None']], ['notes', 'Notes', 'textarea', 'Router login, location…']]],
  id: ['🪪', 'ID document', [['title', 'Name', 'text', 'Passport'], ['who', 'Full name', 'text', ''], ['num', 'Document number', 'secret', ''], ['issued', 'Issued', 'date', ''], ['expires', 'Expires', 'date', ''], ['notes', 'Notes', 'textarea', '']]],
  license: ['🧩', 'Software license', [['title', 'Software', 'text', 'Photoshop'], ['user', 'Registered to', 'text', ''], ['key', 'License key', 'secret', ''], ['expires', 'Renews / expires', 'date', ''], ['notes', 'Notes', 'textarea', '']]],
  note: ['📝', 'Secure note', [['title', 'Title', 'text', 'Safe combination'], ['body', 'Note', 'secretArea', '']]]
};
const FOLDERS = ['Personal', 'Work', 'Finance', 'Shopping', 'Social', 'Streaming', 'Home', 'Family'];
const FOLDER_EMO = { Personal: '🌸', Work: '💼', Finance: '💰', Shopping: '🛍️', Social: '💬', Streaming: '🎬', Home: '🏡', Family: '👨‍👩‍👧' };
const WORDS = 'able acid acorn actor adapt aisle album alert alley alpha amber ample angel ankle apple april apron arena armor arrow aspen atlas attic autumn avid award axis bacon badge bagel baker balmy bamboo banjo barley basil basin beach beacon berry bingo birch biscuit blanket blossom bluff bonus boost border bounce brave bread breeze brick bridge brisk bronze brook brush bubble buddy bugle butter cabin cable cactus camel canal candle canoe canyon carbon cargo carpet cedar cello chalk charm cherry chess chili chorus cider cinema circus citrus clay cliff clover cobalt cocoa comet coral cosmic cotton cougar crane crayon cricket crisp crown crystal cupcake cypress daisy dance dawn delta denim desert dimple dolphin donut dragon dream drift drum dune eagle easel echo eclipse elbow ember empire engine equal ethic fable falcon fancy feast fern fiber fiesta flame flint flute focus forest fossil fox fresco frost fudge galaxy garden garnet gecko ginger glacier glide globe golden gorilla grape gravel grove guitar gumbo harbor harvest hazel heron hickory hippo honey horizon hotel humble igloo indigo inlet iris island ivory jacket jade jaguar jasmine jelly jigsaw jolly journal juniper kayak kettle kiwi koala lagoon lantern lark lava lemon lilac lime linen llama lobster lotus lucky lunar lyric magnet mango maple marble meadow melody meteor mint mocha monkey mosaic motor muffin museum nectar needle nickel noble noodle nova nutmeg oasis ocean olive omega onion opal orbit orchid otter oven oyster paddle palace panda paper parrot pastel peach pebble pecan pepper piano pickle pillow pilot pine pixel planet plaza plume pocket polar pony poppy prism puffin pumpkin quail quartz quest quill rabbit radar rainbow raven reef ribbon river robin rocket rose ruby saddle saffron salmon sapphire satin scarf sequoia shadow shell sierra silver sketch sky slate snow sonnet spark sparrow spice spruce squash stone storm sugar summit sunny swan tango teacup temple thistle thunder tiger timber toast topaz torch tulip tundra turtle twig umbra unicorn valley vanilla velvet violet voyage waffle walnut walrus wander willow window winter wizard wombat yarrow yellow yoga zebra zephyr zinc'.split(' ');

function defaultState() {
  return {
    v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'cloud', lockMin: 5, clipSec: 30, lockOnHide: false, hint: '', calm: false, bigText: false, lastBackup: 0, lastOpen: '', lastSync: 0, currency: 'USD', weekStart: 1 },
    vault: null   // {salt, iter, iv, ct}  AES-GCM encrypted JSON of the items. The master password is never stored.
  };
}
const DEMO_PW = 'demo-vault-2027';
const DAY = 864e5;
function demoItems() { const t = Date.now(); const I = (type, f, o = {}) => ({ id: 'i' + uid(), type, folder: o.folder || 'Personal', fav: !!o.fav, created: t - (o.age || 30) * DAY, upd: t - (o.age || 30) * DAY, used: t - (o.used || 2) * DAY, hist: [], tags: [], ...f });
  return [
    I('login', { title: 'Netflix', url: 'netflix.com', user: 'grace.miller@email.com', pass: 'sunflower22', notes: 'Family plan, renews on the 3rd' }, { folder: 'Streaming', fav: true, age: 500 }),
    I('login', { title: 'Instagram', url: 'instagram.com', user: '@gracebakes', pass: 'Tz8#qLm2!vRw9pXe', totp: 'JBSWY3DPEHPK3PXP' }, { folder: 'Social', fav: true, age: 40 }),
    I('login', { title: 'Etsy', url: 'etsy.com', user: 'grace.miller@email.com', pass: 'sunflower22' }, { folder: 'Shopping', age: 200 }),
    I('login', { title: 'Gmail', url: 'mail.google.com', user: 'grace.miller@email.com', pass: 'maple-orbit-quill-ember-71', totp: 'KRSXG5CTMVRXEZLU' }, { folder: 'Personal', fav: true, age: 20 }),
    I('login', { title: 'Chase Bank', url: 'chase.com', user: 'gmiller88', pass: 'Kx!4mP9@wQ2zL7vN' }, { folder: 'Finance', age: 90 }),
    I('login', { title: 'Amazon', url: 'amazon.com', user: 'grace.miller@email.com', pass: 'Grace1990' }, { folder: 'Shopping', age: 420 }),
    I('login', { title: 'Slack · Studio', url: 'slack.com', user: 'grace@studio.co', pass: 'ivory-falcon-delta-88-Opal' }, { folder: 'Work', age: 15 }),
    I('login', { title: 'Canva', url: 'canva.com', user: 'grace@studio.co', pass: 'cV7&nR2#kT9m' }, { folder: 'Work', age: 60 }),
    I('login', { title: 'Spotify', url: 'spotify.com', user: 'gracem', pass: 'music1234' }, { folder: 'Streaming', age: 700 }),
    I('login', { title: 'Pinterest', url: 'pinterest.com', user: 'gracebakes', pass: 'Pq9!xW3#mL6v' }, { folder: 'Social', age: 10 }),
    I('wifi', { title: 'Home Wi-Fi', pass: 'cozy-kettle-42', sec: 'WPA2', notes: 'Router is behind the TV' }, { folder: 'Home', fav: true, age: 300 }),
    I('card', { title: 'Travel Visa', holder: 'GRACE MILLER', num: '4111 1111 1111 1111', exp: '08/29', cvv: '123', pin: '' }, { folder: 'Finance', age: 120 }),
    I('id', { title: 'Passport', who: 'Grace A. Miller', num: 'X1234567', issued: '2021-05-10', expires: '2031-05-09' }, { folder: 'Family', age: 600 }),
    I('license', { title: 'Lightroom', user: 'grace@studio.co', key: 'LR-4F7K-9QZ2-MM31-XT8P', expires: '2027-08-01' }, { folder: 'Work', age: 150 }),
    I('note', { title: 'Garage door code', body: 'Keypad: 4 7 1 9 then #\nSpare key with neighbor Pat' }, { folder: 'Home', age: 250 }),
    I('bank', { title: 'Savings', bank: 'Ally', acct: '000123456789', route: '124003116', pin: '' }, { folder: 'Finance', age: 80 })
  ]; }
function seedDemo() { S = defaultState(); S.onboarded = true; S.settings.name = 'Grace'; S.settings.lockMin = 15; }
