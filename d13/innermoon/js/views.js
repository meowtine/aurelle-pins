/* Inner Moon — helpers, today, write, prompts, journey, journal */
'use strict';
const LOGO = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="iml" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b59ad0"/><stop offset="1" stop-color="#e3a7b4"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="18" fill="#2b2233"/><circle cx="32" cy="32" r="16" fill="url(#iml)"/><circle cx="39" cy="27" r="14" fill="#2b2233"/><circle cx="47" cy="16" r="1.6" fill="#f3e7ee"/><circle cx="16" cy="46" r="1.2" fill="#f3e7ee"/></svg>`;
const ALLP = () => [...PROMPTS.map((p, i) => ({ ...p, i })), ...S.custom.map((t, k) => ({ c: 'light', t, i: 1000 + k, custom: true }))];
const promptOf = i => i >= 1000 ? { c: 'light', t: S.custom[i - 1000], i } : { ...PROMPTS[i], i };
const dayIndex = d => Math.floor(parse(d).getTime() / 864e5);
const dailyPrompt = (d = today()) => { const off = S.settings.shuffle && S.settings.shuffle.d === d ? S.settings.shuffle.n : 0; return (dayIndex(d) * 37 + off * 11) % PROMPTS.length; };
function moon(d = today()) { const ref = Date.UTC(2000, 0, 6, 18, 14); const x = parse(d); const days = (Date.UTC(x.getFullYear(), x.getMonth(), x.getDate(), 12) - ref) / 864e5; const ph = ((days % 29.530588) + 29.530588) % 29.530588 / 29.530588;
  const N = [['🌑', 'New moon', 'Set an intention. Plant seeds quietly.'], ['🌒', 'Waxing crescent', 'Notice what’s starting to grow.'], ['🌓', 'First quarter', 'Face what’s in the way.'], ['🌔', 'Waxing gibbous', 'Refine, be patient with yourself.'], ['🌕', 'Full moon', 'What’s been hidden comes to light. Release.'], ['🌖', 'Waning gibbous', 'Share what you learned. Gratitude.'], ['🌗', 'Last quarter', 'Let go of what no longer fits.'], ['🌘', 'Waning crescent', 'Rest. Reflect. Be gentle.']];
  return [...N[Math.round(ph * 8) % 8], ph]; }
function streak() { const ds = new Set(S.entries.map(e => e.d)); let n = 0, d = today(); if (!ds.has(d)) d = shift(d, -1); while (ds.has(d)) { n++; d = shift(d, -1); } return n; }
const catPill = c => `<span class="cpill">${CAT[c] ? CAT[c][2] + ' ' + CAT[c][1] : ''}</span>`;
const moodIc = v => v ? MOODS[v - 1][0] : '';
const chips = (name, list, sel = []) => `<div class="libchips">${list.map(x => `<label class="chip ${sel.includes(x) ? 'on' : ''}"><input type="checkbox" name="${name}" value="${esc(x)}" ${sel.includes(x) ? 'checked' : ''} hidden>${esc(x)}</label>`).join('')}</div>`;
document.addEventListener('change', e => { const i = e.target; if ((i.type === 'checkbox' || i.type === 'radio') && i.hidden && i.closest('.chip')) { if (i.type === 'radio') $$(`input[name="${i.name}"]`).forEach(r => r.closest('.chip') && r.closest('.chip').classList.toggle('on', r.checked)); else i.closest('.chip').classList.toggle('on', i.checked); } });
const picked = (el, name) => $$(`input[name="${name}"]:checked`, el).map(i => i.value);
const journeyDay = () => { const j = S.journey; if (!j.start) return 0; return Object.keys(j.days).length + 1; };

