/* She Means Business — 2027 life + business planner. Variant layer on top of the planner engine:
   CEO dashboard, business income/expense + profit + tax set-aside, orders & clients pipeline, content calendar,
   launch planner, quarterly goals + weekly CEO review. Life side (habits, budget, meals...) comes from the engine. */
'use strict';
APP.tagline = 'life + business planner';
window.V_NAV = [
  ['Business', [['today', '💼', 'CEO dashboard'], ['money', '💰', 'Income & expenses'], ['orders', '📦', 'Orders & clients'], ['content', '📱', 'Content calendar'], ['launch', '🚀', 'Launch planner'], ['ceo', '📈', 'Quarterly goals']]],
  ['Life', [['week', '🗒️', 'Week'], ['month', '📆', 'Month'], ['year', '🗓️', 'Year'], ['tasks', '☑️', 'Tasks'], ['habits', '🔁', 'Habits'], ['goals', '🎯', 'Life goals'], ['budget', '💸', 'Home budget', 'budget'], ['meals', '🍲', 'Meals', 'meals'], ['fitness', '💪', 'Fitness', 'fitness'], ['journal', '✍️', 'Journal', 'journal'], ['vision', '🖼️', 'Vision board', 'vision']]],
  ['More', [['inbox', '🧠', 'Brain dump'], ['projects', '📁', 'Projects', 'projects'], ['travel', '✈️', 'Travel', 'travel'], ['wishes', '⭐', 'Wishes', 'wishes'], ['dates', '🎂', 'Important dates'], ['notes', '🗒️', 'Notes', 'notes']]],
  ['', [['search', '🔍', 'Search'], ['help', '💡', 'Guide'], ['settings', '⚙️', 'Settings']]]
];
window.V_BOTTOM = [['today', '💼', 'CEO'], ['orders', '📦', 'Orders'], ['money', '💰', 'Money'], ['week', '🗒️', 'Week']];
window.V_MODS = [['budget', 'Home budget'], ['meals', 'Meals'], ['fitness', 'Fitness'], ['journal', 'Journal'], ['vision', 'Vision board'], ['projects', 'Projects'], ['travel', 'Travel'], ['wishes', 'Wishes'], ['notes', 'Notes']];
window.V_BRAND = () => `<div class="brand"><div class="logo sm-logo">S</div><div><b>She Means Business</b><small>life + business planner</small></div></div>`;

const SM_INC = ['Product sales', 'Services', 'Digital products', 'Affiliate', 'Sponsorship', 'Other income'];
const SM_EXP = ['Supplies', 'Packaging', 'Shipping', 'Platform fees', 'Software', 'Ads', 'Education', 'Equipment', 'Contractors', 'Other'];
const SM_STAGES = [['inquiry', '💬 Inquiry'], ['booked', '📝 Booked'], ['progress', '🛠️ In progress'], ['delivered', '📦 Delivered'], ['done', '✅ Done']];
const SM_PLAT = [['ig', 'Instagram', '#f3b6c8'], ['tt', 'TikTok', '#c9c2f0'], ['pin', 'Pinterest', '#f5c2b0'], ['yt', 'YouTube', '#f4a9a0'], ['blog', 'Blog', '#bfdcc8'], ['email', 'Email', '#f3dfa6'], ['fb', 'Facebook', '#b8cdee']];
const SM_PST = [['idea', 'Idea'], ['draft', 'Draft'], ['scheduled', 'Scheduled'], ['posted', 'Posted']];
const SM_LAUNCH = ['Name + price the offer', 'Write the sales page / listing', 'Photos or mockups ready', 'Build the email sequence', 'Teaser posts (1 week before)', 'Tell your email list', 'Launch day posts + stories', 'Follow-up email (day 3)', 'Last call', 'Debrief: what worked?'];

const _smBaseState = defaultState;
defaultState = function () {
  const s = _smBaseState();
  s.settings.theme = 'blush';
  s.biz = { name: '', goal: 5000, tax: 25, tx: [], orders: [], posts: [], launches: [], q: { Q1: [], Q2: [], Q3: [], Q4: [] }, reviews: {} };
  return s;
};
const smPlat = k => SM_PLAT.find(p => p[0] === k) || SM_PLAT[0];
const smMonthTx = key => S.biz.tx.filter(x => x.date && x.date.startsWith(key));
const smSum = (L, type) => sum(L.filter(x => x.type === type).map(x => x.amount));
const smQ = d => 'Q' + (Math.floor(parse(d).getMonth() / 3) + 1);
const smK = v => Math.abs(v) >= 10000 ? money(Math.round(v / 100) * 100).replace(/\.00$/, '') : money(v);

