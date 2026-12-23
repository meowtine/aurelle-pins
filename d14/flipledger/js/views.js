/* Flip Ledger — helpers, dashboard, inventory, item, sell, fee calculator */
'use strict';
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="16" fill="#5a3426"/><path d="M16 40l10-10 8 7 14-15" fill="none" stroke="#f7e3d6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 22h8v8" fill="none" stroke="#f09a7e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 49h36" stroke="#f7e3d6" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>`;
const IT = id => S.items.find(x => x.id === id), HA = id => S.hauls.find(x => x.id === id);
const sortBy = (a, k, dir = 1) => [...a].sort((x, y) => { const A = typeof k === 'function' ? k(x) : x[k], B = typeof k === 'function' ? k(y) : y[k]; return (A > B ? 1 : A < B ? -1 : 0) * dir; });
const plName = k => PL(k)[0], plColor = k => PL(k)[5] || '#999';
const sold = () => S.items.filter(i => i.status === 'sold' && i.sale);
function profitOf(i) { if (!i.sale) return null; const s = i.sale; const rev = r2(num(s.price) + num(s.ship)); const fees = r2(num(s.fee)); const costs = r2(num(i.cost) + num(s.shipCost) + num(s.other)); const p = r2(rev - fees - costs); return { rev, fees, costs, profit: p, roi: num(i.cost) ? Math.round(p / num(i.cost) * 100) : null, margin: rev ? Math.round(p / rev * 100) : 0 }; }
const ageDays = i => i.ld ? daysBetween(i.ld, today()) : 0;
const daysToSell = i => i.sale && (i.ld || i.bd) ? Math.max(0, daysBetween(i.ld || i.bd, i.sale.d)) : null;
const thumb = (i, s = 46) => i.photo ? `<img class="thumb" data-img="${i.photo}" style="width:${s}px;height:${s}px" alt="">` : `<span class="thumb ph" style="width:${s}px;height:${s}px">${esc((CAT_EMOJI[i.cat] || '📦'))}</span>`;
const CAT_EMOJI = { 'Women’s clothing': '👗', 'Men’s clothing': '👕', Kids: '🧸', Shoes: '👟', 'Bags & accessories': '👜', Jewelry: '💍', 'Home & decor': '🪴', Kitchen: '🍳', 'Toys & games': '🧩', 'Books & media': '📚', Electronics: '🎧', Vintage: '🕰️', Collectibles: '🏆', Beauty: '💄', Other: '📦' };
const stPill = k => `<span class="stg" style="--c:${ST[k][1]}">${ST[k][0]}</span>`;
const platChips = ps => (ps || []).map(k => `<span class="plat" style="--c:${plColor(k)}">${esc(plName(k))}</span>`).join('');
function monthSales(k) { return sold().filter(i => i.sale.d.startsWith(k)); }
function sumP(L, f = 'profit') { return r2(sum(L.map(i => profitOf(i)[f]))); }
const moneySign = v => `<span class="${v < 0 ? 'neg' : 'pos'}">${money(v)}</span>`;
const itemRow = i => { const p = profitOf(i); const age = ageDays(i); return `<a class="lrow linkcard irow2" href="#/item/${i.id}">${thumb(i)}<div class="t"><b>${esc(i.t)}</b><small class="muted">${esc(i.sku)}${i.bin ? ' · bin ' + esc(i.bin) : ''}${i.size ? ' · ' + esc(i.size) : ''} · cost ${money(i.cost)}</small><div class="pchips">${platChips(i.status === 'sold' ? [i.sale.plat] : i.plats)}</div></div>${i.status === 'sold' ? `<div class="cstat"><small class="muted">Profit</small><b>${moneySign(p.profit)}</b></div>${!i.sale.shipped ? '<span class="pill due">to ship</span>' : ''}` : i.status === 'listed' ? `<div class="cstat"><small class="muted">Listed</small><b>${money0(i.lp)}</b></div><span class="pill ${age >= num(S.settings.stale) ? 'due' : ''}">${age}d</span>` : stPill(i.status)}</a>`; };

/* ---------- dashboard ---------- */
route('home', () => {
  const s = S.settings, mk = thisMonth(), M = monthSales(mk), prof = sumP(M), rev = sumP(M, 'rev');
  const exps = r2(sum(S.expenses.filter(e => e.d.startsWith(mk)).map(e => num(e.amt))));
  const listed = S.items.filter(i => i.status === 'listed'), drafts = S.items.filter(i => i.status === 'draft');
  const toShip = sold().filter(i => !i.sale.shipped); const stale = sortBy(listed.filter(i => ageDays(i) >= num(s.stale)), ageDays, -1).slice(0, 5);
  const invCost = r2(sum([...listed, ...drafts].map(i => num(i.cost)))), invList = r2(sum(listed.map(i => num(i.lp))));
  const last30 = sold().filter(i => i.sale.d > shift(today(), -30)).length; const str = pct(last30, last30 + listed.length);
  const dts = sold().map(daysToSell).filter(x => x != null); const avgDays = dts.length ? Math.round(sum(dts) / dts.length) : 0;
  const recent = sortBy(sold(), i => i.sale.d, -1).slice(0, 6);
  const byP = {}; sold().forEach(i => { const k = i.sale.plat; byP[k] = r2((byP[k] || 0) + profitOf(i).profit); }); const best = Object.entries(byP).sort((a, b) => b[1] - a[1])[0];
  return `${pageHead(`${greeting()}, ${esc(s.name || 'flipper')}`, longDate(today()), `<button class="btn" data-act="newHaul">${ic('truck')}Haul</button><button class="btn" data-act="quickSell">${ic('money')}Record a sale</button><button class="btn primary" data-act="newItem">${ic('plus')}Item</button>`)}
  <div class="grid tiles four"><div class="card tile hero"><span class="lbl">${MONTHS[new Date().getMonth()]} profit</span><b>${money0(prof)}</b>${s.goal ? `<div class="pbar" style="margin-top:8px"><i style="width:${clamp(prof / s.goal * 100, 0, 100)}%"></i></div><small class="muted">${pct(prof, s.goal)}% of ${money0(s.goal)} goal</small>` : `<small class="muted">${money0(rev)} in sales</small>`}</div><div class="card tile"><span class="lbl">Items sold</span><b>${M.length}</b><small class="muted">${money0(rev)} sales · ${money0(exps)} expenses</small></div><div class="card tile"><span class="lbl">Sell-through (30 days)</span><b>${str}%</b><small class="muted">avg ${avgDays} days to sell</small></div><div class="card tile"><span class="lbl">Inventory</span><b>${listed.length + drafts.length}</b><small class="muted">${money0(invCost)} cost · ${money0(invList)} listed</small></div></div>
  <div class="grid g2 top-start" style="margin-top:16px"><div class="stack">
    <div class="card"><h3>📦 To ship</h3>${toShip.length ? toShip.map(i => `<div class="lrow">${thumb(i, 38)}<div class="t"><a href="#/item/${i.id}"><b>${esc(i.t)}</b></a><small class="muted">${esc(plName(i.sale.plat))} · sold ${fmtDate(i.sale.d)}${i.bin ? ' · bin ' + esc(i.bin) : ''}</small></div><button class="btn sm primary" data-act="shipIt" data-id="${i.id}">Shipped</button></div>`).join('') : emptyMsg('Nothing to ship. 🎉')}</div>
    <div class="card"><h3>💸 Recent sales</h3>${recent.length ? recent.map(itemRow).join('') : emptyMsg('Record your first sale.')}</div>
  </div><div class="stack">
    <div class="card"><h3>🐢 Stale listings (${s.stale}+ days)</h3>${stale.length ? stale.map(i => `<div class="lrow">${thumb(i, 38)}<div class="t"><a href="#/item/${i.id}"><b>${esc(i.t)}</b></a><small class="muted">${ageDays(i)} days · ${money(i.lp)} · on ${(i.plats || []).length}/${s.plats.length} of your apps</small></div><button class="btn sm ghost" data-act="dropPrice" data-id="${i.id}">−10%</button></div>`).join('') + '<div class="small muted" style="margin-top:8px">Tip: drop the price, send offers to likers, or cross-list on another app.</div>' : emptyMsg('Nothing has been sitting too long.')}</div>
    <div class="card"><h3>📝 To list (${drafts.length})</h3>${drafts.slice(0, 6).map(i => `<div class="lrow">${thumb(i, 38)}<div class="t"><a href="#/item/${i.id}"><b>${esc(i.t)}</b></a><small class="muted">cost ${money(i.cost)} · ${esc(i.src || '')}</small></div><button class="btn sm" data-act="listIt" data-id="${i.id}">List it</button></div>`).join('') || emptyMsg('All caught up.')}</div>
    ${best ? `<div class="card"><h3>🏆 Best app for you</h3><div class="lrow"><span class="plat big" style="--c:${plColor(best[0])}">${esc(plName(best[0]))}</span><div class="t"><b>${money0(best[1])} profit</b><small class="muted">${sold().filter(i => i.sale.plat === best[0]).length} sales all time</small></div><a class="btn sm ghost" href="#/reports">Reports</a></div></div>` : ''}
  </div></div>`;
});
ACT.shipIt = el => { const i = IT(el.dataset.id); i.sale.shipped = true; i.sale.shipD = today(); save(); toast('Marked shipped ✓'); };
ACT.dropPrice = el => { const i = IT(el.dataset.id); i.lp = r2(num(i.lp) * .9); i.ld = i.ld; i.drops = (i.drops || 0) + 1; save(); toast(`New price ${money(i.lp)}. Update it on your apps too.`); };
ACT.listIt = el => itemForm(IT(el.dataset.id), { listNow: true });

/* ---------- inventory ---------- */
let IQ = { q: '', st: 'active', plat: '', sort: 'new' };
route('items', () => {
  const q = IQ.q.toLowerCase();
  let L = S.items.filter(i => (IQ.st === 'active' ? ['draft', 'listed'].includes(i.status) : !IQ.st || i.status === IQ.st) && (!IQ.plat || (i.status === 'sold' ? i.sale.plat === IQ.plat : (i.plats || []).includes(IQ.plat))) && (!q || [i.t, i.sku, i.brand, i.cat, i.bin, i.size, i.notes].join(' ').toLowerCase().includes(q)));
  const by = { new: [i => i.bd + i.sku, -1], old: [i => i.ld || i.bd, 1], price: [i => num(i.lp), -1], cost: [i => num(i.cost), -1], profit: [i => i.sale ? profitOf(i).profit : -1e9, -1] };
  L = sortBy(L, ...by[IQ.sort]);
  const cnt = k => k === 'active' ? S.items.filter(i => ['draft', 'listed'].includes(i.status)).length : k ? S.items.filter(i => i.status === k).length : S.items.length;
  return `${pageHead('Inventory', `${S.items.length} items · ${money0(sum(S.items.filter(i => i.status !== 'sold').map(i => num(i.cost))))} of stock at cost`, `<button class="btn" data-act="exportItems">${ic('download')}CSV</button><a class="btn" href="#/labels">${ic('print')}Labels</a><button class="btn primary" data-act="newItem">${ic('plus')}Item</button>`)}
  <div class="card"><div class="filters"><input type="search" data-in="iq" data-fid="iq" placeholder="Search title, SKU, brand, bin…" value="${esc(IQ.q)}"><select data-change="isort">${[['new', 'Newest'], ['old', 'Oldest listing'], ['price', 'Highest price'], ['cost', 'Highest cost'], ['profit', 'Best profit']].map(([k, l]) => `<option value="${k}" ${IQ.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  <div class="chips" style="margin-top:10px">${[['active', 'In stock'], ['draft', 'To list'], ['listed', 'Listed'], ['sold', 'Sold'], ['kept', 'Kept / donated'], ['', 'All']].map(([k, l]) => `<button class="chip ${IQ.st === k ? 'on' : ''}" data-act="ist" data-v="${k}">${l} <small>${cnt(k)}</small></button>`).join('')}</div>
  <div class="chips" style="margin-top:8px">${S.settings.plats.map(k => `<button class="chip pchip ${IQ.plat === k ? 'on' : ''}" style="--c:${plColor(k)}" data-act="iplat" data-v="${k}">${esc(plName(k))}</button>`).join('')}</div></div>
  <div class="card" style="margin-top:14px;padding:6px 10px">${L.length ? L.map(itemRow).join('') : emptyMsg(S.items.length ? 'Nothing matches.' : 'Add your first item. Snap a photo, type what you paid, done.')}</div>`;
});
INPUT.iq = el => { IQ.q = el.value; render(); }; CHANGE.isort = el => { IQ.sort = el.value; render(); };
ACT.ist = el => { IQ.st = el.dataset.v; render(); }; ACT.iplat = el => { IQ.plat = IQ.plat === el.dataset.v ? '' : el.dataset.v; render(); };
ACT.exportItems = () => exportCSV(`inventory-${today()}.csv`, [['SKU', 'Title', 'Brand', 'Category', 'Size', 'Condition', 'Source', 'Bought', 'Cost', 'Bin', 'Status', 'Listed on', 'List price', 'Listed date', 'Sold date', 'Sold on', 'Sale price', 'Shipping charged', 'Fees', 'Shipping paid', 'Other costs', 'Profit', 'ROI %'], ...S.items.map(i => { const p = profitOf(i) || {}; const s = i.sale || {}; return [i.sku, i.t, i.brand, i.cat, i.size, i.cond, i.src, i.bd, i.cost, i.bin, ST[i.status][0], (i.plats || []).map(plName).join('; '), i.lp, i.ld, s.d, s.plat ? plName(s.plat) : '', s.price, s.ship, s.fee, s.shipCost, s.other, p.profit ?? '', p.roi ?? '']; })]);
function platPicker(sel) { return `<label class="f">Listed on</label><div class="chips">${S.settings.plats.map(k => `<label class="chip pchip"><input type="checkbox" name="pl_${k}" ${(sel || []).includes(k) ? 'checked' : ''}> ${esc(plName(k))}</label>`).join('')}</div>`; }
function itemForm(i = {}, { listNow } = {}) {
  const isNew = !i.id;
  formModal(isNew ? 'New item' : listNow ? 'List it' : 'Edit item', [
    { name: 't', label: 'Title', value: i.t, required: true, placeholder: 'Levi’s 501 jeans 32x30' },
    { name: 'brand', label: 'Brand', value: i.brand, half: true }, { name: 'size', label: 'Size', value: i.size, half: true },
    { name: 'cat', label: 'Category', type: 'select', options: CATS, value: i.cat || CATS[0], half: true }, { name: 'cond', label: 'Condition', type: 'select', options: CONDS, value: i.cond || 'Good', half: true },
    { name: 'cost', label: 'What you paid', type: 'number', step: '0.01', value: i.cost ?? '', half: true }, { name: 'bd', label: 'Bought on', type: 'date', value: i.bd || today(), half: true },
    { name: 'src', label: 'Where you found it', type: 'select', options: ['', ...SOURCES], value: i.src, half: true }, { name: 'haul', label: 'Part of a haul', type: 'select', options: [['', '—'], ...sortBy(S.hauls, 'd', -1).map(h => [h.id, `${fmtDate(h.d)} · ${h.place}`])], value: i.haul || '', half: true },
    { name: 'bin', label: 'Bin / shelf', value: i.bin, half: true, placeholder: 'A1' }, { name: 'lp', label: 'List price', type: 'number', step: '0.01', value: i.lp || '', half: true },
    { type: 'html', html: platPicker(i.plats || (listNow ? S.settings.plats.slice(0, 2) : [])) },
    { name: 'notes', label: 'Notes', type: 'textarea', rows: 2, value: i.notes, placeholder: 'Measurements, flaws, keywords…' }
  ], d => {
    const o = isNew ? { id: 'i' + uid(), sku: nextSku(), status: 'draft', photo: '' } : i;
    const plats = S.settings.plats.filter(k => d['pl_' + k]);
    Object.assign(o, { t: d.t, brand: d.brand, size: d.size, cat: d.cat, cond: d.cond, cost: num(d.cost), bd: d.bd, src: d.src, haul: d.haul, bin: d.bin, lp: num(d.lp), plats, notes: d.notes });
    if (o.status !== 'sold' && o.status !== 'kept') { const was = o.status; o.status = plats.length && o.lp ? 'listed' : 'draft'; if (o.status === 'listed' && (was !== 'listed' || !o.ld)) o.ld = today(); }
    if (isNew) S.items.push(o); save(false); isNew ? go('/item/' + o.id) : render(); toast(isNew ? `${o.sku} added ✓` : 'Saved ✓');
  }, isNew ? {} : { del: { msg: 'Delete this item?', fn: () => { S.items = S.items.filter(x => x.id !== i.id); save(false); go('/items'); } } });
}
ACT.newItem = () => itemForm(); ACT.editItem = el => itemForm(IT(el.dataset.id));

