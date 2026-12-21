/* Just in Case — dashboard, sections, entries, emergency view */
'use strict';
const ITEMS = () => (V ? V.items : []);
const SEC = k => ITEMS().filter(e => e.sec === k);
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="jcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb4a2"/><stop offset="1" stop-color="#ff8a65"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="20" fill="url(#jcg)"/><path d="M32 46s-14-8.2-14-18a7.5 7.5 0 0 1 14-3.8A7.5 7.5 0 0 1 46 28c0 9.8-14 18-14 18z" fill="#fff"/><path d="M27 30h10M32 25v10" stroke="#ff8a65" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const DAY = 864e5;
const fullDate = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
const daysTo = d => Math.round((new Date(d + 'T00:00:00') - new Date(today() + 'T00:00:00')) / DAY);
const telA = v => v ? `<a class="tel" href="tel:${esc(String(v).replace(/[^\d+]/g, ''))}">${esc(v)}</a>` : '';
const isIce = c => c.role === 'Emergency contact (ICE)';
const fieldsOf = k => SECTIONS[k][4];
const titleOf = e => e.n || 'Untitled';
const subOf = e => ({ people: e.rel, contacts: e.role, care: e.school, pets: e.kind, money: [e.kind, e.inst].filter(Boolean).join(' · '), bills: e.amt ? money(e.amt) + ' · ' + (e.freq || 'Monthly') + (e.due ? ' · due ' + ordinal(e.due) : '') : e.freq, insurance: [e.kind, e.co].filter(Boolean).join(' · '), house: e.cat, vehicles: e.plate, docs: e.who, digital: e.user, wishes: e.kind }[e.sec] || '');
const ordinal = n => { n = num(n); const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const mask = v => '•'.repeat(Math.min(10, Math.max(6, String(v).length)));

/* ---------- completeness ---------- */
function checks() { const P = SEC('people'), C = SEC('contacts'), D = SEC('docs'), H = SEC('house'), kit = V.kit || [], plan = V.plan || {}, rev = num(S.settings.reviewEvery) || 6;
  return [['people', 'Add everyone in your family', P.length >= 1], ['people', 'Allergies + medications for each person', P.length > 0 && P.every(p => p.allergies || p.meds)], ['contacts', 'Two emergency (ICE) contacts', C.filter(isIce).length >= 2],
    ['contacts', 'Your doctor in contacts', C.some(c => /Doctor|Pediatrician/.test(c.role))], ['insurance', 'Insurance policies', SEC('insurance').length >= 1], ['money', 'Bank + other accounts', SEC('money').length >= 1], ['bills', 'Bills and how they’re paid', SEC('bills').length >= 1],
    ['docs', 'Where your will is (or a note that you don’t have one)', D.some(d => d.n === 'Will')], ['docs', 'Where 3+ important papers are kept', D.length >= 3], ['house', 'Water, gas and power shutoffs', H.filter(h => h.cat === 'Shutoffs').length >= 1],
    ['digital', 'Phone, email and photo accounts', SEC('digital').length >= 1], ['plan', 'Meeting spots + out-of-town contact', !!(plan.meetNear && plan.outTown)], ['plan', 'Emergency kit at least 75% packed', kit.length > 0 && kit.filter(k => k.done).length / kit.length >= .75],
    ['wishes', 'Guardian or wishes written down', SEC('wishes').length >= 1], ['settings', `Reviewed in the last ${plural(rev, 'month')}`, V.reviewed && Date.now() - V.reviewed < rev * 30.4 * DAY]]; }
function upcoming() { const L = [], t = today();
  SEC('insurance').filter(e => e.renew).forEach(e => { const d = daysTo(e.renew); if (d >= -7 && d <= 60) L.push([d, '🛡️', e.n + ' renews', e.sec]); });
  SEC('docs').filter(e => e.exp).forEach(e => { const d = daysTo(e.exp); if (d <= 180) L.push([d, '📂', `${e.n}${e.who ? ' (' + e.who + ')' : ''} ${d < 0 ? 'expired' : 'expires'}`, 'docs']); });
  (V.kit || []).filter(k => k.exp).forEach(k => { const d = daysTo(k.exp); if (d <= 45) L.push([d, '🎒', k.n + (d < 0 ? ' expired' : ' expires'), 'plan']); });
  const dom = new Date().getDate(), dim = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  SEC('bills').filter(b => num(b.due) && (b.freq || 'Monthly') === 'Monthly').forEach(b => { const d = num(b.due) >= dom ? num(b.due) - dom : dim - dom + num(b.due); if (d <= 7) L.push([d, '🧾', `${b.n}${b.amt ? ' ' + money(b.amt) : ''}${b.auto === 'Yes' ? ' (autopay)' : ''}`, 'bills']); });
  SEC('people').filter(p => p.dob).forEach(p => { const b = new Date(p.dob + 'T00:00:00'), n = new Date(new Date().getFullYear(), b.getMonth(), b.getDate()); if (n < new Date(t + 'T00:00:00')) n.setFullYear(n.getFullYear() + 1); const d = Math.round((n - new Date(t + 'T00:00:00')) / DAY); if (d <= 30) L.push([d, '🎂', p.n.split(' ')[0] + '’s birthday', 'people']); });
  return L.sort((a, b) => a[0] - b[0]); }
const whenTxt = d => d < 0 ? `${-d} days ago` : d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`;

/* ---------- home ---------- */
route('home', () => { const C = checks(), done = C.filter(c => c[2]).length, s = S.settings, up = upcoming(), q = (window._q || '').trim().toLowerCase();
  if (q) return searchPage(q);
  const revDue = !V.reviewed || Date.now() - V.reviewed > (num(s.reviewEvery) || 6) * 30.4 * DAY;
  return `<div class="hello"><div><div class="kicker">${esc(s.family || 'Our family')} binder</div><h1 class="page-title">${esc(greeting())}${s.name ? ', ' + esc(s.name) : ''} 🌼</h1><div class="sub">Everything your family needs, in one safe place.</div></div><a class="btn sos" href="#/sos">🚨 Emergency view</a></div>
  <div class="card" style="margin-bottom:14px"><input type="search" placeholder="Search everything: a name, a policy, “water shutoff”…" data-in="q" data-fid="q" value="${esc(window._q || '')}"></div>
  <div class="grid home-grid top-start"><div class="stack"><div class="card scorecard"><div class="row" style="gap:18px;align-items:center;flex-wrap:nowrap">${ring(done / C.length, 104, pct(done, C.length) + '%', 'ready')}<div style="flex:1;min-width:0"><h3 style="margin:0 0 4px">Binder readiness</h3><div class="small muted">${done} of ${C.length} essentials done. Fill the next one when you have five minutes.</div>
      ${C.filter(c => !c[2]).slice(0, 3).map(c => `<a class="next" href="#/${c[0]}">○ ${esc(c[1])} ›</a>`).join('')}${done === C.length ? '<div class="next done">🎉 Your binder is complete!</div>' : ''}</div></div></div>
    <div class="secgrid">${SEC_ORDER.map(k => { const [e, l, d, c] = SECTIONS[k], n = SEC(k).length; return `<a class="sectile" href="#/${k}" style="--c:${c}"><span class="se">${e}</span><b>${l}</b><small>${n ? plural(n, 'entry', 'entries') : esc(d)}</small></a>`; }).join('')}<a class="sectile" href="#/plan" style="--c:#ff8a65"><span class="se">🎒</span><b>Plan + go-bag</b><small>${(V.kit || []).filter(k => k.done).length}/${(V.kit || []).length} packed</small></a></div></div>
  <div class="stack"><div class="card"><h3>📅 Coming up</h3>${up.length ? up.slice(0, 8).map(([d, e, t, k]) => `<a class="lrow up ${d < 0 ? 'late' : d <= 7 ? 'soon' : ''}" href="#/${k}"><span>${e}</span><span class="t">${esc(t)}</span><small>${whenTxt(d)}</small></a>`).join('') : '<div class="small muted">Renewals, expiring passports, bills due this week and birthdays show up here.</div>'}</div>
    <div class="card ${revDue ? 'warn' : ''}"><h3>🔁 Check-up</h3><div class="small">${V.reviewed ? `Last reviewed ${fullDate(new Date(V.reviewed).toISOString().slice(0, 10))}.` : 'Not reviewed yet.'} Look it over every ${plural(num(s.reviewEvery) || 6, 'month')}: new meds, phone numbers, policies.</div><button class="btn sm" style="margin-top:10px" data-act="reviewed">✓ I reviewed everything today</button></div>
    <div class="card"><h3>🖨️ Share it safely</h3><div class="small">Print the binder for your fireproof box, wallet cards for everyone, and a letter telling your trusted person how to open this app.</div><div class="row" style="margin-top:10px"><a class="btn sm" href="#/print">Print binder</a><a class="btn sm" href="#/cards">Wallet cards</a><a class="btn sm" href="#/letter">Trusted-person letter</a></div></div></div></div>`; });
INPUT.q = el => { window._q = el.value; render(); };
ACT.reviewed = () => { V.reviewed = Date.now(); vsave(); toast('Marked as reviewed ✓'); };
function searchPage(q) { const hits = ITEMS().filter(e => Object.values(e).some(v => typeof v === 'string' && v.toLowerCase().includes(q)));
  return `${pageHead('Search', plural(hits.length, 'result'), '<button class="btn" data-act="clearQ">Clear search</button>')}<div class="card" style="margin-bottom:14px"><input type="search" data-in="q" data-fid="q" value="${esc(window._q)}"></div><div class="grid g2 top-start">${hits.map(entryCard).join('') || emptyMsg('Nothing found.')}</div>`; }
ACT.clearQ = () => { window._q = ''; render(); };

/* ---------- section pages ---------- */
function entryCard(e) { const F = fieldsOf(e.sec), [em, , , c] = SECTIONS[e.sec];
  const rows = F.slice(1).filter(([k]) => e[k] !== undefined && e[k] !== '' && e[k] !== null && String(e[k]) !== subOf(e)).map(([k, l, t]) => { let v = e[k];
    if (t === 'secret') return `<div class="fv"><small>${esc(l)}</small><span class="sec" data-sec="${esc(e.id)}:${k}">${mask(v)}</span><button class="iconbtn sm" data-act="reveal" data-id="${e.id}" data-k="${k}" title="Show">👁</button><button class="iconbtn sm" data-act="copyF" data-id="${e.id}" data-k="${k}" title="Copy">⧉</button></div>`;
    if (t === 'tel') v = telA(v); else if (t === 'email') v = `<a href="mailto:${esc(v)}">${esc(v)}</a>`; else if (t === 'date') v = esc(fullDate(v)) + (k === 'dob' ? ` <span class="muted">(${age(v)})</span>` : ''); else if (t === 'number' && k === 'amt') v = money(v); else v = esc(v).replace(/\n/g, '<br>');
    return `<div class="fv"><small>${esc(l)}</small><span>${v}</span></div>`; }).join('');
  return `<div class="card ecard" style="--c:${c}"><div class="spread"><div class="eh"><span class="eem">${e.sec === 'wishes' ? WISH_ICON[e.kind] || em : em}</span><div><b>${esc(titleOf(e))}</b>${subOf(e) ? `<small>${esc(subOf(e))}</small>` : ''}</div></div><button class="btn sm" data-act="editE" data-id="${e.id}">Edit</button></div>${rows ? `<div class="fvs">${rows}</div>` : ''}</div>`; }
const age = d => { const b = new Date(d + 'T00:00:00'), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a < 0 ? '' : a === 0 ? 'baby' : 'age ' + a; };
function secPage(k) { const [e, l, d] = SECTIONS[k]; let L = SEC(k), top = '';
  if (k === 'contacts') { const f = window._cf || 'all', roles = [...new Set(L.map(c => c.role))]; top = `<div class="chips" style="margin-bottom:14px"><button class="chip ${f === 'all' ? 'on' : ''}" data-act="cf" data-k="all">All</button>${roles.map(r => `<button class="chip ${f === r ? 'on' : ''}" data-act="cf" data-k="${esc(r)}">${esc(r === 'Emergency contact (ICE)' ? '🚨 ICE' : r)}</button>`).join('')}</div>`; if (f !== 'all') L = L.filter(c => c.role === f); L = [...L].sort((a, b) => isIce(b) - isIce(a)); }
  if (k === 'bills') { const mo = sum(L.map(b => { const a = num(b.amt), f = b.freq || 'Monthly'; return f === 'Yearly' ? a / 12 : f === 'Quarterly' ? a / 3 : f === 'Weekly' ? a * 52 / 12 : f === 'Every 2 weeks' ? a * 26 / 12 : a; }));
    top = `<div class="grid g3 tiles" style="margin-bottom:14px"><div class="card tile"><span class="lbl">Per month</span><b>${money0(mo)}</b><small>yearly bills spread out</small></div><div class="card tile"><span class="lbl">On autopay</span><b>${L.filter(b => b.auto === 'Yes').length}<i>/${L.length}</i></b><small>the rest need someone to pay</small></div><div class="card tile"><span class="lbl">Due next</span><b class="sm">${esc((upcoming().find(u => u[3] === 'bills') || [, , '—'])[2])}</b></div></div>`; L = [...L].sort((a, b) => num(a.due) - num(b.due)); }
  if (k === 'house') L = [...L].sort((a, b) => fieldsOf('house')[1][4].indexOf(a.cat) - fieldsOf('house')[1][4].indexOf(b.cat));
  return `${pageHead(`${e} ${l}`, d, `<button class="btn primary" data-act="addE" data-k="${k}">${ic('plus')} Add</button>`)}${top}<div class="grid g2 top-start">${L.map(entryCard).join('')}</div>${L.length ? '' : `<div class="card emptycard"><div class="se big">${e}</div><p>Nothing here yet.</p><button class="btn primary" data-act="addE" data-k="${k}">${ic('plus')} Add the first one</button></div>`}`; }
SEC_ORDER.forEach(k => route(k, () => secPage(k)));
ACT.cf = el => { window._cf = el.dataset.k; render(); };
function entryForm(e, isNew) { const k = e.sec, F = fieldsOf(k);
  formModal((isNew ? 'Add to ' : '') + SECTIONS[k][1], F.map(([key, label, type, ph, opts], i) => ({ name: key, label, type: type === 'secret' ? 'text' : type, placeholder: ph || '', options: opts, value: e[key] ?? (type === 'select' && opts ? opts[0] : ''), required: i === 0 && type !== 'select', half: ['date', 'number', 'tel', 'select'].includes(type) && !['textarea'].includes(type) })),
    d => { F.forEach(([key, , type]) => { if (d[key] !== undefined) e[key] = type === 'number' ? (d[key] === '' ? '' : num(d[key])) : d[key].trim(); }); e.upd = Date.now(); if (isNew) V.items.push(e); vsave(); toast(isNew ? 'Saved 🔒' : 'Updated ✓'); },
    { wide: true, del: isNew ? null : () => { V.items = V.items.filter(x => x !== e); vsave(); } }); }
ACT.addE = el => entryForm({ id: 'e' + uid(), sec: el.dataset.k }, true);
ACT.editE = el => { const e = ITEMS().find(x => x.id === el.dataset.id); if (e) entryForm(e, false); };
ACT.reveal = el => { const e = ITEMS().find(x => x.id === el.dataset.id), s = $(`[data-sec="${el.dataset.id}:${el.dataset.k}"]`); if (!e || !s) return; const on = s.classList.toggle('shown'); s.textContent = on ? e[el.dataset.k] : mask(e[el.dataset.k]); };
ACT.copyF = el => { const e = ITEMS().find(x => x.id === el.dataset.id); if (e) copyText(String(e[el.dataset.k]), 'Copied'); };

/* ---------- emergency view ---------- */
route('sos', () => { const C = SEC('contacts'), ice = C.filter(isIce), doc = C.filter(c => /Doctor|Pediatrician|Vet|Pharmacy/.test(c.role)), P = SEC('people'), plan = V.plan || {}, shut = SEC('house').filter(h => h.cat === 'Shutoffs');
  return `${pageHead('🚨 Emergency view', 'Big buttons. Tap a number to call.')}<a class="call911" href="tel:911">📞 Call 911</a>
  <div class="grid g2 top-start" style="margin-top:14px"><div class="stack"><div class="card"><h3>Call first</h3>${ice.map(c => `<div class="callrow"><div class="t"><b>${esc(c.n)}</b><small>${esc(c.notes || 'Emergency contact')}</small></div>${c.phone ? `<a class="btn primary" href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">📞 ${esc(c.phone)}</a>` : ''}</div>`).join('') || '<div class="small muted">Add contacts with the role “Emergency contact (ICE)”.</div>'}
      ${doc.map(c => `<div class="callrow"><div class="t"><b>${esc(c.n)}</b><small>${esc(c.role)}</small></div>${c.phone ? `<a class="btn" href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a>` : ''}</div>`).join('')}</div>
    <div class="card"><h3>📍 Where we meet</h3>${[['Near home', plan.meetNear], ['Outside the neighborhood', plan.meetFar], ['Out-of-town contact', plan.outTown], ['Shelter in', plan.shelterIn]].filter(x => x[1]).map(([l, v]) => `<div class="fv"><small>${l}</small><span><b>${esc(v)}</b></span></div>`).join('') || '<div class="small muted"><a href="#/plan">Add your meeting spots</a></div>'}</div>
    ${shut.length ? `<div class="card"><h3>🔧 Shutoffs</h3>${shut.map(h => `<div class="fv"><small>${esc(h.n)}</small><span>${esc(h.where || '')}</span></div>`).join('')}</div>` : ''}</div>
  <div class="stack">${P.map(p => `<div class="card medcard"><div class="spread"><h3 style="margin:0">${esc(p.n)}</h3><span class="blood">${esc(p.blood || '?')}</span></div><small class="muted">${esc([p.rel, p.dob ? age(p.dob) : ''].filter(Boolean).join(' · '))}</small>
      ${p.allergies ? `<div class="allergy">⚠️ Allergies: <b>${esc(p.allergies)}</b></div>` : ''}${p.conditions ? `<div class="fv"><small>Conditions</small><span>${esc(p.conditions)}</span></div>` : ''}${p.meds ? `<div class="fv"><small>Medications</small><span>${esc(p.meds)}</span></div>` : ''}${p.doctor ? `<div class="fv"><small>Doctor</small><span>${esc(p.doctor)} ${telA(p.doctorPhone)}</span></div>` : ''}${p.insurer ? `<div class="fv"><small>Insurance</small><span>${esc(p.insurer)}</span></div>` : ''}</div>`).join('') || emptyMsg('Add family members to see their medical info here.')}</div></div>`; });