/* ---------- today ---------- */
route('home', () => { const s = S.settings, m = moon(), pi = dailyPrompt(), p = PROMPTS[pi], jd = journeyDay(), st = streak(); const rec = [...S.entries].sort((a, b) => (b.d + b.t) < (a.d + a.t) ? -1 : 1).slice(0, 3); const doneToday = S.entries.some(e => e.d === today());
  const sh = S.entries.filter(e => e.before && e.after); const shift_ = sh.length ? (sum(sh.map(e => e.after - e.before)) / sh.length) : 0;
  return `<div class="hello"><div><div class="kicker">${longDate(today())}</div><h1 class="page-title">${esc(greeting())}${s.name ? ', ' + esc(s.name) : ''}</h1><div class="sub">${s.intention ? '“' + esc(s.intention) + '”' : 'Be curious, not critical.'}</div></div><div class="moonchip" title="${m[1]}"><span>${m[0]}</span><div><b>${m[1]}</b><small>${m[2]}</small></div></div></div>
  <div class="grid home-grid"><div class="stack"><div class="card promptcard"><div class="spread"><span class="kicker">Today’s prompt</span>${catPill(p.c)}</div><div class="ptext">${esc(p.t)}</div><div class="row"><a class="btn primary" href="#/write/p${pi}">${ic('book')} Write</a><button class="btn" data-act="shuffle">${ic('shuffle')} Another</button><button class="btn" data-act="fav" data-i="${pi}">${S.fav.includes(pi) ? '♥ Saved' : '♡ Save'}</button></div></div>
    ${S.journey.start && jd <= 30 ? `<div class="card"><div class="spread"><h3>🌙 30-day journey</h3><span class="small muted">day ${jd} of 30</span></div><div class="pbar"><i style="width:${(jd - 1) / 30 * 100}%"></i></div><div class="small" style="margin:10px 0 8px"><b>Week ${JOURNEY_DAYS[jd - 1].w} · ${JOURNEY_DAYS[jd - 1].theme}</b><br>${esc(PROMPTS[JOURNEY_DAYS[jd - 1].i].t)}</div><a class="btn sm primary" href="#/write/j${jd}">Write day ${jd}</a> <a class="btn sm" href="#/journey">See all</a></div>` : !S.journey.start ? `<div class="card"><h3>🌙 30-day shadow work journey</h3><p class="small muted" style="margin:0 0 10px">One guided prompt a day, from awareness to integration. Go at your own pace.</p><button class="btn sm primary" data-act="startJourney">Begin the journey</button></div>` : `<div class="card center"><h3 style="justify-content:center">🌕 Journey complete</h3><p class="small muted">30 days of showing up for yourself.</p></div>`}
    <div class="card"><div class="spread"><h3>Recent entries</h3><a class="btn sm" href="#/journal">All</a></div>${rec.map(entryRow).join('') || emptyMsg('Your entries will show here.')}</div></div>
  <div class="stack"><div class="grid g2 tiles"><div class="card tile"><span class="lbl">Streak</span><b>${st}<i> ${st === 1 ? 'day' : 'days'}</i></b><small>${doneToday ? 'wrote today ✓' : 'write to keep it'}</small></div><div class="card tile"><span class="lbl">Mood shift</span><b>${shift_ >= 0 ? '+' : ''}${shift_.toFixed(1)}</b><small>before → after writing</small></div></div>
    <div class="card"><h3>Need a moment?</h3><div class="qact"><a href="#/triggers/new">⚡<b>Log a trigger</b><small>untangle what just happened</small></a><a href="#/ground">🫧<b>Ground me</b><small>breathe, 5-4-3-2-1</small></a><a href="#/letters">✉️<b>Write a letter</b><small>to your inner child</small></a><a href="#/mirror">🪞<b>Mirror work</b><small>what bothers you in others</small></a></div></div>
    <div class="card gentle small">🤍 Shadow work can bring up big feelings. Go slowly, take breaks, and reach out to a therapist or someone you trust if you need support. <a href="#/ground">Grounding tools</a></div></div></div>`; });
