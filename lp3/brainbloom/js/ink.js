/* Handwriting / stylus layer ("Paper mode"). Vector strokes, saved per page in IndexedDB. */
'use strict';
const INK_COLORS = ['#4a4340', '#d9627e', '#e0894f', '#d6ae3d', '#5ea27a', '#4f93b8', '#7d6bc6'];
MOUNTS.ink = function (el) {
  const key = 'ink:' + el.dataset.key;
  const H = Number(el.dataset.h || 380);
  el.innerHTML = `<div class="inkwrap"><div class="inkbar">
    <button class="btn sm tool on" data-t="pen">✏️ Pen</button><button class="btn sm tool" data-t="hl">🖍️ Highlighter</button><button class="btn sm tool" data-t="er">🧽 Eraser</button>
    ${INK_COLORS.map((c, i) => `<span class="sw ${i ? '' : 'on'}" data-c="${c}" style="background:${c}"></span>`).join('')}
    <select class="sz" style="width:auto;padding:4px 8px"><option value="2">Fine</option><option value="3.5" selected>Medium</option><option value="6">Bold</option></select>
    <label class="small row" style="gap:4px"><input type="checkbox" class="penonly"> Stylus only</label>
    <span style="flex:1"></span><button class="btn sm undo">↶ Undo</button><button class="btn sm clr">Clear</button></div>
    <canvas height="${H}"></canvas></div>`;
  const cv = $('canvas', el), ctx = cv.getContext('2d');
  let strokes = [], cur = null, tool = 'pen', color = INK_COLORS[0], size = 3.5;
  const dpr = window.devicePixelRatio || 1;
  function resize() { const w = cv.clientWidth || 600; cv.width = w * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; draw(); }
  function drawStroke(s, W) {
    if (!s.pts.length) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = s.a; ctx.strokeStyle = s.c;
    for (let i = 1; i < s.pts.length; i++) {
      const [x0, y0, p0] = s.pts[i - 1], [x1, y1, p1] = s.pts[i];
      ctx.lineWidth = s.w * dpr * (s.a < 1 ? 1 : (0.6 + ((p0 + p1) / 2) * 0.8));
      ctx.beginPath(); ctx.moveTo(x0 * W, y0 * W); ctx.lineTo(x1 * W, y1 * W); ctx.stroke();
    }
    if (s.pts.length === 1) { const [x, y] = s.pts[0]; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(x * W, y * W, s.w * dpr / 2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function draw() { ctx.clearRect(0, 0, cv.width, cv.height); const W = cv.width; strokes.forEach(s => drawStroke(s, W)); if (cur) drawStroke(cur, W); }
  const pt = e => { const r = cv.getBoundingClientRect(); const W = r.width; return [(e.clientX - r.left) / W, (e.clientY - r.top) / W, e.pressure && e.pointerType === 'pen' ? e.pressure : 0.5]; };
  let saveT;
  const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => DB.set('img', key, JSON.stringify(strokes)), 300); };
  function eraseAt(p) { const r = 0.02; const before = strokes.length; strokes = strokes.filter(s => !s.pts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < r)); if (strokes.length !== before) { draw(); persist(); } }
  cv.addEventListener('pointerdown', e => {
    if ($('.penonly', el).checked && e.pointerType === 'touch') return;
    cv.setPointerCapture(e.pointerId); e.preventDefault();
    const p = pt(e);
    if (tool === 'er') { eraseAt(p); cur = { er: true }; return; }
    cur = { c: color, w: tool === 'hl' ? size * 4 : size, a: tool === 'hl' ? 0.3 : 1, pts: [p] }; draw();
  });
  cv.addEventListener('pointermove', e => { if (!cur) return; e.preventDefault(); const p = pt(e); if (cur.er) { eraseAt(p); return; } cur.pts.push(p); draw(); });
  const end = () => { if (!cur) return; if (!cur.er) { cur.pts = cur.pts.map(p => p.map(v => Math.round(v * 10000) / 10000)); strokes.push(cur); persist(); } cur = null; draw(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
  el.addEventListener('click', async e => {
    const t = e.target.closest('[data-t]'); if (t) { tool = t.dataset.t; $$('.tool', el).forEach(b => b.classList.toggle('on', b === t)); }
    const c = e.target.closest('[data-c]'); if (c) { color = c.dataset.c; $$('.sw', el).forEach(b => b.classList.toggle('on', b === c)); if (tool === 'er') { tool = 'pen'; $$('.tool', el).forEach(b => b.classList.toggle('on', b.dataset.t === 'pen')); } }
    if (e.target.closest('.undo')) { strokes.pop(); draw(); persist(); }
    if (e.target.closest('.clr') && strokes.length && await confirmBox('Clear all handwriting on this page?')) { strokes = []; draw(); persist(); }
  });
  $('.sz', el).addEventListener('change', e => size = Number(e.target.value));
  DB.get('img', key).then(v => { try { strokes = v ? JSON.parse(v) : []; } catch { strokes = []; } resize(); });
  new ResizeObserver(() => resize()).observe(cv);
};
