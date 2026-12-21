/* Just in Case — encrypted binder: PBKDF2-SHA256 (600k) + AES-GCM-256 in the browser.
   Only ciphertext is stored and synced. The master password and the key never leave this tab. */
'use strict';
const ITER = 600000;
let VKEY = null, V = null, VCT = '', _chain = Promise.resolve(), _last = Date.now();
const enc = new TextEncoder(), dec = new TextDecoder();
function b64(buf) { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pw, salt, iter) { const base = await crypto.subtle.importKey('raw', enc.encode(String(pw).normalize('NFKC')), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
async function encryptJSON(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
async function decryptJSON(key, iv, ct) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(ct)); return JSON.parse(dec.decode(pt)); }
const emptyVault = () => ({ items: [], kit: defaultKit(), plan: {}, reviewed: 0 });
async function createVault(pw, init = {}) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  VKEY = await deriveKey(pw, salt, ITER); V = Object.assign(emptyVault(), init);
  const e = await encryptJSON(VKEY, V); S.vault = { salt: b64(salt), iter: ITER, ...e }; VCT = e.ct; _last = Date.now(); save(false);
}
async function unlock(pw) {
  const v = S.vault; if (!v) return false;
  try { const k = await deriveKey(pw, unb64(v.salt), v.iter || ITER); const d = await decryptJSON(k, v.iv, v.ct); VKEY = k; V = Object.assign(emptyVault(), d); VCT = v.ct; _last = Date.now(); return true; } catch { return false; }
}
function lock(msg) { VKEY = null; V = null; VCT = ''; closeModal(); render(); if (msg) toast(msg); }
function commit() { const run = async () => { if (!VKEY || !V) return; const e = await encryptJSON(VKEY, V); S.vault = { ...S.vault, ...e }; VCT = e.ct; save(false); }; _chain = _chain.then(run, run); return _chain; }
function vsave() { commit(); render(); }
async function changeMaster(oldpw, newpw) {
  if (!await verifyMaster(oldpw)) return 'Your current master password is not right.';
  const salt = crypto.getRandomValues(new Uint8Array(16)); const k = await deriveKey(newpw, salt, ITER); const e = await encryptJSON(k, V);
  VKEY = k; S.vault = { salt: b64(salt), iter: ITER, ...e }; VCT = e.ct; save(false); return true;
}
async function verifyMaster(pw) { const v = S.vault; try { const k = await deriveKey(pw, unb64(v.salt), v.iter || ITER); await decryptJSON(k, v.iv, v.ct); return true; } catch { return false; } }
/* another device changed the vault: decrypt the new copy, or lock if the master password changed there */
let _refreshing = false;
async function refreshVault() { if (_refreshing) return; _refreshing = true; try { const d = await decryptJSON(VKEY, S.vault.iv, S.vault.ct); V = Object.assign(emptyVault(), d); VCT = S.vault.ct; render(); } catch { lock('Your master password was changed on another device. Unlock with the new one.'); } finally { _refreshing = false; } }
const needLock = () => !!(S.onboarded && S.vault && !VKEY);
/* auto-lock */
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(e => addEventListener(e, () => { _last = Date.now(); }, { passive: true }));
setInterval(() => { const m = num(S.settings.lockMin); if (VKEY && m > 0 && Date.now() - _last > m * 60000) lock('Locked after ' + plural(m, 'minute') + ' of no activity'); }, 5000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && VKEY && S.settings.lockOnHide && !IS_DEMO) lock(); });

function rnd(n) { const max = Math.floor(0x100000000 / n) * n; const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= max); return a[0] % n; }
/* ---------- strength ---------- */
const COMMON = ['password', '123456', '12345678', 'qwerty', 'abc123', 'letmein', 'welcome', 'monkey', 'dragon', 'iloveyou', 'sunshine', 'princess', 'football', 'baseball', 'master', 'shadow', 'superman', 'admin', 'login', 'starwars', 'hello', 'freedom', 'whatever', 'qazwsx', 'trustno1', 'passw0rd', 'michael', 'jennifer', 'jordan', 'hunter', 'charlie', 'summer', 'flower', 'sunflower', 'music', 'love', 'secret', 'cookie', 'butterfly', 'chocolate'];
function strength(pw) {
  pw = String(pw || ''); if (!pw) return { score: 0, bits: 0, label: 'Empty' };
  const low = pw.toLowerCase(); let pool = 0; if (/[a-z]/.test(pw)) pool += 26; if (/[A-Z]/.test(pw)) pool += 26; if (/\d/.test(pw)) pool += 10; if (/[^A-Za-z0-9]/.test(pw)) pool += 20;
  let bits = pw.length * Math.log2(Math.max(pool, 2));
  const parts = low.split(/[^a-z]+/).filter(Boolean); const wordy = parts.length >= 3 && parts.every(p => WORDS.includes(p));
  if (wordy) bits = Math.max(bits * .5, parts.length * Math.log2(WORDS.length) + (/\d/.test(pw) ? 6 : 0));
  if (COMMON.some(c => low.replace(/[^a-z]/g, '').includes(c))) bits = Math.min(bits, 18 + Math.max(0, pw.length - 10) * 2);
  if (/(.)\1{2,}/.test(pw)) bits -= 8; if (/(?:0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf)/i.test(pw)) bits -= 10; if (/(19|20)\d\d/.test(pw)) bits -= 6;
  bits = Math.max(0, Math.round(bits)); const score = bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  return { score, bits, label: ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'][score] };
}
const meter = pw => { const s = strength(pw); return `<div class="meter s${s.score}"><i></i><i></i><i></i><i></i></div><div class="small mlabel">${s.label}${pw ? ` · ${s.bits} bits` : ''}</div>`; };
/* ---------- clipboard ---------- */
let _clipT = null;
async function copyText(v, what = 'Copied') {
  try { await navigator.clipboard.writeText(v); } catch { const t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  const s = num(S.settings.clipSec); toast(s ? `${what} · clears in ${s}s` : what);
  clearTimeout(_clipT); if (s) _clipT = setTimeout(() => { navigator.clipboard && navigator.clipboard.writeText('').catch(() => {}); }, s * 1000);
}