const entryRow = e => `<a class="erow" href="#/entry/${e.id}"><span class="em">${moodIc(e.after || e.before) || '🌙'}</span><div class="t"><b>${esc(e.p || 'Free write')}</b><small class="muted">${fmtDate(e.d)} · ${esc((e.text || '').slice(0, 90))}${(e.text || '').length > 90 ? '…' : ''}</small></div></a>`;
ACT.shuffle = () => { const d = today(); const sh = S.settings.shuffle && S.settings.shuffle.d === d ? S.settings.shuffle.n + 1 : 1; S.settings.shuffle = { d, n: sh }; save(); };
ACT.fav = el => { const i = +el.dataset.i; S.fav = S.fav.includes(i) ? S.fav.filter(x => x !== i) : [...S.fav, i]; save(); };
ACT.startJourney = () => { S.journey = { start: today(), days: {} }; save(); go('/write/j1'); };

/* ---------- write ---------- */
let DRAFT = null;
route('write', key => { key = key || 'free'; if (!DRAFT || DRAFT.key !== key) { let p = '', c = '', j = 0; if (key[0] === 'p') { const pp = promptOf(+key.slice(1)); p = pp.t; c = pp.c; } else if (key[0] === 'j') { j = +key.slice(1); const jd = JOURNEY_DAYS[j - 1]; if (jd) { p = PROMPTS[jd.i].t; c = PROMPTS[jd.i].c; } } DRAFT = { key, p, c, j, text: '', before: 0, after: 0, emo: [] }; }
  const D = DRAFT; const jd = D.j ? JOURNEY_DAYS[D.j - 1] : null;
  return `${pageHead(jd ? `Day ${D.j} · ${esc(jd.theme)}` : D.p ? 'Journal' : 'Free write', longDate(today()), `<a class="btn" href="#/home">Cancel</a>`)}<div class="writer card">
    ${D.p ? `<div class="ptext sm">${esc(D.p)}</div>` : `<input type="text" data-in="dr" data-k="p" data-fid="dp" placeholder="Title or question (optional)" value="${esc(D.p)}">`}
    <label class="f">How do you feel right now?</label><div class="moods">${MOODS.map(([e, l], i) => `<button class="mood ${D.before === i + 1 ? 'on' : ''}" data-act="drMood" data-k="before" data-v="${i + 1}">${e}<small>${l}</small></button>`).join('')}</div>
    <textarea class="page" data-in="dr" data-k="text" data-fid="dt" rows="12" placeholder="Write freely. No one else will read this.">${esc(D.text)}</textarea>
    <label class="f">Feelings that came up</label><div class="libchips">${EMOTIONS.map(x => `<button class="chip ${D.emo.includes(x) ? 'on' : ''}" data-act="drEmo" data-v="${x}">${x}</button>`).join('')}</div>
    <label class="f">And after writing?</label><div class="moods">${MOODS.map(([e, l], i) => `<button class="mood ${D.after === i + 1 ? 'on' : ''}" data-act="drMood" data-k="after" data-v="${i + 1}">${e}<small>${l}</small></button>`).join('')}</div>
    <div class="actions"><button class="btn primary" data-act="drSave">Save entry</button></div></div>`; });
INPUT.dr = el => { DRAFT[el.dataset.k] = el.value; };
ACT.drMood = el => { DRAFT[el.dataset.k] = +el.dataset.v; render(); };
ACT.drEmo = el => { const v = el.dataset.v; DRAFT.emo = DRAFT.emo.includes(v) ? DRAFT.emo.filter(x => x !== v) : [...DRAFT.emo, v]; render(); };
ACT.drSave = () => { const D = DRAFT; if (!D.text.trim()) return toast('Write a few words first'); const n = new Date(); const e = { id: 'e' + uid(), d: today(), t: `${pad(n.getHours())}:${pad(n.getMinutes())}`, p: D.p, c: D.c, text: D.text, before: D.before, after: D.after, emo: D.emo };
  S.entries.push(e); if (D.j) S.journey.days[D.j] = e.id; DRAFT = null; save(false); if (D.j === 30) { confetti(); toast('Journey complete 🌕'); } else toast(D.after > D.before && D.before ? 'Saved. You feel a little lighter 🤍' : 'Saved 🌙'); go('/entry/' + e.id); };

