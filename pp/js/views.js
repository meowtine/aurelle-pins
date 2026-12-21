/* Pew & Page — Bible helpers, home, notes list, note editor */
'use strict';
const MARK = `<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="14" fill="var(--acc)"/><path d="M20 17h18a6 6 0 0 1 6 6v24H26a6 6 0 0 1-6-6z" fill="#fffaf2"/><path d="M27 25h10M27 31h10M27 37h6" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/><path d="M40 14v12l3-2 3 2V14" fill="var(--g2)"/></svg>`;
/* ---------- Bible (World English Bible, public domain) ---------- */
const BIBLE = {}, _bp = {};
function getBook(b) { if (BIBLE[b]) return Promise.resolve(BIBLE[b]); return _bp[b] || (_bp[b] = fetch(`bible/${b}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => (BIBLE[b] = d)).catch(() => { delete _bp[b]; return null; })); }
function godName(t) { if (S.settings.lord === 'Yahweh') return t; return t.replace(/\bLord Yahweh\b/g, 'Lord GOD').replace(/\bYahweh’s\b/g, 'the LORD’s').replace(/\bYahweh\b/g, 'the LORD').replace(/(^|[.!?“‘]\s*|\n)the LORD/g, (m, p) => p + 'The LORD'); }
const vtext = s => godName(String(s || '').replace(/^¶/, ''));
async function passage(r) { if (!r) return []; const bk = await getBook(r.b); if (!bk) return null; const out = []; const c2 = r.c2 || r.c;
  for (let c = r.c; c <= c2; c++) { const ch = bk[c - 1] || []; const a = c === r.c && r.v1 ? r.v1 : 1; const z = c === c2 && (r.v2 || (r.v1 && !r.c2 ? r.v1 : 0)) ? (r.v2 || r.v1) : ch.length; for (let v = a; v <= z; v++) if (ch[v - 1]) out.push({ c, v, t: vtext(ch[v - 1]) }); } return out; }
const passageHTML = (vs, multi) => vs.map(x => `<sup>${multi ? x.c + ':' : ''}${x.v}</sup>${esc(x.t).replace(/\n/g, ' ')}`).join(' ');
const passagePlain = vs => vs.map(x => x.t.replace(/\n/g, ' ')).join(' ');
MOUNTS.verse = async el => {
  const r = parseRef(el.dataset.ref); if (!r) { el.innerHTML = `<span class="muted small">Check the reference “${esc(el.dataset.ref)}” (try “John 3:16” or “Ps 23”).</span>`; return; }
  const vs = await passage(r); if (vs === null) { el.innerHTML = '<span class="muted small">Connect to the internet once to load this passage.</span>'; return; }
  const max = +el.dataset.max || 0; const show = max && vs.length > max ? vs.slice(0, max) : vs;
  el.innerHTML = `<span class="vt">${passageHTML(show, !!r.c2)}${show.length < vs.length ? ' …' : ''}</span>${el.dataset.nolabel ? '' : ` <a class="vref" href="#/bible/${r.b}/${r.c}">${esc(refLabel(r))} · WEB</a>`}`;
};
const verseBox = (ref, max = 0, cls = 'scripture') => `<div class="${cls}" data-mount="verse" data-ref="${esc(ref)}" ${max ? `data-max="${max}"` : ''}><span class="muted small">Loading ${esc(ref)}…</span></div>`;
async function copyText(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } toast('Copied ✓'); }
ACT.copyRef = async el => { const r = parseRef(el.dataset.ref); const vs = r && await passage(r); if (vs) copyText(`“${passagePlain(vs)}” ${refLabel(r)} (WEB)`); };

/* ---------- note helpers ---------- */
const NOTE = id => S.notes.find(n => n.id === id);
const byDate = () => [...S.notes].sort((a, b) => b.date < a.date ? -1 : b.date > a.date ? 1 : b.created - a.created);
const noteTitle = n => n.title || (n.refs[0] ? normRef(n.refs[0]) : 'Untitled message');
const isSun = d => parse(d).getDay() === 0;
const sundaysOf = y => { const out = []; const d = new Date(y, 0, 1); while (d.getDay()) d.setDate(d.getDate() + 1); while (d.getFullYear() === y) { out.push(ymd(d)); d.setDate(d.getDate() + 7); } return out; };
const lastSunday = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return ymd(d); };
const attended = d => !!S.att[d] || S.notes.some(n => n.date === d);
function sunStreak() { let n = 0, d = parse(lastSunday()); if (!attended(ymd(d))) d = addDays(d, -7); while (attended(ymd(d))) { n++; d = addDays(d, -7); } return n; }
const openApply = () => byDate().flatMap(n => (n.apply || []).map((a, i) => ({ n, a, i }))).filter(x => x.a.t && !x.a.done);
const tplOf = n => TPL[n.tpl] || TPL.std;
const has = (n, k) => tplOf(n)[3].includes(k);
const noteText = n => {
  const L = [noteTitle(n), [fmtDate(n.date, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }), n.speaker, n.church].filter(Boolean).join(' · ')];
  if (n.series) L.push('Series: ' + n.series); if (n.big) L.push('', 'Big idea: ' + n.big); if (n.refs.length) L.push('Scripture: ' + n.refs.map(normRef).join('; '));
  const pts = n.points.filter(Boolean); if (pts.length && has(n, 'points')) L.push('', 'Main points:', ...pts.map((p, i) => `${i + 1}. ${p}`));
  if (n.heard) L.push('', 'What I heard: ' + n.heard); if (n.fav) L.push('My favorite part: ' + n.fav);
  if (n.body) L.push('', n.body); if (n.words) L.push('', 'Word study: ' + n.words); if (n.cross) L.push('Cross references: ' + n.cross);
  if (n.quotes.filter(Boolean).length) L.push('', 'Quotes:', ...n.quotes.filter(Boolean).map(q => `“${q}”`));
  if ((n.disc || []).filter(Boolean).length) L.push('', 'Discussion:', ...n.disc.filter(Boolean).map(q => '• ' + q));
  if (n.apply.filter(a => a.t).length) L.push('', 'This week:', ...n.apply.filter(a => a.t).map(a => `${a.done ? '☑' : '☐'} ${a.t}`));
  if (n.pray) L.push('', 'Prayer: ' + n.pray); if (n.ask) L.push('Questions: ' + n.ask);
  return L.join('\n');
};
const noteRow = n => `<a class="lrow notelink" href="#/note/${n.id}"><div class="ndate"><b>${parse(n.date).getDate()}</b><small>${MON[parse(n.date).getMonth()]}</small></div><div class="t"><b>${n.star ? '★ ' : ''}${esc(noteTitle(n))}</b><div class="small muted">${[n.speaker, n.series, n.refs.slice(0, 2).map(normRef).join(', ')].filter(Boolean).map(esc).join(' · ')}</div>${n.big ? `<div class="small bigidea">“${esc(n.big)}”</div>` : ''}</div><span class="tag">${tplOf(n)[1]} ${esc(n.service === 'Sunday morning' ? 'Sunday' : n.service)}</span></a>`;
function newFromTpl(tpl) { const n = newNote({ tpl }); if (tpl === 'quick') n.points = ['', '', '']; S.notes.push(n); save(false); go('/note/' + n.id); }
ACT.newNote = el => { if (el.dataset.tpl) return newFromTpl(el.dataset.tpl); modal(`<h2>New sermon note</h2><p class="sub">Pick a page style. You can switch any time.</p><div class="tplgrid">${Object.entries(TPL).map(([k, t]) => `<button class="tplcard" data-act="newNote" data-tpl="${k}"><span class="te">${t[1]}</span><b>${t[0]}</b><small>${t[2]}</small></button>`).join('')}</div>`, { wide: true }); };

/* ---------- home ---------- */
route('home', () => { const s = S.settings, last = byDate()[0], ap = openApply(), y = new Date().getFullYear(), sy = sundaysOf(y).filter(d => d <= today()), att = sy.filter(attended).length;
  const vd = VOTD[Math.floor(Date.now() / 864e5) % VOTD.length], prompt = PROMPTS[Math.floor(Date.now() / 864e5) % PROMPTS.length];
  const past = S.notes.filter(n => n.big && n.date < shift(today(), -20)); const rv = past.length ? past[Math.floor(Date.now() / 864e5) % past.length] : null;
  return `<div class="hero"><div class="heroin"><div class="kicker">${esc(longDate(today()))}</div><h1 class="page-title">${greeting()}${s.name ? ', ' + esc(s.name) : ''}</h1><p class="sub">${isSun(today()) ? 'It’s Sunday. Ready to take notes?' : 'Carry Sunday’s message into the week.'}</p>
    <div class="row"><button class="btn primary" data-act="newNote" data-tpl="${s.defTpl}">${ic('plus', 16)} New sermon note</button><button class="btn" data-act="newNote">Choose a template</button></div></div>
    <div class="herostats"><div class="stat"><b>${S.notes.length}</b><small>messages saved</small></div><div class="stat"><b>${sunStreak()}</b><small>Sunday streak</small></div><div class="stat"><b>${att}/${sy.length}</b><small>Sundays in ${y}</small></div></div></div>
  <div class="grid g2 top-start"><div class="stack">
    ${last ? `<div class="card"><div class="sech">Last message</div><a href="#/note/${last.id}" class="lastnote"><h2>${esc(noteTitle(last))}</h2><div class="small muted">${esc(fmtDate(last.date, { weekday: 'long', month: 'long', day: 'numeric' }))}${last.speaker ? ' · ' + esc(last.speaker) : ''}</div></a>${last.big ? `<p class="bigq">“${esc(last.big)}”</p>` : ''}${last.refs[0] ? verseBox(last.refs[0], 3) : ''}</div>` : `<div class="card center"><h3>Your notebook is empty</h3><p class="small muted">Tap New sermon note on Sunday. Type the passage and the verses appear for you.</p></div>`}
    <div class="card"><div class="sech">🌱 Living it out this week</div>${ap.length ? ap.slice(0, 6).map(({ n, a, i }) => `<label class="lrow chk"><input type="checkbox" data-change="apTick" data-id="${n.id}" data-i="${i}"><div class="t">${esc(a.t)}<div class="small muted">${esc(noteTitle(n))}</div></div></label>`).join('') + (ap.length > 6 ? `<a class="small" href="#/apply">+ ${ap.length - 6} more</a>` : '') : '<div class="small muted">No open steps. Add one under “Living it out” in any note.</div>'}</div>
  </div><div class="stack">
    <div class="card"><div class="sech">📖 Verse for today</div>${verseBox(vd)}<div class="row" style="margin-top:8px"><button class="btn sm" data-act="copyRef" data-ref="${vd}">Copy</button></div></div>
    <div class="card prompt"><div class="sech">💭 Monday question</div><p>${esc(prompt)}</p></div>
    ${rv ? `<div class="card"><div class="sech">🔁 Remember this?</div><a href="#/note/${rv.id}"><b>${esc(noteTitle(rv))}</b></a><div class="small muted">${esc(fmtDate(rv.date, { month: 'long', day: 'numeric', year: 'numeric' }))}</div><p class="bigq">“${esc(rv.big)}”</p></div>` : ''}
    <div class="card"><div class="sech">Recent</div>${byDate().slice(0, 4).map(noteRow).join('') || '<div class="small muted">Nothing yet.</div>'}<a class="small" href="#/notes">All notes →</a></div>
  </div></div>`; });
CHANGE.apTick = el => { const n = NOTE(el.dataset.id); n.apply[+el.dataset.i].done = el.checked ? 1 : 0; if (el.checked) confetti(); save(); };

/* ---------- notes list ---------- */
let NF = { q: '', series: '', speaker: '', tag: '', star: 0, tpl: '' };
route('notes', () => { const all = byDate(); const ser = [...new Set(all.map(n => n.series).filter(Boolean))], spk = [...new Set(all.map(n => n.speaker).filter(Boolean))], tg = [...new Set(all.flatMap(n => n.tags))];
  const q = NF.q.toLowerCase(); const L = all.filter(n => (!NF.series || n.series === NF.series) && (!NF.speaker || n.speaker === NF.speaker) && (!NF.tag || n.tags.includes(NF.tag)) && (!NF.star || n.star) && (!NF.tpl || n.tpl === NF.tpl) && (!q || noteText(n).toLowerCase().includes(q) || n.tags.join(' ').includes(q)));
  const groups = {}; L.forEach(n => (groups[n.date.slice(0, 7)] = groups[n.date.slice(0, 7)] || []).push(n));
  const sel = (k, opts, lab) => `<select data-change="nf" data-k="${k}"><option value="">${lab}</option>${opts.map(o => `<option ${NF[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  return `${pageHead('Sermon notes', plural(S.notes.length, 'message') + ' saved', `<button class="btn primary" data-act="newNote">${ic('plus', 16)} New note</button>`)}
  <div class="card filters"><input type="search" placeholder="Search notes, verses, quotes…" data-in="nfq" data-fid="nfq" value="${esc(NF.q)}">${sel('series', ser, 'All series')}${sel('speaker', spk, 'All speakers')}${sel('tag', tg, 'All topics')}<label class="row small"><input type="checkbox" data-change="nfs" ${NF.star ? 'checked' : ''}> ★ Favorites</label></div>
  ${L.length ? Object.entries(groups).map(([m, ns]) => `<div class="sech">${monthName(m)}</div><div class="card list">${ns.map(noteRow).join('')}</div>`).join('') : emptyMsg(S.notes.length ? 'No notes match.' : 'No notes yet. Your first one takes a minute.')}`; });
CHANGE.nf = el => { NF[el.dataset.k] = el.value; render(); };
CHANGE.nfs = el => { NF.star = el.checked ? 1 : 0; render(); };
INPUT.nfq = el => { NF.q = el.value; clearTimeout(INPUT._t); INPUT._t = setTimeout(render, 250); };

/* ---------- note editor ---------- */
const listEd = (n, k, ph, cls = '') => `<div class="listed ${cls}">${(n[k] || []).map((v, i) => `<div class="lirow">${k === 'points' ? `<span class="num">${i + 1}</span>` : k === 'quotes' ? '<span class="num">❝</span>' : '<span class="num">•</span>'}<textarea rows="1" class="grow" data-in="nl" data-k="${k}" data-i="${i}" data-fid="${n.id}${k}${i}" placeholder="${esc(ph)}">${esc(v)}</textarea><button class="x" data-act="nlDel" data-k="${k}" data-i="${i}" title="Remove">×</button></div>`).join('')}<button class="btn sm ghost" data-act="nlAdd" data-k="${k}">${ic('plus', 14)} Add</button></div>`;
const sec = (k, inner) => `<div class="nsec" id="sec-${k}"><div class="nsh">${SEC[k][0]} ${SEC[k][1]}</div>${inner}</div>`;
route('note', id => { const n = NOTE(id); if (!n) return emptyMsg('That note was deleted. <a href="#/notes">Back to notes</a>');
  const t = tplOf(n), H = k => has(n, k); const ser = [...new Set(S.notes.map(x => x.series).filter(Boolean))], spk = [...new Set(S.notes.map(x => x.speaker).filter(Boolean))];
  return `<div class="page-head noprint"><a class="btn sm" href="#/notes">${ic('left', 14)} Notes</a><div class="row"><button class="btn sm ${n.star ? 'primary' : ''}" data-act="nStar">${n.star ? '★ Favorite' : '☆ Favorite'}</button><select data-change="nTpl">${Object.entries(TPL).map(([k, x]) => `<option value="${k}" ${k === n.tpl ? 'selected' : ''}>${x[1]} ${x[0]}</option>`).join('')}</select><button class="btn sm" data-act="nCopy">Copy text</button><button class="btn sm" data-act="nPrint">${ic('print', 14)} Print</button><button class="btn sm danger" data-act="nDel">Delete</button></div></div>
  <article class="notepage card">
    <div class="nmeta"><input type="date" data-in="nf1" data-k="date" value="${n.date}"><select data-change="nf2" data-k="service">${SERVICE.map(x => `<option ${x === n.service ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    <input class="ntitle" data-in="nf1" data-k="title" data-fid="${n.id}t" value="${esc(n.title)}" placeholder="Message title">
    <div class="three"><div><label class="f">Speaker</label><input list="spk" data-in="nf1" data-k="speaker" data-fid="${n.id}s" value="${esc(n.speaker)}" placeholder="Pastor"></div><div><label class="f">Series</label><input list="ser" data-in="nf1" data-k="series" data-fid="${n.id}r" value="${esc(n.series)}" placeholder="Sermon series"></div><div><label class="f">Church</label><input data-in="nf1" data-k="church" data-fid="${n.id}c" value="${esc(n.church)}" placeholder="Church"></div></div>
    <datalist id="spk">${spk.map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="ser">${ser.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <label class="f">💡 Big idea in one sentence</label><input class="bigin" data-in="nf1" data-k="big" data-fid="${n.id}b" value="${esc(n.big)}" placeholder="The one thing I want to remember">
    ${sec('refs', `${n.refs.map((r, i) => `<div class="refblock"><div class="row"><input class="refin" data-in="nref" data-i="${i}" data-fid="${n.id}ref${i}" value="${esc(r)}" placeholder="e.g. John 15:1-11"><button class="btn sm" data-act="copyRef" data-ref="${esc(r)}">Copy</button><button class="x" data-act="refDel" data-i="${i}">×</button></div>${r ? verseBox(r, 30) : ''}</div>`).join('')}
      <form class="row" data-form="refAdd"><input name="r" placeholder="Add a passage: Romans 8:28, Ps 23, 1 Cor 13…" autocomplete="off"><button class="btn sm primary">Add</button></form><div class="small muted">The verse text fills in from the World English Bible.</div>`)}
    ${H('heard') ? sec('heard', `<textarea class="grow" rows="3" data-in="nf1" data-k="heard" data-fid="${n.id}h" placeholder="The story was about…">${esc(n.heard)}</textarea>`) : ''}
    ${H('fav') ? sec('fav', `<textarea class="grow" rows="2" data-in="nf1" data-k="fav" data-fid="${n.id}fv" placeholder="My favorite part was…">${esc(n.fav)}</textarea><div class="drawbox small muted">✏️ Draw it! (print this page for a drawing box)</div>`) : ''}
    ${H('points') ? sec('points', listEd(n, 'points', 'Point')) : ''}
    ${H('body') ? sec('body', `<textarea class="grow lined" rows="8" data-in="nf1" data-k="body" data-fid="${n.id}body" placeholder="Write as you listen. Stories, illustrations, anything that stood out.">${esc(n.body)}</textarea>`) : ''}
    ${H('words') ? sec('words', `<textarea class="grow" rows="2" data-in="nf1" data-k="words" data-fid="${n.id}w" placeholder="Greek/Hebrew word, meaning, why it matters">${esc(n.words)}</textarea>`) : ''}
    ${H('cross') ? sec('cross', `<input data-in="nf1" data-k="cross" data-fid="${n.id}x" value="${esc(n.cross)}" placeholder="Other passages mentioned">${n.cross ? `<div class="chips">${n.cross.split(/[;,](?![^:]*\d+-)/).map(x => x.trim()).filter(x => parseRef(x)).map(x => `<button class="chip" data-act="peek" data-ref="${esc(x)}">${esc(normRef(x))}</button>`).join('')}</div>` : ''}`) : ''}
    ${H('quotes') ? sec('quotes', listEd(n, 'quotes', 'A line you want to keep', 'quotes')) : ''}
    ${H('disc') ? sec('disc', listEd(n, 'disc', 'Question for the group')) : ''}
    ${sec('apply', `${n.apply.map((a, i) => `<div class="lirow"><input type="checkbox" data-change="apTick" data-id="${n.id}" data-i="${i}" ${a.done ? 'checked' : ''}><textarea rows="1" class="grow" data-in="nap" data-i="${i}" data-fid="${n.id}ap${i}" placeholder="One small step this week">${esc(a.t)}</textarea><button class="x" data-act="apDel" data-i="${i}">×</button></div>`).join('')}<button class="btn sm ghost" data-act="apAdd">${ic('plus', 14)} Add a step</button>`)}
    ${H('pray') ? sec('pray', `<textarea class="grow" rows="3" data-in="nf1" data-k="pray" data-fid="${n.id}p" placeholder="Lord, …">${esc(n.pray)}</textarea>`) : ''}
    ${H('ask') ? sec('ask', `<textarea class="grow" rows="2" data-in="nf1" data-k="ask" data-fid="${n.id}q" placeholder="Something to study or ask about later">${esc(n.ask)}</textarea>`) : ''}
    <div class="nsec"><div class="nsh">🏷️ Topics</div><div class="chips">${[...new Set([...TAGS, ...n.tags])].map(g => `<button class="chip ${n.tags.includes(g) ? 'on' : ''}" data-act="nTag" data-t="${esc(g)}">${esc(g)}</button>`).join('')}<form data-form="tagAdd" class="inl"><input name="t" placeholder="+ topic" size="8"></form></div></div>
    <div class="small muted noprint" style="margin-top:14px">Saved automatically · ${t[1]} ${t[0]} page</div>
  </article>`; });
const CUR = () => NOTE(currentRoute().args[0]);
INPUT.nf1 = el => { const n = CUR(); n[el.dataset.k] = el.value; n.upd = Date.now(); save(false); };
CHANGE.nf1 = el => { if (el.type === 'date') { const n = CUR(); n.date = el.value || today(); save(false); } };
CHANGE.nf2 = el => { const n = CUR(); n[el.dataset.k] = el.value; save(false); };
INPUT.nl = el => { const n = CUR(); n[el.dataset.k][+el.dataset.i] = el.value; save(false); };
ACT.nlAdd = el => { const n = CUR(); n[el.dataset.k] = n[el.dataset.k] || []; n[el.dataset.k].push(''); save(); setTimeout(() => { const f = $$(`[data-k="${el.dataset.k}"][data-in="nl"]`).pop(); f && f.focus(); }, 30); };
ACT.nlDel = el => { const n = CUR(); n[el.dataset.k].splice(+el.dataset.i, 1); save(); };
INPUT.nap = el => { CUR().apply[+el.dataset.i].t = el.value; save(false); };
ACT.apAdd = () => { CUR().apply.push({ t: '', done: 0 }); save(); setTimeout(() => { const f = $$('[data-in="nap"]').pop(); f && f.focus(); }, 30); };
ACT.apDel = el => { CUR().apply.splice(+el.dataset.i, 1); save(); };
INPUT.nref = el => { CUR().refs[+el.dataset.i] = el.value; save(false); clearTimeout(INPUT._r); INPUT._r = setTimeout(render, 700); };
ACT.refDel = el => { CUR().refs.splice(+el.dataset.i, 1); save(); };
FORMS.refAdd = (f, d) => { if (!d.r) return; const n = CUR(); d.r.split(/;|\n/).map(x => x.trim()).filter(Boolean).forEach(x => n.refs.push(normRef(x))); save(); };
FORMS.tagAdd = (f, d) => { const t = (d.t || '').toLowerCase().trim(); if (!t) return; const n = CUR(); if (!n.tags.includes(t)) n.tags.push(t); save(); };
ACT.nTag = el => { const n = CUR(), t = el.dataset.t; n.tags = n.tags.includes(t) ? n.tags.filter(x => x !== t) : [...n.tags, t]; save(); };
ACT.nStar = () => { const n = CUR(); n.star = n.star ? 0 : 1; save(); };
CHANGE.nTpl = el => { CUR().tpl = el.value; save(); };
ACT.nCopy = () => copyText(noteText(CUR()));
ACT.nPrint = () => { document.body.classList.add('printnote'); window.print(); setTimeout(() => document.body.classList.remove('printnote'), 500); };
ACT.nDel = async () => { if (await confirmBox('Delete this sermon note?', 'Delete')) { const id = CUR().id; S.notes = S.notes.filter(x => x.id !== id); save(false); go('/notes'); } };
ACT.peek = el => { modal(`<h2>${esc(normRef(el.dataset.ref))}</h2>${verseBox(el.dataset.ref)}<div class="actions"><button class="btn" data-act="copyRef" data-ref="${esc(el.dataset.ref)}">Copy</button><button class="btn primary" onclick="closeModal()">Close</button></div>`); $$('#modal-root [data-mount]').forEach(e => MOUNTS[e.dataset.mount](e)); };
document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('grow')) { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; } });
MOUNTS.grow = () => {};
