/* Just in Case — plan + go-bag, print, wallet cards, letter, settings, guide, lock, onboarding */
'use strict';
/* ---------- plan + kit ---------- */
route('plan', () => { const plan = V.plan || (V.plan = {}), kit = V.kit || [], done = kit.filter(k => k.done).length, cats = [...new Set(kit.map(k => k.cat))];
  return `${pageHead('🎒 Emergency plan + go-bag', 'Where everyone goes, who everyone calls, and what you grab')}<div class="grid g2 top-start"><div class="card"><h3>📍 Our plan</h3>${PLAN.map(([k, l, ph]) => `<label class="f">${esc(l)}</label>${k === 'notes' || k === 'routes' ? `<textarea rows="2" data-change="plan" data-k="${k}" placeholder="${esc(ph)}">${esc(plan[k] || '')}</textarea>` : `<input type="text" data-change="plan" data-k="${k}" value="${esc(plan[k] || '')}" placeholder="${esc(ph)}">`}`).join('')}</div>
  <div class="card"><div class="spread"><h3>🎒 Go-bag checklist</h3><span class="mpill">${done}/${kit.length}</span></div><div class="pbar" style="margin:8px 0 12px"><i style="width:${pct(done, kit.length)}%"></i></div>
    ${cats.map(c => `<div class="kcat">${esc(c)}</div>${kit.filter(k => k.cat === c).map(k => { const d = k.exp ? daysTo(k.exp) : null; return `<div class="krow ${k.done ? 'done' : ''}"><label class="row" style="flex:1;min-width:0"><input type="checkbox" data-change="kit" data-id="${k.id}" ${k.done ? 'checked' : ''}><span>${esc(k.n)}</span></label>${d !== null ? `<span class="mpill ${d < 0 ? 'bad' : d <= 45 ? 'ok' : ''}" title="Expires">${d < 0 ? 'expired' : 'exp ' + shortDate(k.exp)}</span>` : ''}<button class="x" data-act="kitExp" data-id="${k.id}" title="Expiry date">📅</button><button class="x" data-act="kitDel" data-id="${k.id}" title="Remove">×</button></div>`; }).join('')}`).join('')}
    <form data-form="kitAdd" class="row" style="margin-top:12px"><input type="text" name="n" placeholder="Add an item" required style="flex:1"><button class="btn sm primary">Add</button></form></div></div>`; });
const shortDate = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
CHANGE.plan = el => { V.plan[el.dataset.k] = el.value.trim(); commit(); toast('Saved ✓'); };
CHANGE.kit = el => { const k = V.kit.find(x => x.id === el.dataset.id); k.done = el.checked; vsave(); };
ACT.kitDel = el => { V.kit = V.kit.filter(x => x.id !== el.dataset.id); vsave(); };
ACT.kitExp = el => { const k = V.kit.find(x => x.id === el.dataset.id); formModal('Expiry date', [{ name: 'exp', label: k.n, type: 'date', value: k.exp }], d => { k.exp = d.exp; vsave(); }); };
FORMS.kitAdd = (f, d) => { V.kit.push({ id: 'k' + uid(), cat: 'My extras', n: d.n.trim(), done: false, exp: '' }); vsave(); };