/* ---------- income & expenses ---------- */
route('money', (key) => {
  key = key || ym(new Date()); const L = smMonthTx(key).sort((a, b) => b.date.localeCompare(a.date));
  const inc = smSum(L, 'in'), exp = smSum(L, 'out'), prof = inc - exp; const tax = Math.max(0, prof) * S.biz.tax / 100;
  const y = key.slice(0, 4); const months = [...Array(12)].map((_, i) => ym(addMonths(parse(key + '-01'), i - 11)));
  const mi = months.map(m => smSum(smMonthTx(m), 'in')), me = months.map(m => smSum(smMonthTx(m), 'out')); const mx = Math.max(1, ...mi, ...me);
  const cats = {}; L.filter(x => x.type === 'out').forEach(x => cats[x.cat] = (cats[x.cat] || 0) + x.amount);
  const srcs = {}; L.filter(x => x.type === 'in').forEach(x => srcs[x.cat] = (srcs[x.cat] || 0) + x.amount);
  const prev = ym(addMonths(parse(key + '-01'), -1)), next = ym(addMonths(parse(key + '-01'), 1));
  const yi = sum(mi), ye = sum(me);
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Income & expenses</span></div><div class="sub">Your business money, separate from home. Know your profit and what to set aside for taxes.</div></div>
    <div class="row"><a class="btn" href="#/money/${prev}" aria-label="Previous month">‹</a><b>${MONTHS[parse(key + '-01').getMonth()]} ${y}</b><a class="btn" href="#/money/${next}" aria-label="Next month">›</a><button class="btn primary" data-act="smTxNew" data-t="in">＋ Income</button><button class="btn" data-act="smTxNew" data-t="out">＋ Expense</button></div></div>
  <div class="sm-stats"><div class="card"><span>Revenue</span><b>${money(inc)}</b><div class="progress"><i style="width:${Math.min(100, Math.round(inc / (S.biz.goal || 1) * 100))}%"></i></div><small>${Math.round(inc / (S.biz.goal || 1) * 100)}% of ${money(S.biz.goal)} goal</small></div>
    <div class="card"><span>Expenses</span><b>${money(exp)}</b><small>${L.filter(x => x.type === 'out').length} entries</small></div>
    <div class="card sm-profit ${prof < 0 ? 'neg' : ''}"><span>Profit</span><b>${money(prof)}</b><small>${inc ? Math.round(prof / inc * 100) : 0}% margin</small></div>
    <div class="card"><span>Set aside for tax</span><b>${money(tax)}</b><small>${S.biz.tax}% of profit · <a href="#" data-act="smSettings">change</a></small></div></div>
  <div class="grid g2" style="margin-top:16px"><div class="card"><h3>Last 12 months <span class="muted small">${money(yi)} in · ${money(ye)} out · ${money(yi - ye)} profit</span></h3>
    <div class="sm-chart">${months.map((m, i) => `<a href="#/money/${m}" class="${m === key ? 'on' : ''}" title="${MONTHS[parse(m + '-01').getMonth()]}: ${money(mi[i])} / ${money(me[i])}"><i class="in" style="height:${Math.round(mi[i] / mx * 100)}%"></i><i class="out" style="height:${Math.round(me[i] / mx * 100)}%"></i><span>${MONTHS[parse(m + '-01').getMonth()][0]}</span></a>`).join('')}</div>
    <div class="row small muted" style="gap:14px;margin-top:6px"><span><i class="sm-key in"></i> income</span><span><i class="sm-key out"></i> expenses</span></div></div>
  <div class="card"><h3>Where it comes from & goes</h3>${Object.keys(srcs).length || Object.keys(cats).length ? `${Object.entries(srcs).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="bar"><span class="lab">💚 ${esc(c)}</span><span class="tr"><i style="width:${Math.round(v / (inc || 1) * 100)}%"></i></span><b class="small">${money(v)}</b></div>`).join('')}
    ${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="bar sm-out"><span class="lab">🧾 ${esc(c)}</span><span class="tr"><i style="width:${Math.round(v / (exp || 1) * 100)}%"></i></span><b class="small">${money(v)}</b></div>`).join('')}` : emptyMsg('Add income and expenses to see your breakdown.')}</div></div>
  <div class="card" style="margin-top:16px"><h3>Entries <button class="btn sm" data-act="smCSV" data-k="${key}">Export CSV</button></h3>
    ${L.length ? `<div class="tblwrap"><table class="tbl sm-tbl"><tr><th>Date</th><th>What</th><th>Category</th><th style="text-align:right">Amount</th></tr>${L.map(x => `<tr data-act="smTxEdit" data-id="${x.id}" style="cursor:pointer"><td>${fmtDate(x.date)}</td><td>${esc(x.desc)}</td><td><span class="pill">${esc(x.cat)}</span></td><td class="${x.type === 'in' ? 'pos' : 'neg'}" style="text-align:right">${x.type === 'in' ? '+' : '−'}${money(x.amount)}</td></tr>`).join('')}</table></div>` : emptyMsg('No entries this month.')}</div>`;
});
function smTxForm(x = {}, type = 'in') {
  const isNew = !x.id; type = x.type || type;
  formModal(isNew ? (type === 'in' ? 'Add income' : 'Add expense') : 'Edit entry', [
    { name: 'desc', label: 'What', value: x.desc, placeholder: type === 'in' ? 'e.g. Order #1043' : 'e.g. Shipping labels' },
    { name: 'amount', label: 'Amount', type: 'number', step: '0.01', min: 0, value: x.amount },
    { name: 'date', label: 'Date', type: 'date', value: x.date || today() },
    { name: 'cat', label: 'Category', type: 'select', value: x.cat, options: type === 'in' ? SM_INC : SM_EXP },
    { name: 'note', label: 'Note', value: x.note }
  ], v => { if (!v.desc || !(Number(v.amount) > 0)) { toast('Add what it was and the amount'); return false; } v.amount = Number(v.amount); if (isNew) S.biz.tx.push({ id: uid(), type, ...v }); else Object.assign(x, v); save(); },
  { del: isNew ? null : () => { S.biz.tx = S.biz.tx.filter(y => y !== x); save(); } });
}
Object.assign(ACT, {
  smTxNew: el => smTxForm({}, el.dataset.t), smTxEdit: el => smTxForm(S.biz.tx.find(x => x.id === el.dataset.id)),
  smCSV: el => exportCSV(`business-${el.dataset.k}.csv`, [['Date', 'Type', 'Description', 'Category', 'Amount', 'Note'], ...smMonthTx(el.dataset.k).map(x => [x.date, x.type === 'in' ? 'Income' : 'Expense', x.desc, x.cat, x.amount, x.note || ''])]),
  smSettings: () => formModal('Business settings', [{ name: 'name', label: 'Business name', value: S.biz.name }, { name: 'goal', label: 'Monthly revenue goal', type: 'number', min: 0, value: S.biz.goal }, { name: 'tax', label: 'Set aside for tax (% of profit)', type: 'number', min: 0, value: S.biz.tax }],
    v => { S.biz.name = v.name; S.biz.goal = Number(v.goal) || 0; S.biz.tax = Number(v.tax) || 0; save(); })
});

/* ---------- orders & clients ---------- */
route('orders', (view = 'board') => {
  const O = S.biz.orders; const open = O.filter(o => o.stage !== 'done'); const unpaid = O.filter(o => !o.paid && o.stage !== 'inquiry');
  const due = open.filter(o => o.due).sort((a, b) => a.due.localeCompare(b.due));
  const clients = {}; O.forEach(o => { const c = clients[o.client] = clients[o.client] || { n: 0, v: 0, last: '' }; c.n++; c.v += Number(o.value) || 0; if ((o.due || '') > c.last) c.last = o.due || ''; });
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Orders & clients</span></div><div class="sub">Every order or project from first message to paid. Move cards along as you work.</div></div>
    <div class="row"><div class="tabs"><a class="${view === 'board' ? 'active' : ''}" href="#/orders/board">Board</a><a class="${view === 'clients' ? 'active' : ''}" href="#/orders/clients">Clients</a></div><button class="btn primary" data-act="smOrderNew">＋ New order</button></div></div>
  <div class="sm-stats"><div class="card"><span>Open orders</span><b>${open.length}</b><small>${money(sum(open.map(o => o.value)))} in progress</small></div><div class="card"><span>Waiting for payment</span><b>${unpaid.length}</b><small>${money(sum(unpaid.map(o => o.value)))}</small></div>
    <div class="card"><span>Next deadline</span><b style="font-size:20px">${due[0] ? fmtDate(due[0].due) : '—'}</b><small>${due[0] ? esc(due[0].client) + ' · ' + esc(due[0].item) : 'nothing due'}</small></div><div class="card"><span>Clients</span><b>${Object.keys(clients).length}</b><small>${O.filter(o => o.stage === 'done').length} orders done</small></div></div>
  ${view === 'clients' ? `<div class="card" style="margin-top:16px">${Object.keys(clients).length ? `<div class="tblwrap"><table class="tbl"><tr><th>Client</th><th>Orders</th><th>Total</th><th>Latest due</th></tr>${Object.entries(clients).sort((a, b) => b[1].v - a[1].v).map(([c, v]) => `<tr><td><b>${esc(c)}</b></td><td>${v.n}</td><td>${money(v.v)}</td><td>${v.last ? fmtDate(v.last) : '—'}</td></tr>`).join('')}</table></div>` : emptyMsg('Clients appear here when you add orders.')}</div>`
  : `<div class="sm-board">${SM_STAGES.map(([k, l], si) => { const L = O.filter(o => o.stage === k).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')); return `<div class="sm-col" data-stage="${k}"><div class="sm-colh"><b>${l}</b><span class="tag">${L.length}</span></div>
    ${L.map(o => `<div class="sm-card ${o.due && o.due < today() && k !== 'done' ? 'late' : ''}"><div data-act="smOrderEdit" data-id="${o.id}" style="cursor:pointer"><b>${esc(o.client)}</b><div class="small">${esc(o.item)}</div>
      <div class="meta">${o.value ? `<span>${money(o.value)}</span>` : ''}${o.due ? `<span>📅 ${fmtDate(o.due)}</span>` : ''}<span class="sm-paid ${o.paid ? 'yes' : ''}">${o.paid ? 'paid' : 'unpaid'}</span></div></div>
      <div class="row sm-move">${si > 0 ? `<button class="iconbtn" data-act="smMove" data-id="${o.id}" data-d="-1" aria-label="Move back">←</button>` : '<span></span>'}${!o.paid ? `<button class="btn sm" data-act="smPaid" data-id="${o.id}">Mark paid</button>` : ''}${si < SM_STAGES.length - 1 ? `<button class="iconbtn" data-act="smMove" data-id="${o.id}" data-d="1" aria-label="Move forward">→</button>` : '<span></span>'}</div></div>`).join('') || `<div class="empty small">Nothing here</div>`}</div>`; }).join('')}</div>`}`;
});
function smOrderForm(o = {}) {
  const isNew = !o.id;
  formModal(isNew ? 'New order' : 'Edit order', [
    { name: 'client', label: 'Client / customer', value: o.client, placeholder: 'e.g. Hannah R.' },
    { name: 'item', label: 'Order or project', value: o.item, placeholder: 'e.g. Custom wedding sign' },
    { name: 'value', label: 'Value', type: 'number', step: '0.01', min: 0, value: o.value },
    { name: 'due', label: 'Due date', type: 'date', value: o.due },
    { name: 'stage', label: 'Stage', type: 'select', value: o.stage || 'inquiry', options: SM_STAGES },
    { name: 'contact', label: 'Email / phone / handle', value: o.contact },
    { name: 'notes', label: 'Notes', type: 'textarea', value: o.notes }
  ], v => { if (!v.client) { toast('Add a client name'); return false; } v.value = Number(v.value) || 0; if (isNew) S.biz.orders.push({ id: uid(), paid: false, created: today(), ...v }); else Object.assign(o, v); save(); },
  { del: isNew ? null : () => { S.biz.orders = S.biz.orders.filter(x => x !== o); save(); } });
}
Object.assign(ACT, {
  smOrderNew: () => smOrderForm(), smOrderEdit: el => smOrderForm(S.biz.orders.find(x => x.id === el.dataset.id)),
  smMove: el => { const o = S.biz.orders.find(x => x.id === el.dataset.id); if (!o) return; const i = SM_STAGES.findIndex(s => s[0] === o.stage) + Number(el.dataset.d); o.stage = SM_STAGES[clamp(i, 0, SM_STAGES.length - 1)][0]; save(); },
  smPaid: el => { const o = S.biz.orders.find(x => x.id === el.dataset.id); if (!o) return; o.paid = true; if (o.value) S.biz.tx.push({ id: uid(), type: 'in', desc: `${o.client}: ${o.item}`, amount: Number(o.value), date: today(), cat: 'Product sales', orderId: o.id }); save(); toast('Paid! Added to income 💰'); }
});

/* ---------- content calendar ---------- */
route('content', (key) => {
  key = key || ym(new Date()); const first = parse(key + '-01'); const y = first.getFullYear(), m = first.getMonth();
  const lead = (first.getDay() - S.settings.weekStart + 7) % 7; const dim = new Date(y, m + 1, 0).getDate();
  const P = S.biz.posts; const inM = P.filter(p => p.date && p.date.startsWith(key)); const ideas = P.filter(p => !p.date);
  const cells = [...Array(lead)].map(() => '<div class="sm-cc out"></div>').join('') + [...Array(dim)].map((_, i) => { const d = ymd(new Date(y, m, i + 1)); const L = inM.filter(p => p.date === d);
    return `<div class="sm-cc ${d === today() ? 'td' : ''}" data-act="smPostNew" data-date="${d}"><span class="n">${i + 1}</span>${L.map(p => `<div class="sm-post ${p.status}" style="--c:${smPlat(p.plat)[2]}" data-act="smPostEdit" data-id="${p.id}">${smPlat(p.plat)[1].slice(0, 2)} · ${esc(p.title)}</div>`).join('')}</div>`; }).join('');
  const prev = ym(addMonths(first, -1)), next = ym(addMonths(first, 1));
  const cnt = s => inM.filter(p => p.status === s).length;
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Content calendar</span></div><div class="sub">Plan posts for every platform. Tap a day to add a post.</div></div>
    <div class="row"><a class="btn" href="#/content/${prev}" aria-label="Previous month">‹</a><b>${MONTHS[m]} ${y}</b><a class="btn" href="#/content/${next}" aria-label="Next month">›</a><button class="btn primary" data-act="smPostNew" data-date="${today()}">＋ Post</button></div></div>
  <div class="row sm-legend">${SM_PST.map(([k, l]) => `<span class="pill sm-st ${k}">${l} · ${cnt(k)}</span>`).join('')}${SM_PLAT.map(p => `<span class="sm-pl" style="--c:${p[2]}">${p[1]}</span>`).join('')}</div>
  <div class="card" style="margin-top:12px"><div class="sm-cal">${dowOrder().map(i => `<div class="dow">${DOW[i]}</div>`).join('')}${cells}</div></div>
  <div class="card" style="margin-top:16px"><h3>💡 Idea bank <span class="tag">${ideas.length}</span></h3>${ideas.map(p => `<div class="check"><span class="sm-pl" style="--c:${smPlat(p.plat)[2]}">${smPlat(p.plat)[1]}</span><div class="t" data-act="smPostEdit" data-id="${p.id}" style="cursor:pointer">${esc(p.title)}</div><button class="iconbtn" data-act="smPostDel" data-id="${p.id}" title="Delete">✕</button></div>`).join('') || emptyMsg('Save post ideas here, then give them a date.')}
    ${quickAdd('New content idea…', 'smIdea')}</div>`;
});
function smPostForm(p = {}, date) {
  const isNew = !p.id;
  formModal(isNew ? 'New post' : 'Edit post', [
    { name: 'title', label: 'Post idea / hook', value: p.title, placeholder: 'e.g. Behind the scenes: packing orders' },
    { name: 'plat', label: 'Platform', type: 'select', value: p.plat || 'ig', options: SM_PLAT.map(x => [x[0], x[1]]) },
    { name: 'date', label: 'Date (empty = idea bank)', type: 'date', value: p.date ?? date ?? '' },
    { name: 'status', label: 'Status', type: 'select', value: p.status || 'idea', options: SM_PST },
    { name: 'caption', label: 'Caption / notes', type: 'textarea', value: p.caption },
    { name: 'tags', label: 'Hashtags', value: p.tags }
  ], v => { if (!v.title) { toast('Add a post idea'); return false; } if (isNew) S.biz.posts.push({ id: uid(), ...v }); else Object.assign(p, v); save(); },
  { del: isNew ? null : () => { S.biz.posts = S.biz.posts.filter(x => x !== p); save(); } });
}
FORMS.smIdea = (f, q) => S.biz.posts.push({ id: uid(), title: q, plat: 'ig', date: '', status: 'idea' });
Object.assign(ACT, {
  smPostNew: (el, e) => { if (e && e.target.closest('.sm-post')) return; smPostForm({}, el.dataset.date); },
  smPostEdit: (el, e) => { e && e.stopPropagation(); smPostForm(S.biz.posts.find(x => x.id === el.dataset.id)); },
  smPostDel: el => { S.biz.posts = S.biz.posts.filter(x => x.id !== el.dataset.id); save(); }
});

/* ---------- launch planner ---------- */
route('launch', (id) => {
  const L = S.biz.launches.slice().sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
  const cur = L.find(x => x.id === id) || L.find(x => x.date >= today()) || L[0];
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Launch planner</span></div><div class="sub">Plan a new product, offer or collection with a countdown and a ready-made checklist.</div></div>
    <div class="row"><button class="btn primary" data-act="smLaunchNew">＋ New launch</button></div></div>
  ${L.length ? `<div class="row sm-ltabs">${L.map(x => `<a class="btn sm ${cur && x.id === cur.id ? 'primary' : ''}" href="#/launch/${x.id}">🚀 ${esc(x.name)}</a>`).join('')}</div>` : ''}
  ${cur ? (() => { const done = cur.steps.filter(s => s.done).length; const pct = cur.steps.length ? Math.round(done / cur.steps.length * 100) : 0; const n = cur.date ? daysBetween(today(), cur.date) : null;
    return `<div class="grid g3" style="margin-top:12px"><div class="card sm-count"><div class="small muted">${esc(cur.name)}</div><div class="sm-big">${n === null ? '—' : n > 0 ? n : n === 0 ? '🎉' : '✓'}</div><div>${n === null ? 'no date yet' : n > 0 ? 'days to launch' : n === 0 ? 'Launch day!' : 'launched ' + fmtDate(cur.date)}</div>
      <div class="small muted" style="margin-top:8px">${cur.date ? fmtLong(cur.date) : ''}${cur.price ? ' · ' + money(cur.price) : ''}</div><button class="btn sm" style="margin-top:10px" data-act="smLaunchEdit" data-id="${cur.id}">Edit launch</button></div>
    <div class="card" style="grid-column:span 2"><h3>Checklist <span class="tag">${done}/${cur.steps.length}</span></h3><div class="progress"><i style="width:${pct}%"></i></div>
      <div style="margin-top:8px">${cur.steps.map(s => `<div class="check ${s.done ? 'done' : ''}"><input type="checkbox" ${s.done ? 'checked' : ''} data-act="smLStep" data-l="${cur.id}" data-s="${s.id}" aria-label="Done"><div class="t">${esc(s.text)}</div><button class="iconbtn" data-act="smLStepDel" data-l="${cur.id}" data-s="${s.id}" title="Delete">✕</button></div>`).join('')}</div>
      ${quickAdd('Add a step…', 'smLStepAdd', `data-l="${cur.id}"`)}
      <label class="f">Goal & notes</label><textarea rows="2" data-in="smLNote" data-l="${cur.id}" data-fid="lnote" placeholder="e.g. 50 sales in launch week">${esc(cur.notes || '')}</textarea></div></div>`; })() : `<div class="card">${emptyMsg('No launches yet. Add one and get a 10-step checklist to start.')}</div>`}`;
});
function smLaunchForm(x = {}) {
  const isNew = !x.id;
  formModal(isNew ? 'New launch' : 'Edit launch', [{ name: 'name', label: 'What are you launching?', value: x.name, placeholder: 'e.g. Spring candle collection' }, { name: 'date', label: 'Launch date', type: 'date', value: x.date }, { name: 'price', label: 'Price', type: 'number', step: '0.01', min: 0, value: x.price }],
    v => { if (!v.name) return false; v.price = Number(v.price) || 0; if (isNew) { const id = uid(); S.biz.launches.push({ id, ...v, notes: '', steps: SM_LAUNCH.map(text => ({ id: uid(), text, done: false })) }); save(false); go('/launch/' + id); } else { Object.assign(x, v); save(); } },
    { del: isNew ? null : () => { S.biz.launches = S.biz.launches.filter(y => y !== x); save(false); go('/launch'); } });
}
const smL = id => S.biz.launches.find(x => x.id === id);
FORMS.smLStepAdd = (f, q) => { const l = smL(f.dataset.l); l && l.steps.push({ id: uid(), text: q, done: false }); };
INPUT.smLNote = el => { const l = smL(el.dataset.l); if (l) { l.notes = el.value; save(false); } };
Object.assign(ACT, {
  smLaunchNew: () => smLaunchForm(), smLaunchEdit: el => smLaunchForm(smL(el.dataset.id)),
  smLStep: el => { const s = smL(el.dataset.l).steps.find(x => x.id === el.dataset.s); s.done = !s.done; save(); },
  smLStepDel: el => { const l = smL(el.dataset.l); l.steps = l.steps.filter(x => x.id !== el.dataset.s); save(); }
});

/* ---------- quarterly goals + CEO review ---------- */
route('ceo', (q) => {
  q = q || smQ(today()); const G = S.biz.q[q] = S.biz.q[q] || [];
  const ws = ymd(weekDays(new Date())[0]); const R = S.biz.reviews[ws] = S.biz.reviews[ws] || { wins: '', lessons: '', focus: '' };
  const wd = weekDays(new Date()).map(ymd); const wtx = S.biz.tx.filter(x => wd.includes(x.date)); const wInc = smSum(wtx, 'in'); const wOrders = S.biz.orders.filter(o => wd.includes(o.created)).length; const wPosts = S.biz.posts.filter(p => wd.includes(p.date) && p.status === 'posted').length;
  const past = Object.keys(S.biz.reviews).filter(k => k !== ws && (S.biz.reviews[k].wins || S.biz.reviews[k].focus)).sort().reverse().slice(0, 4);
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Quarterly goals</span></div><div class="sub">Big business goals for each quarter, with numbers you can track. Then a 10 minute CEO review every week.</div></div>
    <div class="tabs">${['Q1', 'Q2', 'Q3', 'Q4'].map(k => `<a class="${k === q ? 'active' : ''}" href="#/ceo/${k}">${k}</a>`).join('')}</div></div>
  <div class="grid g2"><div class="card"><h3>${q} ${APP.year} goals <button class="btn sm" data-act="smGoalNew" data-q="${q}">＋ Goal</button></h3>
    ${G.length ? G.map(g => { const p = g.target ? Math.min(100, Math.round((g.current || 0) / g.target * 100)) : 0; return `<div class="sm-goal"><div class="spread"><b data-act="smGoalEdit" data-q="${q}" data-id="${g.id}" style="cursor:pointer">${esc(g.text)}</b><span class="tag">${p}%</span></div>
      <div class="progress"><i style="width:${p}%"></i></div><div class="row small" style="margin-top:6px"><button class="iconbtn" data-act="smGoalStep" data-q="${q}" data-id="${g.id}" data-v="-1" aria-label="Less">−</button><span>${g.current || 0} / ${g.target || 0} ${esc(g.unit || '')}</span><button class="iconbtn" data-act="smGoalStep" data-q="${q}" data-id="${g.id}" data-v="1" aria-label="More">＋</button></div></div>`; }).join('') : emptyMsg('Add 1 to 3 goals for this quarter, like “$15k revenue” or “500 email subscribers”.')}</div>
  <div class="card sm-review"><h3>Weekly CEO review <span class="muted small">week of ${fmtDate(ws)}</span></h3>
    <div class="sm-mini"><div><b>${money(wInc)}</b><span>revenue</span></div><div><b>${wOrders}</b><span>new orders</span></div><div><b>${wPosts}</b><span>posts out</span></div></div>
    <label class="f">🏆 Wins this week</label><textarea rows="2" data-in="smRev" data-k="wins" data-w="${ws}" data-fid="rwins">${esc(R.wins)}</textarea>
    <label class="f">💡 What I learned / what didn’t work</label><textarea rows="2" data-in="smRev" data-k="lessons" data-w="${ws}" data-fid="rles">${esc(R.lessons)}</textarea>
    <label class="f">🎯 Top focus for next week</label><textarea rows="2" data-in="smRev" data-k="focus" data-w="${ws}" data-fid="rfoc">${esc(R.focus)}</textarea>
    ${past.length ? `<details style="margin-top:10px"><summary class="small">Past reviews</summary>${past.map(k => `<div class="small" style="margin-top:6px"><b>${fmtDate(k)}</b>: ${esc(S.biz.reviews[k].wins)}${S.biz.reviews[k].focus ? ' · Focus: ' + esc(S.biz.reviews[k].focus) : ''}</div>`).join('')}</details>` : ''}</div></div>`;
});
function smGoalForm(q, g = {}) { const isNew = !g.id; formModal(isNew ? `New ${q} goal` : 'Edit goal', [{ name: 'text', label: 'Goal', value: g.text, placeholder: 'e.g. $15k revenue' }, { name: 'target', label: 'Target number', type: 'number', min: 0, value: g.target }, { name: 'current', label: 'Current', type: 'number', min: 0, value: g.current || 0 }, { name: 'unit', label: 'Unit', value: g.unit, placeholder: 'e.g. sales, $, subscribers' }],
  v => { if (!v.text) return false; v.target = Number(v.target) || 0; v.current = Number(v.current) || 0; if (isNew) S.biz.q[q].push({ id: uid(), ...v }); else Object.assign(g, v); save(); }, { del: isNew ? null : () => { S.biz.q[q] = S.biz.q[q].filter(x => x !== g); save(); } }); }
INPUT.smRev = el => { (S.biz.reviews[el.dataset.w] = S.biz.reviews[el.dataset.w] || {})[el.dataset.k] = el.value; save(false); };
Object.assign(ACT, {
  smGoalNew: el => smGoalForm(el.dataset.q), smGoalEdit: el => smGoalForm(el.dataset.q, S.biz.q[el.dataset.q].find(x => x.id === el.dataset.id)),
  smGoalStep: el => { const g = S.biz.q[el.dataset.q].find(x => x.id === el.dataset.id); g.current = Math.max(0, (g.current || 0) + Number(el.dataset.v) * (g.target >= 1000 ? 100 : 1)); save(); }
});

/* ---------- tasks get a Business / Life tag ---------- */
const _smTaskForm = taskForm;
taskForm = function (t = {}) {
  _smTaskForm(t);
  const f = $('#modal-root form'); if (!f) return;
  const sel = document.createElement('div'); sel.innerHTML = `<label class="f">Area</label><select name="area"><option value="biz" ${t.area !== 'life' ? 'selected' : ''}>💼 Business</option><option value="life" ${t.area === 'life' ? 'selected' : ''}>🌿 Life</option></select>`;
  f.insertBefore(sel, f.children[2]);
};
const smArea = t => t.area === 'life' ? 'life' : 'biz';
FORMS.smTaskBiz = (f, q) => S.tasks.push({ id: uid(), title: q, date: today(), done: false, created: Date.now(), area: f.dataset.a });

/* ---------- CEO dashboard (today) ---------- */
route('today', () => {
  const d = today(), dd = dayData(d); const hr = new Date().getHours();
  const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const key = ym(new Date()); const L = smMonthTx(key); const inc = smSum(L, 'in'), exp = smSum(L, 'out'); const pct = Math.min(100, Math.round(inc / (S.biz.goal || 1) * 100));
  const tasks = S.tasks.filter(t => t.date === d).sort(taskSort); const biz = tasks.filter(t => smArea(t) === 'biz'), life = tasks.filter(t => smArea(t) === 'life');
  const open = S.biz.orders.filter(o => o.stage !== 'done' && o.stage !== 'inquiry').sort((a, b) => (a.due || '9').localeCompare(b.due || '9')).slice(0, 5);
  const posts = S.biz.posts.filter(p => p.date && p.date >= d && p.date <= ymd(addDays(parse(d), 6))).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const ln = S.biz.launches.filter(x => x.date >= d).sort((a, b) => a.date.localeCompare(b.date))[0];
  const sched = itemsOn(d).filter(i => ['event', 'date', 'bill', 'hol'].includes(i.kind)).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const G = (S.biz.q[smQ(d)] || []).slice(0, 3); const od = overdue();
  return `<div class="sm-hero"><div><div class="sm-script">she means business</div><div class="page-title">${hello}${S.settings.name ? ', ' + esc(S.settings.name) : ''}</div><div class="sub">${fmtLong(d)}${S.biz.name ? ' · ' + esc(S.biz.name) : ''}</div></div>
    <div class="row noprint"><button class="btn" data-act="smTxNew" data-t="in">＋ Sale</button><button class="btn" data-act="smOrderNew">＋ Order</button><button class="btn primary" data-act="newTask" data-date="${d}">＋ Task</button></div></div>
  <div class="grid g3">
    <div class="card sm-goalcard"><div class="small muted">${MONTHS[new Date().getMonth()].toUpperCase()} REVENUE</div><div class="row" style="gap:16px;align-items:center;margin-top:6px"><div class="ring big" style="--p:${pct}"><b>${pct}%</b></div>
      <div><div class="sm-bigm">${smK(inc)}</div><div class="small muted">of ${smK(S.biz.goal)} goal</div><div class="small" style="margin-top:6px">Profit <b>${money(inc - exp)}</b></div><div class="small">Tax jar <b>${money(Math.max(0, inc - exp) * S.biz.tax / 100)}</b></div></div></div>
      <a class="small muted" href="#/money" style="display:block;margin-top:10px">income & expenses →</a></div>
    <div class="card" style="grid-column:span 2"><h3>Today’s top 3</h3>${[0, 1, 2].map(i => `<div class="check ${dd.top3done[i] ? 'done' : ''}"><input type="checkbox" ${dd.top3done[i] ? 'checked' : ''} data-act="top3done" data-d="${d}" data-i="${i}" aria-label="Done"><input class="t" type="text" data-fid="top3-${i}" data-in="top3" data-d="${d}" data-i="${i}" value="${esc(dd.top3[i])}" placeholder="Priority ${i + 1}" style="border:none;background:transparent;padding:0;font-weight:700"></div>`).join('')}
      <div class="sm-split"><div><h3>💼 Business <span class="tag">${biz.filter(t => t.done).length}/${biz.length}</span></h3>${biz.map(t => taskRow(t)).join('') || emptyMsg('No business tasks.')}${quickAdd('Add a business task…', 'smTaskBiz', 'data-a="biz"')}</div>
        <div><h3>🌿 Life <span class="tag">${life.filter(t => t.done).length}/${life.length}</span></h3>${life.map(t => taskRow(t)).join('') || emptyMsg('No life tasks.')}${quickAdd('Add a life task…', 'smTaskBiz', 'data-a="life"')}</div></div>
      ${od.length ? `<div class="small" style="margin-top:10px">⚠️ ${od.length} overdue <button class="btn sm" data-act="rollOver">Move to today</button></div>` : ''}</div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3>📦 Orders to work on <a class="small muted" href="#/orders">board →</a></h3>${open.map(o => `<div class="check" data-act="smOrderEdit" data-id="${o.id}" style="cursor:pointer"><div class="t"><b>${esc(o.client)}</b> · ${esc(o.item)}<div class="meta">${SM_STAGES.find(s => s[0] === o.stage)[1]}${o.due ? ' · due ' + fmtDate(o.due) : ''} · ${o.paid ? 'paid' : 'unpaid'}</div></div></div>`).join('') || emptyMsg('No open orders.')}</div>
    <div class="card"><h3>📱 Content this week <a class="small muted" href="#/content">calendar →</a></h3>${posts.map(p => `<div class="check" data-act="smPostEdit" data-id="${p.id}" style="cursor:pointer"><span class="sm-pl" style="--c:${smPlat(p.plat)[2]}">${smPlat(p.plat)[1]}</span><div class="t">${esc(p.title)}<div class="meta">${fmtDate(p.date, { weekday: 'short', month: 'short', day: 'numeric' })} · ${p.status}</div></div></div>`).join('') || emptyMsg('No posts planned this week.')}</div>
    <div class="grid" style="align-content:start">${ln ? `<div class="card sm-ln"><div class="small muted">NEXT LAUNCH</div><b>🚀 ${esc(ln.name)}</b><div class="sm-big" style="font-size:40px">${daysBetween(d, ln.date)}</div><div class="small">days · ${ln.steps.filter(s => s.done).length}/${ln.steps.length} steps done</div><a class="small muted" href="#/launch/${ln.id}">checklist →</a></div>` : ''}
      <div class="card"><h3>📈 ${smQ(d)} goals <a class="small muted" href="#/ceo">all →</a></h3>${G.map(g => `<div class="bar"><span class="lab">${esc(g.text)}</span><span class="tr"><i style="width:${g.target ? Math.min(100, Math.round(g.current / g.target * 100)) : 0}%"></i></span></div>`).join('') || emptyMsg('Set your quarterly goals.')}</div></div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3>Schedule</h3>${sched.map(i => `<div class="check" ${i.kind === 'event' ? `data-act="editEvent" data-id="${i.id}" style="cursor:pointer"` : ''}><span style="width:54px" class="small muted">${i.time ? fmtTime(i.time) : 'all day'}</span><div class="t">${esc(i.title)}</div></div>`).join('') || emptyMsg('No events today.')}<button class="btn sm" style="margin-top:8px" data-act="newEvent" data-date="${d}">＋ Event</button></div>
    <div class="card"><h3>Water <span class="muted small">${dd.water}/${S.settings.waterGoal}</span></h3>${waterPicker(d, dd)}<h3 style="margin-top:12px">Mood</h3>${moodPicker(d, dd)}</div>
    <div class="card sm-quote"><div class="small muted">CEO MINDSET</div><div class="sm-qt">“${esc(quoteFor(d))}”</div></div>
  </div>`;
});

/* ---------- themes, help ---------- */
themePicker = function (cur) { const T = [['blush', 'Blush boss', ['#f6d3d6', '#1f1a1c', '#fbeeee', '#d79aa2', '#c9a46a']], ['sage', 'Sage studio', ['#dbe5d6', '#2e3a2f', '#f2f5ef', '#9fb59a', '#c9a46a']], ['sand', 'Sand & gold', ['#efe2cf', '#3a2f25', '#faf4ea', '#c9a46a', '#a88763']], ['noir', 'Noir', ['#17151a', '#2a262d', '#f2c9d0', '#c9a46a', '#efe8e0']]]; return `<div class="palette">${T.map(([k, l, c]) => `<label><input type="radio" name="theme" value="${k}" ${cur === k ? 'checked' : ''} data-in="setting" data-k="theme"><span class="swatches">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${l}</label>`).join('')}</div>`; };
route('help', () => `<div class="page-head"><div class="page-title"><span class="tape">Guide</span></div></div><div class="grid g2">
  ${[['💼 CEO dashboard', 'Revenue goal ring, profit and tax jar for this month, top 3, business and life tasks side by side, open orders, this week’s content, next launch and quarterly goals.'],
    ['💰 Income & expenses', 'Log sales and business costs by category. See monthly revenue, expenses, profit and margin, a 12-month chart and how much to set aside for taxes. Export a CSV for your accountant. Set your goal and tax % with “change”.'],
    ['📦 Orders & clients', 'A board from Inquiry to Done. Use the arrows to move a card. “Mark paid” adds the sale to your income automatically. The Clients tab totals what each client has spent.'],
    ['📱 Content calendar', 'Tap any day to plan a post for Instagram, TikTok, Pinterest, YouTube, your blog or email. Track idea, draft, scheduled and posted. Keep extra ideas in the idea bank.'],
    ['🚀 Launch planner', 'Add a launch with a date and price. You get a countdown and a 10-step launch checklist you can edit.'],
    ['📈 Quarterly goals', 'Set goals with numbers for Q1 to Q4 and tap ＋ to update progress. The weekly CEO review shows your week’s revenue, new orders and posts, plus space for wins, lessons and next week’s focus.'],
    ['🌿 Life side', 'Week, month and year planner, habits, life goals, home budget, meals, fitness, journal and vision board. Every task can be tagged Business or Life.'],
    ['☁️ Sync', 'Sign in on every device with the same account. Your planner syncs automatically and works offline.'],
    ['🎨 Themes', 'Blush boss, Sage studio, Sand & gold and Noir. Change it in Settings.']].map(([t, b]) => `<div class="card"><h3>${t}</h3><p class="small">${b}</p></div>`).join('')}</div>`);

/* ---------- demo ---------- */
const _smSeed = seedDemo;
seedDemo = function () {
  _smSeed(); const s = S; s.settings.name = 'Ava'; s.settings.theme = 'blush'; s.biz.name = 'Ava & Ivy Studio'; s.biz.goal = 6000;
  const base = today(); const D = n => ymd(addDays(parse(base), n)); const key = ym(new Date()); const y = key.slice(0, 4);
  const items = ['Custom wedding sign', 'Bridal party gift set', 'Logo + brand kit', 'Etsy order #10' , 'Wholesale candles (24)', 'Pet portrait', 'Workshop seat', 'Digital planner bundle'];
  for (let k = 0; k < 13; k++) { const amt = [185, 420, 96, 64, 750, 140, 55, 38, 260, 120, 310, 48, 90][k]; s.biz.tx.push({ id: uid(), type: 'in', desc: items[k % items.length].replace('#10', '#10' + (40 + k)), amount: amt, date: D(-k), cat: k % 4 === 2 ? 'Services' : k % 5 === 3 ? 'Digital products' : 'Product sales' }); }
  [['Etsy fees', 'Platform fees', 86], ['Shipping labels', 'Shipping', 112], ['Canva Pro', 'Software', 14.99], ['Wax + wicks', 'Supplies', 240], ['Boxes + tissue', 'Packaging', 68], ['Meta ads', 'Ads', 120]].forEach(([desc, cat, amount], i) => s.biz.tx.push({ id: uid(), type: 'out', desc, cat, amount, date: D(-i * 2) }));
  for (let mo = 1; mo < 12; mo++) { const mk = ym(addMonths(parse(key + '-01'), -mo)); s.biz.tx.push({ id: uid(), type: 'in', desc: 'Monthly sales', amount: [6100, 4600, 3900, 3500, 3200, 2900, 3100, 2600, 2400, 2100, 1800][mo - 1], date: mk + '-28', cat: 'Product sales' }, { id: uid(), type: 'out', desc: 'Monthly costs', amount: [1900, 1500, 1250, 1200, 1100, 1000, 1050, 950, 900, 820, 700][mo - 1], date: mk + '-28', cat: 'Supplies' }); }
  s.biz.orders = [['Hannah R.', 'Custom wedding sign', 185, 4, 'progress', true], ['Lily & Co', 'Wholesale candles (24)', 750, 9, 'booked', false], ['Grace M.', 'Logo + brand kit', 420, 2, 'progress', true], ['Olivia P.', 'Pet portrait', 140, 6, 'booked', true], ['Mia K.', 'Bridal party gift set', 260, -1, 'delivered', false], ['Chloe T.', 'Baby shower favors', 310, 14, 'inquiry', false], ['Sofia L.', 'Custom name necklace', 96, -6, 'done', true], ['Emma W.', 'Workshop seat', 55, -3, 'done', true], ['Zoe B.', 'Engagement party sign', 165, 20, 'inquiry', false]]
    .map(([client, item, value, due, stage, paid], i) => ({ id: uid(), client, item, value, due: D(due), stage, paid, created: D(-i), contact: '' }));
  const P = [['Packing orders with me (ASMR)', 'tt', 0, 'scheduled'], ['New spring scents sneak peek', 'ig', 1, 'draft'], ['5 wedding sign ideas', 'pin', 2, 'scheduled'], ['Studio vlog: a day in my life', 'yt', 4, 'idea'], ['Behind the brand: why I started', 'ig', 5, 'draft'], ['Newsletter: launch countdown', 'email', 6, 'scheduled'], ['Customer review carousel', 'ig', -1, 'posted'], ['How I price my products', 'tt', -2, 'posted'], ['Gift guide for her', 'blog', -4, 'posted'], ['Candle care tips', 'pin', -5, 'posted'], ['Launch day!', 'ig', 9, 'idea'], ['Q&A in stories', 'ig', 12, 'idea'], ['Studio tour', 'tt', 15, 'idea']];
  s.biz.posts = P.map(([title, plat, n, status]) => ({ id: uid(), title, plat, date: D(n), status, caption: '' }));
  ['Day in the life of a small business owner', 'Before/after packaging glow-up', 'Answer: how long do candles last?'].forEach((title, i) => s.biz.posts.push({ id: uid(), title, plat: ['tt', 'ig', 'pin'][i], date: '', status: 'idea' }));
  const ls = SM_LAUNCH.map((text, i) => ({ id: uid(), text, done: i < 5 }));
  s.biz.launches = [{ id: uid(), name: 'Spring candle collection', date: D(9), price: 32, notes: 'Goal: 60 sales in launch week, 300 email subscribers', steps: ls }, { id: uid(), name: 'Holiday gift boxes', date: D(-25), price: 58, notes: '', steps: SM_LAUNCH.map(text => ({ id: uid(), text, done: true })) }];
  s.biz.q.Q1 = [{ id: uid(), text: '$18k revenue', target: 18000, current: 7400, unit: '$' }, { id: uid(), text: 'Grow email list', target: 1000, current: 620, unit: 'subscribers' }, { id: uid(), text: 'Land 3 wholesale shops', target: 3, current: 1, unit: 'shops' }];
  s.biz.q.Q2 = [{ id: uid(), text: 'Launch workshop series', target: 4, current: 0, unit: 'workshops' }];
  const ws = ymd(weekDays(new Date())[0]); s.biz.reviews[ws] = { wins: 'Booked Lily & Co wholesale! Best TikTok yet (18k views).', lessons: 'Batching photos on Monday saved hours.', focus: 'Finish spring launch photos' };
  s.biz.reviews[ymd(addDays(parse(ws), -7))] = { wins: 'Hit $1.2k week', lessons: '', focus: 'Email list freebie' };
  s.tasks = [{ id: uid(), title: 'Pack + ship 6 orders', date: D(0), time: '10:00', done: true, area: 'biz' }, { id: uid(), title: 'Photograph spring candles', date: D(0), priority: 'high', done: false, area: 'biz' }, { id: uid(), title: 'Reply to wholesale inquiry', date: D(0), done: false, area: 'biz' }, { id: uid(), title: 'Write launch email #1', date: D(0), done: false, area: 'biz' },
    { id: uid(), title: 'Pilates class', date: D(0), time: '18:00', done: false, area: 'life' }, { id: uid(), title: 'Grocery pickup', date: D(0), done: true, area: 'life' }, { id: uid(), title: 'Call mom', date: D(0), done: false, area: 'life' }, { id: uid(), title: 'Order more wax', date: D(1), done: false, area: 'biz' }, { id: uid(), title: 'Quarterly tax payment', date: D(3), priority: 'high', done: false, area: 'biz' }];
  s.events = [{ id: uid(), title: 'Client call: Lily & Co', date: D(0), time: '11:30', color: '#d79aa2' }, { id: uid(), title: 'Post office run', date: D(0), time: '15:00', color: '#c9a46a' }, { id: uid(), title: 'Craft market', date: D(3), time: '09:00', color: '#f6d3d6' }];
  const t = dayData(D(0)); t.top3 = ['Photograph spring candles', 'Reply to wholesale inquiry', 'Pilates class']; t.top3done = [false, false, false]; t.water = 5; t.mood = '😄';
};
