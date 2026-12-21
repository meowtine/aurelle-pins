/* Tavern Tales — data, 5e-compatible rules helpers, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo campaign. Changes stay in this demo only.";
const PALETTE = ['#d4a94f', '#3fc1b0', '#e0625a', '#8f7cf0', '#5aa7e0', '#7cc47a', '#e08bc0', '#e6874a', '#a0a7b8', '#c9b48a'];
const THEMES = [['night', 'Midnight gold', ['#12141f', '#d4a94f', '#3fc1b0']], ['parch', 'Parchment', ['#f4ead6', '#9a6b2f', '#5b3d24']], ['ember', 'Dragon ember', ['#1c1012', '#e0625a', '#f0b04a']], ['arcane', 'Arcane', ['#15122a', '#a78bfa', '#5eead4']], ['forest', 'Elven wood', ['#0f1a15', '#7cc47a', '#d8c27a']]];
const ABIL = [['str', 'Strength', 'STR'], ['dex', 'Dexterity', 'DEX'], ['con', 'Constitution', 'CON'], ['int', 'Intelligence', 'INT'], ['wis', 'Wisdom', 'WIS'], ['cha', 'Charisma', 'CHA']];
const SKILLS = [['acro', 'Acrobatics', 'dex'], ['anim', 'Animal Handling', 'wis'], ['arca', 'Arcana', 'int'], ['athl', 'Athletics', 'str'], ['dece', 'Deception', 'cha'], ['hist', 'History', 'int'], ['insi', 'Insight', 'wis'], ['inti', 'Intimidation', 'cha'], ['inve', 'Investigation', 'int'], ['medi', 'Medicine', 'wis'], ['natu', 'Nature', 'int'], ['perc', 'Perception', 'wis'], ['perf', 'Performance', 'cha'], ['pers', 'Persuasion', 'cha'], ['reli', 'Religion', 'int'], ['slei', 'Sleight of Hand', 'dex'], ['stea', 'Stealth', 'dex'], ['surv', 'Survival', 'wis']];
const CLASSES = [['Barbarian', 12, '🪓'], ['Bard', 8, '🎻'], ['Cleric', 8, '✨'], ['Druid', 8, '🌿'], ['Fighter', 10, '⚔️'], ['Monk', 8, '👊'], ['Paladin', 10, '🛡️'], ['Ranger', 10, '🏹'], ['Rogue', 8, '🗡️'], ['Sorcerer', 6, '🔥'], ['Warlock', 8, '👁️'], ['Wizard', 6, '📜'], ['Artificer', 8, '⚙️'], ['Other', 8, '🎲']];
const CLS = Object.fromEntries(CLASSES.map(c => [c[0], c]));
const RACES = ['Human', 'Elf', 'Half-Elf', 'Dwarf', 'Halfling', 'Gnome', 'Half-Orc', 'Tiefling', 'Dragonborn', 'Aasimar', 'Goliath', 'Tabaxi', 'Other'];
const XP_LV = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
const CONDITIONS = ['Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious', 'Concentrating', 'Exhaustion'];
const COINS = [['pp', 'Platinum', 10], ['gp', 'Gold', 1], ['ep', 'Electrum', .5], ['sp', 'Silver', .1], ['cp', 'Copper', .01]];
const ATT = [['ally', 'Ally', '#3fc1b0'], ['friendly', 'Friendly', '#7cc47a'], ['neutral', 'Neutral', '#a0a7b8'], ['wary', 'Suspicious', '#f0b04a'], ['hostile', 'Hostile', '#e0625a']];
const ATTM = Object.fromEntries(ATT.map(a => [a[0], a]));
const PLACE_T = [['city', 'City', '🏰'], ['town', 'Town / village', '🏘️'], ['tavern', 'Tavern / inn', '🍺'], ['dungeon', 'Dungeon', '🕳️'], ['wild', 'Wilderness', '🌲'], ['temple', 'Temple', '⛪'], ['ruin', 'Ruins', '🏛️'], ['realm', 'Kingdom / realm', '👑'], ['other', 'Other', '📍']];
const PLACEM = Object.fromEntries(PLACE_T.map(p => [p[0], p]));
const LORE_C = [['faction', 'Faction', '⚜️'], ['item', 'Item / artifact', '💎'], ['deity', 'God / religion', '🌙'], ['history', 'History', '📜'], ['monster', 'Creature', '🐉'], ['rumor', 'Rumor / hook', '👂'], ['rule', 'House rule', '📏'], ['note', 'Note', '🪶']];
const LOREM = Object.fromEntries(LORE_C.map(l => [l[0], l]));
const DICE = [4, 6, 8, 10, 12, 20, 100];

/* rules helpers (5e compatible) */
const mod = s => Math.floor((num(s) - 10) / 2);
const sgn = n => (n >= 0 ? '+' : '') + n;
const profB = lv => 2 + Math.floor((clamp(num(lv) || 1, 1, 20) - 1) / 4);
const levelFor = xp => { let l = 1; XP_LV.forEach((t, i) => { if (num(xp) >= t) l = i + 1; }); return l; };
const skillMod = (c, k) => { const sk = SKILLS.find(s => s[0] === k); const p = c.sk[k] || 0; return mod(c.ab[sk[2]]) + Math.floor(p * profB(c.level)); };
const saveMod = (c, a) => mod(c.ab[a]) + (c.sv[a] ? profB(c.level) : 0);
const passive = (c, k = 'perc') => 10 + skillMod(c, k);
const spellDC = c => 8 + profB(c.level) + mod(c.ab[c.spAb || 'int']);
const spellAtk = c => profB(c.level) + mod(c.ab[c.spAb || 'int']);
const carryCap = c => num(c.ab.str) * 15;
const invWeight = c => r2(sum(c.inv.map(i => num(i.q) * num(i.w))));
const coinGP = c => r2(sum(COINS.map(([k, , v]) => num(c.coin[k]) * v)));
const hpPct = c => c.hpMax ? clamp(Math.round((num(c.hp) / num(c.hpMax)) * 100), 0, 100) : 0;

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'night', sound: true, calm: false, bigText: false, lastBackup: 0, lastOpen: '', lastSync: 0, currency: 'USD', weekStart: 1, role: 'player', clock24: false, autoXP: true },
    camps: [], cur: '', chars: [], sessions: [], quests: [], npcs: [], places: [], lore: [], rolls: [], combat: null };
}
const newChar = (x = {}) => ({ id: 'c' + uid(), camp: S.cur, name: 'New hero', player: '', cls: 'Fighter', sub: '', race: 'Human', bg: '', align: '', level: 1, xp: 0,
  ab: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, sk: {}, sv: {}, hp: 10, hpMax: 10, hpTemp: 0, ac: 10, speed: 30, initB: 0,
  hd: { used: 0 }, ds: { s: 0, f: 0 }, insp: false, cond: [], spAb: 'int', slots: {}, spells: [], inv: [], coin: { pp: 0, gp: 0, ep: 0, sp: 0, cp: 0 },
  attacks: [], feats: '', traits: '', bonds: '', notes: '', img: '', color: PALETTE[0], npc: false, ...x });