/* ---------- entry ---------- */
route('entry', id => { const e = S.entries.find(x => x.id === id); if (!e) return emptyMsg('Entry not found. <a href="#/journal">Back to journal</a>');
  return `${pageHead(fmtDate(e.d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), `${e.t ? fmtTime(e.t) + ' · ' : ''}${e.c ? CAT[e.c][1] : 'Free write'}`, `<a class="btn" href="#/journal">${ic('left')} Journal</a><button class="btn" data-act="editEntry" data-id="${e.id}">Edit</button>`)}<div class="card writer read">${e.p ? `<div class="ptext sm">${esc(e.p)}</div>` : ''}<div class="moodline">${e.before ? `${moodIc(e.before)} ${MOODS[e.before - 1][1]}` : ''}${e.before && e.after ? ' → ' : ''}${e.after ? `${moodIc(e.after)} ${MOODS[e.after - 1][1]}` : ''}</div><div class="body">${esc(e.text).replace(/\n/g, '<br>')}</div>${e.emo && e.emo.length ? `<div class="libchips" style="margin-top:14px">${e.emo.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}</div>`; });
ACT.editEntry = el => { const e = S.entries.find(x => x.id === el.dataset.id); formModal('Edit entry', [{ name: 'p', label: 'Prompt', value: e.p }, { name: 'text', label: 'Entry', type: 'textarea', rows: 10, value: e.text, required: true }, { name: 'd', label: 'Date', type: 'date', value: e.d }], d => { Object.assign(e, d); save(); }, { wide: true, del: { msg: 'Delete this entry?', fn: () => { S.entries = S.entries.filter(x => x !== e); Object.keys(S.journey.days).forEach(k => { if (S.journey.days[k] === e.id) delete S.journey.days[k]; }); save(false); go('/journal'); } } }); };

/* ---------- prompts ---------- */
let PF = { c: '', q: '', fav: false };
route('prompts', () => { const L = ALLP().filter(p => (!PF.c || p.c === PF.c && !p.custom || PF.c === 'mine' && p.custom) && (!PF.fav || S.fav.includes(p.i)) && (!PF.q || p.t.toLowerCase().includes(PF.q.toLowerCase())));
  const used = new Set(S.entries.map(e => e.p));
  return `${pageHead('Prompts', `${PROMPTS.length}+ shadow work prompts in ${CATS.length} themes`, `<button class="btn" data-act="addPrompt">${ic('plus')} My own prompt</button><a class="btn primary" href="#/write/free">Free write</a>`)}
  <div class="filters"><input type="search" data-in="pq" data-fid="pq" placeholder="Search prompts" value="${esc(PF.q)}"><button class="chip ${PF.fav ? 'on' : ''}" data-act="pfFav">♥ Saved</button></div>
  <div class="libchips" style="margin:10px 0 16px"><button class="chip ${!PF.c ? 'on' : ''}" data-act="pfCat" data-v="">All</button>${CATS.map(c => `<button class="chip ${PF.c === c[0] ? 'on' : ''}" data-act="pfCat" data-v="${c[0]}">${c[2]} ${c[1]}</button>`).join('')}${S.custom.length ? `<button class="chip ${PF.c === 'mine' ? 'on' : ''}" data-act="pfCat" data-v="mine">✍️ Mine</button>` : ''}</div>
  <div class="grid g2">${L.map(p => `<div class="card pcard"><div class="spread">${p.custom ? '<span class="cpill">✍️ Mine</span>' : catPill(p.c)}<button class="heart" data-act="fav" data-i="${p.i}" aria-label="save">${S.fav.includes(p.i) ? '♥' : '♡'}</button></div><div class="pt">${esc(p.t)}</div><div class="spread"><span class="small muted">${used.has(p.t) ? '✓ written' : ''}</span><a class="btn sm" href="#/write/p${p.i}">Write</a></div></div>`).join('') || emptyMsg('No prompts match.')}</div>`; });
INPUT.pq = el => { PF.q = el.value; render(); };
ACT.pfCat = el => { PF.c = el.dataset.v; render(); }; ACT.pfFav = () => { PF.fav = !PF.fav; render(); };
ACT.addPrompt = () => formModal('My own prompt', [{ name: 't', label: 'Prompt', type: 'textarea', required: true, placeholder: 'What am I really afraid of losing?' }], d => { S.custom.push(d.t); save(); });

/* ---------- journey ---------- */
route('journey', () => { const j = S.journey; const next = journeyDay();
  return `${pageHead('30-day journey', j.start ? `Started ${fmtDate(j.start)} · ${Object.keys(j.days).length} of 30 done` : 'One prompt a day, from awareness to integration.', j.start ? '' : '<button class="btn primary" data-act="startJourney">Begin</button>')}
  ${JOURNEY.map(([w, t]) => `<div class="card" style="margin-bottom:14px"><h3>Week ${w} · ${t}</h3>${JOURNEY_DAYS.map((d, k) => ({ ...d, n: k + 1 })).filter(d => d.w === w).map(d => { const done = j.days[d.n]; return `<div class="jrow ${done ? 'done' : ''} ${d.n === next && j.start ? 'next' : ''}"><span class="jn">${done ? '✓' : d.n}</span><div class="t">${esc(PROMPTS[d.i].t)}</div>${done ? `<a class="btn sm" href="#/entry/${done}">Read</a>` : j.start ? `<a class="btn sm ${d.n === next ? 'primary' : ''}" href="#/write/j${d.n}">Write</a>` : ''}</div>`; }).join('')}</div>`).join('')}`; });

/* ---------- journal ---------- */
let JF = { q: '', emo: '' };
route('journal', () => { const L = [...S.entries].filter(e => (!JF.q || (e.text + ' ' + e.p).toLowerCase().includes(JF.q.toLowerCase())) && (!JF.emo || (e.emo || []).includes(JF.emo))).sort((a, b) => (b.d + b.t) < (a.d + a.t) ? -1 : 1);
  const months = {}; L.forEach(e => { (months[e.d.slice(0, 7)] = months[e.d.slice(0, 7)] || []).push(e); });
  const usedE = [...new Set(S.entries.flatMap(e => e.emo || []))];
  return `${pageHead('Journal', plural(S.entries.length, 'entry', 'entries'), `<button class="btn" data-act="exportTxt">${ic('download')} Export</button><a class="btn primary" href="#/write/free">${ic('plus')} New</a>`)}
  <div class="filters"><input type="search" data-in="jq" data-fid="jq" placeholder="Search your entries" value="${esc(JF.q)}"><select data-change="jemo"><option value="">All feelings</option>${usedE.map(x => `<option ${JF.emo === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
  ${Object.entries(months).map(([k, es]) => `<div class="sech">${monthName(k)}</div><div class="card">${es.map(entryRow).join('')}</div>`).join('') || emptyMsg('No entries yet.')}`; });
INPUT.jq = el => { JF.q = el.value; render(); }; CHANGE.jemo = el => { JF.emo = el.value; render(); };
ACT.exportTxt = () => { const L = [...S.entries].sort((a, b) => a.d < b.d ? -1 : 1); download(`inner-moon-journal-${today()}.txt`, L.map(e => `${longDate(e.d)}${e.t ? ' ' + e.t : ''}\n${e.p ? '» ' + e.p + '\n' : ''}\n${e.text}\n${e.emo && e.emo.length ? '\nFeelings: ' + e.emo.join(', ') : ''}\n\n———\n`).join('\n')); };
