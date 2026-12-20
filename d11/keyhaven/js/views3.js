/* ================= Keyhaven: settings, guide, onboarding, lock screen ================= */
'use strict';
route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack"><div class="card"><h3>🔒 Security</h3>
    <label class="f">Auto-lock after</label><select data-change="setn" data-k="lockMin">${[[1, '1 minute'], [5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, '1 hour'], [0, 'Never']].map(([v, l]) => `<option value="${v}" ${num(s.lockMin) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <label class="f">Clear copied passwords after</label><select data-change="setn" data-k="clipSec">${[[15, '15 seconds'], [30, '30 seconds'], [60, '1 minute'], [0, 'Never']].map(([v, l]) => `<option value="${v}" ${num(s.clipSec) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <label class="row" style="margin-top:12px"><input type="checkbox" data-change="setb" data-k="lockOnHide" ${s.lockOnHide ? 'checked' : ''}> Lock when I switch apps or tabs</label>
    <div class="row" style="margin-top:14px"><button class="btn" data-act="chgMaster">Change master password</button><button class="btn" data-act="lockNow">Lock now</button></div>
    <label class="f">Master password hint</label><input type="text" data-in="set" data-k="hint" data-fid="hint" value="${esc(s.hint)}" placeholder="Something only you understand"><div class="small muted">Stored without encryption. Never write the password itself.</div></div>
    <div class="card"><h3>👋 You</h3><label class="f">Name</label><input type="text" data-in="set" data-k="name" data-fid="sname" value="${esc(s.name)}"></div>
    ${syncCard()}</div><div class="stack">${lookCard()}${backupCard()}<div class="card"><h3>🛡️ How your vault is protected</h3><div class="small">Your items are encrypted on this device with AES-256-GCM, using a key made from your master password with PBKDF2-SHA256 (600,000 rounds). Only encrypted data is saved and synced. Your master password is never stored or sent anywhere, so it can’t be reset. Print your <a href="#/kit">emergency kit</a>.</div></div>${installCard()}</div></div>`; });
ACT.chgMaster = () => { const m = formModal('Change master password', [{ type: 'html', html: `<label class="f">Current master password</label><input type="password" name="old" required autocomplete="current-password"><label class="f">New master password</label><input type="password" name="nw" required minlength="10" data-in="mm" autocomplete="new-password"><div id="mm">${meter('')}</div><label class="f">Repeat new password</label><input type="password" name="nw2" required autocomplete="new-password"><div class="small" id="cmmsg" style="color:var(--no);min-height:18px;margin-top:6px"></div>` }], async (d, f) => {
  const o = f.old.value, n = f.nw.value, n2 = f.nw2.value, msg = $('#cmmsg');
  if (n.length < 10) { msg.textContent = 'Use at least 10 characters.'; return false; } if (n !== n2) { msg.textContent = 'The new passwords don’t match.'; return false; }
  const r = await changeMaster(o, n); if (r !== true) { msg.textContent = r; return false; } toast('Master password changed ✓ Use it on your other devices too.'); render(); }); };
INPUT.mm = el => { const b = $('#mm'); if (b) b.innerHTML = meter(el.value); };

const GUIDE = [['Your master password', 'It unlocks everything and is never stored, so nobody can reset it. Print the emergency kit and keep it somewhere safe.'], ['Add items', 'Logins, cards, bank accounts, Wi-Fi, ID documents, software licenses and secure notes. Tap + Add item.'],
  ['Copy, don’t type', 'Tap the key icon to copy a password. It clears from your clipboard after 30 seconds.'], ['Generator', 'Make random passwords or easy-to-type passphrases. Tap the dice in any password field.'],
  ['Security check', 'Find weak, reused, old and leaked passwords and fix the worst first.'], ['2-step codes', 'Paste a site’s 2FA setup key into a login and Keyhaven shows the live 6-digit code.'],
  ['Import', 'Export a CSV from Chrome, Safari, Bitwarden, 1Password or LastPass, then import it here. Delete the CSV afterwards.'], ['Sync', 'Sign in with the same account on each device. Only encrypted data is synced, and you unlock with your master password on each one.'],
  ['Auto-lock', 'The vault locks itself after a few minutes. Change the timer in Settings.'], ['Backup', 'Download an encrypted backup from Settings. Only your master password can open it.']];
route('help', () => guidePage('How to use your password vault', GUIDE));
const TOUR = [['🔐', 'Welcome to Keyhaven', 'Every password, card and code in one locked place.'], ['🧠', 'One password to remember', 'Your master password unlocks the vault. Nobody else can.'], ['📋', 'Tap to copy', 'Copy usernames and passwords in one tap.'], ['🛡️', 'Stay safe', 'The security check shows weak, reused and leaked passwords.']];
ACT.tour = () => tourModal(TOUR);

/* ---------- lock screen ---------- */
function renderLock() {
  document.body.className = bodyClass() + ' onbmode lockmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  $('#view').innerHTML = `${IS_DEMO ? `<div class="demo-banner noprint"><span>${DEMO_MSG}</span></div>` : ''}<div class="onb card lock"><div class="orb o1"></div><div class="orb o2"></div><div style="position:relative;z-index:1" class="center">${SHIELD.replace('width="38" height="38"', 'width="86" height="86"')}<h1 class="page-title">Keyhaven</h1><p class="sub">${S.settings.name ? `Welcome back, ${esc(S.settings.name)}. ` : ''}Enter your master password to unlock.</p></div>
    <form id="lockform" style="position:relative;z-index:1"><div class="pwf"><input type="password" name="pw" id="mpw" placeholder="Master password" autocomplete="current-password" required ${IS_DEMO ? `value="${DEMO_PW}"` : ''}><button type="button" class="iconbtn" id="lshow" title="Show">${ic('search', 16)}</button></div>
    <div class="small" id="lockmsg" style="color:var(--no);min-height:18px;margin-top:6px"></div>${S.settings.hint ? `<details class="small"><summary>Show my hint</summary>${esc(S.settings.hint)}</details>` : ''}
    <div class="actions"><button class="btn primary" type="submit" style="width:100%;padding:12px">Unlock</button></div></form></div>`;
  const f = $('#lockform'), i = $('#mpw'); if (matchMedia('(min-width:821px)').matches) i.focus();
  $('#lshow').onclick = () => { i.type = i.type === 'password' ? 'text' : 'password'; };
  f.addEventListener('submit', async e => { e.preventDefault(); const b = $('button[type=submit]', f); b.disabled = true; b.textContent = 'Unlocking…';
    if (await unlock(i.value)) { render(); } else { b.disabled = false; b.textContent = 'Unlock'; $('#lockmsg').textContent = 'That’s not the right master password.'; i.select(); } });
}

/* ---------- onboarding: create the vault ---------- */
let OB = { step: 0 };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center">${SHIELD.replace('width="38" height="38"', 'width="86" height="86"')}</div><div class="kicker center">password vault</div><h1 class="page-title center" style="font-size:46px">Keyhaven</h1><p class="sub center">Every password, card and code, locked with one key only you hold.</p>
    <label class="f">Your name</label><input type="text" id="ob-name" value="${esc(s.name)}" placeholder="Grace">${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="obh">Create your master password</h2><p class="sub">This is the one password you remember. Make it long: a short sentence works well.</p>
    <label class="f">Master password</label><div class="pwf"><input type="password" id="ob-pw" data-in="obpw" autocomplete="new-password" placeholder="At least 10 characters"><button type="button" class="iconbtn" data-act="obShow" title="Show">${ic('search', 16)}</button></div><div id="obm">${meter('')}</div>
    <label class="f">Type it again</label><input type="password" id="ob-pw2" autocomplete="new-password">
    <label class="f">Hint (optional)</label><input type="text" id="ob-hint" value="${esc(s.hint)}" placeholder="Not the password itself">
    <label class="row" style="margin-top:14px;align-items:flex-start"><input type="checkbox" id="ob-ok"> <span class="small">I understand nobody can recover my master password if I forget it. I’ll print the emergency kit.</span></label>
    <div class="small" id="obmsg" style="color:var(--no);min-height:18px;margin-top:6px"></div>`;
  if (st === 2) body = `<h2 class="obh">Pick your look</h2>${themePicker(s.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 2 ? 'obNext' : 'obDone'}">${st < 2 ? 'Next' : 'Create my vault'}</button></div></div>`;
}
INPUT.obpw = el => { $('#obm').innerHTML = meter(el.value); };
ACT.obShow = () => { ['#ob-pw', '#ob-pw2'].forEach(s => { const i = $(s); i.type = i.type === 'password' ? 'text' : 'password'; }); };
ACT.obNext = () => {
  if (OB.step === 0) S.settings.name = $('#ob-name').value.trim();
  if (OB.step === 1) { const p = $('#ob-pw').value, m = $('#obmsg'); if (p.length < 10) return m.textContent = 'Use at least 10 characters.'; if (strength(p).score < 2) return m.textContent = 'Make it a little harder to guess: add a word or two.'; if (p !== $('#ob-pw2').value) return m.textContent = 'The two passwords don’t match.'; if (!$('#ob-ok').checked) return m.textContent = 'Please tick the box to continue.'; OB.pw = p; S.settings.hint = $('#ob-hint').value.trim(); }
  OB.step++; renderOnboarding(); };
ACT.obBack = () => { OB.step--; renderOnboarding(); };
ACT.obDone = async el => { if (!OB.pw) { OB.step = 1; return renderOnboarding(); } el.disabled = true; el.textContent = 'Creating…'; await createVault(OB.pw); OB = { step: 0 }; S.onboarded = true; S.settings.lastOpen = today(); save(false); go('/home'); render(); setTimeout(() => tourModal(TOUR), 300); };
