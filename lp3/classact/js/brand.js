/* Brand pack for personalized (custom-order) copies.
   Seller sends the buyer a link with ?brand=<base64url JSON>. After sign-in the pack is saved into the
   buyer's own synced data (S.brand), so every device shows it. Pack fields:
   {id, title, sub, logo(dataURL), primary, light, paper, set:{settings fields}, cats:[...]} */
const BRAND_CFG = {
  theme: S => S.settings.theme,
  allow: ['name', 'currency', 'weekStart'],
  vars: [['--accent', 'light'], ['--accent-ink', 'primary'], ['--paper', 'paper']]
};
const BRAND = (() => {
  const LS = 'brand_pending';
  const dec = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))); };
  try {
    const m = location.search.match(/[?&]brand=([^&#]+)/);
    if (m) {
      const p = dec(decodeURIComponent(m[1]));
      if (p && p.id) localStorage.setItem(LS, JSON.stringify(p));
      const q = location.search.replace(/([?&])brand=[^&#]+&?/, '$1').replace(/[?&]$/, '');
      history.replaceState(null, '', location.pathname + q + location.hash);
    }
  } catch (e) { console.warn('brand link', e); }
  const pending = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch { return null; } };
  const hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : '';
  function adopt() {
    if (typeof IS_DEMO !== 'undefined' && IS_DEMO) return;
    const p = pending();
    if (!p || (S.brand && S.brand.id === p.id)) return;
    S.brand = { id: p.id, title: String(p.title || '').slice(0, 60), sub: String(p.sub || '').slice(0, 60), logo: /^data:image\//.test(p.logo || '') ? p.logo : '', primary: hex(p.primary), light: hex(p.light), paper: hex(p.paper), baseTheme: BRAND_CFG.theme(S) };
    const set = p.set || {};
    for (const k of BRAND_CFG.allow) if (set[k] !== undefined && set[k] !== '') S.settings[k] = set[k];
    if (BRAND_CFG.cats && Array.isArray(p.cats) && p.cats.length) BRAND_CFG.cats(S, p.cats);
    if (BRAND_CFG.after) BRAND_CFG.after(S, p);
    if (typeof save === 'function') save(false);
  }
  function paint() {
    const b = (typeof IS_DEMO !== 'undefined' && IS_DEMO) ? null : S.brand;
    const st = document.body.style;
    BRAND_CFG.vars.forEach(([v]) => st.removeProperty(v));
    if (b && BRAND_CFG.theme(S) === b.baseTheme) BRAND_CFG.vars.forEach(([v, key]) => { const c = b[key]; if (c) st.setProperty(v, c); });
    if (b && b.title) document.title = b.title; else if (BRAND.origTitle) document.title = BRAND.origTitle;
  }
  const esc_ = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  return {
    origTitle: document.title,
    adopt, paint,
    on: () => !!(S.brand && !(typeof IS_DEMO !== 'undefined' && IS_DEMO)),
    title: d => (BRAND.on() && S.brand.title) || d,
    sub: d => (BRAND.on() && S.brand.sub) || d,
    logo: d => BRAND.on() && S.brand.logo ? `<img src="${esc_(S.brand.logo)}" alt="" style="width:38px;height:38px;border-radius:10px;object-fit:contain;background:#fff;flex:none">` : d,
    clear() { localStorage.removeItem(LS); delete S.brand; save(); }
  };
})();
