/* Clientele — helpers, today, clients, client profile, schedule */
'use strict';
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="18" fill="#4b3447"/><circle cx="32" cy="25" r="9" fill="none" stroke="#f3e9ef" stroke-width="4.5"/><path d="M15 50c3-9 10-13 17-13s14 4 17 13" fill="none" stroke="#f3e9ef" stroke-width="4.5" stroke-linecap="round"/><circle cx="47" cy="17" r="5" fill="#d39bc0"/></svg>`;
const CL = id => S.clients.find(c => c.id === id), SV = id => S.services.find(s => s.id === id), INV = id => S.invoices.find(v => v.id === id);
const sortBy = (a, k, dir = 1) => [...a].sort((x, y) => (x[k] > y[k] ? 1 : x[k] < y[k] ? -1 : 0) * dir);
const initials = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const hashC = s => PALETTE[[...String(s)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % PALETTE.length];
const avatar = (c, s = 40) => c && c.photo ? `<img class="av" data-img="${c.photo}" style="width:${s}px;height:${s}px" alt="">` : `<span class="av" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .38)}px;--c:${hashC(c ? c.n : '?')}">${esc(initials(c ? c.n : '?'))}</span>`;
const cName = id => (CL(id) || {}).n || 'Walk-in';
function invTotals(v) { const sub = r2(sum((v.items || []).map(i => num(i.q) * num(i.p)))); const disc = r2(num(v.disc)); const tax = r2((sub - disc) * num(v.tax) / 100); const tip = r2(num(v.tip)); const dep = r2(num(v.dep)); return { sub, disc, tax, tip, dep, total: r2(sub - disc + tax + tip), dueNow: r2(sub - disc + tax + tip - dep) }; }
const invStatus = v => v.status === 'paid' ? 'paid' : v.status === 'sent' && v.due && v.due < today() ? 'overdue' : v.status;
const INV_ST = { draft: ['Draft', '#a99aa5'], sent: ['Sent', '#6d8fb3'], overdue: ['Overdue', '#c2453b'], paid: ['Paid', '#7c9a86'] };
const stPill = (k, M) => `<span class="stg" style="--c:${M[k][1]}">${M[k][0]}</span>`;
const paidInv = () => S.invoices.filter(v => v.status === 'paid');
const paidOn = v => (v.paid && v.paid.d) || v.d;
function clientStats(c) {
  const done = sortBy(S.appts.filter(a => a.c === c.id && a.status === 'done'), 'd', -1);
  const spent = r2(sum(paidInv().filter(v => v.c === c.id).map(v => invTotals(v).total)));
  const next = sortBy(S.appts.filter(a => a.c === c.id && a.status === 'booked' && a.d >= today()), 'd')[0];
  const owed = r2(sum(S.invoices.filter(v => v.c === c.id && v.status === 'sent').map(v => invTotals(v).dueNow)));
  return { visits: done.length, spent, last: done[0], next, avg: done.length ? r2(spent / done.length) : 0, owed, noshows: S.appts.filter(a => a.c === c.id && a.status === 'noshow').length };
}
function rebookDue(c) {
  const st = clientStats(c); if (!st.last || st.next) return null; const sv = SV(st.last.s); const w = num(c.rebook) || (sv && num(sv.rebook)); if (!w) return null;
  const due = shift(st.last.d, w * 7); return { due, weeks: Math.round(daysBetween(st.last.d, today()) / 7), sv };
}
function nextBday(c) { if (!c.bday) return null; const md = c.bday.length > 5 ? c.bday.slice(5) : c.bday; const y = new Date().getFullYear(); let d = `${y}-${md}`; if (d < today()) d = `${y + 1}-${md}`; return /^\d{4}-\d\d-\d\d$/.test(d) ? d : null; }
function fillTpl(k, ctx) { const t = (S.settings.tpl && S.settings.tpl[k]) || TPL[k]; return t.replace(/\{(\w+)\}/g, (m, x) => ctx[x] ?? ''); }
function apCtx(a) { const c = CL(a.c) || {}, s = SV(a.s) || {}; return { name: (c.n || '').split(' ')[0], service: s.n || 'appointment', date: fmtDate(a.d, { weekday: 'long', month: 'short', day: 'numeric' }), time: fmtTime(a.t), biz: S.settings.biz || S.settings.name }; }
async function copyText(t, label = 'Message copied ✓') { try { await navigator.clipboard.writeText(t); toast(label); } catch { modal(`<h2>Copy this message</h2><textarea rows="5" style="width:100%">${esc(t)}</textarea><div class="actions"><button class="btn primary" data-x="close" onclick="closeModal()">Done</button></div>`); } }
const apLine = a => { const c = CL(a.c), s = SV(a.s) || { n: 'Appointment', c: '#999' }; return `<a class="lrow linkcard aprow" href="#/client/${a.c}" style="--c:${s.c}"><div class="aptime"><b>${fmtTime(a.t) || '—'}</b><small>${a.dur ? a.dur + 'm' : ''}</small></div>${avatar(c, 36)}<div class="t"><b>${esc(cName(a.c))}</b><small class="muted">${esc(s.n)} · ${money(a.price)}${a.dep ? ' · deposit ' + money(a.dep) : ''}${a.note ? ' · ' + esc(a.note) : ''}</small></div>${a.status === 'booked' ? `<button class="btn sm" data-act="checkout" data-id="${a.id}">Check out</button>` : stPill(a.status, AP_ST)}</a>`; };

