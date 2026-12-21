/* Maker’s Margin — data, pricing math, default state, demo */
'use strict';
const DEMO_MSG = "✨ You're exploring the demo with Lily's candle shop. Changes stay in this demo only.";
const PALETTE = ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#fbbf24', '#fb923c', '#f87171', '#2dd4bf', '#9ca3af', '#e879f9'];
const THEMES = [['pink', 'Pink studio', ['#fff6fb', '#111111', '#f472d0']], ['mono', 'Mono', ['#f6f6f4', '#111111', '#9ca3af']], ['lilac', 'Lilac', ['#f7f4ff', '#2a1f4d', '#a78bfa']], ['peach', 'Peach', ['#fff6ef', '#3a1f12', '#fb923c']], ['night', 'Night', ['#141216', '#f472d0', '#a78bfa']]];
const UNITS = ['each', 'oz', 'lb', 'g', 'kg', 'ml', 'l', 'fl oz', 'yd', 'm', 'ft', 'in', 'cm', 'sheet', 'skein', 'bead', 'drop', 'tsp', 'tbsp', 'cup', 'hour'];
const CATS = [['base', 'Base material', '🧱'], ['scent', 'Scent / color', '🌸'], ['hard', 'Hardware / findings', '🔩'], ['pack', 'Packaging', '📦'], ['label', 'Labels / printing', '🏷️'], ['other', 'Other', '✨']];
const CATM = Object.fromEntries(CATS.map(c => [c[0], c]));
/* platform fee presets: [key, label, pct of item+shipping, fixed per order, listing fee, extra pct (payment), extra fixed] */
const PLATFORMS = [['etsy', 'Etsy', 6.5, 0, 0.20, 3, 0.25], ['etsyads', 'Etsy + Offsite Ads (15%)', 21.5, 0, 0.20, 3, 0.25], ['shopify', 'Shopify (Basic)', 0, 0, 0, 2.9, 0.30], ['amazon', 'Amazon Handmade', 15, 0, 0, 0, 0], ['square', 'Craft fair (Square card)', 0, 0, 0, 2.6, 0.15], ['cash', 'Cash / in person', 0, 0, 0, 0, 0], ['wholesale', 'Wholesale order', 0, 0, 0, 0, 0], ['custom', 'Custom', 5, 0, 0, 3, 0.30]];
const CRAFTS = [['candle', '🕯️ Candles & wax melts'], ['crochet', '🧶 Crochet & knitting'], ['bake', '🧁 Baking & treats'], ['soap', '🧼 Soap & skincare'], ['jewelry', '💍 Jewelry'], ['print', '🖨️ Stickers & prints'], ['sew', '🧵 Sewing'], ['other', '✨ Something else']];
const STARTER = { candle: [['Soy wax', 'base', 32.99, 10, 'lb'], ['Fragrance oil', 'scent', 18.5, 16, 'oz'], ['Cotton wick', 'hard', 9.99, 100, 'each'], ['Amber jar 8 oz', 'pack', 24, 12, 'each'], ['Label', 'label', 12, 60, 'each']],
  crochet: [['Cotton yarn', 'base', 6.49, 1, 'skein'], ['Safety eyes', 'hard', 7.99, 100, 'each'], ['Polyfill stuffing', 'base', 12.99, 32, 'oz'], ['Gift bag', 'pack', 9.99, 50, 'each']],
  bake: [['Flour', 'base', 4.29, 80, 'oz'], ['Butter', 'base', 4.99, 16, 'oz'], ['Sugar', 'base', 3.49, 64, 'oz'], ['Eggs', 'base', 3.99, 12, 'each'], ['Cookie box', 'pack', 19.99, 25, 'each']],
  soap: [['Melt & pour base', 'base', 21.99, 5, 'lb'], ['Essential oil', 'scent', 9.99, 1, 'fl oz'], ['Mica', 'scent', 7.5, 1, 'oz'], ['Shrink wrap', 'pack', 8, 100, 'each']],
  jewelry: [['Sterling wire', 'base', 24, 10, 'ft'], ['Glass beads', 'base', 8.99, 200, 'bead'], ['Clasps', 'hard', 6.5, 50, 'each'], ['Jewelry box', 'pack', 14.99, 24, 'each']],
  print: [['Sticker paper', 'base', 19.99, 50, 'sheet'], ['Ink (per sheet)', 'base', 0.15, 1, 'sheet'], ['Rigid mailer', 'pack', 22, 50, 'each']], sew: [['Cotton fabric', 'base', 12.99, 1, 'yd'], ['Thread', 'base', 3.99, 500, 'yd'], ['Zipper', 'hard', 9.99, 20, 'each']], other: [['Main material', 'base', 10, 1, 'each'], ['Packaging', 'pack', 10, 20, 'each']] };

