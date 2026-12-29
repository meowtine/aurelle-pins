/* She Means Business — printable 2027 calendar pack (year at a glance + 12 month pages) */
const PCAL_COLORS = ['#f7b7c3', '#f9c9a8', '#fbe3a1', '#d9edb0', '#b8e2c8', '#a9dde0', '#afcbf0', '#c2b9f0', '#e0b8ec', '#f4b9d6', '#e8cfb0', '#c9d8c5'];

function pcalMonthCells(y, m, ws) {
  const first = new Date(y, m, 1); const off = (first.getDay() - ws + 7) % 7; const n = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(off)].map(() => null).concat([...Array(n)].map((_, i) => i + 1));
  while (cells.length % 7) cells.push(null);
  return cells;
}

/* opts: { year, weekStart, size:'letter'|'a4', style:'pastel'|'mono', fill:'blank'|'holidays'|'plans', months:'all'|'year'|'Jan'... } */
function buildCalendarDoc(opts = {}) {
  const y = Number(opts.year) || APP.year;
  const ws = Number(opts.weekStart ?? (typeof S !== 'undefined' ? S.settings.weekStart : 0)) || 0;
  const mono = opts.style === 'mono';
  const fill = opts.fill || 'holidays';
  const size = opts.size === 'a4' ? 'A4' : 'letter';
  const dows = [...Array(7)].map((_, i) => (i + ws) % 7);
  const col = m => mono ? '#ededed' : PCAL_COLORS[m];
  const name = (typeof S !== 'undefined' && S.settings && S.settings.name) ? S.settings.name : '';
  const itemsFor = d => {
    if (fill === 'blank') return [];
    if (fill === 'holidays') return (holidays(y)[d] || []).map(t => ({ t, h: 1 }));
    try { return itemsOn(d).filter(x => !x.done).map(x => ({ t: (x.time ? fmtTime(x.time) + ' ' : '') + x.title, h: x.kind === 'hol' })); } catch { return (holidays(y)[d] || []).map(t => ({ t, h: 1 })); }
  };
  const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const mini = m => `<div class="mini"><div class="mh" style="background:${col(m)}">${MONTHS[m]}</div><div class="mg">${dows.map(i => `<b>${DOW[i][0]}</b>`).join('')}${pcalMonthCells(y, m, ws).map(d => { if (!d) return '<span></span>'; const k = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; return `<span class="${fill !== 'blank' && holidays(y)[k] ? 'hd' : ''}">${d}</span>`; }).join('')}</div></div>`;
  const yearPage = `<section class="pg year"><div class="yt"><div class="big">${y}</div><div class="sub">${name ? e(name) + "'s year" : 'year at a glance'}</div></div><div class="yg">${[...Array(12)].map((_, m) => mini(m)).join('')}</div><div class="foot">She Means Business ${y} · printable calendar</div></section>`;

  const monthPage = m => {
    const cells = pcalMonthCells(y, m, ws); const rows = cells.length / 7;
    const prev = m ? m - 1 : null, next = m < 11 ? m + 1 : null;
    return `<section class="pg month"><div class="mt"><div class="band" style="background:${col(m)}"><span class="mn">${MONTHS[m]}</span><span class="yr">${y}</span></div>
      <div class="side">${prev !== null ? mini(prev) : '<div class="mini"></div>'}${next !== null ? mini(next) : '<div class="mini"></div>'}</div></div>
      <div class="body"><div class="cal" style="grid-template-rows:auto repeat(${rows},1fr)">${dows.map(i => `<div class="dw">${DOW[i]}</div>`).join('')}${cells.map(d => { if (!d) return '<div class="c x"></div>'; const k = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; const its = itemsFor(k).slice(0, 4); return `<div class="c"><span class="dn">${d}</span>${its.map(it => `<div class="it ${it.h ? 'h' : ''}">${e(it.t)}</div>`).join('')}</div>`; }).join('')}</div>
      <div class="notes"><div class="nh">Goals</div>${'<div class="ln"><i></i></div>'.repeat(3)}<div class="nh">Notes</div>${'<div class="ln"></div>'.repeat(9)}</div></div></section>`;
  };
  const only = opts.months && opts.months !== 'all' ? opts.months : null;
  const pages = only === 'year' ? [yearPage] : only !== null && only !== undefined && !isNaN(only) ? [monthPage(Number(only))] : [yearPage, ...[...Array(12)].map((_, m) => monthPage(m))];

  const css = `@page{size:${size} landscape;margin:0}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:#fff;color:#4a4340;font-family:Nunito,'Helvetica Neue',Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pg{width:${size === 'A4' ? '297mm' : '11in'};height:${size === 'A4' ? '210mm' : '8.5in'};padding:.42in .5in;page-break-after:always;break-after:page;position:relative;overflow:hidden;background:${mono ? '#fff' : '#fffdf8'};display:flex;flex-direction:column}
  .pg:last-child{page-break-after:auto;break-after:auto}
  ${mono ? '' : `.pg{background-image:linear-gradient(#f1ebdf 1px,transparent 1px),linear-gradient(90deg,#f1ebdf 1px,transparent 1px);background-size:.25in .25in}`}
  .yt{display:flex;align-items:baseline;gap:18px;margin-bottom:14px}
  .big{font-family:Caveat,cursive;font-weight:700;font-size:78px;line-height:.9}
  .sub{font-family:Caveat,cursive;font-size:30px;color:#7d736d}
  .yg{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:14px 18px}
  .mini{background:#fff;border:1.5px solid #e6ddcc;border-radius:12px;padding:6px 8px 8px;font-size:10.5px}
  .mini .mh{font-family:Caveat,cursive;font-weight:700;font-size:20px;border-radius:8px;padding:0 8px;margin-bottom:4px;display:inline-block}
  .mg{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;row-gap:2px}
  .mg b{font-size:9px;color:#9a8f88}
  .mg .hd{text-decoration:underline;text-decoration-color:#e48aa0;text-decoration-thickness:2px;font-weight:800}
  .foot{position:absolute;bottom:.18in;right:.5in;font-size:9px;color:#b1a69e;letter-spacing:.08em;text-transform:uppercase}
  .mt{display:flex;align-items:stretch;gap:14px;margin-bottom:10px}
  .band{flex:1;border-radius:14px;padding:4px 18px;display:flex;align-items:baseline;gap:14px}
  .mn{font-family:Caveat,cursive;font-weight:700;font-size:56px;line-height:1.05}
  .yr{font-family:Caveat,cursive;font-size:30px;color:#6b625c}
  .side{display:flex;gap:10px}.side .mini{width:1.75in;padding:3px 6px 5px;font-size:8.5px}.side .mini .mh{font-size:15px}
  .body{flex:1;display:flex;gap:14px;min-height:0}
  .cal{flex:1;display:grid;grid-template-columns:repeat(7,1fr);border:1.5px solid #d9cfbd;border-radius:12px;overflow:hidden;background:#fff}
  .dw{text-align:center;font-weight:800;font-size:11px;letter-spacing:.06em;text-transform:uppercase;padding:5px 0;background:${mono ? '#f3f3f3' : '#fbf3e6'};border-bottom:1.5px solid #d9cfbd}
  .c{border-right:1px solid #ece5d6;border-bottom:1px solid #ece5d6;padding:3px 5px;overflow:hidden;min-height:0}
  .c:nth-child(7n){border-right:none}
  .c.x{background:${mono ? '#fafafa' : '#fbf7ef'}}
  .dn{font-weight:800;font-size:13px}
  .it{font-size:8.5px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .it.h{color:#b0576d;font-weight:700}
  .notes{width:2.1in;display:flex;flex-direction:column}
  .nh{font-family:Caveat,cursive;font-weight:700;font-size:22px;margin-top:2px}
  .ln{flex:1;border-bottom:1px solid #d9cfbd;max-height:.38in;display:flex;align-items:center}
  .ln i{width:10px;height:10px;border:1.5px solid #b9ae9f;border-radius:3px;display:inline-block}`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>She Means Business ${y} calendar</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>${pages.join('')}</body></html>`;
}

function printCalendarPack(opts) {
  const old = document.getElementById('pcal-frame'); if (old) old.remove();
  const f = document.createElement('iframe'); f.id = 'pcal-frame';
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(f);
  const d = f.contentDocument; d.open(); d.write(buildCalendarDoc(opts)); d.close();
  const go = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch { toast('Printing is blocked here — try another browser'); } };
  const ready = d.fonts && d.fonts.ready ? Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : new Promise(r => setTimeout(r, 600));
  ready.then(() => setTimeout(go, 150));
}

Object.assign(ACT, {
  printCalendar: () => {
    formModal('Printable calendar', [
      { name: 'year', label: 'Year', type: 'select', value: APP.year, options: [APP.year - 1, APP.year, APP.year + 1] },
      { name: 'months', label: 'Pages', type: 'select', value: 'all', options: [['all', 'Year at a glance + 12 months (13 pages)'], ['year', 'Year at a glance only'], ...MONTHS.map((n, i) => [String(i), n + ' only'])] },
      { name: 'fill', label: 'What to show on the days', type: 'select', value: 'holidays', options: [['holidays', 'US holidays only'], ['plans', 'My events, tasks, bills & birthdays'], ['blank', 'Blank — fill in by hand']] },
      { name: 'style', label: 'Colors', type: 'select', value: 'pastel', options: [['pastel', 'Pastel (color)'], ['mono', 'Ink saver (black & white)']] },
      { name: 'size', label: 'Paper', type: 'select', value: 'letter', options: [['letter', 'US Letter (landscape)'], ['a4', 'A4 (landscape)']] },
    ], d => { printCalendarPack({ ...d, weekStart: S.settings.weekStart }); toast('Opening print… choose "Save as PDF" to keep a copy'); }, { extra: '<div class="small muted" style="margin-top:10px">Tip: in the print window turn on “Background graphics” for the pastel colors.</div>' });
  },
});
