/* Keyhaven — zero-knowledge vault: PBKDF2-SHA256 (600k) + AES-GCM-256 in the browser.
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
const emptyVault = () => ({ items: [], folders: [...FOLDERS], pwned: {}, pwnedAt: 0, gen: { mode: 'chars', len: 20, up: true, low: true, dig: true, sym: true, amb: false, words: 5, sep: '-', cap: true, numw: true } });
async function createVault(pw, items = []) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  VKEY = await deriveKey(pw, salt, ITER); V = Object.assign(emptyVault(), { items });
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

/* ---------- random + generator ---------- */
function rnd(n) { const max = Math.floor(0x100000000 / n) * n; const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= max); return a[0] % n; }
const SETS = { up: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', low: 'abcdefghijklmnopqrstuvwxyz', dig: '0123456789', sym: '!@#$%^&*-_=+?.~' };
const AMB = /[Il1O0o]/g;
function generate(g = V ? V.gen : emptyVault().gen) {
  if (g.mode === 'words') { const w = [...Array(clamp(num(g.words), 3, 10))].map(() => { const x = WORDS[rnd(WORDS.length)]; return g.cap ? x[0].toUpperCase() + x.slice(1) : x; }); if (g.numw) w[rnd(w.length)] += rnd(100); return w.join(g.sep ?? '-'); }
  const sets = ['up', 'low', 'dig', 'sym'].filter(k => g[k]).map(k => g.amb ? SETS[k].replace(AMB, '') : SETS[k]); if (!sets.length) sets.push(SETS.low);
  const len = clamp(num(g.len), 6, 128), all = sets.join(''); let out;
  do { out = [...Array(len)].map(() => all[rnd(all.length)]); } while (len >= sets.length && !sets.every(s => out.some(c => s.includes(c))));
  return out.join('');
}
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
/* ---------- TOTP (RFC 6238, SHA-1, 6 digits, 30 s) ---------- */
function b32(s) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; s = String(s).toUpperCase().replace(/[^A-Z2-7]/g, ''); let bits = '', out = []; for (const c of s) bits += A.indexOf(c).toString(2).padStart(5, '0'); for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return new Uint8Array(out); }
const _tk = {};
async function totp(secret, t = Date.now()) {
  const raw = b32(secret); if (raw.length < 5) return '';
  const k = _tk[secret] || (_tk[secret] = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']));
  const ctr = Math.floor(t / 30000), buf = new ArrayBuffer(8), dv = new DataView(buf); dv.setUint32(0, Math.floor(ctr / 0x100000000)); dv.setUint32(4, ctr >>> 0);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, buf)), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0');
}
setInterval(() => { const els = $$('[data-totp]'); if (!els.length || !V) return; const left = 30 - Math.floor(Date.now() / 1000) % 30;
  els.forEach(async el => { const it = V.items.find(i => i.id === el.dataset.totp); if (!it) return; const c = await totp(it.totp); el.querySelector('b').textContent = c ? c.slice(0, 3) + ' ' + c.slice(3) : '——'; el.style.setProperty('--t', left / 30); el.querySelector('small').textContent = left + 's'; }); }, 1000);
/* ---------- clipboard ---------- */
let _clipT = null;
async function copyText(v, what = 'Copied') {
  try { await navigator.clipboard.writeText(v); } catch { const t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  const s = num(S.settings.clipSec); toast(s ? `${what} · clears in ${s}s` : what);
  clearTimeout(_clipT); if (s) _clipT = setTimeout(() => { navigator.clipboard && navigator.clipboard.writeText('').catch(() => {}); }, s * 1000);
}
/* ---------- leaked password check (Have I Been Pwned k-anonymity: only 5 characters of a hash leave the device) ---------- */
async function sha1hex(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-1', enc.encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase(); }
async function pwnedCount(pw) { const h = await sha1hex(pw), pre = h.slice(0, 5), suf = h.slice(5); const r = await fetch('https://api.pwnedpasswords.com/range/' + pre, { headers: { 'Add-Padding': 'true' } }); if (!r.ok) throw new Error('hibp'); const line = (await r.text()).split('\n').find(l => l.startsWith(suf)); return line ? parseInt(line.split(':')[1]) || 0 : 0; }