/* ---------- today ---------- */
route('home', () => {
  const T = today(), s = S.settings, mk = thisMonth();
  const todays = sortBy(S.appts.filter(a => a.d === T && a.status !== 'cancel'), 't');
  const monthRev = r2(sum(paidInv().filter(v => paidOn(v).startsWith(mk)).map(v => invTotals(v).total)));
  const unpaid = S.invoices.filter(v => v.status === 'sent'); const unpaidSum = r2(sum(unpaid.map(v => invTotals(v).dueNow))); const overdue = unpaid.filter(v => invStatus(v) === 'overdue');
  const ws = weekStartOf(T), we = shift(ws, 6); const weekAp = S.appts.filter(a => a.d >= ws && a.d <= we && a.status === 'booked').length;
  const rebook = S.clients.map(c => ({ c, r: rebookDue(c) })).filter(x => x.r && x.r.due <= shift(T, 7)).sort((a, b) => a.r.due < b.r.due ? -1 : 1).slice(0, 6);
  const bdays = S.clients.map(c => ({ c, d: nextBday(c) })).filter(x => x.d && x.d <= shift(T, 30)).sort((a, b) => a.d < b.d ? -1 : 1).slice(0, 5);
  const tasks = sortBy(S.tasks.filter(t => !t.done && (!t.d || t.d <= shift(T, 2))), 'd').slice(0, 6);
  const fus = S.leads.filter(l => l.fu && l.fu <= T && !['won', 'lost'].includes(l.stage));
  const next = sortBy(S.appts.filter(a => a.d > T && a.status === 'booked'), 'd').slice(0, 4);
  const goalBar = s.goal ? `<div class="pbar" style="margin-top:10px"><i style="width:${clamp(monthRev / s.goal * 100, 0, 100)}%"></i></div><small class="muted">${pct(monthRev, s.goal)}% of your ${money0(s.goal)} goal</small>` : '';
  return `${pageHead(`${greeting()}, ${esc(s.name || 'friend')}`, longDate(T) + (s.biz ? ' · ' + esc(s.biz) : ''), `<button class="btn" data-act="newInv">${ic('plus')}Invoice</button><button class="btn primary" data-act="newAp">${ic('plus')}Book</button>`)}
  <div class="grid tiles four"><div class="card tile"><span class="lbl">${MONTHS[new Date().getMonth()]} revenue</span><b>${money0(monthRev)}</b>${goalBar}</div><div class="card tile ${overdue.length ? 'warn' : ''}"><span class="lbl">Unpaid invoices</span><b>${money0(unpaidSum)}</b><small class="muted">${plural(unpaid.length, 'invoice')}${overdue.length ? ` · <span class="bad">${overdue.length} overdue</span>` : ''}</small></div><div class="card tile"><span class="lbl">Booked this week</span><b>${weekAp}</b><small class="muted">${plural(todays.filter(a => a.status === 'booked').length, 'appointment')} today</small></div><div class="card tile"><span class="lbl">Clients</span><b>${S.clients.length}</b><small class="muted">${S.clients.filter(c => c.created > Date.now() - 30 * 864e5).length} new this month</small></div></div>
  <div class="grid g2 top-start" style="margin-top:16px"><div class="stack">
    <div class="card"><h3>📅 Today</h3>${todays.length ? todays.map(apLine).join('') : emptyMsg('No appointments today. <a href="#/schedule">Open the schedule</a>')}</div>
    <div class="card"><h3>⏭️ Coming up</h3>${next.length ? next.map(a => `<a class="lrow linkcard" href="#/client/${a.c}">${avatar(CL(a.c), 32)}<div class="t"><b>${esc(cName(a.c))}</b><small class="muted">${fmtDate(a.d, { weekday: 'short', month: 'short', day: 'numeric' })} · ${fmtTime(a.t)} · ${esc((SV(a.s) || {}).n || '')}</small></div><button class="btn sm ghost" data-act="copyRemind" data-id="${a.id}" title="Copy reminder text">${ic('mail', 15)}Reminder</button></a>`).join('') : emptyMsg('Nothing booked yet.')}</div>
    <div class="card"><h3>✅ To do</h3>${tasks.map(taskRow).join('') || emptyMsg('All caught up.')}<form data-form="quickTask" class="row" style="margin-top:8px"><input type="text" name="t" placeholder="Add a to do…" style="flex:1"><button class="btn sm">Add</button></form></div>
  </div><div class="stack">
    ${overdue.length ? `<div class="card"><h3>⚠️ Overdue</h3>${overdue.map(invRow).join('')}</div>` : ''}
    <div class="card"><h3>🔁 Due to rebook</h3>${rebook.length ? rebook.map(({ c, r }) => `<div class="lrow">${avatar(c, 32)}<div class="t"><a href="#/client/${c.id}"><b>${esc(c.n)}</b></a><small class="muted">${esc(r.sv ? r.sv.n : '')} · ${r.due <= T ? 'due ' + (r.due === T ? 'today' : fmtDate(r.due)) : 'due ' + fmtDate(r.due)}</small></div><button class="btn sm ghost" data-act="copyRebook" data-id="${c.id}">${ic('mail', 15)}Text</button><button class="btn sm" data-act="newAp" data-c="${c.id}">Book</button></div>`).join('') : emptyMsg('Nobody is due right now. Clients show up here when their usual rebook time comes around.')}</div>
    ${fus.length ? `<div class="card"><h3>💬 Lead follow-ups</h3>${fus.map(l => `<a class="lrow linkcard" href="#/leads"><span class="sdot" style="background:${STAGES.find(x => x[0] === l.stage)[2]}"></span><div class="t"><b>${esc(l.n)}</b><small class="muted">${esc(l.note || l.contact || '')}</small></div><span class="pill due">follow up</span></a>`).join('')}</div>` : ''}
    <div class="card"><h3>🎂 Birthdays (30 days)</h3>${bdays.length ? bdays.map(({ c, d }) => `<div class="lrow">${avatar(c, 32)}<div class="t"><a href="#/client/${c.id}"><b>${esc(c.n)}</b></a><small class="muted">${d === T ? 'Today! 🎉' : fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric' })}</small></div><button class="btn sm ghost" data-act="copyBday" data-id="${c.id}">${ic('mail', 15)}Text</button></div>`).join('') : emptyMsg('No birthdays coming up.')}</div>
  </div></div>`;
});
const taskRow = t => `<label class="lrow trow2"><input type="checkbox" data-change="taskDone" data-id="${t.id}" ${t.done ? 'checked' : ''}><div class="t"><b>${esc(t.t)}</b><small class="muted">${t.c ? esc(cName(t.c)) + ' · ' : ''}${t.d ? (t.d < today() ? '<span class="bad">' + fmtDate(t.d) + '</span>' : t.d === today() ? 'today' : fmtDate(t.d)) : ''}</small></div><button type="button" class="xbtn" data-act="delTask" data-id="${t.id}" title="Delete">${ic('x', 14)}</button></label>`;
FORMS.quickTask = (f, d) => { if (!d.t) return; S.tasks.push({ id: 't' + uid(), t: d.t, c: d.c || '', d: d.d || today(), done: false }); save(); };
CHANGE.taskDone = el => { const t = S.tasks.find(x => x.id === el.dataset.id); if (t) { t.done = el.checked; if (t.done) confetti(); save(); } };
ACT.delTask = el => { S.tasks = S.tasks.filter(x => x.id !== el.dataset.id); save(); };
ACT.copyRemind = el => { const a = S.appts.find(x => x.id === el.dataset.id); a && copyText(fillTpl('remind', apCtx(a)), 'Reminder copied ✓ Paste it in your messages'); };
ACT.copyRebook = el => { const c = CL(el.dataset.id), r = rebookDue(c) || {}, st = clientStats(c); copyText(fillTpl('rebook', { name: c.n.split(' ')[0], weeks: r.weeks || Math.round(daysBetween((st.last || {}).d || today(), today()) / 7), service: (r.sv || SV((st.last || {}).s) || {}).n || 'visit', biz: S.settings.biz || S.settings.name })); };
ACT.copyBday = el => { const c = CL(el.dataset.id); copyText(fillTpl('bday', { name: c.n.split(' ')[0], biz: S.settings.biz || S.settings.name })); };
ACT.copyThanks = el => { const c = CL(el.dataset.id); copyText(fillTpl('thanks', { name: c.n.split(' ')[0], biz: S.settings.biz || S.settings.name })); };

/* ---------- clients ---------- */
let CQ = { q: '', tag: '', sort: 'recent' };
const allTags = () => [...new Set(['VIP', 'Regular', 'New', 'Lapsed', ...S.clients.flatMap(c => c.tags || [])])];
route('clients', () => {
  const q = CQ.q.toLowerCase();
  let L = S.clients.filter(c => (!CQ.tag || (c.tags || []).includes(CQ.tag)) && (!q || [c.n, c.phone, c.email, c.ig, c.prefs, c.notes].join(' ').toLowerCase().includes(q))).map(c => ({ c, st: clientStats(c) }));
  const by = { recent: x => -(x.st.last ? parse(x.st.last.d).getTime() : x.c.created / 1e3), name: x => x.c.n.toLowerCase(), spent: x => -x.st.spent, visits: x => -x.st.visits };
  L.sort((a, b) => { const A = by[CQ.sort](a), B = by[CQ.sort](b); return A > B ? 1 : A < B ? -1 : 0; });
  return `${pageHead('Clients', `${S.clients.length} people in your book`, `<button class="btn" data-act="importClients">${ic('upload')}Import CSV</button><button class="btn" data-act="exportClients">${ic('download')}CSV</button><button class="btn primary" data-act="newClient">${ic('plus')}Client</button>`)}
  <div class="card"><div class="filters"><input type="search" data-in="cq" data-fid="cq" placeholder="Search name, phone, email, notes…" value="${esc(CQ.q)}"><select data-change="csort">${[['recent', 'Last visit'], ['name', 'Name A–Z'], ['spent', 'Top spenders'], ['visits', 'Most visits']].map(([k, l]) => `<option value="${k}" ${CQ.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  <div class="chips" style="margin-top:10px"><button class="chip ${!CQ.tag ? 'on' : ''}" data-act="ctag" data-v="">All</button>${allTags().map(t => `<button class="chip ${CQ.tag === t ? 'on' : ''}" data-act="ctag" data-v="${esc(t)}">${esc(t)} <small>${S.clients.filter(c => (c.tags || []).includes(t)).length}</small></button>`).join('')}</div></div>
  <div class="card" style="margin-top:14px;padding:6px 8px">${L.length ? L.map(({ c, st }) => `<a class="lrow linkcard crow" href="#/client/${c.id}">${avatar(c, 42)}<div class="t"><b>${esc(c.n)}</b> ${(c.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join(' ')}<small class="muted">${esc(c.phone || c.email || c.ig || '')}</small></div><div class="cstat"><small class="muted">Last visit</small><b>${st.last ? fmtDate(st.last.d) : '—'}</b></div><div class="cstat"><small class="muted">Visits</small><b>${st.visits}</b></div><div class="cstat"><small class="muted">Spent</small><b>${money0(st.spent)}</b></div>${st.next ? `<span class="pill">${fmtDate(st.next.d)}</span>` : st.owed ? `<span class="pill due">owes ${money0(st.owed)}</span>` : ''}</a>`).join('') : emptyMsg(S.clients.length ? 'No one matches that search.' : 'Add your first client, or import a CSV from your old spreadsheet.')}</div>`;
});
INPUT.cq = el => { CQ.q = el.value; render(); };
CHANGE.csort = el => { CQ.sort = el.value; render(); };
ACT.ctag = el => { CQ.tag = el.dataset.v; render(); };
function clientForm(c = {}) {
  const isNew = !c.id;
  formModal(isNew ? 'New client' : 'Edit client', [
    { name: 'n', label: 'Name', value: c.n, required: true }, { name: 'phone', label: 'Phone', value: c.phone, half: true, type: 'tel' }, { name: 'email', label: 'Email', value: c.email, half: true, type: 'email' },
    { name: 'ig', label: 'Instagram / social', value: c.ig, half: true }, { name: 'bday', label: 'Birthday', value: c.bday && c.bday.length === 5 ? '2000-' + c.bday : c.bday, type: 'date', half: true, hint: 'year optional' },
    { name: 'tags', label: 'Tags', value: (c.tags || (isNew ? ['New'] : [])).join(', '), placeholder: 'VIP, Regular, Bride…', half: true }, { name: 'src', label: 'How they found you', type: 'select', options: ['', ...SOURCES], value: c.src, half: true },
    { name: 'rebook', label: 'Rebook every (weeks)', type: 'number', value: c.rebook || '', hint: 'blank = use the service default', min: 0 },
    { name: 'prefs', label: 'Preferences, allergies, formulas', type: 'textarea', value: c.prefs, placeholder: 'Sensitive skin, color formula 6N + 20vol, prefers quiet appointments…' }
  ], d => {
    if (!d.n) return false; const o = isNew ? { id: 'c' + uid(), created: Date.now(), photos: [], notes: '', intake: {} } : c;
    Object.assign(o, { n: d.n, phone: d.phone, email: d.email, ig: d.ig, bday: d.bday ? d.bday.replace(/^2000-/, '') : '', tags: d.tags.split(',').map(x => x.trim()).filter(Boolean), src: d.src, rebook: num(d.rebook) || 0, prefs: d.prefs });
    if (isNew) S.clients.push(o); save(false); isNew ? go('/client/' + o.id) : render(); toast(isNew ? 'Client added ✓' : 'Saved ✓');
  }, isNew ? {} : { del: { msg: `Delete ${c.n}? Their appointments and invoices stay, marked as walk-in.`, fn: () => { S.clients = S.clients.filter(x => x.id !== c.id); save(false); go('/clients'); } } });
}
ACT.newClient = () => clientForm();
ACT.editClient = el => clientForm(CL(el.dataset.id));
ACT.exportClients = () => exportCSV(`clients-${today()}.csv`, [['Name', 'Phone', 'Email', 'Instagram', 'Birthday', 'Tags', 'Source', 'Visits', 'Total spent', 'Last visit', 'Preferences'], ...S.clients.map(c => { const st = clientStats(c); return [c.n, c.phone, c.email, c.ig, c.bday, (c.tags || []).join('; '), c.src, st.visits, st.spent, st.last ? st.last.d : '', c.prefs]; })]);
ACT.importClients = () => pickFile('.csv,text/csv', async f => {
  const rows = parseCSV(await f.text()); if (rows.length < 2) return toast('That CSV looks empty');
  const h = rows[0].map(x => x.toLowerCase()); const col = (...k) => h.findIndex(x => k.some(y => x.includes(y)));
  const ci = { n: col('name', 'client'), phone: col('phone', 'mobile', 'cell'), email: col('email', 'e-mail'), ig: col('instagram', 'social', 'handle'), bday: col('birth', 'bday'), prefs: col('note', 'pref', 'allerg') };
  if (ci.n < 0) return toast('Add a "Name" column to your CSV');
  let n = 0; rows.slice(1).forEach(r => { const name = (r[ci.n] || '').trim(); if (!name || S.clients.some(c => c.n.toLowerCase() === name.toLowerCase())) return; const g = k => ci[k] >= 0 ? (r[ci[k]] || '').trim() : ''; let bd = g('bday'); const pd = bd && parseDateAny(bd); S.clients.push({ id: 'c' + uid(), n: name, phone: g('phone'), email: g('email'), ig: g('ig'), bday: pd ? pd.slice(5) : '', prefs: g('prefs'), tags: ['Imported'], src: '', notes: '', photos: [], created: Date.now() }); n++; });
  save(); toast(`${plural(n, 'client')} imported ✓`);
});

/* ---------- client profile ---------- */
route('client', id => {
  const c = CL(id); if (!c) return emptyMsg('Client not found. <a href="#/clients">Back to clients</a>');
  const st = clientStats(c), r = rebookDue(c), hist = sortBy(S.appts.filter(a => a.c === c.id), 'd', -1), invs = sortBy(S.invoices.filter(v => v.c === c.id), 'd', -1), tasks = S.tasks.filter(t => t.c === c.id && !t.done);
  const ig = (c.ig || '').replace(/^@/, '');
  return `<div class="page-head"><div class="apphead">${avatar(c, 68)}<div class="t"><h1 class="page-title">${esc(c.n)}</h1><div class="sub">${(c.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join(' ')} ${c.src ? `<span class="muted small">via ${esc(c.src)}</span>` : ''}</div>
    <div class="row small" style="margin-top:6px;gap:12px">${c.phone ? `<a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${ic('phone', 14)} ${esc(c.phone)}</a><a href="sms:${esc(c.phone.replace(/[^\d+]/g, ''))}">${ic('mail', 14)} Text</a>` : ''}${c.email ? `<a href="mailto:${esc(c.email)}">${ic('mail', 14)} ${esc(c.email)}</a>` : ''}${ig ? `<a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">@${esc(ig)}</a>` : ''}${c.bday ? `<span>🎂 ${fmtDate('2000-' + (c.bday.length > 5 ? c.bday.slice(5) : c.bday), { month: 'long', day: 'numeric' })}</span>` : ''}</div></div></div>
    <div class="row noprint"><button class="btn" data-act="editClient" data-id="${c.id}">Edit</button><button class="btn" data-act="clientPhoto" data-id="${c.id}">${ic('camera')}Photo</button><button class="btn" data-act="newInv" data-c="${c.id}">${ic('plus')}Invoice</button><button class="btn primary" data-act="newAp" data-c="${c.id}">${ic('plus')}Book</button></div></div>
  <div class="grid tiles five"><div class="card tile"><span class="lbl">Visits</span><b>${st.visits}</b></div><div class="card tile"><span class="lbl">Total spent</span><b>${money0(st.spent)}</b></div><div class="card tile"><span class="lbl">Avg ticket</span><b>${money0(st.avg)}</b></div><div class="card tile"><span class="lbl">Last visit</span><b class="sm">${st.last ? fmtDate(st.last.d) : '—'}</b><small class="muted">${st.last ? daysBetween(st.last.d, today()) + ' days ago' : ''}</small></div><div class="card tile ${st.owed ? 'warn' : ''}"><span class="lbl">${st.next ? 'Next visit' : 'Balance'}</span><b class="sm">${st.next ? fmtDate(st.next.d) : money0(st.owed)}</b><small class="muted">${st.next ? fmtTime(st.next.t) : r ? 'rebook ' + (r.due <= today() ? 'now' : fmtDate(r.due)) : ''}</small></div></div>
  <div class="grid charg2" style="margin-top:16px"><div class="stack">
    <div class="card"><h3>📝 Notes & preferences</h3><textarea rows="4" data-in="cprefs" data-id="${c.id}" data-fid="cp" placeholder="Allergies, formulas, what they love, what to avoid…">${esc(c.prefs || '')}</textarea>
      <div class="row" style="margin-top:8px;flex-wrap:wrap"><span class="small muted">Quick texts:</span><button class="btn sm ghost" data-act="copyRebook" data-id="${c.id}">Rebook</button><button class="btn sm ghost" data-act="copyThanks" data-id="${c.id}">Thank you</button><button class="btn sm ghost" data-act="copyBday" data-id="${c.id}">Birthday</button>${st.next ? `<button class="btn sm ghost" data-act="copyRemind" data-id="${st.next.id}">Reminder</button>` : ''}</div></div>
    <div class="card"><h3>🕰️ Visit history</h3>${hist.length ? `<div class="tline">${hist.map(a => { const s = SV(a.s) || {}; return `<div class="tli" style="--c:${s.c || '#999'}"><div class="row spread"><b>${esc(s.n || 'Appointment')}</b>${stPill(a.status, AP_ST)}</div><small class="muted">${fmtDate(a.d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · ${fmtTime(a.t)} · ${money(a.price)}</small>${a.note ? `<div class="small">${esc(a.note)}</div>` : ''}<div class="row" style="margin-top:4px">${a.status === 'booked' ? `<button class="btn sm" data-act="checkout" data-id="${a.id}">Check out</button>` : ''}<button class="btn sm ghost" data-act="editAp" data-id="${a.id}">Edit</button>${a.inv && INV(a.inv) ? `<a class="btn sm ghost" href="#/invoice/${a.inv}">Receipt</a>` : ''}</div></div>`; }).join('')}</div>` : emptyMsg('No visits yet.')}</div>
  </div><div class="stack">
    <div class="card"><h3>📋 Intake answers</h3><div class="intakegrid">${(S.settings.intake || []).slice(0, 14).map((q, i) => `<div><label class="f">${esc(q)}</label><input type="text" data-in="cintake" data-id="${c.id}" data-q="${i}" data-fid="ci${i}" value="${esc((c.intake || {})[q] || '')}"></div>`).join('')}</div><div class="small muted" style="margin-top:8px">Edit the questions in <a href="#/intake">Intake form</a>.</div></div>
    <div class="card"><h3>🧾 Invoices</h3>${invs.length ? invs.map(invRow).join('') : emptyMsg('No invoices yet.')}</div>
    <div class="card"><h3>📸 Photos</h3>${(c.photos || []).length ? `<div class="photogrid">${c.photos.map((p, i) => `<figure><img data-img="${p.img}" alt=""><figcaption>${esc(p.cap || '')} <small class="muted">${fmtDate(p.d)}</small><button class="xbtn" data-act="delCPhoto" data-id="${c.id}" data-i="${i}">${ic('x', 12)}</button></figcaption></figure>`).join('')}</div>` : emptyMsg('Before & after photos, color results, nail sets. Stored privately.')}<button class="btn sm" style="margin-top:8px" data-act="clientPhoto" data-id="${c.id}">${ic('camera', 15)}Add photo</button></div>
    <div class="card"><h3>✅ To do for ${esc(c.n.split(' ')[0])}</h3>${tasks.map(taskRow).join('') || '<div class="small muted">Nothing yet.</div>'}<form data-form="quickTask" class="row" style="margin-top:8px"><input type="hidden" name="c" value="${c.id}"><input type="text" name="t" placeholder="Send aftercare tips…" style="flex:1"><input type="date" name="d" value="${shift(today(), 1)}" style="width:150px"><button class="btn sm">Add</button></form></div>
  </div></div>`;
});
INPUT.cprefs = el => { const c = CL(el.dataset.id); if (c) { c.prefs = el.value; save(false); } };
INPUT.cintake = el => { const c = CL(el.dataset.id); if (!c) return; c.intake = c.intake || {}; c.intake[S.settings.intake[+el.dataset.q]] = el.value; save(false); };
ACT.clientPhoto = el => pickFile('image/*', async f => { const c = CL(el.dataset.id); const id = await putImg(await fileToImage(f, 1200, .82)); const cap = prompt('Caption (optional): before, after, formula…', '') || ''; c.photos = c.photos || []; c.photos.unshift({ img: id, d: today(), cap }); if (!c.photo) c.photo = id; save(); toast('Photo saved ✓'); });
ACT.delCPhoto = async el => { if (!await confirmBox('Delete this photo?', 'Delete')) return; const c = CL(el.dataset.id); const [p] = c.photos.splice(+el.dataset.i, 1); if (p && c.photo === p.img) c.photo = (c.photos[0] || {}).img || ''; save(); };

/* ---------- appointments ---------- */
function apForm(a = {}, preset = {}) {
  const isNew = !a.id; const sv = SV(a.s || preset.s) || S.services[0] || {};
  formModal(isNew ? 'Book an appointment' : 'Edit appointment', [
    { name: 'c', label: 'Client', type: 'select', value: a.c || preset.c || '', options: [['', '— choose —'], ['__new', '+ New client…'], ...sortBy(S.clients, 'n').map(c => [c.id, c.n])] },
    { name: 'newn', label: 'New client name', placeholder: 'Only if you picked “New client”' },
    { name: 's', label: 'Service', type: 'select', value: a.s || sv.id, options: S.services.map(s => [s.id, `${s.n} · ${money(s.price)}${s.min ? ' · ' + s.min + 'm' : ''}`]) },
    { name: 'd', label: 'Date', type: 'date', value: a.d || preset.d || today(), half: true }, { name: 't', label: 'Time', type: 'time', value: a.t || preset.t || '10:00', half: true },
    { name: 'price', label: 'Price', type: 'number', step: '0.01', value: a.price ?? '', placeholder: 'service price', half: true }, { name: 'dur', label: 'Minutes', type: 'number', value: a.dur ?? '', placeholder: 'service length', half: true },
    { name: 'dep', label: 'Deposit paid', type: 'number', step: '0.01', value: a.dep || '', half: true }, { name: 'status', label: 'Status', type: 'select', value: a.status || 'booked', options: Object.entries(AP_ST).map(([k, v]) => [k, v[0]]), half: true },
    { name: 'note', label: 'Note', value: a.note, placeholder: 'Bring inspo photo, patch test…' }
  ], d => {
    let cid = d.c; if (cid === '__new' || (!cid && d.newn)) { if (!d.newn) { toast('Type the new client’s name'); return false; } const c = { id: 'c' + uid(), n: d.newn, tags: ['New'], photos: [], created: Date.now(), notes: '', prefs: '' }; S.clients.push(c); cid = c.id; }
    if (!cid) { toast('Pick a client'); return false; }
    const s = SV(d.s) || {}; const o = isNew ? { id: 'a' + uid() } : a;
    const sChanged = !isNew && a.s !== d.s;
    Object.assign(o, { c: cid, s: d.s, d: d.d, t: d.t, price: d.price === '' || (sChanged && num(d.price) === num(SV(a.s)?.price)) ? num(s.price) : num(d.price), dur: d.dur === '' || sChanged ? num(s.min) : num(d.dur), dep: num(d.dep), status: d.status, note: d.note });
    if (isNew) S.appts.push(o); save(); toast(isNew ? `Booked ✓ ${fmtDate(o.d)} ${fmtTime(o.t)}` : 'Saved ✓');
  }, isNew ? {} : { del: { msg: 'Delete this appointment?', fn: () => { S.appts = S.appts.filter(x => x.id !== a.id); save(); } } });
}
ACT.newAp = el => { if (!S.services.length) { toast('Add a service first'); go('/services'); return; } apForm({}, { c: el.dataset.c, d: el.dataset.d, t: el.dataset.t }); };
ACT.editAp = el => apForm(S.appts.find(x => x.id === el.dataset.id));
ACT.checkout = el => {
  const a = S.appts.find(x => x.id === el.dataset.id); if (!a) return; const s = SV(a.s) || { n: 'Appointment' };
  formModal(`Check out · ${cName(a.c)}`, [
    { name: 'svc', label: s.n, type: 'number', step: '0.01', value: a.price, half: true }, { name: 'tip', label: 'Tip', type: 'number', step: '0.01', value: '', half: true },
    { name: 'addt', label: 'Add-on or product (optional)', placeholder: 'SPF 50', half: true }, { name: 'addp', label: 'Add-on price', type: 'number', step: '0.01', half: true },
    { name: 'disc', label: 'Discount', type: 'number', step: '0.01', value: '', half: true }, { name: 'm', label: 'Paid with', type: 'select', options: [...PAY_METHODS, ['later', 'Not paid yet → send invoice']], value: 'Card', half: true },
    { name: 'note', label: 'Visit note', value: a.note, placeholder: 'What you did, what to try next time' },
    { name: 'next', label: 'Rebook in (weeks)', type: 'number', value: num(s.rebook) || '', hint: 'blank = no rebook now' }
  ], d => {
    const items = [{ t: s.n, q: 1, p: num(d.svc) }]; if (d.addt) items.push({ t: d.addt, q: 1, p: num(d.addp) });
    const later = d.m === 'later'; const v = newInvoiceObj(a.c, items, { tip: num(d.tip), disc: num(d.disc), dep: num(a.dep), ap: a.id, status: later ? 'sent' : 'paid', paid: later ? null : { d: today(), m: d.m } });
    a.status = 'done'; a.price = num(d.svc); a.note = d.note; a.inv = v.id; a.d = a.d > today() ? today() : a.d;
    if (num(d.next) > 0) { const nd = shift(today(), num(d.next) * 7); S.appts.push({ id: 'a' + uid(), c: a.c, s: a.s, d: nd, t: a.t, dur: a.dur, price: num(s.price) || a.price, status: 'booked', note: '' }); toast(`Done ✓ Rebooked for ${fmtDate(nd)}`); } else toast(later ? 'Done ✓ Invoice created' : `Paid ✓ ${money(invTotals(v).total)}`);
    confetti(); save();
  });
};

/* ---------- schedule ---------- */
let WK = '';
route('schedule', () => {
  const ws = WK || weekStartOf(today()), days = weekDays(ws), T = today();
  const wAp = S.appts.filter(a => a.d >= days[0] && a.d <= days[6] && a.status !== 'cancel');
  const booked = r2(sum(wAp.map(a => num(a.price))));
  return `${pageHead('Schedule', `${fmtDate(days[0])} – ${fmtDate(days[6], { month: 'short', day: 'numeric', year: 'numeric' })} · ${plural(wAp.length, 'appointment')} · ${money0(booked)} booked`, `<button class="btn" data-act="wk" data-v="-7">${ic('left')}</button><button class="btn" data-act="wk" data-v="0">This week</button><button class="btn" data-act="wk" data-v="7">${ic('right')}</button><button class="btn" data-act="icsAll">${ic('download')}Calendar file</button><button class="btn primary" data-act="newAp">${ic('plus')}Book</button>`)}
  <div class="week">${days.map(d => { const A = sortBy(wAp.filter(a => a.d === d), 't'); return `<div class="wday ${d === T ? 'today' : ''}"><div class="wdh"><b>${DOW[parse(d).getDay()]}</b><span>${parse(d).getDate()}</span></div>${A.map(a => { const s = SV(a.s) || {}; return `<button class="wap ${a.status}" style="--c:${s.c || '#999'}" data-act="editAp" data-id="${a.id}"><b>${fmtTime(a.t)}</b> ${esc(cName(a.c))}<small>${esc(s.n || '')}</small></button>`; }).join('')}<button class="wadd" data-act="newAp" data-d="${d}">+</button></div>`; }).join('')}</div>
  <div class="small muted" style="margin-top:10px">Tap an appointment to edit, reschedule or mark a no-show. “Calendar file” downloads your upcoming bookings for Apple, Google or Outlook Calendar.</div>`;
});
ACT.wk = el => { const v = +el.dataset.v; WK = v ? shift(WK || weekStartOf(today()), v) : ''; render(); };
ACT.icsAll = () => {
  const up = S.appts.filter(a => a.status === 'booked' && a.d >= today()); if (!up.length) return toast('No upcoming bookings yet');
  download(`clientele-bookings-${today()}.ics`, buildICS(up.map(a => ({ uid: a.id, date: a.d, time: a.t, mins: a.dur || 60, title: `${cName(a.c)} · ${(SV(a.s) || {}).n || ''}`, desc: a.note || '' }))), 'text/calendar'); toast('Calendar file downloaded ✓');
};