/* ---------- item page ---------- */
route('item', id => {
  const i = IT(id); if (!i) return emptyMsg('Item not found. <a href="#/items">Back</a>'); const p = profitOf(i), h = HA(i.haul);
  const quotes = S.settings.plats.map(k => { const fee = calcFee(k, i.lp || 0, 0); return [k, fee, r2(num(i.lp) - fee - num(i.cost))]; });
  return `<div class="page-head"><div class="apphead">${thumb(i, 84)}<div class="t"><h1 class="page-title">${esc(i.t)}</h1><div class="sub">${stPill(i.status)} <span class="mono">${esc(i.sku)}</span>${i.bin ? ` · bin <b>${esc(i.bin)}</b>` : ''} · ${esc([i.brand, i.size, i.cond].filter(Boolean).join(' · '))}</div><div class="pchips" style="margin-top:6px">${platChips(i.status === 'sold' ? [i.sale.plat] : i.plats)}</div></div></div>
    <div class="row noprint"><a class="btn" href="#/items">${ic('left')}</a><button class="btn" data-act="itemPhoto" data-id="${i.id}">${ic('camera')}Photo</button><button class="btn" data-act="editItem" data-id="${i.id}">Edit</button>${i.status !== 'sold' ? `<button class="btn" data-act="keepIt" data-id="${i.id}">${i.status === 'kept' ? 'Back in stock' : 'Kept / donated'}</button><button class="btn primary" data-act="sellIt" data-id="${i.id}">${ic('money')}Sold!</button>` : `<button class="btn" data-act="sellIt" data-id="${i.id}">Edit sale</button><button class="btn" data-act="unsell" data-id="${i.id}">Undo sale</button>`}</div></div>
  <div class="grid g2 top-start"><div class="stack">
    ${p ? `<div class="card ledger"><h3>💸 Sale</h3><div class="lrow"><span>Sold on</span><b>${esc(plName(i.sale.plat))} · ${fmtDate(i.sale.d, { month: 'short', day: 'numeric', year: 'numeric' })}</b></div><div class="lrow"><span>Sale price</span><b>${money(i.sale.price)}</b></div>${num(i.sale.ship) ? `<div class="lrow"><span>Shipping the buyer paid</span><b>${money(i.sale.ship)}</b></div>` : ''}<div class="lrow"><span>Platform fees</span><b>−${money(i.sale.fee)}</b></div><div class="lrow"><span>Shipping label</span><b>−${money(i.sale.shipCost)}</b></div>${num(i.sale.other) ? `<div class="lrow"><span>Other costs</span><b>−${money(i.sale.other)}</b></div>` : ''}<div class="lrow"><span>What you paid</span><b>−${money(i.cost)}</b></div><div class="lrow total"><span>Profit</span><b>${moneySign(p.profit)}</b></div><div class="small muted">${p.roi != null ? `ROI ${p.roi}% · ` : ''}margin ${p.margin}% · ${daysToSell(i) ?? '?'} days to sell</div>
      <div class="row" style="margin-top:10px">${i.sale.shipped ? `<span class="pill">shipped ${i.sale.shipD ? fmtDate(i.sale.shipD) : ''}</span>` : `<button class="btn sm primary" data-act="shipIt" data-id="${i.id}">Mark shipped</button>`}<input type="text" placeholder="Tracking number" data-in="track" data-id="${i.id}" data-fid="tr" value="${esc(i.sale.track || '')}" style="flex:1;min-width:140px"></div></div>` :
    `<div class="card"><h3>🧮 What you’d keep at ${money(i.lp || 0)}</h3>${i.lp ? quotes.map(([k, fee, net]) => `<div class="lrow"><span class="plat" style="--c:${plColor(k)}">${esc(plName(k))}</span><div class="t"><small class="muted">fees ${money(fee)}</small></div><b>${moneySign(net)}</b></div>`).join('') + '<div class="small muted">Before shipping. Edit fee rates in Settings.</div>' : emptyMsg('Add a list price to compare apps.')}</div>`}
    <div class="card"><h3>🗒️ Notes</h3><textarea rows="4" data-in="inotes" data-id="${i.id}" data-fid="in" placeholder="Measurements, flaws, keywords, offers received…">${esc(i.notes || '')}</textarea></div>
  </div><div class="stack">
    <div class="card ledger"><h3>🧾 Details</h3><div class="lrow"><span>Paid</span><b>${money(i.cost)}</b></div><div class="lrow"><span>Found at</span><b>${esc(i.src || '—')}</b></div><div class="lrow"><span>Bought</span><b>${i.bd ? fmtDate(i.bd, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</b></div>${h ? `<div class="lrow"><span>Haul</span><a href="#/hauls"><b>${esc(h.place)}</b></a></div>` : ''}<div class="lrow"><span>Category</span><b>${esc(i.cat)}</b></div>${i.status === 'listed' ? `<div class="lrow"><span>Listed</span><b>${money(i.lp)} · ${ageDays(i)} days ago${i.drops ? ` · ${i.drops} price drop${i.drops > 1 ? 's' : ''}` : ''}</b></div>` : ''}</div>
    ${i.photo ? `<div class="card"><img class="bigphoto" data-img="${i.photo}" alt=""></div>` : ''}
    <div class="card"><h3>📋 Copy listing text</h3><textarea rows="5" id="ltxt" readonly>${esc(listingText(i))}</textarea><button class="btn sm" style="margin-top:8px" data-act="copyListing" data-id="${i.id}">Copy</button></div>
  </div></div>`;
});
function listingText(i) { return `${i.t}\n\n${[i.brand && 'Brand: ' + i.brand, i.size && 'Size: ' + i.size, i.cond && 'Condition: ' + i.cond, i.cat && 'Category: ' + i.cat].filter(Boolean).join('\n')}${i.notes ? '\n\n' + i.notes : ''}\n\nShips fast from a smoke-free home. ${i.sku}`; }
ACT.copyListing = async el => { try { await navigator.clipboard.writeText(listingText(IT(el.dataset.id))); toast('Listing text copied ✓'); } catch { $('#ltxt').select(); document.execCommand('copy'); toast('Copied'); } };
INPUT.inotes = el => { IT(el.dataset.id).notes = el.value; save(false); };
INPUT.track = el => { IT(el.dataset.id).sale.track = el.value; save(false); };
ACT.itemPhoto = el => pickFile('image/*', async f => { const i = IT(el.dataset.id); i.photo = await putImg(await fileToImage(f, 1000, .82)); save(); toast('Photo saved ✓'); });
ACT.keepIt = el => { const i = IT(el.dataset.id); i.status = i.status === 'kept' ? (i.plats.length && i.lp ? 'listed' : 'draft') : 'kept'; save(); };
ACT.unsell = async el => { if (!await confirmBox('Undo this sale? The item goes back to Listed.', 'Undo')) return; const i = IT(el.dataset.id); delete i.sale; i.status = i.plats.length ? 'listed' : 'draft'; save(); };
function sellForm(i, preset = {}) {
  const s0 = i.sale || {}; const plat = s0.plat || preset.plat || (i.plats || [])[0] || S.settings.plats[0];
  const m = formModal(`Sold! · ${i.t}`, [
    { name: 'plat', label: 'Sold on', type: 'select', options: S.settings.plats.concat(Object.keys(PLATFORMS).filter(k => !S.settings.plats.includes(k))).map(k => [k, plName(k)]), value: plat, half: true }, { name: 'd', label: 'Sold on (date)', type: 'date', value: s0.d || today(), half: true },
    { name: 'price', label: 'Sale price', type: 'number', step: '0.01', value: s0.price ?? i.lp ?? '', half: true }, { name: 'ship', label: 'Shipping the buyer paid', type: 'number', step: '0.01', value: s0.ship ?? '', half: true },
    { name: 'fee', label: 'Platform fees', type: 'number', step: '0.01', value: s0.fee ?? '', hint: 'auto', half: true }, { name: 'shipCost', label: 'Shipping label you paid', type: 'number', step: '0.01', value: s0.shipCost ?? '', half: true },
    { name: 'other', label: 'Other costs (promo, bundle discount)', type: 'number', step: '0.01', value: s0.other ?? '' }, { name: 'shipped', label: 'Already shipped', type: 'checkbox', value: s0.shipped || false }
  ], d => { const fee = d.fee === '' ? calcFee(d.plat, d.price, d.ship) : num(d.fee); i.sale = { ...s0, plat: d.plat, d: d.d, price: num(d.price), ship: num(d.ship), fee, shipCost: num(d.shipCost), other: num(d.other), shipped: d.shipped, shipD: d.shipped ? (s0.shipD || today()) : '' }; const first = i.status !== 'sold'; i.status = 'sold'; save(); if (first) { confetti(); toast(`Sold ✓ Profit ${money(profitOf(i).profit)}`); } }, { extra: '<div class="itotal" id="sellprev"></div>' });
  const f = $('form', m); const upd = () => { const d = formData(f); const fee = d.fee === '' ? calcFee(d.plat, d.price, d.ship) : num(d.fee); const pr = r2(num(d.price) + num(d.ship) - fee - num(d.shipCost) - num(d.other) - num(i.cost)); $('#sellprev', m).innerHTML = `Fees ${money(fee)} · cost ${money(i.cost)} · <b>Profit ${money(pr)}</b>`; $('[name=fee]', f).placeholder = money(calcFee(d.plat, d.price, d.ship)); };
  f.addEventListener('input', upd); f.addEventListener('change', upd); upd();
}
ACT.sellIt = el => sellForm(IT(el.dataset.id));
ACT.quickSell = () => { const L = sortBy(S.items.filter(i => i.status === 'listed' || i.status === 'draft'), 't'); if (!L.length) return toast('Add an item first');
  const m = modal(`<h2>Which item sold?</h2><input type="search" id="qsq" placeholder="Search…" style="width:100%"><div id="qsl" style="max-height:52vh;overflow:auto;margin-top:8px">${L.map(i => `<button class="lrow qsr" data-id="${i.id}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left;cursor:pointer;font:inherit;color:inherit">${thumb(i, 34)}<div class="t"><b>${esc(i.t)}</b><small class="muted">${esc(i.sku)} · ${money(i.lp)}</small></div></button>`).join('')}</div>`);
  $('#qsq', m).addEventListener('input', e => { const q = e.target.value.toLowerCase(); $$('.qsr', m).forEach(b => b.style.display = b.textContent.toLowerCase().includes(q) ? '' : 'none'); });
  m.addEventListener('click', e => { const b = e.target.closest('.qsr'); if (b) sellForm(IT(b.dataset.id)); }); };

