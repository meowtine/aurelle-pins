/* Pew & Page — print, settings, guide, onboarding */
'use strict';
route('print', (w = 'blank') => { const opts = [['blank', 'Blank sermon note page'], ['kids', 'Kids sermon page'], ['quick', 'Quick 5-minute page'], ['notes', 'My recent notes']];
  const lines = n => [...Array(n)].map(() => '<div class="pl"></div>').join('');
  const box = (t, n) => `<div class="pbox"><div class="pbt">${t}</div>${lines(n)}</div>`;
  const head = `<div class="ptop"><div><div class="ptitle">Sermon Notes</div><div class="small">Date ______________ Speaker ___________________</div></div><div class="small">Series ___________________<br>Scripture ________________</div></div>`;
  let body = '';
  if (w === 'blank') body = `<div class="psheet">${head}${box('💡 Big idea', 1)}${box('🔢 Main points', 5)}${box('✍️ Notes', 8)}<div class="two">${box('❝ Quotes', 3)}${box('❓ Questions', 3)}</div>${box('🌱 This week I will…', 3)}${box('🙏 Prayer', 2)}</div>`;
  if (w === 'quick') body = `<div class="psheet">${head}${box('💡 The big idea', 2)}${box('1.', 2)}${box('2.', 2)}${box('3.', 2)}${box('🌱 One step', 2)}</div>`;
  if (w === 'kids') body = `<div class="psheet kidsheet"><div class="ptitle">My Church Notes ✨</div><div class="small">Name ____________ Date ____________</div>${box('📖 The Bible story was about…', 3)}<div class="pbox"><div class="pbt">🖍️ Draw your favorite part</div><div class="drawarea"></div></div>${box('⭐ Something I learned about God', 2)}${box('🌱 One thing I will do this week', 2)}${box('🙏 I want to pray for…', 2)}</div>`;
  if (w === 'notes') body = byDate().slice(0, 8).map(n => `<div class="psheet pn"><div class="ptitle">${esc(noteTitle(n))}</div><pre>${esc(noteText(n).split('\n').slice(1).join('\n'))}</pre></div>`).join('') || emptyMsg('No notes yet.');
  return `<div class="noprint">${pageHead('Print', 'Paper pages for church, kids and small group', '<button class="btn primary" data-act="doPrint">Print</button>')}<div class="seg">${opts.map(([k, l]) => `<a class="${k === w ? 'on' : ''}" href="#/print/${k}">${l}</a>`).join('')}</div></div><div class="pwrap">${body}</div>`; });

route('settings', () => { const s = S.settings;
  return `${pageHead('Settings')}<div class="grid g2 top-start"><div class="stack"><div class="card"><h3>⛪ Your church</h3>
    <label class="f">Your name</label><input type="text" data-in="set" data-k="name" data-fid="sname" value="${esc(s.name)}">
    <label class="f">Church</label><input type="text" data-in="set" data-k="church" data-fid="sch" value="${esc(s.church)}" placeholder="Fills in on every new note">
    <label class="f">Pastor</label><input type="text" data-in="set" data-k="pastor" data-fid="spa" value="${esc(s.pastor)}" placeholder="Fills in on every new note">
    <label class="f">Default page style</label><select data-change="set" data-k="defTpl">${Object.entries(TPL).map(([k, t]) => `<option value="${k}" ${k === s.defTpl ? 'selected' : ''}>${t[1]} ${t[0]}</option>`).join('')}</select>
    <label class="f">God’s name in the Bible text</label><select data-change="set" data-k="lord"><option ${s.lord !== 'Yahweh' ? 'selected' : ''} value="the LORD">the LORD</option><option ${s.lord === 'Yahweh' ? 'selected' : ''}>Yahweh</option></select></div>
    ${syncCard()}${lookCard()}</div><div class="stack">${backupCard()}<div class="card"><h3>📤 Export</h3><div class="small muted">Take your notes anywhere.</div><div class="row" style="margin-top:8px"><button class="btn" data-act="csvAll">All notes (CSV)</button><button class="btn" data-act="txtAll">All notes (text)</button></div></div>${installCard()}</div></div>`; });
ACT.csvAll = () => exportCSV('sermon-notes.csv', [['Date', 'Service', 'Title', 'Speaker', 'Series', 'Church', 'Scripture', 'Big idea', 'Points', 'Notes', 'Quotes', 'Application', 'Prayer', 'Topics', 'Favorite'], ...byDate().map(n => [n.date, n.service, noteTitle(n), n.speaker, n.series, n.church, n.refs.map(normRef).join('; '), n.big, n.points.filter(Boolean).join(' | '), n.body, n.quotes.filter(Boolean).join(' | '), n.apply.filter(a => a.t).map(a => (a.done ? '[x] ' : '[ ] ') + a.t).join(' | '), n.pray, n.tags.join(', '), n.star ? 'yes' : ''])]);
ACT.txtAll = () => download('sermon-notes.txt', byDate().map(noteText).join('\n\n────────────\n\n'));

