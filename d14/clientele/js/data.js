/* Clientele — data, presets, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Maya's skin studio. Changes stay in this demo only.";
const PALETTE = ['#8e5d84', '#c98b9b', '#d9a36b', '#7c9a86', '#6d8fb3', '#b5677a', '#a28bc4', '#5f7f7a'];
const THEMES = [['mauve', 'Mauve', ['#ece4e9', '#4b3447', '#b07a9e']], ['latte', 'Latte', ['#efe6dc', '#4a3a2f', '#c08a5b']], ['sage', 'Sage', ['#e5ebe3', '#2f4034', '#7c9a86']], ['ocean', 'Ocean', ['#e3eaf1', '#22374f', '#6d8fb3']], ['noir', 'Noir (dark)', ['#1d191f', '#f1e8ee', '#d39bc0']]];
const INDUSTRIES = {
  esthetician: ['🧖‍♀️', 'Esthetician / skin', [['Signature facial', 95, 60, 4], ['Dermaplaning', 75, 45, 4], ['Chemical peel', 120, 45, 6], ['Brow wax', 22, 15, 4], ['Hydrafacial', 175, 60, 4]]],
  hair: ['💇‍♀️', 'Hair stylist', [['Women’s cut', 65, 60, 8], ['Men’s cut', 35, 30, 4], ['Root color', 95, 90, 6], ['Full balayage', 240, 180, 12], ['Blowout', 45, 45, 2]]],
  nails: ['💅', 'Nail tech', [['Gel manicure', 45, 60, 3], ['Gel-X full set', 70, 90, 3], ['Fill', 50, 75, 2], ['Pedicure', 55, 60, 4], ['Nail art (add-on)', 15, 15, 3]]],
  lash: ['👁️', 'Lash & brow', [['Classic full set', 120, 120, 3], ['Hybrid full set', 150, 135, 3], ['Lash fill', 65, 60, 2], ['Brow lamination', 85, 60, 6], ['Lash lift', 80, 60, 6]]],
  massage: ['💆', 'Massage & bodywork', [['Swedish 60 min', 90, 60, 4], ['Deep tissue 60 min', 110, 60, 4], ['Deep tissue 90 min', 150, 90, 4], ['Prenatal massage', 100, 60, 4], ['Hot stone', 130, 75, 6]]],
  freelance: ['💻', 'Freelancer / creative', [['Logo design', 450, 0, 0], ['Website page', 300, 0, 0], ['Monthly retainer', 1200, 0, 4], ['Hourly work', 75, 60, 0], ['Photo session', 250, 90, 0]]],
  coach: ['🧭', 'Coach / consultant', [['Discovery call', 0, 30, 0], ['1:1 session', 150, 60, 2], ['3-month package', 1200, 0, 12], ['Group workshop', 60, 90, 0]]],
  pets: ['🐾', 'Pet groomer', [['Bath & brush', 45, 60, 4], ['Full groom (small)', 70, 90, 6], ['Full groom (large)', 110, 120, 6], ['Nail trim', 15, 15, 4]]],
  other: ['⭐', 'Something else', [['Service 1', 50, 60, 4], ['Service 2', 100, 60, 4]]]
};
const STAGES = [['new', 'New lead', '#a28bc4', '✨'], ['contacted', 'Contacted', '#6d8fb3', '💬'], ['consult', 'Consult booked', '#d9a36b', '📅'], ['won', 'Booked client', '#7c9a86', '🎉'], ['lost', 'Not now', '#b9aab4', '🍂']];
const SOURCES = ['Instagram', 'TikTok', 'Referral', 'Google', 'Walk-in', 'Facebook', 'Website', 'Booking app', 'Repeat', 'Other'];
const PAY_METHODS = ['Card', 'Cash', 'Venmo', 'Zelle', 'PayPal', 'Cash App', 'Bank transfer', 'Gift card', 'Other'];
const AP_ST = { booked: ['Booked', '#6d8fb3'], done: ['Done', '#7c9a86'], noshow: ['No-show', '#c2453b'], cancel: ['Cancelled', '#b9aab4'] };
const INTAKE_DEFAULT = ['Full name', 'Phone', 'Email', 'Date of birth', 'How did you hear about us?', 'Allergies or sensitivities', 'Current medications', 'Skin / hair / health concerns', 'Products you use now', 'Goals for today', 'Photo consent (yes / no)'];
const TPL = {
  remind: 'Hi {name}! Just a reminder of your {service} on {date} at {time}. Reply C to confirm. See you soon! – {biz}',
  rebook: 'Hi {name}! It’s been {weeks} weeks since your last {service}. Want me to save you a spot this week? – {biz}',
  thanks: 'Thank you for coming in today, {name}! It was so good to see you. If you loved it, a quick review means the world. – {biz}',
  bday: 'Happy birthday, {name}! 🎂 Here’s 15% off your next visit this month. – {biz}'
};

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', biz: '', industry: 'esthetician', theme: 'mauve', calm: false, bigText: false, currency: 'USD', tax: 0, invPrefix: 'INV-', nextInv: 1, terms: 7, payInfo: '', addr: '', email: '', phone: '', web: '', logo: '', weekStart: 1, clock24: false, lastOpen: '', lastBackup: 0, tpl: { ...TPL }, intake: [...INTAKE_DEFAULT], goal: 0 },
    clients: [], services: [], appts: [], invoices: [], leads: [], tasks: [] };
}
const mkServices = ind => (INDUSTRIES[ind] || INDUSTRIES.other)[2].map(([n, price, min, rebook], i) => ({ id: 'v' + uid(), n, price, min, rebook, c: PALETTE[i % PALETTE.length] }));

function seedDemo() {
  S = defaultState(); S.onboarded = true;
  Object.assign(S.settings, { name: 'Maya', biz: 'Glow Room Skin Studio', industry: 'esthetician', theme: 'mauve', tax: 0, payInfo: 'Venmo @glowroom · Zelle maya@glowroom.co', addr: '214 Rose Ave, Suite 3, Austin TX', email: 'hello@glowroom.co', phone: '(512) 555-0142', web: 'glowroom.co', goal: 6000, lastOpen: today() });
  S.services = mkServices('esthetician');
  const V = S.services.map(s => s.id), T = today();
  const people = [['Sofia Ramirez', 'VIP', 'Referral', '03-14', 'Sensitive skin. No retinol 7 days before peels. Loves lavender oil.'], ['Hannah Lee', 'Regular', 'Instagram', '07-02', 'Combination skin, mild acne on chin. Prefers quiet appointments.'], ['Aaliyah Brooks', 'Regular', 'TikTok', '12-29', 'Allergic to latex — use nitrile gloves.'], ['Chloe Martin', 'New', 'Google', '05-21', 'First facial ever. Wants glow before wedding (June).'], ['Priya Patel', 'VIP', 'Referral', '01-08', 'Dermaplaning every 4 weeks. Tip always added.'], ['Emma Wilson', 'Regular', 'Instagram', '09-17', 'Dry skin in winter. Hydrafacial fan.'], ['Grace Kim', 'Lapsed', 'Walk-in', '11-30', 'Moved across town — check in.'], ['Olivia Chen', 'New', 'Booking app', '02-11', '']];
  S.clients = people.map(([n, tag, src, bd, prefs], i) => ({ id: 'c' + i, n, phone: `(512) 555-01${pad(10 + i * 7)}`, email: n.split(' ')[0].toLowerCase() + '@mail.com', ig: '@' + n.split(' ')[0].toLowerCase() + (i + 3), bday: bd, tags: [tag], src, prefs, notes: '', created: Date.now() - (200 - i * 20) * 864e5, photos: [] }));
  let ino = 1; const inv = (c, d, items, status, extra = {}) => { const v = { id: 'n' + uid(), no: S.settings.invPrefix + String(ino++).padStart(4, '0'), c, d, due: shift(d, 7), items, disc: 0, tax: 0, tip: 0, status, paid: status === 'paid' ? { d, m: 'Card' } : null, note: '', ...extra }; S.invoices.push(v); return v; };
  const past = [[0, 0, -84], [0, 2, -56], [0, 0, -28], [1, 0, -70], [1, 1, -42], [1, 0, -14], [2, 4, -60], [2, 4, -31], [4, 1, -90], [4, 1, -62], [4, 1, -33], [4, 1, -5], [5, 4, -45], [5, 4, -16], [6, 0, -150], [3, 0, -9], [0, 3, -3], [1, 3, -2], [5, 3, -1], [2, 1, -40], [6, 1, -120], [7, 0, -6]];
  past.forEach(([c, s, off], i) => { const sv = S.services[s], d = shift(T, off); const a = { id: 'a' + i, c: 'c' + c, s: V[s], d, t: ['10:00', '11:30', '13:00', '15:00', '16:30'][i % 5], dur: sv.min, price: sv.price, status: i === 15 ? 'noshow' : 'done', note: '' };
    if (a.status === 'done') { const v = inv(a.c, d, [{ t: sv.n, q: 1, p: sv.price }], 'paid', { tip: [0, 15, 20, 10][i % 4], ap: a.id, paid: { d, m: PAY_METHODS[i % 4] } }); a.inv = v.id; } S.appts.push(a); });
  const fut = [[3, 0, 0, '10:00'], [5, 4, 0, '13:30'], [7, 1, 0, '16:00'], [1, 0, 1, '11:00'], [2, 4, 2, '14:00'], [0, 2, 3, '10:30'], [4, 1, 6, '12:00']];
  fut.forEach(([c, s, off, t], i) => { const sv = S.services[s]; S.appts.push({ id: 'f' + i, c: 'c' + c, s: V[s], d: shift(T, off), t, dur: sv.min, price: sv.price, status: 'booked', note: i === 0 ? 'Pre-wedding prep #2' : '', dep: i === 1 ? 50 : 0 }); });
  inv('c3', shift(T, -9), [{ t: 'Bridal glow package (3 facials)', q: 1, p: 285 }], 'sent', { due: shift(T, -2), note: 'Deposit of $50 received.' });
  inv('c1', shift(T, -4), [{ t: 'Retail: vitamin C serum', q: 1, p: 48 }, { t: 'Retail: SPF 50', q: 2, p: 32 }], 'sent');
  inv('c6', T, [{ t: 'Gift card', q: 1, p: 100 }], 'draft');
  S.settings.nextInv = ino;
  S.leads = [{ id: 'l1', n: 'Jasmine Ortiz', contact: '@jas.ortiz', src: 'Instagram', stage: 'new', val: 95, note: 'Asked about acne facials in DMs', d: shift(T, -1), fu: T }, { id: 'l2', n: 'Bella Ross', contact: 'bella@mail.com', src: 'Referral', stage: 'contacted', val: 285, note: 'Bride, June wedding. Sent package info.', d: shift(T, -5), fu: shift(T, 2) }, { id: 'l3', n: 'Nina Park', contact: '(512) 555-0199', src: 'TikTok', stage: 'consult', val: 175, note: 'Consult Friday 4pm', d: shift(T, -3), fu: shift(T, 3) }, { id: 'l4', n: 'Zoe Adams', contact: '@zoeadams', src: 'Google', stage: 'lost', val: 75, note: 'Price shopping', d: shift(T, -20) }, { id: 'l5', n: 'Ava Turner', contact: 'ava@mail.com', src: 'Website', stage: 'new', val: 120, note: 'Wants chemical peel series', d: T, fu: shift(T, 1) }];
  S.tasks = [{ id: 't1', t: 'Order more hyaluronic serum', d: T, done: false }, { id: 't2', t: 'Send Chloe the pre-wedding skincare routine', c: 'c3', d: shift(T, 1), done: false }, { id: 't3', t: 'Check in with Grace (lapsed)', c: 'c6', d: shift(T, -1), done: false }];
}
