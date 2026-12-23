/* Flip Ledger — data, presets, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Dani's thrift flips. Changes stay in this demo only.";
const PALETTE = ['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#6d8fb3', '#b5677a', '#a28bc4', '#c9925a'];
const THEMES = [['peach', 'Peach ledger', ['#f7e3d6', '#5a3426', '#e07a5f']], ['mint', 'Mint', ['#e2efe8', '#23423a', '#3f9c7d']], ['denim', 'Denim', ['#e3e9f2', '#1f3150', '#e07a5f']], ['kraft', 'Kraft', ['#ecdcc3', '#4a3520', '#b5562e']], ['night', 'Night (dark)', ['#1b1a20', '#f5e6dc', '#f09a7e']]];
/* platform: [label, % of sale incl. shipping, fixed per order, flat fee if sale under 'under', under, color] — rates change, sellers edit them in Settings */
const PLATFORMS = {
  ebay: ['eBay', 13.6, 0.4, 0, 0, '#e53238'], poshmark: ['Poshmark', 20, 0, 2.95, 15, '#7f0353'], mercari: ['Mercari', 12.9, 0.5, 0, 0, '#5356ee'], depop: ['Depop', 3.3, 0.45, 0, 0, '#ff2300'],
  etsy: ['Etsy', 9.5, 0.45, 0, 0, '#f1641e'], fbm: ['Facebook Marketplace', 10, 0, 0.8, 8, '#1877f2'], whatnot: ['Whatnot', 10.9, 0.3, 0, 0, '#e9c400'], vinted: ['Vinted', 0, 0, 0, 0, '#09b1ba'],
  amazon: ['Amazon', 15, 0.99, 0, 0, '#ff9900'], local: ['Local / cash', 0, 0, 0, 0, '#81b29a'], other: ['Other', 0, 0, 0, 0, '#999999']
};
const SOURCES = ['Thrift store', 'Goodwill bins', 'Garage sale', 'Estate sale', 'Flea market', 'Retail clearance', 'Online', 'Auction', 'Free / curb', 'My closet', 'Wholesale'];
const CATS = ['Women’s clothing', 'Men’s clothing', 'Kids', 'Shoes', 'Bags & accessories', 'Jewelry', 'Home & decor', 'Kitchen', 'Toys & games', 'Books & media', 'Electronics', 'Vintage', 'Collectibles', 'Beauty', 'Other'];
const CONDS = ['New with tags', 'New without tags', 'Like new', 'Good', 'Fair', 'For parts'];
const EXP_CATS = [['📦', 'Shipping supplies'], ['🏷️', 'Packaging & tags'], ['💻', 'Subscriptions & apps'], ['📣', 'Promoted listings / ads'], ['🚗', 'Mileage'], ['🧺', 'Cleaning & repair'], ['📸', 'Photo gear'], ['🗄️', 'Storage'], ['🧾', 'Other']];
const ST = { draft: ['To list', '#c9925a'], listed: ['Listed', '#6d8fb3'], sold: ['Sold', '#81b29a'], kept: ['Kept / donated', '#a99aa5'] };

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', theme: 'peach', calm: false, bigText: false, currency: 'USD', weekStart: 1, clock24: false, lastOpen: '', lastBackup: 0, goal: 0, skuPrefix: 'FL', nextSku: 1, mileRate: 0.7, stale: 60, plats: ['ebay', 'poshmark', 'mercari', 'depop'], fees: JSON.parse(JSON.stringify(PLATFORMS)) },
    items: [], expenses: [], hauls: [] };
}
const PL = k => (S.settings.fees && S.settings.fees[k]) || PLATFORMS[k] || PLATFORMS.other;
function calcFee(plat, price, ship = 0) { const f = PL(plat); const gross = num(price) + num(ship); if (f[4] && num(price) < f[4]) return r2(f[3]); return r2(gross * num(f[1]) / 100 + num(f[2])); }
function nextSku() { const s = S.settings; const v = (s.skuPrefix || 'FL') + '-' + String(s.nextSku || 1).padStart(4, '0'); s.nextSku = (s.nextSku || 1) + 1; return v; }