/* ---------- math ---------- */
const unitCost = m => num(m.qty) ? (num(m.price) * (1 + num(m.extra) / 100)) / num(m.qty) : 0;
const MAT = id => S.mats.find(m => m.id === id);
function costOf(p) { const mats = sum((p.parts || []).map(x => { const m = MAT(x.m); return m ? unitCost(m) * num(x.q) : 0; })) + num(p.otherMat);
  const batch = Math.max(1, num(p.batch) || 1); const matPer = mats / batch; const laborMin = num(p.min) / batch; const labor = laborMin / 60 * num(p.rate ?? S.settings.rate);
  const pack = num(p.pack); const over = S.settings.overMode === 'pct' ? (matPer + pack) * num(S.settings.over) / 100 : num(S.settings.overEach); const shipCost = num(p.shipCost);
  return { mat: matPer, labor, pack, over, ship: shipCost, total: matPer + labor + pack + over, laborMin, all: matPer + labor + pack + over + shipCost }; }
const PLAT = k => { const c = (S.settings.fees || {})[k]; const d = PLATFORMS.find(p => p[0] === k) || PLATFORMS[0]; return c ? [d[0], d[1], ...c] : d; };
function feesFor(price, ship, plat, qty = 1) { const [, , pct, fixed, listing, ppct, pfix] = PLAT(plat); const gross = num(price) + num(ship); return { platform: gross * pct / 100 + fixed + listing, payment: gross * ppct / 100 + pfix, total: gross * pct / 100 + fixed + listing + gross * ppct / 100 + pfix }; }
function profitAt(p, price, plat = p.plat || S.settings.plat) { const c = costOf(p), ship = num(p.shipCharge), f = feesFor(price, ship, plat); const net = num(price) + ship - f.total - c.all; return { net, margin: num(price) ? net / num(price) * 100 : 0, fees: f, cost: c, hourly: c.laborMin ? (net + c.labor) / (c.laborMin / 60) : 0 }; }
function priceForMargin(p, marginPct, plat = p.plat || S.settings.plat) { const c = costOf(p), ship = num(p.shipCharge); const [, , pct, fixed, listing, ppct, pfix] = PLAT(plat); const r = (pct + ppct) / 100, m = marginPct / 100;
  // price*(1 - r - m) = c.all - ship + ship*r + fixed + listing + pfix
  const den = 1 - r - m; if (den <= 0) return 0; return (c.all - ship + ship * r + fixed + listing + pfix) / den; }
const keystone = p => { const c = costOf(p).total; return { wholesale: c * 2, retail: c * 4 }; };
const charm = v => v <= 0 ? 0 : v < 10 ? Math.ceil(v * 2) / 2 - 0.01 : Math.ceil(v) - 0.01;