/* ---------- fee calculator ---------- */
let FC = { price: 40, ship: 0, label: 8, cost: 5 };
route('fees', () => { const rows = Object.keys(S.settings.fees).filter(k => k !== 'other').map(k => { const fee = calcFee(k, FC.price, FC.ship); const net = r2(num(FC.price) + num(FC.ship) - fee - num(FC.label) - num(FC.cost)); return [k, fee, net]; }).sort((a, b) => b[2] - a[2]); const top = rows[0][2];
  return `${pageHead('Fee calculator', 'What you actually keep on each app. Rates are editable in Settings.')}<div class="card"><div class="fcgrid">${[['price', 'Sale price'], ['ship', 'Shipping buyer pays'], ['label', 'Your shipping label'], ['cost', 'What you paid']].map(([k, l]) => `<div><label class="f">${l}</label><input type="number" step="0.01" inputmode="decimal" data-in="fc" data-k="${k}" data-fid="fc${k}" value="${FC[k]}"></div>`).join('')}</div></div>
  <div class="card" style="margin-top:14px"><table class="tbl"><thead><tr><th>App</th><th class="num">Fees</th><th class="num">Fee %</th><th class="num">You keep</th><th></th></tr></thead><tbody>${rows.map(([k, fee, net]) => `<tr><td><span class="plat" style="--c:${plColor(k)}">${esc(plName(k))}</span></td><td class="num">${money(fee)}</td><td class="num">${num(FC.price) ? Math.round(fee / (num(FC.price) + num(FC.ship)) * 100) : 0}%</td><td class="num"><b>${moneySign(net)}</b></td><td style="width:30%"><div class="pbar"><i style="width:${top > 0 ? clamp(net / top * 100, 0, 100) : 0}%"></i></div></td></tr>`).join('')}</tbody></table><div class="small muted" style="margin-top:10px">Fee rates are estimates and change often. Check each app’s current seller fees and update them in Settings → Platform fees.</div></div>`; });
INPUT.fc = el => { FC[el.dataset.k] = el.value; render(); };