function seedDemo() {
  S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Dani', theme: 'peach', goal: 1500, lastOpen: today(), plats: ['ebay', 'poshmark', 'mercari', 'depop', 'fbm'] });
  const T = today();
  S.hauls = [{ id: 'h1', d: shift(T, -40), place: 'Goodwill Outlet bins', spent: 38.5, miles: 24, note: 'Paid by the pound. Great denim day.' }, { id: 'h2', d: shift(T, -18), place: 'Estate sale on Elm St', spent: 85, miles: 12, note: 'Pyrex + vintage tees' }, { id: 'h3', d: shift(T, -3), place: 'Saturday garage sales', spent: 27, miles: 31, note: '' }];
  const raw = [
    ['Levi’s 501 vintage jeans 32x30', 'Men’s clothing', 'Levi’s', '32x30', 'Good', 6, 'h1', 'sold', ['ebay', 'poshmark'], 58, -36, { d: -12, plat: 'ebay', price: 58, ship: 9.5, shipCost: 9.1 }],
    ['Lululemon Align leggings size 6', 'Women’s clothing', 'Lululemon', '6', 'Like new', 4, 'h1', 'sold', ['poshmark', 'mercari'], 52, -35, { d: -20, plat: 'poshmark', price: 48, ship: 0, shipCost: 0 }],
    ['Pyrex Butterprint mixing bowl', 'Kitchen', 'Pyrex', '', 'Good', 12, 'h2', 'sold', ['ebay', 'fbm'], 65, -15, { d: -6, plat: 'ebay', price: 62, ship: 14, shipCost: 13.4 }],
    ['Vintage Harley tee 1998', 'Vintage', 'Harley-Davidson', 'L', 'Good', 8, 'h2', 'sold', ['ebay', 'depop'], 95, -15, { d: -2, plat: 'depop', price: 89, ship: 7.5, shipCost: 7.2, shipped: false }],
    ['Coach leather crossbody', 'Bags & accessories', 'Coach', '', 'Good', 9, 'h1', 'listed', ['poshmark', 'mercari', 'ebay'], 68, -34],
    ['Nike Air Max 90 women’s 8', 'Shoes', 'Nike', '8', 'Good', 7, 'h1', 'listed', ['ebay', 'mercari'], 55, -33],
    ['Anthropologie floral maxi dress M', 'Women’s clothing', 'Anthropologie', 'M', 'Like new', 5, 'h1', 'listed', ['poshmark'], 45, -80],
    ['Le Creuset dutch oven 3.5qt', 'Kitchen', 'Le Creuset', '', 'Good', 25, 'h2', 'listed', ['ebay', 'fbm'], 165, -14],
    ['Patagonia Better Sweater M', 'Men’s clothing', 'Patagonia', 'M', 'Like new', 6, 'h3', 'listed', ['ebay', 'poshmark', 'mercari'], 62, -2],
    ['LEGO Star Wars set 75192 (incomplete)', 'Toys & games', 'LEGO', '', 'For parts', 10, 'h3', 'draft', [], 0, 0],
    ['Free People sweater S', 'Women’s clothing', 'Free People', 'S', 'Good', 3, 'h3', 'draft', [], 0, 0],
    ['Corningware Blue Cornflower set', 'Kitchen', 'Corningware', '', 'Good', 14, 'h2', 'sold', ['ebay'], 48, -16, { d: -9, plat: 'mercari', price: 44, ship: 12, shipCost: 11.8 }],
    ['Madewell transport tote', 'Bags & accessories', 'Madewell', '', 'Good', 4, 'h1', 'sold', ['poshmark'], 55, -38, { d: -27, plat: 'poshmark', price: 50, ship: 0, shipCost: 0 }],
    ['Doc Martens 1460 size 7', 'Shoes', 'Dr. Martens', '7', 'Good', 11, 'h1', 'sold', ['ebay', 'depop'], 85, -37, { d: -30, plat: 'ebay', price: 79, ship: 15, shipCost: 14.6 }],
    ['Vintage Disney sweatshirt', 'Vintage', 'Disney', 'XL', 'Fair', 2, 'h3', 'listed', ['depop', 'ebay'], 38, -1]
  ];
  S.items = raw.map(([t, cat, brand, size, cond, cost, haul, status, plats, lp, ld, sale], i) => { const it = { id: 'i' + i, sku: 'FL-' + String(i + 1).padStart(4, '0'), t, cat, brand, size, cond, cost, haul, src: haul === 'h1' ? 'Goodwill bins' : haul === 'h2' ? 'Estate sale' : 'Garage sale', bd: (S.hauls.find(h => h.id === haul) || {}).d || T, bin: ['A1', 'A2', 'B1', 'B2', 'C1'][i % 5], status, plats, lp, ld: ld ? shift(T, ld) : '', notes: '', photo: '' };
    if (sale) { it.sale = { d: shift(T, sale.d), plat: sale.plat, price: sale.price, ship: sale.ship, shipCost: sale.shipCost, fee: calcFee(sale.plat, sale.price, sale.ship), other: 0, shipped: sale.shipped !== false, track: '' }; } return it; });
  S.settings.nextSku = S.items.length + 1;
  S.expenses = [{ id: 'e1', d: shift(T, -25), cat: 'Shipping supplies', t: 'Poly mailers 100 pack', amt: 14.99 }, { id: 'e2', d: shift(T, -20), cat: 'Subscriptions & apps', t: 'Crosslisting app', amt: 29 }, { id: 'e3', d: shift(T, -10), cat: 'Packaging & tags', t: 'Thermal labels', amt: 18.5 }, { id: 'e4', d: shift(T, -5), cat: 'Promoted listings / ads', t: 'eBay promoted listings', amt: 6.2 }];
}