function defaultState() {
  return { v: 1, onboarded: false, created: Date.now(),
    settings: { name: '', shop: '', theme: 'pink', sound: true, calm: false, bigText: false, lastBackup: 0, lastOpen: '', lastSync: 0, currency: 'USD', weekStart: 1, rate: 20, over: 10, overMode: 'pct', overEach: 0.5, plat: 'etsy', margin: 50, goal: 1500, craft: 'candle', fees: {} },
    mats: [], prods: [] };
}
const newMat = (x = {}) => ({ id: 'm' + uid(), n: '', cat: 'base', price: 0, qty: 1, unit: 'each', extra: 0, sup: '', url: '', stock: '', low: '', ...x });
const newProd = (x = {}) => ({ id: 'p' + uid(), n: '', cat: '', parts: [], otherMat: 0, batch: 1, min: 15, rate: null, pack: 0, shipCost: 0, shipCharge: 0, plat: S.settings.plat, price: 0, comp: '', sold: 0, color: PALETTE[S.prods.length % PALETTE.length], notes: '', ...x });
function seedStarter(craft) { (STARTER[craft] || STARTER.other).forEach(([n, cat, price, qty, unit]) => S.mats.push(newMat({ n, cat, price, qty, unit }))); }
function seedDemo() {
  S = defaultState(); S.onboarded = true; Object.assign(S.settings, { name: 'Lily', shop: 'Lily & Wick', theme: 'pink', rate: 22, over: 10, plat: 'etsy', margin: 45, goal: 2500, craft: 'candle' });
  seedStarter('candle'); S.mats.push(newMat({ n: 'Wooden wick', cat: 'hard', price: 14.99, qty: 50, unit: 'each' }), newMat({ n: 'Tin 4 oz', cat: 'pack', price: 18, qty: 24, unit: 'each' }), newMat({ n: 'Gift box', cat: 'pack', price: 21, qty: 30, unit: 'each' }), newMat({ n: 'Dried flowers', cat: 'scent', price: 12.99, qty: 3, unit: 'oz' }));
  Object.assign(S.mats[0], { stock: 22, low: 10, sup: 'CandleScience' }); Object.assign(S.mats[1], { stock: 9, low: 16, sup: 'CandleScience' }); Object.assign(S.mats[3], { stock: 30, low: 12 });
  const M = n => S.mats.find(m => m.n === n).id;
  S.prods.push(newProd({ n: 'Lavender Fields 8 oz', cat: 'Candles', parts: [{ m: M('Soy wax'), q: .45 }, { m: M('Fragrance oil'), q: .8 }, { m: M('Cotton wick'), q: 1 }, { m: M('Amber jar 8 oz'), q: 1 }, { m: M('Label'), q: 1 }], min: 12, pack: .6, shipCost: 5.2, shipCharge: 4.99, price: 24, comp: '22 – 28', sold: 34, color: '#a78bfa' }),
    newProd({ n: 'Crackling Cedar 8 oz', cat: 'Candles', parts: [{ m: M('Soy wax'), q: .45 }, { m: M('Fragrance oil'), q: .8 }, { m: M('Wooden wick'), q: 1 }, { m: M('Amber jar 8 oz'), q: 1 }, { m: M('Label'), q: 1 }], min: 14, pack: .6, shipCost: 5.2, shipCharge: 4.99, price: 28, comp: '26 – 34', sold: 21, color: '#fb923c' }),
    newProd({ n: 'Travel Tin 4 oz', cat: 'Candles', parts: [{ m: M('Soy wax'), q: .23 }, { m: M('Fragrance oil'), q: .4 }, { m: M('Cotton wick'), q: 1 }, { m: M('Tin 4 oz'), q: 1 }, { m: M('Label'), q: 1 }], min: 8, pack: .3, shipCost: 4.1, shipCharge: 3.99, price: 9, comp: '10 – 14', sold: 58, color: '#60a5fa' }),
    newProd({ n: 'Wax Melts (6 pack)', cat: 'Wax melts', parts: [{ m: M('Soy wax'), q: .5 }, { m: M('Fragrance oil'), q: 1 }, { m: M('Dried flowers'), q: .1 }], batch: 1, min: 6, pack: .9, shipCost: 4.1, shipCharge: 3.99, price: 12, comp: '10 – 14', sold: 40, color: '#f472b6' }),
    newProd({ n: 'Gift Set (3 candles)', cat: 'Gift sets', parts: [{ m: M('Soy wax'), q: 1.35 }, { m: M('Fragrance oil'), q: 2.4 }, { m: M('Cotton wick'), q: 3 }, { m: M('Amber jar 8 oz'), q: 3 }, { m: M('Label'), q: 3 }, { m: M('Gift box'), q: 1 }], min: 40, pack: 1.2, shipCost: 9.8, shipCharge: 7.99, price: 68, comp: '60 – 80', sold: 9, color: '#34d399' }));
}