const newCamp = (x = {}) => ({ id: 'k' + uid(), name: 'New campaign', setting: '', dm: '', color: '#d4a94f', start: today(), next: '', nextT: '19:00', cadence: 'weekly', ...x });

function seedDemo() {
  S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Riley', theme: 'night', role: 'dm' });
  const K = newCamp({ name: 'The Emberfall Chronicles', setting: 'The Shattered Coast', dm: 'Riley', start: shiftD(-70), next: shiftD(3), nextT: '19:00' }); S.camps.push(K); S.cur = K.id;
  const K2 = newCamp({ name: 'Moonlit Mysteries', setting: 'City of Vel Anor', dm: 'Sam', color: '#8f7cf0', start: shiftD(-20), next: shiftD(10), nextT: '18:30' }); S.camps.push(K2);
  const mk = (x, ab, sk, sv, extra) => newChar({ ...x, ab, sk, sv, ...extra });
  const A = mk({ name: 'Thorne Ashvale', player: 'Jordan', cls: 'Paladin', sub: 'Oath of Devotion', race: 'Human', bg: 'Soldier', align: 'Lawful Good', level: 5, xp: 7200, hp: 38, hpMax: 44, ac: 18, color: '#d4a94f' },
    { str: 16, dex: 10, con: 14, int: 8, wis: 12, cha: 16 }, { athl: 1, inti: 1, insi: 1, pers: 1 }, { wis: 1, cha: 1 },
    { spAb: 'cha', slots: { 1: [4, 1], 2: [2, 0] }, spells: [sp('Bless', 1, 1), sp('Shield of Faith', 1, 1), sp('Cure Wounds', 1, 1), sp('Aid', 2, 1), sp('Lesser Restoration', 2, 0)],
      inv: [it('Longsword', 1, 3, 1), it('Shield', 1, 6, 1), it('Chain mail', 1, 55, 1), it('Healing potion', 3, .5), it('Holy symbol', 1, 1, 1), it('Rations', 5, 2)], coin: { pp: 2, gp: 146, ep: 0, sp: 23, cp: 40 },
      attacks: [atk('Longsword', '+6', '1d8+3 slashing'), atk('Divine Smite', '—', '2d8 radiant')], feats: 'Divine Sense · Lay on Hands (25 HP) · Fighting Style: Defense · Divine Smite · Extra Attack', traits: 'I face problems head-on. A simple, direct solution is the best path.', bonds: 'I fight for those who cannot fight for themselves.', cond: [] });
  const B = mk({ name: 'Wren Hollowmere', player: 'Ava', cls: 'Wizard', sub: 'School of Divination', race: 'Half-Elf', bg: 'Sage', align: 'Neutral Good', level: 5, xp: 6900, hp: 22, hpMax: 27, ac: 12, color: '#8f7cf0' },
    { str: 8, dex: 14, con: 13, int: 18, wis: 12, cha: 11 }, { arca: 1, hist: 1, inve: 1, perc: 1 }, { int: 1, wis: 1 },
    { spAb: 'int', slots: { 1: [4, 2], 2: [3, 1], 3: [2, 1] }, spells: [sp('Fire Bolt', 0, 1), sp('Mage Hand', 0, 1), sp('Shield', 1, 1), sp('Magic Missile', 1, 1), sp('Detect Magic', 1, 1), sp('Misty Step', 2, 1), sp('Hold Person', 2, 1), sp('Fireball', 3, 1), sp('Counterspell', 3, 1)],
      inv: [it('Quarterstaff', 1, 4, 1), it('Spellbook', 1, 3, 1), it('Arcane focus (crystal)', 1, 1, 1), it('Scroll of Identify', 2, 0), it('Ink and quill', 1, 0)], coin: { pp: 0, gp: 88, ep: 5, sp: 14, cp: 9 },
      attacks: [atk('Fire Bolt', '+7', '2d10 fire'), atk('Quarterstaff', '+1', '1d6-1 bludgeoning')], feats: 'Arcane Recovery · Portent (2 dice / long rest)', traits: 'I keep a journal of every prophecy I have ever heard.', cond: ['Concentrating'] });
  const C = mk({ name: 'Brakka Stonefist', player: 'Leo', cls: 'Barbarian', sub: 'Path of the Totem Warrior', race: 'Half-Orc', bg: 'Outlander', align: 'Chaotic Good', level: 5, xp: 7000, hp: 51, hpMax: 55, ac: 15, speed: 40, color: '#e0625a' },
    { str: 18, dex: 14, con: 16, int: 8, wis: 10, cha: 9 }, { athl: 1, inti: 1, surv: 1, perc: 1 }, { str: 1, con: 1 },
    { inv: [it('Greataxe', 1, 7, 1), it('Handaxe', 2, 2, 1), it('Explorer’s pack', 1, 59), it('Wolf pelt cloak', 1, 4, 1)], coin: { pp: 0, gp: 34, ep: 0, sp: 50, cp: 12 },
      attacks: [atk('Greataxe', '+7', '1d12+4 slashing'), atk('Handaxe (thrown)', '+7', '1d6+4 slashing')], feats: 'Rage (3/long rest) · Reckless Attack · Danger Sense · Extra Attack · Fast Movement', traits: 'I was raised by wolves, or so I tell everyone.' });
  const D = mk({ name: 'Pip Thistledown', player: 'Maya', cls: 'Rogue', sub: 'Arcane Trickster', race: 'Halfling', bg: 'Criminal', align: 'Chaotic Neutral', level: 5, xp: 7100, hp: 31, hpMax: 33, ac: 15, speed: 25, color: '#3fc1b0' },
    { str: 8, dex: 18, con: 12, int: 14, wis: 12, cha: 13 }, { acro: 1, dece: 1, stea: 2, slei: 2, perc: 1, inve: 1 }, { dex: 1, int: 1 },
    { spAb: 'int', slots: { 1: [3, 1] }, spells: [sp('Mage Hand', 0, 1), sp('Minor Illusion', 0, 1), sp('Disguise Self', 1, 1), sp('Silent Image', 1, 1)],
      inv: [it('Shortsword', 1, 2, 1), it('Hand crossbow', 1, 3, 1), it('Thieves’ tools', 1, 1, 1), it('Bolts', 20, .075), it('Mysterious brass key', 1, 0)], coin: { pp: 1, gp: 212, ep: 0, sp: 7, cp: 3 },
      attacks: [atk('Shortsword', '+7', '1d6+4 piercing'), atk('Sneak Attack', '—', '+3d6')], feats: 'Sneak Attack 3d6 · Cunning Action · Uncanny Dodge · Thieves’ Cant', traits: 'I always have a plan for what to do when things go wrong.' });
  S.chars.push(A, B, C, D);
  const E = mk({ camp: K2.id, name: 'Sera Vale', player: 'Riley', cls: 'Bard', race: 'Tiefling', level: 2, xp: 450, hp: 15, hpMax: 15, ac: 13, color: '#e08bc0' }, { str: 8, dex: 14, con: 12, int: 12, wis: 10, cha: 17 }, { perf: 1, pers: 1, dece: 1 }, { dex: 1, cha: 1 }, { spAb: 'cha', slots: { 1: [3, 0] }, spells: [sp('Vicious Mockery', 0, 1), sp('Healing Word', 1, 1)] }); S.chars.push(E);
  const SS = [['The Drowned Lantern', 'The party met at the Drowned Lantern tavern when a storm drove a ghost ship onto the rocks. Brakka carried the only survivor, a cartographer named Odessa, to safety.', 'Odessa’s sealed map case', 300],
    ['Wreckers of Gull Point', 'Tracked the wreckers who lure ships onto the rocks. Pip picked the lock of their smuggling cave and found crates marked with a black sun.', '120 gp, 2 healing potions', 450],
    ['The Black Sun', 'Captured wrecker Dace confessed the Black Sun cult pays for every ship sunk. Wren deciphered a letter: “The Ember wakes when the tide is red.”', 'Cult letter, silver dagger', 600],
    ['Lighthouse of Saint Aurel', 'Climbed the haunted lighthouse. Thorne calmed the restless spirit of the keeper, who gave the party a lantern that reveals hidden doors.', 'Lantern of Revealing', 900],
    ['Into the Sunken Vault', 'Used the lantern to find a vault under the harbor. Fought a water weird. Brakka went down once; Thorne used Lay on Hands.', 'Ember shard, 400 gp', 1200],
    ['A Deal with the Tidecaller', 'The sea hag Mother Brine offered to raise the drowned bell in exchange for Pip’s true name. The party refused… for now.', 'None yet', 750]];
  SS.forEach((s, i) => S.sessions.push({ id: 's' + uid(), camp: K.id, n: i + 1, d: shiftD(-63 + i * 14 - (i === 5 ? 7 : 0)), title: s[0], recap: s[1], loot: s[2], xp: s[3], hl: i === 4 ? 'Brakka rolled a nat 20 on the water weird!' : '', mvp: ['Brakka Stonefist', 'Pip Thistledown', 'Wren Hollowmere', 'Thorne Ashvale', 'Thorne Ashvale', 'Pip Thistledown'][i], att: [A.id, B.id, C.id, D.id] }));
  S.sessions.push({ id: 's' + uid(), camp: K2.id, n: 1, d: shiftD(-6), title: 'A Body in the Canal', recap: 'Sera’s first case: a noble found in the canal with moon-silver coins in his mouth.', loot: '', xp: 450, hl: '', mvp: 'Sera Vale', att: [E.id] });
  const Q = [['Stop the Black Sun cult', 'Captain Ilsa Marr', 'active', 'Ship of your own', 'The cult wants to wake “the Ember” at the red tide.', 1], ['Return Odessa’s map case', 'Odessa Finch', 'active', '200 gp + a map of the Shattered Coast', 'The case is locked with a puzzle seal.', 2], ['Find the drowned bell', 'Mother Brine', 'active', 'Mother Brine’s favor', 'Do NOT give her Pip’s true name.', 3], ['Clear the Gull Point wreckers', 'Harbor Watch', 'done', '150 gp', '', 2], ['Lay the lighthouse keeper to rest', 'Brother Amsel', 'done', 'Lantern of Revealing', '', 2], ['Brakka’s lost tribe', 'Brakka (personal)', 'active', '—', 'Wolf-pelt banner seen near Ashfen.', 3]];
  Q.forEach(q => S.quests.push({ id: 'q' + uid(), camp: K.id, t: q[0], giver: q[1], status: q[2], reward: q[3], notes: q[4], prio: q[5], d: shiftD(-50) }));
  const N = [['Captain Ilsa Marr', 'Harbor Watch captain', 'Saltmere', 'ally', 'Gruff but fair. Owes Thorne a favor.'], ['Odessa Finch', 'Cartographer', 'Saltmere', 'friendly', 'Survivor of the ghost ship. Nervous, brilliant.'], ['Mother Brine', 'Sea hag', 'Sunken Grotto', 'wary', 'Wants Pip’s true name. Speaks in riddles.'], ['Dace the Wrecker', 'Captured cultist', 'Saltmere jail', 'hostile', 'Will talk for ale.'], ['Brother Amsel', 'Priest of the tides', 'Chapel of Saint Aurel', 'friendly', 'Sells healing potions at 40 gp.'], ['Mags', 'Owner of the Drowned Lantern', 'Saltmere', 'friendly', 'Knows every rumor in town.'], ['The Ember Prophet', 'Cult leader', 'Unknown', 'hostile', 'Never seen. Signs letters with a black sun.']];
  N.forEach((n, i) => S.npcs.push({ id: 'n' + uid(), camp: K.id, n: n[0], role: n[1], loc: n[2], att: n[3], notes: n[4], alive: i !== 3 || true, met: i < 6 ? 'Session ' + (1 + (i % 5)) : '' }));
  const P = [['Saltmere', 'town', 'Shattered Coast', 1, 'Fishing town. Home base. Rooms at the Drowned Lantern: 5 sp/night.'], ['The Drowned Lantern', 'tavern', 'Saltmere', 1, 'Where it all began.'], ['Gull Point caves', 'dungeon', 'Shattered Coast', 1, 'Wreckers’ hideout. Cleared.'], ['Lighthouse of Saint Aurel', 'ruin', 'Shattered Coast', 1, 'Haunted no more.'], ['Sunken Vault', 'dungeon', 'Under Saltmere harbor', 1, 'Two sealed doors left unexplored.'], ['Ashfen', 'wild', 'North marshes', 0, 'Brakka’s tribe banner seen here.']];
  P.forEach(p => S.places.push({ id: 'p' + uid(), camp: K.id, n: p[0], type: p[1], region: p[2], visited: !!p[3], notes: p[4] }));
  const L = [['faction', 'The Black Sun', 'Cult that worships “the Ember”. Members carry a black sun tattoo on the wrist.'], ['item', 'Ember shard', 'Warm to the touch. Glows brighter near the sea at night. 1 of ? shards.'], ['rumor', 'The red tide', 'Fishermen say the tide turns red once every hundred years. The next one is “soon”.'], ['rule', 'Potions as a bonus action', 'Drinking a potion yourself is a bonus action at our table.'], ['deity', 'Saint Aurel', 'Patron of lighthouses and lost sailors.']];
  L.forEach(l => S.lore.push({ id: 'l' + uid(), camp: K.id, cat: l[0], t: l[1], body: l[2] }));
  S.combat = { camp: K.id, round: 2, turn: 1, list: [
    { id: 'x' + uid(), n: 'Pip Thistledown', init: 21, hp: 31, hpMax: 33, ac: 15, pc: D.id, cond: [] }, { id: 'x' + uid(), n: 'Black Sun Zealot 1', init: 17, hp: 4, hpMax: 22, ac: 13, cond: ['Prone'] },
    { id: 'x' + uid(), n: 'Wren Hollowmere', init: 15, hp: 22, hpMax: 27, ac: 12, pc: B.id, cond: ['Concentrating'] }, { id: 'x' + uid(), n: 'Thorne Ashvale', init: 12, hp: 38, hpMax: 44, ac: 18, pc: A.id, cond: [] },
    { id: 'x' + uid(), n: 'Black Sun Zealot 2', init: 11, hp: 22, hpMax: 22, ac: 13, cond: [] }, { id: 'x' + uid(), n: 'Brakka Stonefist', init: 8, hp: 51, hpMax: 55, ac: 15, pc: C.id, cond: [] }, { id: 'x' + uid(), n: 'Cult Fanatic', init: 6, hp: 33, hpMax: 33, ac: 13, cond: [] }] };
  const t = Date.now(); [['d20+7', 'Brakka · Athletics', 24], ['2d6+3', 'Greatsword', 11], ['d20', 'Death save', 14], ['8d6', 'Fireball', 31]].forEach((r, i) => S.rolls.push({ id: 'r' + uid(), at: t - (i + 1) * 6e5, expr: r[0], label: r[1], total: r[2], det: '' }));
}
function shiftD(n) { return ymd(addDays(new Date(), n)); }
function sp(n, lv, prep) { return { id: 'z' + uid(), n, lv, prep: !!prep, notes: '' }; }
function it(n, q, w, eq) { return { id: 'i' + uid(), n, q, w, eq: !!eq, notes: '' }; }
function atk(n, hit, dmg) { return { id: 'a' + uid(), n, hit, dmg }; }