const GUIDE = [['New note', 'Tap New sermon note. Pick a page style: Standard, Quick 5-minute, Deep study, Small group or Kids. Everything saves as you type.'], ['Scripture fills in', 'Type a reference like “John 15:1-11” or “Ps 23” and the verses appear under it (World English Bible). Tap Copy to paste them anywhere.'],
  ['Big idea', 'One sentence you want to remember. It shows on your home page and comes back weeks later under “Remember this?”.'], ['Living it out', 'Add small steps under each message. They collect on the home page and on the Living it out page so Sunday reaches Monday.'],
  ['Series & speakers', 'Give notes a series name and they group together in order. Copy a whole series summary in one tap.'], ['52 Sundays', 'A note marks that Sunday. Tap any other Sunday to mark that you were there.'],
  ['Scripture index', 'Every passage you have heard preached, sorted in Bible order, linked to its notes.'], ['Search', 'Search notes, quotes, verses and topics. Filter by series, speaker, topic or favorites.'],
  ['Print', 'Print a blank note page, a kids page with a drawing box, or your notes.'], ['Sync & backup', 'Sign in with the same account on each device. Download a backup from Settings any time.']];
route('help', () => guidePage('How to use Pew & Page', GUIDE));
const TOUR = [['📖', 'Welcome to Pew & Page', 'Your sermon notebook for every Sunday.'], ['✍️', 'Take notes your way', 'Five page styles, from a quick 5-minute page to a deep study.'], ['📜', 'Verses fill in for you', 'Type “Romans 8:28” and the words appear.'], ['🌱', 'Live it out', 'Small steps from each message follow you into the week.'], ['🗂️', 'Find anything later', 'Series, speakers, topics and a Scripture index.']];
ACT.tour = () => tourModal(TOUR);

let OB = { step: 0 };
function renderOnboarding() {
  document.body.className = 'theme-' + S.settings.theme + ' onbmode'; $('#sidebar').innerHTML = ''; $('#bottomnav').innerHTML = '';
  const st = OB.step, s = S.settings; let body = '';
  if (st === 0) body = `<div class="center">${MARK.replace('width="38" height="38"', 'width="84" height="84"')}</div><div class="kicker center">a sermon notes app</div><h1 class="page-title center" style="font-size:46px">Pew &amp; Page</h1><p class="sub center">Hear it on Sunday. Live it on Monday.</p>
    <label class="f">Your name</label><input type="text" id="ob-name" value="${esc(s.name)}" placeholder="Hannah">
    <label class="f">Your church <span class="muted">· optional</span></label><input type="text" id="ob-ch" value="${esc(s.church)}" placeholder="Grace Community Church">
    <label class="f">Your pastor <span class="muted">· optional</span></label><input type="text" id="ob-pa" value="${esc(s.pastor)}" placeholder="Pastor Daniel">${onbSyncNote()}`;
  if (st === 1) body = `<h2 class="obh">How do you like to take notes?</h2><p class="sub">This is your default page. You can switch on any note.</p><div class="tplgrid">${Object.entries(TPL).map(([k, t]) => `<button class="tplcard ${s.defTpl === k ? 'on' : ''}" data-act="obTpl" data-k="${k}"><span class="te">${t[1]}</span><b>${t[0]}</b><small>${t[2]}</small></button>`).join('')}</div>`;
  if (st === 2) body = `<h2 class="obh">Pick your look</h2>${themePicker(s.theme)}`;
  $('#view').innerHTML = `<div class="onb card"><div class="steps">${[0, 1, 2].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${body}
    <div class="actions">${st ? '<button class="btn" data-act="obBack">Back</button>' : '<a class="btn" href="./?demo">See the demo</a>'}<button class="btn primary" data-act="${st < 2 ? 'obNext' : 'obDone'}">${st < 2 ? 'Next' : 'Start my notebook'}</button></div></div>`;
}
function obGrab() { const s = S.settings; if ($('#ob-name')) { s.name = $('#ob-name').value.trim(); s.church = $('#ob-ch').value.trim(); s.pastor = $('#ob-pa').value.trim(); } }
ACT.obTpl = el => { S.settings.defTpl = el.dataset.k; $$('.tplcard').forEach(x => x.classList.toggle('on', x === el)); };
ACT.obNext = () => { obGrab(); OB.step++; renderOnboarding(); };
ACT.obBack = () => { obGrab(); OB.step--; renderOnboarding(); };
ACT.obDone = () => { obGrab(); S.onboarded = true; S.settings.lastOpen = today(); OB = { step: 0 }; save(false); go('/home'); render(); setTimeout(() => tourModal(TOUR), 300); };
