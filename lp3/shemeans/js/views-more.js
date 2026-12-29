/* More views: Journal, Vision board, Fitness, Important dates, Notes, Wishes, Settings, Help, Onboarding, Demo */
'use strict';

/* ---------- JOURNAL ---------- */
route('journal', (d) => {
  d = d || today(); const j = S.journal[d] = S.journal[d] || { text: '', prompt: promptFor(d) };
  const entries = Object.entries(S.journal).filter(([, v]) => v.text).sort((a, b) => b[0].localeCompare(a[0]));
  const dd = S.days[d] || {};
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Journal</span></div><div class="sub">${fmtLong(d)}</div></div>
    <div class="row"><a class="btn" href="#/journal/${ymd(addDays(parse(d), -1))}">←</a><a class="btn" href="#/journal/${today()}">Today</a><a class="btn" href="#/journal/${ymd(addDays(parse(d), 1))}">→</a></div></div>
    <div class="grid g3"><div class="card" style="grid-column:span 2"><h3><span class="hand">Dear diary…</span><button class="btn sm" data-act="newPrompt" data-d="${d}">🎲 New prompt</button></h3>
      <div class="quote" style="font-size:22px;margin-bottom:8px">${esc(j.prompt)}</div>
      <textarea class="lined" style="min-height:340px" data-fid="jtext" data-in="journal" data-d="${d}" placeholder="Write freely…">${esc(j.text)}</textarea>
      <div class="small muted">${(j.text.match(/\S+/g) || []).length} words · saved automatically ${dd.mood ? '· mood ' + dd.mood : ''}</div></div>
      <div class="card"><h3>Past entries <span class="tag">${entries.length}</span></h3>${entries.length ? entries.slice(0, 30).map(([k, v]) => `<div class="check" data-act="nav" data-h="/journal/${k}" style="cursor:pointer"><div class="t"><b>${fmtDate(k, { weekday: 'short', month: 'short', day: 'numeric' })}</b> ${S.days[k]?.mood || ''}<div class="meta">${esc(v.text.slice(0, 70))}…</div></div></div>`).join('') : emptyMsg('Your first entry is waiting.')}</div></div>`;
});
ACT.newPrompt = el => { const j = S.journal[el.dataset.d]; j.prompt = PROMPTS[(PROMPTS.indexOf(j.prompt) + 1) % PROMPTS.length]; save(); };
INPUT.journal = el => { S.journal[el.dataset.d].text = el.value; save(false); };

/* ---------- VISION BOARD ---------- */
route('vision', (filter = 'All') => {
  const areas = ['All', ...AREAS];
  const items = S.vision.filter(v => filter === 'All' || v.area === filter);
  return `<div class="page-head"><div><div class="page-title"><span class="tape">${APP.year} Vision board</span></div><div class="sub">Your photos, your dream life. Add as many as you like.</div></div><div class="row"><button class="btn" data-act="slideshow">▶ Slideshow</button><label class="btn primary" style="cursor:pointer">＋ Add photos<input type="file" accept="image/*" multiple hidden data-change="addVision" data-area="${filter === 'All' ? 'Growth' : filter}"></label><button class="btn" data-act="addVisionText">＋ Words</button></div></div>
    <div class="tabs">${areas.map(a => `<button class="${filter === a ? 'on' : ''}" data-act="nav" data-h="/vision/${a}">${a}</button>`).join('')}</div>
    ${items.length ? `<div class="vision">${items.map(v => `<div class="vi">${v.img ? `<img data-img="${v.img}" alt="">` : `<div style="padding:30px 14px;background:var(--m${(S.vision.indexOf(v) % 12) + 1});font-family:var(--hand);font-size:34px;text-align:center;color:#3f3633">${esc(v.caption)}</div>`}${v.img && v.caption ? `<div class="cap">${esc(v.caption)}</div>` : ''}<button class="iconbtn x" data-act="editVision" data-id="${v.id}">✎</button></div>`).join('')}</div>` : `<div class="card">${emptyMsg('Add photos that make you feel the life you want.')}</div>`}`;
});
Object.assign(ACT, {
  addVisionText: () => formModal('Add words', [{ name: 'caption', label: 'Affirmation or word', placeholder: 'I am calm and confident' }, { name: 'area', label: 'Area', type: 'select', options: AREAS }], d => { if (!d.caption) return false; S.vision.push({ id: uid(), ...d }); save(); }),
  editVision: el => { const v = S.vision.find(x => x.id === el.dataset.id); formModal('Edit', [{ name: 'caption', label: 'Caption', value: v.caption }, { name: 'area', label: 'Area', type: 'select', value: v.area, options: AREAS }], d => { Object.assign(v, d); save(); }, { del: () => { S.vision = S.vision.filter(x => x !== v); if (v.img) DB.del('img', v.img); save(); } }); },
  slideshow: async () => { const imgs = S.vision.filter(v => v.img); if (!imgs.length) { toast('Add photos first'); return; } let i = 0; const m = modal(`<div style="text-align:center"><img id="ss" style="max-width:100%;max-height:70vh;border-radius:14px"><div id="sscap" class="quote" style="margin-top:8px"></div><div class="actions" style="justify-content:center"><button class="btn" data-x="p">←</button><button class="btn" data-x="c">Close</button><button class="btn" data-x="n">→</button></div></div>`, { wide: true });
    const show = async () => { $('#ss', m).src = await imgURL(imgs[i].img); $('#sscap', m).textContent = imgs[i].caption || ''; }; show();
    const t = setInterval(() => { if (!document.body.contains(m)) return clearInterval(t); i = (i + 1) % imgs.length; show(); }, 4000);
    m.addEventListener('click', e => { const x = e.target.closest('[data-x]')?.dataset.x; if (x === 'c') { clearInterval(t); closeModal(); } if (x === 'n') { i = (i + 1) % imgs.length; show(); } if (x === 'p') { i = (i - 1 + imgs.length) % imgs.length; show(); } }); }
});
const CHANGE = {
  addVision: async el => { const files = [...el.files]; toast('Adding photos…'); for (const f of files) { try { const id = await putImg(await fileToImage(f)); S.vision.push({ id: uid(), img: id, caption: '', area: el.dataset.area }); } catch { toast('Could not read ' + f.name); } } save(); toast(`${files.length} photo(s) added ✨`); },
  importBackup: el => { const f = el.files[0]; if (f) importBackup(f); }
};

/* ---------- FITNESS ---------- */
route('fitness', (tab = 'log') => {
  const ws = S.workouts.slice().sort((a, b) => b.date.localeCompare(a.date));
  const prs = {}; S.workouts.forEach(w => (w.sets || []).forEach(s => { const k = s.ex.trim().toLowerCase(); if (!k) return; const v = Number(s.w) || 0; if (!prs[k] || v > prs[k].w) prs[k] = { ex: s.ex, w: v, reps: s.reps, date: w.date }; }));
  const wk = weekDays(new Date()).map(ymd); const thisWeek = S.workouts.filter(w => wk.includes(w.date)).length; const mins = sum(S.workouts.filter(w => wk.includes(w.date)).map(w => w.mins));
  const tabs = `<div class="tabs">${[['log', 'Workout log'], ['prs', 'Personal records'], ['body', 'Body tracker']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="nav" data-h="/fitness/${k}">${l}</button>`).join('')}</div>`;
  const head = `<div class="page-head"><div><div class="page-title"><span class="tape">Fitness</span></div><div class="sub">Log workouts, track PRs and body progress.</div></div><button class="btn primary" data-act="editWorkout">＋ Log workout</button></div>
    <div class="grid g4" style="margin-bottom:14px"><div class="card stat"><span>This week</span><b>${thisWeek} workouts</b></div><div class="card stat"><span>Minutes</span><b>${mins || 0}</b></div><div class="card stat"><span>Total logged</span><b>${S.workouts.length}</b></div><div class="card stat"><span>PRs</span><b>${Object.keys(prs).length}</b></div></div>${tabs}`;
  if (tab === 'prs') return head + `<div class="card"><table class="tbl"><tr><th>Exercise</th><th>Best weight</th><th>Reps</th><th>Date</th></tr>${Object.values(prs).map(p => `<tr><td><b>${esc(p.ex)}</b></td><td>${p.w}</td><td>${esc(p.reps)}</td><td>${fmtDate(p.date)}</td></tr>`).join('') || `<tr><td colspan="4">${emptyMsg('Log sets with weights to see PRs.')}</td></tr>`}</table></div>`;
  if (tab === 'body') { const b = (S.body || []).slice().sort((a, c) => a.date.localeCompare(c.date)); const ws2 = b.filter(x => x.weight); const min = Math.min(...ws2.map(x => x.weight)), max = Math.max(...ws2.map(x => x.weight));
    return head + `<div class="grid g2"><div class="card"><h3>Measurements <button class="btn sm primary" data-act="addBody">＋</button></h3><table class="tbl"><tr><th>Date</th><th>Weight</th><th>Waist</th><th>Notes</th><th></th></tr>${b.slice().reverse().map(x => `<tr><td>${fmtDate(x.date)}</td><td>${esc(x.weight)}</td><td>${esc(x.waist)}</td><td>${esc(x.notes)}</td><td><button class="iconbtn" data-act="delBody" data-id="${x.id}">✕</button></td></tr>`).join('')}</table></div>
      <div class="card"><h3>Weight trend</h3>${ws2.length > 1 ? `<svg viewBox="0 0 300 120" style="width:100%"><polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${ws2.map((x, i) => `${i / (ws2.length - 1) * 290 + 5},${110 - ((x.weight - min) / Math.max(0.1, max - min)) * 100}`).join(' ')}"/></svg><div class="small muted">${ws2[0].weight} → ${ws2[ws2.length - 1].weight}</div>` : emptyMsg('Add 2+ entries to see a trend.')}</div></div>`; }
  return head + `<div class="grid g2">${ws.length ? ws.map(w => `<div class="card"><h3>${esc(w.type || 'Workout')} <button class="iconbtn" data-act="editWorkout" data-id="${w.id}">✎</button></h3><div class="small muted">${fmtDate(w.date, { weekday: 'short', month: 'short', day: 'numeric' })} · ${w.mins || 0} min${w.feel ? ' · felt ' + esc(w.feel) : ''}</div>${(w.sets || []).length ? `<table class="tbl" style="margin-top:6px"><tr><th>Exercise</th><th>Sets×Reps</th><th>Weight</th></tr>${w.sets.map(s => `<tr><td>${esc(s.ex)}</td><td>${esc(s.sets)}×${esc(s.reps)}</td><td>${esc(s.w)}</td></tr>`).join('')}</table>` : ''}${w.notes ? `<div class="small" style="margin-top:6px">${esc(w.notes)}</div>` : ''}</div>`).join('') : `<div class="card">${emptyMsg('No workouts logged yet.')}</div>`}</div>`;
});
function workoutForm(w = {}) {
  const isNew = !w.id; const sets = w.sets && w.sets.length ? w.sets : [{ ex: '', sets: 3, reps: 10, w: '' }];
  const row = s => `<div class="row setrow" style="flex-wrap:nowrap;margin-top:6px"><input type="text" placeholder="Exercise" value="${esc(s.ex)}" data-k="ex" style="flex:2"><input type="number" placeholder="Sets" value="${esc(s.sets)}" data-k="sets" style="width:70px"><input type="number" placeholder="Reps" value="${esc(s.reps)}" data-k="reps" style="width:70px"><input type="number" step="0.5" placeholder="Wt" value="${esc(s.w)}" data-k="w" style="width:80px"></div>`;
  const m = formModal(isNew ? 'Log workout' : 'Edit workout', [{ name: 'date', label: 'Date', type: 'date', value: w.date || today() }, { name: 'type', label: 'Type', type: 'select', value: w.type || 'Strength', options: ['Strength', 'Cardio', 'Yoga', 'Pilates', 'Walk', 'Run', 'HIIT', 'Sports', 'Stretch', 'Other'] }, { name: 'mins', label: 'Minutes', type: 'number', value: w.mins || 30 }, { name: 'feel', label: 'How did it feel?', type: 'select', value: w.feel || 'good', options: ['great', 'good', 'ok', 'tough'] }, { name: 'notes', label: 'Notes', type: 'textarea', value: w.notes }],
    (d, form) => { d.sets = $$('.setrow', form).map(r => Object.fromEntries($$('input', r).map(i => [i.dataset.k, i.value]))).filter(s => s.ex); d.mins = Number(d.mins) || 0; if (isNew) S.workouts.push({ id: uid(), ...d }); else Object.assign(w, d); save(); },
    { del: isNew ? null : () => { S.workouts = S.workouts.filter(x => x !== w); save(); }, extra: `<label class="f">Exercises</label><div id="sets">${sets.map(row).join('')}</div><button type="button" class="btn sm" style="margin-top:6px" id="addset">＋ Exercise</button>` });
  $('#addset', m).onclick = () => $('#sets', m).insertAdjacentHTML('beforeend', row({ ex: '', sets: 3, reps: 10, w: '' }));
}
Object.assign(ACT, {
  editWorkout: el => workoutForm(S.workouts.find(x => x.id === el.dataset.id) || {}),
  addBody: () => formModal('Body measurement', [{ name: 'date', label: 'Date', type: 'date', value: today() }, { name: 'weight', label: 'Weight', type: 'number', step: '0.1' }, { name: 'waist', label: 'Waist', type: 'number', step: '0.1' }, { name: 'notes', label: 'Notes' }], d => { (S.body = S.body || []).push({ id: uid(), ...d }); save(); }),
  delBody: el => { S.body = S.body.filter(x => x.id !== el.dataset.id); save(); }
});

/* ---------- IMPORTANT DATES ---------- */
route('dates', () => {
  const t = today(); const y = +t.slice(0, 4);
  const list = S.dates.map(x => { let next = `${y}-${x.date.slice(5)}`; if (next < t) next = `${y + 1}-${x.date.slice(5)}`; const age = x.type !== 'other' && x.date.slice(0, 4) > '1900' ? +next.slice(0, 4) - +x.date.slice(0, 4) : null; return { ...x, next, days: daysBetween(t, next), age }; }).sort((a, b) => a.days - b.days);
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Important dates</span></div><div class="sub">Birthdays & anniversaries repeat every year and show in your calendar.</div></div><button class="btn primary" data-act="editDate">＋ Add date</button></div>
    <div class="grid g3">${list.length ? list.map(x => `<div class="card" data-act="editDate" data-id="${x.id}" style="cursor:pointer"><h3>${x.type === 'birthday' ? '🎂' : x.type === 'anniversary' ? '💍' : '💗'} ${esc(x.title)}</h3><div class="countdown"><b>${x.days}</b><span class="muted">${x.days === 0 ? 'TODAY! 🎉' : 'days'}</span></div><div class="small muted">${fmtDate(x.next, { weekday: 'long', month: 'long', day: 'numeric' })}${x.age ? ` · turns ${x.age}` : ''}</div>${x.gift ? `<div class="small" style="margin-top:6px">🎁 ${esc(x.gift)}</div>` : ''}</div>`).join('') : `<div class="card">${emptyMsg('Never forget a birthday again.')}</div>`}</div>`;
});
ACT.editDate = el => { const x = S.dates.find(d => d.id === el.dataset.id) || {}; const isNew = !x.id;
  formModal(isNew ? 'Add important date' : 'Edit date', [{ name: 'title', label: 'Who / what', value: x.title }, { name: 'type', label: 'Type', type: 'select', value: x.type || 'birthday', options: [['birthday', 'Birthday'], ['anniversary', 'Anniversary'], ['other', 'Other']] }, { name: 'date', label: 'Date (use the real year to show age)', type: 'date', value: x.date || today() }, { name: 'gift', label: 'Gift ideas', value: x.gift }],
    d => { if (!d.title || !d.date) return false; if (isNew) S.dates.push({ id: uid(), ...d }); else Object.assign(x, d); save(); }, { del: isNew ? null : () => { S.dates = S.dates.filter(z => z !== x); save(); } }); };

/* ---------- NOTES ---------- */
const NCOLORS = ['var(--m1)', 'var(--m3)', 'var(--m5)', 'var(--m7)', 'var(--m8)', 'var(--m2)'];
route('notes', (id) => {
  if (id) { const n = S.notes.find(x => x.id === id); if (!n) return emptyMsg('Note not found');
    return `<div class="page-head"><div class="page-title"><span class="tape" style="background:${n.color}">${esc(n.title || 'Note')}</span></div><div class="row"><a class="btn" href="#/notes">← Notes</a><button class="btn" data-act="editNote" data-id="${id}">Edit text</button></div></div>
      <div class="card"><div data-mount="ink" data-key="note:${id}" data-h="1100"></div></div>`; }
  return `<div class="page-head"><div><div class="page-title"><span class="tape">Notes</span></div><div class="sub">Typed notes or handwritten pages.</div></div><div class="row"><button class="btn primary" data-act="editNote">＋ Note</button><button class="btn" data-act="newInkNote">✍️ Handwritten page</button></div></div>
    <div class="grid g4">${S.notes.length ? S.notes.map(n => `<div class="note" style="background:${n.color}" data-act="${n.ink ? 'nav' : 'editNote'}" data-h="/notes/${n.id}" data-id="${n.id}">${n.pinned ? '📌 ' : ''}<h4>${esc(n.title || (n.ink ? 'Handwritten page' : ''))}</h4><p>${esc((n.body || '').slice(0, 280))}</p>${n.ink ? '<div class="small">✍️ tap to open</div>' : ''}</div>`).join('') : `<div class="card">${emptyMsg('Jot something down.')}</div>`}</div>`;
});
Object.assign(ACT, {
  editNote: el => { const n = S.notes.find(x => x.id === el.dataset.id) || {}; const isNew = !n.id;
    formModal(isNew ? 'New note' : 'Edit note', [{ name: 'title', label: 'Title', value: n.title }, { name: 'body', label: 'Note', type: 'textarea', rows: 8, value: n.body }, { name: 'color', label: 'Color', type: 'select', value: n.color || NCOLORS[0], options: NCOLORS.map((c, i) => [c, ['Pink', 'Butter', 'Mint', 'Sky', 'Lavender', 'Peach'][i]]) }, { name: 'pinned', label: 'Pin to top', type: 'checkbox', value: n.pinned }],
      d => { if (isNew) S.notes.unshift({ id: uid(), at: Date.now(), ...d }); else Object.assign(n, d); S.notes.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)); save(); }, { del: isNew ? null : () => { S.notes = S.notes.filter(x => x !== n); DB.del('img', 'ink:note:' + n.id); save(); go('/notes'); } }); },
  newInkNote: () => { const n = { id: uid(), title: 'Handwritten page', body: '', color: NCOLORS[S.notes.length % 6], ink: true, at: Date.now() }; S.notes.unshift(n); save(false); go('/notes/' + n.id); }
});

/* ---------- WISHES / BUCKET LIST ---------- */
route('wishes', () => `<div class="page-head"><div><div class="page-title"><span class="tape">Wishes & bucket list</span></div><div class="sub">Dreams big and small. Tick them off with a memory.</div></div><button class="btn primary" data-act="editWish">＋ Add</button></div>
  <div class="grid g2">${['bucket', 'wish'].map(type => `<div class="card"><h3><span class="hand">${type === 'bucket' ? 'Bucket list' : 'Wish list'}</span></h3>${S.wishes.filter(w => (w.type || 'bucket') === type).map(w => `<div class="check ${w.done ? 'done' : ''}"><input type="checkbox" ${w.done ? 'checked' : ''} data-act="toggleWish" data-id="${w.id}"><div class="t" data-act="editWish" data-id="${w.id}" style="cursor:pointer">${esc(w.title)}${w.price ? ` <span class="pill">${money(w.price)}</span>` : ''}${w.memory ? `<div class="meta">✨ ${esc(w.memory)}</div>` : ''}${w.link ? `<div class="meta"><a href="${esc(w.link)}" target="_blank" rel="noopener">link</a></div>` : ''}</div></div>`).join('') || emptyMsg('Nothing yet.')}</div>`).join('')}</div>`);
Object.assign(ACT, {
  editWish: el => { const w = S.wishes.find(x => x.id === el.dataset.id) || {}; const isNew = !w.id; formModal(isNew ? 'Add wish' : 'Edit', [{ name: 'title', label: 'Wish', value: w.title }, { name: 'type', label: 'List', type: 'select', value: w.type || 'bucket', options: [['bucket', 'Bucket list'], ['wish', 'Wish list (things to buy)']] }, { name: 'price', label: 'Price (optional)', type: 'number', value: w.price }, { name: 'link', label: 'Link (optional)', type: 'url', value: w.link }, { name: 'memory', label: 'Memory (when done)', value: w.memory }], d => { if (!d.title) return false; if (isNew) S.wishes.push({ id: uid(), ...d }); else Object.assign(w, d); save(); }, { del: isNew ? null : () => { S.wishes = S.wishes.filter(x => x !== w); save(); } }); },
  toggleWish: el => { const w = S.wishes.find(x => x.id === el.dataset.id); w.done = el.checked; if (w.done) toast('Dream achieved ✨'); save(); }
});

/* ---------- SETTINGS ---------- */
route('settings', () => {
  const s = S.settings; const lb = s.lastBackup ? new Date(s.lastBackup).toLocaleDateString() : 'never';
  const mods = window.V_MODS || [['projects', 'Projects'], ['budget', 'Budget'], ['meals', 'Meals'], ['travel', 'Travel'], ['fitness', 'Fitness'], ['journal', 'Journal'], ['vision', 'Vision board'], ['notes', 'Notes'], ['wishes', 'Wishes']];
  return `<div class="page-head"><div class="page-title"><span class="tape">Settings</span></div></div>
  <div class="grid g2"><div class="card"><h3>Personalize</h3>
    <label class="f">Your name</label><input type="text" data-fid="sname" data-in="setting" data-k="name" value="${esc(s.name)}">
    <label class="f">Theme</label>${themePicker(s.theme)}
    <label class="f">Week starts on</label><select data-in="setting" data-k="weekStart" data-num="1"><option value="1" ${s.weekStart === 1 ? 'selected' : ''}>Monday</option><option value="0" ${s.weekStart === 0 ? 'selected' : ''}>Sunday</option></select>
    <div class="grid g2 pair"><div><label class="f">Day starts at</label><select data-in="setting" data-k="dayStart" data-num="1">${[...Array(13)].map((_, i) => `<option value="${i + 4}" ${s.dayStart === i + 4 ? 'selected' : ''}>${fmtTime(pad(i + 4) + ':00')}</option>`).join('')}</select></div><div><label class="f">Day ends at</label><select data-in="setting" data-k="dayEnd" data-num="1">${[...Array(8)].map((_, i) => `<option value="${i + 17}" ${s.dayEnd === i + 17 ? 'selected' : ''}>${fmtTime(pad(i + 17) + ':00')}</option>`).join('')}</select></div></div>
    <label class="f">Currency</label><select data-in="setting" data-k="currency">${CURRENCIES.map(c => `<option ${s.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
    <label class="f">Daily water goal (glasses)</label><input type="number" min="1" max="16" data-in="setting" data-k="waterGoal" data-num="1" value="${s.waterGoal}">
    <label class="row" style="margin-top:12px"><input type="checkbox" data-in="settingBool" data-k="clock24" ${s.clock24 ? 'checked' : ''}> 24-hour clock</label>
    <label class="row"><input type="checkbox" data-in="settingBool" data-k="showHolidays" ${s.showHolidays ? 'checked' : ''}> Show US holidays</label>
    <label class="row"><input type="checkbox" data-in="settingBool" data-k="calm" ${s.calm ? 'checked' : ''}> Calm mode (no animations)</label>
    <h3 style="margin-top:16px">Sections</h3><div class="small muted">Hide what you don’t use.</div>${mods.map(([k, l]) => `<label class="row"><input type="checkbox" data-in="module" data-k="${k}" ${s.modules[k] ? 'checked' : ''}> ${l}</label>`).join('')}</div>
  <div class="grid" style="align-content:start">${syncCard()}<div class="card"><h3>Backup</h3><div class="small muted">Your planner is saved on this device and works offline. Download a backup now and then (last backup: <b>${lb}</b>) and use it to move your planner to another device.</div>
      <div class="row" style="margin-top:10px"><button class="btn primary" data-act="backup">⬇ Download backup</button><label class="btn" style="cursor:pointer">⬆ Restore backup<input type="file" accept=".json,application/json" hidden data-change="importBackup"></label></div></div>
    <div class="card"><h3>Calendar sync</h3><div class="small muted">Export your events, tasks, bills & birthdays to Google Calendar, Apple Calendar or Outlook.</div><div class="row" style="margin-top:10px"><button class="btn" data-act="exportICS">📅 Export all to calendar (.ics)</button></div>
      <h3 style="margin-top:14px">Reminders</h3><div class="small muted">Get a notification for tasks & events with “Remind me” turned on, while the planner is open or installed on your home screen.</div><button class="btn" style="margin-top:8px" data-act="enableNotify">${s.notify && 'Notification' in window && Notification.permission === 'granted' ? '🔔 Reminders are on' : '🔔 Turn on reminders'}</button></div>
    <div class="card"><h3>Install as an app</h3><div class="small">📱 <b>iPhone/iPad:</b> Safari → Share → “Add to Home Screen”.<br>🤖 <b>Android:</b> Chrome menu ⋮ → “Install app”.<br>💻 <b>Computer:</b> click the install icon in the address bar.</div>${window._installPrompt ? '<button class="btn primary" style="margin-top:8px" data-act="install">Install now</button>' : ''}</div>
    <div class="card"><h3>Start over</h3><div class="row"><button class="btn" data-act="rerunSetup">Run New Year setup again</button><button class="btn danger" data-act="resetAll">Erase everything</button></div><div class="small muted" style="margin-top:8px">She Means Business ${APP.year} · v${APP.version}</div></div></div></div>`;
});
function themePicker(cur) { const T = [['pastel', 'Pastel rainbow', ['#f7b7c3', '#fbe3a1', '#b8e2c8', '#afcbf0', '#c2b9f0']], ['neutral', 'Soft neutral', ['#e9dccb', '#ece2cf', '#d3dccd', '#d3d8e0', '#e3d5dc']], ['dark', 'Night', ['#a86b78', '#a99556', '#5f9274', '#5f7ea6', '#7469a6']]]; return `<div class="palette">${T.map(([k, l, c]) => `<label><input type="radio" name="theme" value="${k}" ${cur === k ? 'checked' : ''} data-in="setting" data-k="theme"><span class="swatches">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${l}</label>`).join('')}</div>`; }
Object.assign(ACT, {
  backup: () => exportBackup(),
  exportICS: () => { const y = new Date().getFullYear(); const items = [];
    S.events.forEach(e => items.push({ uid: 'e' + e.id, title: e.title, date: e.date, time: e.time, end: e.end, place: e.place, desc: e.notes, rrule: e.repeat && e.repeat !== 'none' ? 'FREQ=' + e.repeat.toUpperCase() + (e.until ? ';UNTIL=' + e.until.replace(/-/g, '') : '') : '', alarm: e.remind }));
    S.tasks.filter(t => t.date && !t.done).forEach(t => items.push({ uid: 't' + t.id, title: '☑ ' + t.title, date: t.date, time: t.time, desc: t.notes, alarm: t.remind }));
    S.dates.forEach(d => items.push({ uid: 'd' + d.id, title: (d.type === 'birthday' ? '🎂 ' : '💗 ') + d.title, date: `${y}-${d.date.slice(5)}`, rrule: 'FREQ=YEARLY' }));
    S.budget.bills.forEach(b => items.push({ uid: 'b' + b.id, title: '💸 ' + b.name + ' ' + money(b.amount), date: `${y}-${pad(new Date().getMonth() + 1)}-${pad(Math.min(b.day, 28))}`, rrule: 'FREQ=MONTHLY' }));
    S.trips.filter(t => t.start).forEach(t => items.push({ uid: 'tr' + t.id, title: '✈️ ' + t.name, date: t.start, place: t.dest }));
    download('she-means-business-calendar.ics', buildICS(items), 'text/calendar'); toast(`${items.length} items exported — open the file to add them to your calendar`); },
  enableNotify: () => { askNotify(); S.settings.notify = true; save(); },
  install: async () => { const p = window._installPrompt; if (p) { p.prompt(); await p.userChoice; window._installPrompt = null; render(); } },
  rerunSetup: () => { S.onboarded = false; _onbStep = 0; save(); },
  resetAll: async () => { if (await confirmBox('This erases ALL your planner data on this device. Download a backup first if you might need it.')) { const keys = await DB.keys('img'); for (const k of keys) await DB.del('img', k); S = defaultState(); await DB.set('kv', KEY(), S); location.hash = '/today'; render(); } }
});
Object.assign(INPUT, {
  setting: el => { S.settings[el.dataset.k] = el.dataset.num ? Number(el.value) : el.value; save(el.type === 'radio' || el.tagName === 'SELECT'); },
  settingBool: el => { S.settings[el.dataset.k] = el.checked; save(); },
  module: el => { S.settings.modules[el.dataset.k] = el.checked; save(); }
});

/* ---------- HELP ---------- */
route('help', () => `<div class="page-head"><div class="page-title"><span class="tape">Guide</span></div></div><div class="grid g2">
  ${[['💼 Start with Today', 'Your home page shows your top 3, tasks, schedule, habits, mood, water, bills and countdowns — everything for today in one calm place.'], ['☑️ Add a task once', 'Give a task a date and it appears on that day, week, month and its project. Tick it anywhere — it updates everywhere. Repeating tasks schedule the next one automatically.'], ['✍️ Paper view', 'On any day page, switch to Paper view to write with your Apple Pencil, stylus, finger or mouse. Turn on “Stylus only” to rest your palm on the screen.'], ['🧠 Brain dump', 'Press D on a keyboard (or use the Today card) to capture any thought. Later, send it to today, a date or your notes.'], ['💸 Money that adds up', 'Expenses, bills, savings and debt payments all calculate automatically. Ticking a bill as paid records the expense for you.'], ['🍲 Meals → shopping', 'Save recipes with ingredients, plan your week, then send the whole week’s ingredients to your shopping list in one tap.'], ['📅 Calendar sync', 'Settings → Export to calendar creates a file for Google, Apple or Outlook calendar. Each event also has an “Add to Google Calendar” button.'], ['🔒 Private & offline', 'Your planner works without internet and keeps data on your device. Download a backup from Settings and restore it on any other device.'], ['⌨️ Shortcuts', '<span class="kbd">D</span> brain dump · <span class="kbd">N</span> new task · <span class="kbd">T</span> today · <span class="kbd">/</span> search · <span class="kbd">←</span><span class="kbd">→</span> previous/next on day, week & month pages']].map(([h, p]) => `<div class="card"><h3>${h}</h3><div>${p}</div></div>`).join('')}</div>`);

/* ---------- ONBOARDING (New Year Reset) ---------- */
let _onbStep = 0; const _onb = {};
function renderOnboarding() {
  document.body.className = 'theme-' + (S.settings.theme || 'blush');
  $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const steps = [
    () => `<div class="page-title" style="font-size:52px">Hello, ${APP.year} 💼</div><p class="sub" style="font-size:16px">Welcome to your She Means Business planner. Let’s set it up in under a minute.</p><label class="f">What should we call you?</label><input type="text" id="o_name" value="${esc(_onb.name ?? S.settings.name)}" placeholder="Your first name">${onbSyncNote()}`,
    () => `<div class="page-title">Make it yours</div><label class="f">Theme</label>${themePicker(_onb.theme || S.settings.theme)}<label class="f">Week starts on</label><select id="o_ws"><option value="1">Monday</option><option value="0" ${(_onb.weekStart ?? S.settings.weekStart) === 0 ? 'selected' : ''}>Sunday</option></select><label class="f">Currency</label><select id="o_cur">${CURRENCIES.map(c => `<option ${(_onb.currency || S.settings.currency) === c ? 'selected' : ''}>${c}</option>`).join('')}</select>`,
    () => `<div class="page-title">New Year Reset ✨</div><p class="sub">Choose one word to guide your ${APP.year}.</p><div class="row" style="margin:10px 0">${['Bloom', 'Balance', 'Courage', 'Peace', 'Growth', 'Joy', 'Focus', 'Abundance', 'Healing', 'Create'].map(w => `<button class="btn sm" data-word="${w}">${w}</button>`).join('')}</div><input type="text" id="o_word" value="${esc(_onb.word ?? S.year.word)}" placeholder="My word"><label class="f">Intention for the year</label><textarea id="o_int" placeholder="This year I want to feel…">${esc(_onb.intention ?? S.year.intention)}</textarea>`,
    () => `<div class="page-title">Three big goals</div><p class="sub">You can add steps, habits and deadlines later.</p>${[0, 1, 2].map(i => `<input type="text" class="o_goal" style="margin-top:8px" value="${esc((_onb.goals || [])[i] || '')}" placeholder="Goal ${i + 1}">`).join('')}`,
    () => `<div class="page-title">You’re all set 🎉</div><p class="sub" style="font-size:16px">Tip: add this planner to your home screen so it opens like an app — even offline.</p><div class="card" style="margin-top:12px"><div class="small">📱 iPhone/iPad: Share → Add to Home Screen<br>🤖 Android: menu ⋮ → Install app<br>💻 Computer: install icon in the address bar</div></div>`
  ];
  (window.V_ONB || []).forEach(x => steps.splice(steps.length - 1, 0, () => x.html(_onb)));
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${steps.map((_, i) => `<i class="${i <= _onbStep ? 'on' : ''}"></i>`).join('')}</div>${steps[_onbStep]()}<div class="actions">${_onbStep ? '<button class="btn" id="o_back">Back</button>' : ''}<button class="btn primary" id="o_next">${_onbStep === steps.length - 1 ? 'Open my planner →' : 'Next'}</button></div></div>`;
  const v = $('#view');
  $$('[data-word]', v).forEach(b => b.onclick = () => { $('#o_word').value = b.dataset.word; });
  (window.V_ONB || []).forEach(x => x.mount && x.mount(v, _onb));
  const collect = () => {
    if ($('#o_name')) _onb.name = $('#o_name').value.trim();
    if ($('#o_ws')) { _onb.weekStart = +$('#o_ws').value; _onb.currency = $('#o_cur').value; _onb.theme = ($('[name=theme]:checked') || {}).value || 'blush'; }
    if ($('#o_word')) { _onb.word = $('#o_word').value.trim(); _onb.intention = $('#o_int').value.trim(); }
    if ($('.o_goal')) _onb.goals = $$('.o_goal').map(i => i.value.trim());
    (window.V_ONB || []).forEach(x => x.collect && x.collect(_onb));
  };
  $$('[name=theme]', v).forEach(r => r.onchange = () => { document.body.className = 'theme-' + r.value; });
  $('#o_back') && ($('#o_back').onclick = () => { collect(); _onbStep--; renderOnboarding(); });
  $('#o_next').onclick = () => {
    collect();
    if (_onbStep < steps.length - 1) { _onbStep++; renderOnboarding(); return; }
    S.settings.name = _onb.name || ''; if (_onb.theme) { S.settings.theme = _onb.theme; S.settings.weekStart = _onb.weekStart; S.settings.currency = _onb.currency; }
    S.year.word = _onb.word || ''; S.year.intention = _onb.intention || '';
    (_onb.goals || []).filter(Boolean).forEach(g => { if (!S.goals.some(x => x.title === g)) S.goals.push({ id: uid(), title: g, area: 'Growth', deadline: `${APP.year}-12-31`, steps: [], color: HCOLORS[S.goals.length % 9] }); });
    (window.V_ONB || []).forEach(x => x.apply && x.apply(_onb));
    S.onboarded = true; location.hash = '/today'; save();
  };
}

/* ---------- DEMO DATA ---------- */
function seedDemo() {
  const s = S; s.onboarded = true; s.settings.name = 'Emma';
  s.year = { word: 'Bloom', intention: 'Slow down, save more, and make space for joy.', goals: [], letter: '' };
  const base = today(); const D = n => ymd(addDays(parse(base), n));
  const g1 = uid(), g2 = uid(), g3 = uid();
  s.goals = [{ id: g1, title: 'Read 24 books', area: 'Growth', deadline: `${APP.year}-12-31`, target: 24, current: 3, unit: 'books', color: HCOLORS[6], steps: [{ id: uid(), text: 'Pick January book', done: true }, { id: uid(), text: 'Join a book club', done: false }] },
    { id: g2, title: 'Save $5,000 emergency fund', area: 'Money', deadline: `${APP.year}-12-31`, color: HCOLORS[4], steps: [{ id: uid(), text: 'Open high-yield savings', done: true }, { id: uid(), text: 'Automate $400/month', done: false }] },
    { id: g3, title: 'Run a 10K', area: 'Health', deadline: `${APP.year}-06-30`, color: HCOLORS[0], steps: [{ id: uid(), text: 'Run 5K without stopping', done: true }, { id: uid(), text: 'Sign up for a race', done: false }, { id: uid(), text: 'Train 3×/week for 8 weeks', done: false }] }];
  s.habits = [{ id: uid(), name: 'Drink 8 glasses', icon: '💧', freq: 'daily', color: HCOLORS[5], start: D(-40) }, { id: uid(), name: 'Read 20 pages', icon: '📖', freq: 'daily', color: HCOLORS[6], goalId: g1, start: D(-40) }, { id: uid(), name: 'Run', icon: '🏃‍♀️', freq: 'days', days: [1, 3, 6], color: HCOLORS[0], goalId: g3, start: D(-40) }, { id: uid(), name: 'No-spend lunch', icon: '🥪', freq: 'weekly', target: 3, color: HCOLORS[4], goalId: g2, start: D(-40) }];
  s.habits.forEach((h, hi) => { const L = s.habitLog[h.id] = {}; for (let i = 1; i < 35; i++) { const d = D(-i); if (habitDueOn(h, d) && (i + hi) % 5) L[d] = 1; } });
  const p1 = uid(); s.projects = [{ id: p1, name: 'Home office makeover', status: 'active', color: '#c2b9f0', due: D(30), notes: 'Cozy, plants, warm lamp.', milestones: [{ id: uid(), title: 'Paint walls', date: D(6), done: false }, { id: uid(), title: 'Desk arrives', date: D(14), done: false }] }];
  s.tasks = [{ id: uid(), title: 'Morning walk 🌤️', date: D(0), time: '07:30', done: true }, { id: uid(), title: 'Call mom', date: D(0), time: '18:00', priority: 'high', done: false, remind: true }, { id: uid(), title: 'Plan weekly meals', date: D(0), done: false }, { id: uid(), title: 'Pay credit card', date: D(1), priority: 'high', done: false },
    { id: uid(), title: 'Order paint samples', date: D(2), projectId: p1, done: false }, { id: uid(), title: 'Measure the room', date: D(-1), projectId: p1, done: true }, { id: uid(), title: 'Book dentist', date: D(-2), done: false }, { id: uid(), title: 'Yoga class', date: D(3), time: '19:00', done: false, repeat: 'weekly' }, { id: uid(), title: 'Finish book club novel', date: D(5), goalId: g1, done: false }, { id: uid(), title: 'Learn Spanish basics', date: '', done: false }];
  s.events = [{ id: uid(), title: 'Coffee with Sofia', date: D(0), time: '15:00', place: 'Little Bloom Café', color: '#f9c9a8' }, { id: uid(), title: 'Brunch with Sofia', date: D(2), time: '11:00', place: 'Little Bloom Café', color: '#f7b7c3' }, { id: uid(), title: 'Team meeting', date: D(1), time: '10:00', repeat: 'weekly', color: '#afcbf0' }, { id: uid(), title: 'Pilates', date: D(4), time: '08:00', color: '#b8e2c8' }];
  s.dates = [{ id: uid(), title: "Mom's birthday", type: 'birthday', date: `1968-${D(9).slice(5)}`, gift: 'Spa day voucher' }, { id: uid(), title: 'Anniversary', type: 'anniversary', date: `2021-${D(21).slice(5)}` }];
  const m = ym(new Date());
  s.budget.tx = [{ id: uid(), type: 'income', amount: 3200, category: 'Other', note: 'Paycheck', date: `${m}-01` }, { id: uid(), type: 'income', amount: 450, category: 'Other', note: 'Side hustle', date: D(-3) }, { id: uid(), type: 'expense', amount: 1250, category: 'Housing', note: 'Rent', date: `${m}-01` }, { id: uid(), type: 'expense', amount: 86.4, category: 'Groceries', note: 'Trader Joe’s', date: D(-2) }, { id: uid(), type: 'expense', amount: 24.5, category: 'Eating out', note: 'Sushi', date: D(-1) }, { id: uid(), type: 'expense', amount: 42, category: 'Transport', note: 'Gas', date: D(-4) }];
  s.budget.limits = { Groceries: 400, 'Eating out': 150, Shopping: 200, Fun: 100 };
  s.budget.bills = [{ id: uid(), name: 'Phone', amount: 45, day: Math.min(28, new Date().getDate() + 2), category: 'Bills', paid: {}, remind: true }, { id: uid(), name: 'Netflix', amount: 15.49, day: 12, category: 'Fun', sub: true, paid: {} }, { id: uid(), name: 'Car insurance', amount: 128, day: 20, category: 'Transport', paid: {} }];
  s.budget.savings = [{ id: uid(), name: 'Emergency fund', target: 5000, saved: 1850, by: `${APP.year}-12-31`, log: [] }, { id: uid(), name: 'Japan trip', target: 3000, saved: 640, by: `${APP.year}-09-01`, log: [] }];
  s.budget.debts = [{ id: uid(), name: 'Credit card', balance: 2400, original: 3800, rate: 22.9, min: 75 }, { id: uid(), name: 'Car loan', balance: 7800, original: 12000, rate: 6.4, min: 260 }]; s.budget.extra = 150;
  const r1 = uid(), r2 = uid(); s.recipes = [{ id: r1, name: 'Lemon garlic salmon', time: '25 min', tags: 'dinner, healthy', ingredients: '2 salmon fillets\n1 lemon\n3 garlic cloves\nAsparagus\nOlive oil', steps: 'Roast everything at 400°F for 15 min.' }, { id: r2, name: 'Overnight oats', time: '5 min', tags: 'breakfast', ingredients: 'Rolled oats\nGreek yogurt\nMilk\nBlueberries\nHoney', steps: 'Mix, chill overnight, top with berries.' }];
  weekDays(new Date()).forEach((d, i) => { s.mealPlan[ymd(d)] = { b: r2, d: i % 2 ? r1 : '' }; });
  s.shopping = [{ id: uid(), text: 'Sparkling water', done: false, cat: 'Other' }, { id: uid(), text: 'Bananas', done: true, cat: 'Produce' }];
  s.trips = [{ id: uid(), name: 'Spring in Kyoto', dest: 'Kyoto, Japan', start: D(45), end: D(52), budget: 3000, itinerary: [{ id: uid(), date: D(45), time: '09:40', text: 'Flight to Osaka', ref: 'JL061' }], packing: PACK_TEMPLATE.slice(0, 6).map((t, i) => ({ id: uid(), text: t, done: i < 2 })), notes: '' }];
  s.workouts = [{ id: uid(), date: D(-1), type: 'Run', mins: 32, feel: 'great', sets: [] }, { id: uid(), date: D(-3), type: 'Strength', mins: 45, feel: 'good', sets: [{ ex: 'Squat', sets: 3, reps: 8, w: 95 }, { ex: 'Deadlift', sets: 3, reps: 6, w: 135 }] }];
  s.notes = [{ id: uid(), title: 'Gift ideas', body: 'Sofia – candle\nDad – coffee beans', color: 'var(--m3)', at: Date.now() }, { id: uid(), title: 'Books to read', body: 'The Midnight Library\nAtomic Habits', color: 'var(--m7)', at: Date.now() }];
  s.wishes = [{ id: uid(), title: 'See the northern lights', type: 'bucket' }, { id: uid(), title: 'Learn to make pasta', type: 'bucket', done: true, memory: 'Class with Sofia!' }, { id: uid(), title: 'Linen bedding', type: 'wish', price: 180 }];
  s.vision = [{ id: uid(), caption: 'Calm mornings', area: 'Health' }, { id: uid(), caption: 'Debt-free & cozy', area: 'Money' }, { id: uid(), caption: 'Kyoto in spring', area: 'Fun' }];
  s.inbox = [{ id: uid(), text: 'Look into a pottery class', at: Date.now() }];
  for (let i = 1; i < 25; i++) { const dd = dayData(D(-i)); dd.mood = ['😄', '🙂', '🙂', '😐', '😴', '🙂', '😔'][i % 7]; dd.water = (i % 8) + 1; }
  const td = dayData(D(0)); td.top3 = ['Call mom', 'Finish chapter 3', '30-min run']; td.top3done = [false, true, false]; td.mood = '🙂'; td.water = 4; td.gratitude = ['Sunny morning', 'Good coffee', ''];
  s.journal[D(-1)] = { text: 'Felt really calm today. The morning walk is becoming my favorite part of the day.', prompt: PROMPTS[0] };
}