/* ---------- print binder ---------- */
route('print', () => { const sel = window._ps || (window._ps = [...SEC_ORDER, 'plan']), hide = window._ph !== false, s = S.settings;
  const val = (e, k, t) => t === 'secret' ? (hide ? '•••• ' + String(e[k]).slice(-4) : e[k]) : t === 'date' ? fullDate(e[k]) : t === 'number' && k === 'amt' ? money(e[k]) : e[k];
  const pages = sel.filter(k => k !== 'plan').map(k => { const L = SEC(k); if (!L.length) return ''; const [em, l] = SECTIONS[k];
    return `<section class="pp"><h2>${em} ${esc(l)}</h2>${L.map(e => `<div class="pe"><b>${esc(titleOf(e))}</b>${subOf(e) ? ` <span class="muted">· ${esc(subOf(e))}</span>` : ''}<table>${fieldsOf(k).slice(1).filter(([kk]) => e[kk] !== undefined && e[kk] !== '').map(([kk, lab, t]) => `<tr><td>${esc(lab)}</td><td>${esc(val(e, kk, t)).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table></div>`).join('')}</section>`; }).join('');
  const plan = sel.includes('plan') ? `<section class="pp"><h2>🎒 Emergency plan</h2><table>${PLAN.filter(([k]) => V.plan[k]).map(([k, l]) => `<tr><td>${esc(l)}</td><td>${esc(V.plan[k])}</td></tr>`).join('')}</table><h3>Go-bag</h3><div class="pkit">${V.kit.map(k => `<div>${k.done ? '☑' : '☐'} ${esc(k.n)}${k.exp ? ` <span class="muted">(exp ${shortDate(k.exp)})</span>` : ''}</div>`).join('')}</div></section>` : '';
  return `${pageHead('🖨️ Print the binder', 'Pick sections, then print or save as PDF. Keep the paper copy somewhere safe.', `<button class="btn primary" data-act="print">${ic('print')} Print</button>`)}
  <div class="card noprint" style="margin-bottom:14px"><div class="chips">${[...SEC_ORDER, 'plan'].map(k => `<button class="chip ${sel.includes(k) ? 'on' : ''}" data-act="ps" data-k="${k}">${k === 'plan' ? '🎒 Plan' : SECTIONS[k][0] + ' ' + SECTIONS[k][1]}</button>`).join('')}</div><label class="row" style="margin-top:12px"><input type="checkbox" data-change="ph" ${hide ? 'checked' : ''}> Hide secret numbers (show only the last 4)</label></div>
  <div class="psheet binder"><div class="pcover"><div class="pk">Family emergency binder</div><h1>${esc(s.family || 'Our family')}</h1><p>Printed ${fullDate(today())}. If you are reading this, start with the emergency contacts.</p></div>${pages}${plan}</div>`; });
ACT.ps = el => { const k = el.dataset.k, a = window._ps; window._ps = a.includes(k) ? a.filter(x => x !== k) : [...a, k]; render(); };
CHANGE.ph = el => { window._ph = el.checked; render(); };
ACT.print = () => window.print();

/* ---------- wallet cards ---------- */
route('cards', () => { const P = SEC('people'), ice = SEC('contacts').filter(isIce).slice(0, 2);
  return `${pageHead('💳 Wallet cards', 'One card per person: medical info + who to call. Print, cut, fold.', `<button class="btn primary" data-act="print">${ic('print')} Print</button>`)}
  <div class="wcards">${P.map(p => `<div class="wcard"><div class="wh"><b>IN CASE OF EMERGENCY</b><span>${esc(p.blood || '')}</span></div><div class="wn">${esc(p.n)}</div><div class="wl">${p.dob ? 'Born ' + esc(fullDate(p.dob)) : ''}</div>
    <div class="wl"><b>Allergies:</b> ${esc(p.allergies || 'none known')}</div>${p.conditions ? `<div class="wl"><b>Conditions:</b> ${esc(p.conditions)}</div>` : ''}${p.meds ? `<div class="wl"><b>Meds:</b> ${esc(p.meds)}</div>` : ''}
    <div class="wice">${ice.map(c => `<div><b>${esc(c.n)}</b> ${esc(c.phone || '')}</div>`).join('') || '<div>Add ICE contacts</div>'}${p.doctor ? `<div>Dr: ${esc(p.doctor)} ${esc(p.doctorPhone || '')}</div>` : ''}</div></div>`).join('') || emptyMsg('Add family members first.')}</div>`; });

/* ---------- trusted-person letter ---------- */
route('letter', () => { const s = S.settings, L = V.letter || {};
  return `${pageHead('💌 Letter to your trusted person', 'Tells them this binder exists and how to open it. Print it and keep it with your will.', `<button class="btn primary" data-act="print">${ic('print')} Print</button>`)}
  <div class="grid g2 top-start"><div class="card noprint"><label class="f">Their name</label><input type="text" data-change="letter" data-k="to" value="${esc(L.to || '')}" placeholder="Aunt Kay"><label class="f">Where the password is kept</label><input type="text" data-change="letter" data-k="pw" value="${esc(L.pw || '')}" placeholder="Sealed envelope in the fireproof box"><label class="f">Where the paper binder is</label><input type="text" data-change="letter" data-k="paper" value="${esc(L.paper || '')}" placeholder="Fireproof box, hall closet"><label class="f">Personal note</label><textarea rows="4" data-change="letter" data-k="note">${esc(L.note || '')}</textarea><div class="small muted" style="margin-top:8px">Never write the password itself in this letter.</div></div>
  <div class="psheet letter"><p>Dear ${esc(L.to || '_____')},</p><p>If you are reading this, something has happened and you are helping our family. Thank you. Everything you need is in our <b>Just in Case</b> binder: contacts, medical info, accounts, bills, insurance, where our papers are, and what we want.</p>
    <p><b>1. Open it:</b> go to <span class="url">${esc(location.origin + location.pathname)}</span> on a phone or computer and sign in with ${s.name ? esc(s.name) + '’s' : 'our'} account.</p><p><b>2. Unlock it:</b> the binder password is kept here: <b>${esc(L.pw || '_____________________')}</b>.</p><p><b>3. Paper copy:</b> ${esc(L.paper || '_____________________')}.</p><p><b>4. Start with:</b> the Emergency view (big red button), then Bills, so nothing gets cut off.</p>${L.note ? `<p>${esc(L.note).replace(/\n/g, '<br>')}</p>` : ''}<p>With love,<br>${esc(s.name || '')} ${s.family ? '· ' + esc(s.family) : ''}</p></div></div>`; });
CHANGE.letter = el => { V.letter = { ...(V.letter || {}), [el.dataset.k]: el.value.trim() }; vsave(); };

/* ---------- settings ---------- */
route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack"><div class="card"><h3>👋 You</h3><div class="two"><div><label class="f">Your name</label><input type="text" data-in="set" data-k="name" data-fid="sname" value="${esc(s.name)}"></div><div><label class="f">Family name</label><input type="text" data-in="set" data-k="family" data-fid="sfam" value="${esc(s.family)}"></div></div>
    <label class="f">Remind me to review every</label><select data-change="setn" data-k="reviewEvery">${[3, 6, 12].map(v => `<option value="${v}" ${num(s.reviewEvery) === v ? 'selected' : ''}>${v} months</option>`).join('')}</select><label class="f">Currency</label><select data-change="set" data-k="currency">${CURRENCIES.map(c => `<option ${s.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="card"><h3>🔒 Lock</h3><label class="f">Lock after no activity</label><select data-change="setn" data-k="lockMin">${[[5, '5 minutes'], [10, '10 minutes'], [30, '30 minutes'], [60, '1 hour'], [0, 'Never']].map(([v, l]) => `<option value="${v}" ${num(s.lockMin) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="lockOnHide" ${s.lockOnHide ? 'checked' : ''}> Lock when I switch apps or tabs</label><div class="row" style="margin-top:14px"><button class="btn" data-act="chgMaster">Change binder password</button><button class="btn" data-act="lockNow">Lock now</button></div>
    <label class="f">Password hint</label><input type="text" data-in="set" data-k="hint" data-fid="hint" value="${esc(s.hint)}" placeholder="Something your trusted person would understand"><div class="small muted">Stored without encryption. Never write the password itself.</div></div>${syncCard()}</div>
    <div class="stack">${lookCard()}${backupCard()}<div class="card"><h3>🛡️ How your binder is protected</h3><div class="small">Everything is encrypted on this device with AES-256-GCM, using a key made from your binder password (PBKDF2-SHA256, 600,000 rounds). Only encrypted data is saved and synced. The password is never stored or sent anywhere, so nobody can reset it: write it down for your trusted person with the <a href="#/letter">letter</a>.</div></div>${installCard()}<div class="card"><h3>🗑️ Start over</h3><button class="btn danger" data-act="reset">Erase this binder from this device</button></div></div></div>`; });
ACT.lockNow = () => lock('Binder locked 🔒');
ACT.chgMaster = () => formModal('Change binder password', [{ type: 'html', html: `<label class="f">Current password</label><input type="password" name="old" required autocomplete="current-password"><label class="f">New password</label><input type="password" name="nw" required minlength="10" data-in="mm" autocomplete="new-password"><div id="mm">${meter('')}</div><label class="f">Repeat new password</label><input type="password" name="nw2" required autocomplete="new-password"><div class="small" id="cmmsg" style="color:var(--no);min-height:18px;margin-top:6px"></div>` }], async (d, f) => {
  const o = f.old.value, n = f.nw.value, n2 = f.nw2.value, msg = $('#cmmsg');
  if (n.length < 10) { msg.textContent = 'Use at least 10 characters.'; return false; } if (n !== n2) { msg.textContent = 'The new passwords don’t match.'; return false; }
  const r = await changeMaster(o, n); if (r !== true) { msg.textContent = r.replace('master', 'binder'); return false; } toast('Password changed ✓ Tell your trusted person.'); render(); });
INPUT.mm = el => { const b = $('#mm'); if (b) b.innerHTML = meter(el.value); };
ACT.reset = async () => { if (await confirmBox('Erase this binder from this device? If sync is on, sign out first or it will come back.', 'Erase')) { VKEY = null; V = null; VCT = ''; S = defaultState(); if (IS_DEMO) seedDemo(); await DB.set('kv', IS_DEMO ? 'demo' : 'state', S); location.reload(); } };

/* ---------- guide + tour ---------- */
const GUIDE = [['Start with the essentials', 'The readiness score on the home page shows the next thing to fill in. Five minutes at a time is enough.'], ['Family members', 'Add everyone: allergies, medications, blood type, doctor and insurance numbers. This powers the Emergency view and the wallet cards.'],
  ['Emergency view', 'One tap shows big call buttons, everyone’s allergies and meds, your meeting spots and shutoffs. Perfect for a babysitter or a stressful moment.'], ['Money, bills, insurance', 'List accounts, who the beneficiary is, which bills are on autopay and when each policy renews. Coming-up dates appear on the home page.'],
  ['Papers + digital life', 'Write where the will, passports, deeds and titles are. For each online account, say what should happen to it.'], ['Plan + go-bag', 'Pick meeting spots and an out-of-town contact. Tick off the go-bag checklist and add expiry dates for food, water and meds.'],
  ['Print + share', 'Print the binder (secret numbers hidden if you want), wallet cards for everyone, and a letter that tells your trusted person how to open this app.'], ['Private by design', 'Everything is encrypted with your binder password before it is saved or synced. Nobody else, including us, can read it.'], ['Every device', 'Sign in on your phone and laptop to sync. Install it from the browser menu to use it like an app, even offline.']];
route('help', () => guidePage('How to use your family binder', GUIDE));
const TOUR = [['🌼', 'Welcome to Just in Case', 'Your family’s emergency binder, always with you.'], ['🚨', 'Emergency view', 'Calls, allergies, meds and meeting spots in one tap.'], ['📋', 'Fill it bit by bit', 'The readiness score shows what to add next.'], ['🔒', 'Locked and private', 'Encrypted with a password only your family knows.']];
ACT.tour = () => tourModal(TOUR);
/* ---------- lock screen ---------- */
function renderLock() {
  document.body.className = bodyClass() + ' onbmode lockmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  $('#view').innerHTML = `${IS_DEMO ? `<div class="demo-banner noprint"><span>${DEMO_MSG}</span></div>` : ''}<div class="onb card lock"><div class="orb o1"></div><div class="orb o2"></div><div style="position:relative;z-index:1" class="center">${LOGO.replace('width="38" height="38"', 'width="86" height="86"')}<h1 class="page-title">Just in Case</h1><p class="sub">${S.settings.name ? `Welcome back, ${esc(S.settings.name)}. ` : ''}Enter your binder password to open it.</p></div>
    <form id="lockform" style="position:relative;z-index:1"><div class="pwf"><input type="password" name="pw" id="mpw" placeholder="Binder password" autocomplete="current-password" required ${IS_DEMO ? `value="${DEMO_PW}"` : ''}><button type="button" class="iconbtn" id="lshow" title="Show">${ic('search', 16)}</button></div>
    <div class="small" id="lockmsg" style="color:var(--no);min-height:18px;margin-top:6px"></div>${S.settings.hint ? `<details class="small"><summary>Show my hint</summary>${esc(S.settings.hint)}</details>` : ''}
    <div class="actions"><button class="btn primary" type="submit" style="width:100%;padding:12px">Unlock</button></div></form></div>`;
  const f = $('#lockform'), i = $('#mpw'); if (matchMedia('(min-width:821px)').matches) i.focus();
  $('#lshow').onclick = () => { i.type = i.type === 'password' ? 'text' : 'password'; };
  f.addEventListener('submit', async e => { e.preventDefault(); const b = $('button[type=submit]', f); b.disabled = true; b.textContent = 'Unlocking…';
    if (await unlock(i.value)) { render(); } else { b.disabled = false; b.textContent = 'Unlock'; $('#lockmsg').textContent = 'That’s not the right binder password.'; i.select(); } });
}

/* ---------- onboarding: create the vault ---------- */
let OB = { step: 0 };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center">${LOGO.replace('width="38" height="38"', 'width="86" height="86"')}</div><div class="kicker center">family emergency binder</div><h1 class="page-title center" style="font-size:46px">Just in Case</h1><p class="sub center">Everything your family would need if something happened, locked and ready.</p>
    <div class="two"><div><label class="f">Your name</label><input type="text" id="ob-name" value="${esc(s.name)}" placeholder="Jess"></div><div><label class="f">Family name</label><input type="text" id="ob-fam" value="${esc(s.family)}" placeholder="The Parkers"></div></div>${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="obh">Lock your binder</h2><p class="sub">Your binder holds ID numbers and medical info, so it’s encrypted on your device. Pick a password you and your trusted person can remember. A short sentence works well.</p>
    <label class="f">Binder password</label><div class="pwf"><input type="password" id="ob-pw" data-in="obpw" autocomplete="new-password" placeholder="At least 10 characters"><button type="button" class="iconbtn" data-act="obShow" title="Show">${ic('search', 16)}</button></div><div id="obm">${meter('')}</div>
    <label class="f">Type it again</label><input type="password" id="ob-pw2" autocomplete="new-password">
    <label class="f">Hint (optional)</label><input type="text" id="ob-hint" value="${esc(s.hint)}" placeholder="Not the password itself">
    <label class="row" style="margin-top:14px;align-items:flex-start"><input type="checkbox" id="ob-ok"> <span class="small">I understand nobody can recover my binder password if I forget it. I’ll keep it somewhere my trusted person can find it.</span></label>
    <div class="small" id="obmsg" style="color:var(--no);min-height:18px;margin-top:6px"></div>`;
  if (st === 2) body = `<h2 class="obh">Pick your look</h2>${themePicker(s.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 2 ? 'obNext' : 'obDone'}">${st < 2 ? 'Next' : 'Create my binder'}</button></div></div>`;
}
INPUT.obpw = el => { $('#obm').innerHTML = meter(el.value); };
ACT.obShow = () => { ['#ob-pw', '#ob-pw2'].forEach(s => { const i = $(s); i.type = i.type === 'password' ? 'text' : 'password'; }); };
ACT.obNext = () => {
  if (OB.step === 0) { S.settings.name = $('#ob-name').value.trim(); S.settings.family = $('#ob-fam').value.trim(); }
  if (OB.step === 1) { const p = $('#ob-pw').value, m = $('#obmsg'); if (p.length < 10) return m.textContent = 'Use at least 10 characters.'; if (strength(p).score < 2) return m.textContent = 'Make it a little harder to guess: add a word or two.'; if (p !== $('#ob-pw2').value) return m.textContent = 'The two passwords don’t match.'; if (!$('#ob-ok').checked) return m.textContent = 'Please tick the box to continue.'; OB.pw = p; S.settings.hint = $('#ob-hint').value.trim(); }
  OB.step++; renderOnboarding(); };
ACT.obBack = () => { OB.step--; renderOnboarding(); };
ACT.obDone = async el => { if (!OB.pw) { OB.step = 1; return renderOnboarding(); } el.disabled = true; el.textContent = 'Creating…'; await createVault(OB.pw, { items: S.settings.name ? [{ id: 'e' + uid(), sec: 'people', n: S.settings.name, rel: 'Me', upd: Date.now() }] : [] }); OB = { step: 0 }; S.onboarded = true; S.settings.lastOpen = today(); save(false); go('/home'); render(); setTimeout(() => tourModal(TOUR), 300); };
