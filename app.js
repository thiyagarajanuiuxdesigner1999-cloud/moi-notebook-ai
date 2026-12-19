/* Moi Notebook AI — web prototype. Data is stored only in this browser (localStorage). */
(() => {
'use strict';
const KEY = 'moi.v1';
const $app = document.getElementById('app');
const rupee = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const fkey = (name, village) => encodeURIComponent((name + '|' + village).toLowerCase());

/* ---------- icons ---------- */
const P = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  back:'<path d="m15 18-6-6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-2-4-6-4-6-1.5S9 8 12 8c3 0 6-.5 6-1.5S14 4 12 8"/>',
  book:'<path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  volume:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
  wallet:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M16 13h2M3 10h18"/>', settings:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>'
};
const ic = (n, s = 20) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- data ---------- */
const V = { // villages with Tamil names
  'Vathalagundu':'வத்தலக்குண்டு','Batlagundu':'பட்லகுண்டு','Nilakottai':'நிலக்கோட்டை','Dindigul':'திண்டுக்கல்','Chinnalapatti':'சின்னாளபட்டி',
  'Ammaiyanayakkanur':'அம்மையநாயக்கனூர்','Kodai Road':'கொடைரோடு','Sempatti':'செம்பட்டி','Oddanchatram':'ஒட்டன்சத்திரம்','Kannivadi':'கன்னிவாடி'
};
function seed() {
  const wed = { func:'Selvam & Priya’s wedding', type:'Wedding', date:'2022-06-12', book:'Wedding notebook', page:14 };
  const rec = (line, name, ta, village, amount, side, extra = {}) => ({ id:uid(), dir:'in', name, ta, village, amount, side, ...wed, line, by:'Scanned by Selvam', ...extra });
  const entries = [
    rec(1,'Murugan','முருகன்','Vathalagundu',1000,'bride',{rel:'Priya’s uncle'}),
    rec(2,'Rajasekar','ராஜசேகர்','Batlagundu',501,'bride'),
    rec(3,'Selvi','செல்வி','Nilakottai',1001,'bride'),
    rec(4,'Ganesan','கணேசன்','Dindigul',2000,'groom'),
    rec(5,'Pandiyan','பாண்டியன்','Chinnalapatti',500,'groom'),
    rec(6,'Meenakshi','மீனாட்சி','Ammaiyanayakkanur',1001,'bride'),
    rec(7,'Subramani','சுப்பிரமணி','Kodai Road',201,'groom'),
    rec(2,'Sekar','சேகர்','Vathalagundu',500,'groom',{page:15}),
    { id:uid(), dir:'in', name:'Kannan', ta:'கண்ணன்', village:'Vathalagundu', amount:501, side:'groom', func:'Arun’s ear-piercing', type:'Ear-piercing', date:'2024-03-10', book:'Ear-piercing notebook', page:2, line:4, by:'Scanned by Selvam' },
    { id:uid(), dir:'in', name:'Lakshmi', ta:'லட்சுமி', village:'Vathalagundu', amount:1001, side:'bride', func:'Housewarming', type:'Housewarming', date:'2023-08-27', book:'Housewarming notebook', page:1, line:6, by:'Added by Priya' },
    { id:uid(), dir:'out', name:'Rajasekar', ta:'ராஜசேகர்', village:'Batlagundu', amount:1001, side:'groom', func:'Rajasekar’s son’s wedding', type:'Wedding', date:'2024-05-19', by:'Added by Selvam' },
    { id:uid(), dir:'out', name:'Ganesan', ta:'கணேசன்', village:'Dindigul', amount:4001, side:'bride', func:'Ganesan’s housewarming', type:'Housewarming', date:'2025-02-02', by:'Added by Selvam' }
  ];
  return {
    family:{ name:'Selvam family', you:'Selvam' },
    rule:{ type:'double', addOne:true },
    prefs:{ elder:false },
    entries,
    invites:[{ id:'inv1', name:'Murugan', village:'Vathalagundu', event:'Murugan’s daughter’s wedding', date:'2027-01-18', side:'bride', rel:'the bride’s father' }],
    toGive:[],
    functions:[{ id:'f1', name:'Arun’s wedding', date:new Date().toISOString().slice(0,10), open:true, entries:[
      { id:uid(), name:'Selvi', village:'Nilakottai', amount:501, side:'bride', mode:'cash' },
      { id:uid(), name:'Rajasekar', village:'Batlagundu', amount:2501, side:'bride', mode:'upi' },
      { id:uid(), name:'Lakshmi', village:'Vathalagundu', amount:1001, side:'groom', mode:'cash' }
    ]}],
    scanned:false
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { S = seed(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
save();

/* ---------- helpers ---------- */
const families = () => {
  const m = new Map();
  for (const e of S.entries) {
    const k = fkey(e.name, e.village);
    if (!m.has(k)) m.set(k, { key:k, name:e.name, ta:e.ta, village:e.village, in:0, out:0, list:[] });
    const f = m.get(k); f.list.push(e); f[e.dir] += Number(e.amount); if (e.ta && !f.ta) f.ta = e.ta;
  }
  for (const f of m.values()) f.list.sort((a, b) => b.date.localeCompare(a.date));
  return [...m.values()];
};
const lastIn = f => f.list.find(e => e.dir === 'in');
function suggest(amount) {
  const r = S.rule; let base = Number(amount), label;
  if (r.type === 'double') { base = base * 2; label = 'give back double'; }
  else if (r.type === 'half') { base = Math.round(base * 1.5); label = 'give back 50% more'; }
  else { label = 'give back the same amount'; }
  const lucky = r.addOne && base % 10 === 0;
  return { amount: lucky ? base + 1 : base, base, label, lucky };
}
const year = d => d.slice(0, 4);
const fdate = d => new Date(d + 'T00:00').toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
const fdateShort = d => new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' });
const sideTag = s => s ? `<span class="tag ${s}">${s === 'bride' ? 'Bride side' : 'Groom side'}</span>` : '';
const initial = e => esc((e.ta || e.name || '?').slice(0, e.ta ? 2 : 1));
const elderName = e => S.prefs.elder && e.ta ? `${esc(e.ta)} <span class="faint sm">${esc(e.name)}</span>` : esc(e.name);
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }
function speak(text) {
  if (!('speechSynthesis' in window)) { toast('Reading aloud isn’t supported in this browser'); return false; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-IN'; u.rate = .95; speechSynthesis.speak(u); return true;
}
const go = h => { location.hash = h; };
const top = (title, sub, right = '') => `<div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${ic('back')}</button><div class="t"><h2>${title}</h2>${sub ? `<small>${sub}</small>` : ''}</div>${right}</div>`;
function nav(active) {
  const b = (id, label, icon, h) => `<button class="${active === id ? 'on' : ''}" data-go="${h}" aria-label="${label}">${ic(icon, 22)}<span>${label}</span></button>`;
  return `<nav class="nav noprint">${b('home','Home','home','#/')}${b('search','Search','search','#/search')}<button data-go="#/scan" aria-label="Scan a page"><span class="fab">${ic('camera', 26)}</span></button>${b('functions','Functions','calendar','#/functions')}${b('family','Family','users','#/family')}</nav>`;
}
const entryRow = (e, href) => `<button class="item" ${href ? `data-go="${href}"` : ''}><span class="av">${initial(e)}</span><span class="grow"><span class="nm">${elderName(e)}</span> ${sideTag(e.side)}<span class="meta" style="display:block">${esc(e.village)} · ${esc(e.type || 'Moi')} ${e.date ? year(e.date) : ''}</span></span><span class="amt">${rupee(e.amount)}</span></button>`;

/* ---------- screens ---------- */
const R = {};
R.home = () => {
  const inv = S.invites[0]; const fam = inv && families().find(f => f.key === fkey(inv.name, inv.village)); const li = fam && lastIn(fam); const sg = li && suggest(li.amount);
  const books = new Set(S.entries.filter(e => e.book).map(e => e.book)).size;
  const yrs = S.entries.map(e => +year(e.date)); const recent = [...S.entries].filter(e => e.dir === 'in').slice(-3).reverse();
  return `<section class="screen">
    <div class="row"><div class="grow"><p class="hello">வணக்கம், ${esc(S.family.you)}</p><h1 class="display">${esc(S.family.name)}</h1></div><button class="iconbtn" data-go="#/family" aria-label="Settings">${ic('settings')}</button></div>
    <label class="field" style="margin-top:16px">${ic('search')}<input data-go-search placeholder="Search by village or name" aria-label="Search by village or name"><button data-go="#/voice" aria-label="Voice search" class="iconbtn" style="width:38px;height:38px;background:var(--maroonT);border:0;color:var(--maroon)">${ic('mic',18)}</button></label>
    ${inv && sg ? `<button class="invite" data-go="#/give/${fam.key}"><span class="k">${ic('gift',16)} Invitation · ${fdateShort(inv.date)}</span><h3>${esc(inv.event)}, ${esc(inv.village)}</h3><p class="why">They gave ${rupee(li.amount)} at your ${esc((li.type||'function').toLowerCase())} in ${year(li.date)}. Your family rule is to ${sg.label}.</p><span class="sug"><span><span class="cap muted">Suggested</span><span class="big" style="display:block">${rupee(sg.amount)}</span></span><span class="go">See why</span></span></button>` : ''}
    <div class="stats"><div class="stat"><b>${books}</b><span>notebooks</span></div><div class="stat"><b>${S.entries.length}</b><span>entries</span></div><div class="stat"><b>${Math.min(...yrs)}–${String(Math.max(...yrs)).slice(2)}</b><span>years</span></div></div>
    <div class="qa"><button class="a" data-go="#/scan">${ic('camera')}Scan a page</button><button class="b" data-act="newfn">${ic('calendar')}Start a function</button><button class="c" data-go="#/add">${ic('plus')}Add an entry</button></div>
    ${S.toGive.length ? `<div class="section"><h3>To give</h3></div><div class="list">${S.toGive.map(t => `<div class="item"><span class="av" style="background:var(--maroonT);color:var(--maroon)">${ic('gift',18)}</span><span class="grow"><span class="nm">${esc(t.name)}</span><span class="meta" style="display:block">${esc(t.event)} · ${fdateShort(t.date)}</span></span><span class="amt">${rupee(t.amount)}</span></div>`).join('')}</div>` : ''}
    <div class="section"><h3>Recently added</h3><a href="#/search">See all</a></div>
    <div class="list">${recent.map(e => entryRow(e, '#/family/' + fkey(e.name, e.village))).join('')}</div>
  </section>${nav('home')}`;
};

R.search = (q = '') => {
  const qq = q.trim().toLowerCase(); const fams = families();
  let villages = [], list = [];
  if (qq) {
    villages = Object.keys(V).filter(v => v.toLowerCase().includes(qq) || V[v].includes(q.trim())).map(v => ({ v, fams: fams.filter(f => f.village === v) })).filter(x => x.fams.length);
    const vset = new Set(villages.map(x => x.v));
    list = fams.filter(f => vset.has(f.village) || f.name.toLowerCase().includes(qq) || (f.ta || '').includes(q.trim()));
  } else list = fams;
  list.sort((a, b) => a.village.localeCompare(b.village) || a.name.localeCompare(b.name));
  const famRow = f => { const li = lastIn(f) || f.list[0]; return `<button class="item" data-go="#/family/${f.key}"><span class="av">${initial(f)}</span><span class="grow"><span class="nm">${elderName(f)}</span> ${sideTag(li.side)}<span class="meta" style="display:block">${li.dir === 'in' ? 'Gave' : 'You gave'} ${rupee(li.amount)} · ${esc(li.type || 'Moi')} ${year(li.date)} · ${esc(f.village)}</span></span><span class="amt">${rupee(li.amount)}</span></button>`; };
  return `<section class="screen"><h1 class="display" style="margin:6px 0 14px">Search</h1>
    <label class="field">${ic('search')}<input id="q" value="${esc(q)}" placeholder="Village or name, in Tamil or English" aria-label="Search" autocomplete="off"><button data-go="#/voice" aria-label="Voice search" class="iconbtn" style="width:38px;height:38px;background:var(--maroonT);border:0;color:var(--maroon)">${ic('mic',18)}</button></label>
    <div id="results">${qq ? `${villages.length ? `<p class="over">Villages</p><div class="stack">${villages.map(x => `<button class="item card" style="border-radius:18px;background:var(--maroonT);border-color:transparent" data-go="#/village/${encodeURIComponent(x.v)}"><span class="iconbtn" style="background:var(--surface);border:0;color:var(--maroon)">${ic('pin')}</span><span class="grow"><span class="nm">${esc(x.v)}</span><span class="meta" style="display:block">${V[x.v]} · ${x.fams.length} ${x.fams.length === 1 ? 'family' : 'families'}</span></span>${ic('right')}</button>`).join('')}</div>` : ''}
      <p class="over">${villages.length ? 'Families in ' + esc(villages.map(x => x.v).join(', ')) : 'Families'}</p>${list.length ? `<div class="list">${list.map(famRow).join('')}</div>` : `<p class="empty">No family or village matches “${esc(q)}”.</p>`}`
      : `<p class="over">All families · ${list.length}</p><div class="list">${list.map(famRow).join('')}</div>`}
    <div class="note info" style="margin-top:14px">${ic('mic',18)}<span>Tip: say “Murugan, Vathalagundu” to search by voice.</span></div></div>
  </section>${nav('search')}`;
};

R.village = v => {
  const fams = families().filter(f => f.village === v);
  return `<section class="screen">${top(esc(v), `${V[v] || ''} · ${fams.length} families`)}<div class="list">${fams.map(f => entryRow({ ...(lastIn(f) || f.list[0]), name:f.name, ta:f.ta }, '#/family/' + f.key)).join('')}</div></section>${nav('search')}`;
};

R.family = k => {
  const f = families().find(x => x.key === k); if (!f) return R.notfound();
  const inv = S.invites.find(i => fkey(i.name, i.village) === k); const rel = f.list.find(e => e.rel)?.rel; const side = (lastIn(f) || f.list[0]).side;
  const first = f.list[f.list.length - 1];
  const evs = [];
  if (inv) evs.push(`<div class="ev"><span class="dot y">${ic('gift',18)}</span><div class="grow"><p class="cap faint">${fdate(inv.date).toUpperCase()}</p><p style="font-weight:600">${esc(inv.event)}</p><p class="sm muted">Invitation received · to give</p></div></div>`);
  for (const e of f.list) evs.push(`<div class="ev"><span class="dot ${e.dir === 'in' ? 'g' : 'm'}">${ic(e.dir === 'in' ? 'book' : 'gift',18)}</span><div class="grow"><p class="cap faint">${fdate(e.date).toUpperCase()}</p><p style="font-weight:600">${esc(e.func)}</p><p class="sm muted">${e.dir === 'in' ? 'They gave' : 'You gave'} ${rupee(e.amount)} · ${e.side === 'bride' ? 'bride side' : 'groom side'}</p>${e.book ? `<div class="src"><span>${esc(e.ta || e.name)}</span><span>${esc(V[e.village] || e.village)}</span><span style="margin-left:auto">${e.amount}</span></div><p class="cap faint" style="margin-top:4px">From ${esc(e.book.toLowerCase())} · page ${e.page}, line ${e.line} · ${esc(e.by)}</p>` : `<p class="cap faint" style="margin-top:4px">${esc(e.by || '')}</p>`}</div></div>`);
  return `<section class="screen">${top(esc(f.name) + ' family', `${esc(f.ta || '')} · ${esc(f.village)}`)}
    <div class="tags"><span class="pill ${side}">${side === 'bride' ? 'Bride side' : 'Groom side'}${rel ? ' · ' + esc(rel) : ''}</span><span class="pill">Known since ${year(first.date)}</span></div>
    <div class="bal"><div class="card"><span class="cap muted">They gave you</span><b style="color:var(--ok)">${rupee(f.in)}</b><span class="cap faint">${f.list.filter(e => e.dir === 'in').length} function(s)</span></div><div class="card"><span class="cap muted">You gave them</span><b style="color:${f.out ? 'var(--maroon)' : 'var(--ink3)'}">${rupee(f.out)}</b><span class="cap faint">${f.list.filter(e => e.dir === 'out').length} function(s)</span></div></div>
    <div class="section"><h3>History</h3></div><div class="card tl">${evs.join('')}</div>
    <div style="margin-top:16px" class="stack">${lastIn(f) ? `<button class="btn" data-go="#/give/${k}">See what to give</button>` : ''}<button class="btn sec" data-act="readfam" data-k="${k}">${ic('volume')} Read aloud</button></div>
  </section>${nav('search')}`;
};

R.give = k => {
  const f = families().find(x => x.key === k); if (!f) return R.notfound(); const li = lastIn(f); if (!li) return R.family(k);
  const inv = S.invites.find(i => fkey(i.name, i.village) === k);
  const sg = suggest(li.amount); const chosen = R.give.pick?.k === k ? R.give.pick.v : sg.amount;
  const opts = [...new Set([li.amount, sg.base - (sg.base > 1000 ? 500 : 0) + (S.rule.addOne ? 1 : 0), sg.amount, sg.amount + 500])].filter(x => x > 0).sort((a, b) => a - b);
  const already = S.toGive.find(t => t.key === k);
  return `<section class="screen">${top('What to give', inv ? `${esc(inv.event)} · ${fdateShort(inv.date)}` : `${esc(f.name)}, ${esc(f.village)}`)}
    <div class="hero"><p class="k">SUGGESTED MOI</p><p class="v">${rupee(sg.amount)}</p><p>${S.rule.type === 'double' ? 'Double what they gave' : S.rule.type === 'half' ? '50% more than they gave' : 'The same as they gave'}${sg.lucky ? ', plus ₹1 for good luck' : ''}</p></div>
    <div class="section"><h3>Why this amount</h3></div>
    <div class="card why"><div class="r"><span class="i">${ic('book',18)}</span><span><b>They gave ${rupee(li.amount)} at your ${esc((li.type || 'function').toLowerCase())}</b><br><span class="cap muted">${fdate(li.date)}${li.book ? ` · ${esc(li.book.toLowerCase())}, page ${li.page}` : ''}</span></span></div>
      <div class="r"><span class="i">${ic('users',18)}</span><span><b>Your family rule: ${sg.label}</b><br><span class="cap muted">Set by ${esc(S.family.you)} · <a class="link" href="#/family">change</a></span></span></div>
      ${sg.lucky ? `<div class="r"><span class="i">${ic('gift',18)}</span><span><b>Add ₹1 for good luck</b><br><span class="cap muted">A ${rupee(sg.amount)} cover, not ${rupee(sg.base)}</span></span></div>` : ''}</div>
    <p class="label" style="margin-top:18px">Or choose another amount</p>
    <div class="chips">${opts.map(o => `<button class="chip ${o === chosen ? 'on' : ''}" data-act="pick" data-k="${k}" data-v="${o}">${rupee(o)}</button>`).join('')}</div>
    ${inv ? `<div class="note bride" style="margin-top:16px">${ic('info',18)}<span>Give at the ${inv.side}’s side. ${esc(inv.name)} is ${esc(inv.rel)}.</span></div>` : ''}
    <div style="margin-top:16px">${already ? `<div class="note ok">${ic('check',18)}<span>Marked: give ${rupee(already.amount)}${inv ? ' on ' + fdateShort(inv.date) : ''}. It’s on your home screen.</span></div>` : `<button class="btn" data-act="mark" data-k="${k}" data-v="${chosen}">Mark ${rupee(chosen)} to give</button>`}</div>
    <p class="cap faint" style="text-align:center;margin-top:12px">The app suggests. Your family decides.</p>
  </section>${nav('home')}`;
};

/* scan */
const PAGE = { book:'Housewarming notebook', page:3, func:'Housewarming', type:'Housewarming', date:'2023-08-27', lines:[
  { ta:'ஆறுமுகம்', name:'Arumugam', village:'Batlagundu', amount:1001, side:'groom' },
  { ta:'வள்ளி', name:'Valli', village:'Vathalagundu', amount:501, side:'bride' },
  { ta:'முருகேசன்', name:'Murugesan', village:'Sempatti', amount:1001, alt:1007, side:'groom', unsure:'amount' },
  { ta:'தங்கம்', name:'Thangam', village:'Oddanchatram', amount:2001, side:'bride' },
  { ta:'பாண்டியன்', name:'Pandiyan', altName:'Pandian', village:'Kannivadi', amount:500, side:'groom', unsure:'name' },
  { ta:'சரவணன்', name:'Saravanan', village:'Dindigul', amount:1001, side:'groom' },
  { ta:'கலைச்செல்வி', name:'Kalaiselvi', village:'Nilakottai', amount:501, side:'bride' }
]};
let scan = { stage:'camera', fixed:{} };
R.scan = () => {
  if (S.scanned && scan.stage === 'camera') return `<section class="screen">${top('Scan a notebook page', 'Demo with a sample page')}<div class="note ok">${ic('check',18)}<span>The sample page is already saved: ${PAGE.lines.length} entries from the ${PAGE.book.toLowerCase()}.</span></div><div class="stack" style="margin-top:14px"><button class="btn" data-go="#/search">See them in search</button><button class="btn sec" data-act="rescan">Scan the sample again</button></div></section>${nav('')}`;
  if (scan.stage === 'review') return R.review();
  const lines = PAGE.lines.map((l, i) => `<div class="l" id="ln${i}"><span style="font-size:${l.ta.length > 8 ? '.8em' : '1em'}">${l.ta}</span><span style="font-size:${V[l.village].length > 12 ? '.78em' : '.95em'}">${V[l.village]}</span><span>${l.alt && scan.stage !== 'camera' ? l.amount : l.amount}</span></div>`).join('');
  return `<section class="screen">${top('Scan a notebook page', `${PAGE.book} · page ${PAGE.page}`)}
    <div class="note warn" style="margin-bottom:12px">${ic('info',18)}<span><b>Demo:</b> this uses a sample page. Reading real handwriting needs an AI service, which this prototype doesn’t connect to.</span></div>
    <div class="cam"><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>
      <div class="nb"><div class="h">புதுமனை மொய் · 2023</div>${lines}</div></div>
    <p class="cap muted" style="text-align:center;margin:12px 0" id="scanmsg">${scan.stage === 'reading' ? 'Reading each line…' : 'Hold steady. Good light helps the AI read faded ink.'}</p>
    <button class="btn" data-act="read" ${scan.stage === 'reading' ? 'disabled' : ''}>${ic('camera')} ${scan.stage === 'reading' ? 'Reading…' : 'Read this page'}</button>
  </section>${nav('')}`;
};
R.review = () => {
  const unsure = PAGE.lines.filter(l => l.unsure); const fixedN = Object.keys(scan.fixed).length; const ready = PAGE.lines.length - unsure.length + fixedN;
  const card = (l, i) => {
    const u = l.unsure && !scan.fixed[i]; const val = scan.fixed[i];
    const name = l.unsure === 'name' ? (val || l.name) : l.name; const amt = l.unsure === 'amount' ? (val || l.amount) : l.amount;
    return `<div class="rl ${u ? 'unsure' : ''}"><div class="crop"><span style="font-size:${l.ta.length > 8 ? '.8em' : '1em'}">${l.ta}</span><span style="font-size:${V[l.village].length > 12 ? '.75em' : '.9em'}">${V[l.village]}</span><span>${l.alt || l.amount}</span></div>
      <div class="rd"><span><b>${u && l.unsure === 'name' ? `${l.name} or ${l.altName}?` : esc(name)}</b><br><span class="cap muted">${l.village}</span></span><span class="amt" style="color:${u ? 'var(--warn)' : 'inherit'}">${u && l.unsure === 'amount' ? `${rupee(l.amount)} or ${rupee(l.alt)}?` : rupee(amt)} ${u ? '' : `<span style="color:var(--ok)">${ic('check',16)}</span>`}</span></div>
      ${u ? `<p class="q">Which is right? Check the photo above.</p><div class="chips">${(l.unsure === 'amount' ? [l.amount, l.alt] : [l.name, l.altName]).map(o => `<button class="chip" data-act="fix" data-i="${i}" data-v="${esc(o)}">${l.unsure === 'amount' ? rupee(o) : esc(o)}</button>`).join('')}</div>` : ''}</div>`;
  };
  return `<section class="screen">${top('Check page ' + PAGE.page, PAGE.book)}
    <div class="card"><div class="row"><span style="color:var(--ok)">${ic('check',18)}</span><b class="grow sm">${PAGE.lines.length - unsure.length + fixedN} lines ready</b>${unsure.length - fixedN ? `<span class="sm" style="color:var(--warn);font-weight:600">${ic('alert',16)} ${unsure.length - fixedN} need a look</span>` : ''}</div><div class="progress"><i style="width:${Math.round(ready / PAGE.lines.length * 100)}%"></i></div></div>
    <div class="stack" style="margin-top:14px">${PAGE.lines.map(card).join('')}</div>
    <div style="margin-top:16px"><button class="btn" data-act="savescan">Save ${ready} entries</button></div>
    <p class="cap muted" style="text-align:center;margin-top:10px">${unsure.length - fixedN ? 'Unsure lines are saved only after you check them.' : 'All lines checked.'}</p>
  </section>${nav('')}`;
};

R.add = () => `<section class="screen">${top('Add an entry', 'Typed or spoken')}
  <form id="addf" class="stack" autocomplete="off">
    <div><span class="label">Who</span><div class="seg" data-seg="dir"><button type="button" class="on" data-v="in">They gave us</button><button type="button" data-v="out">We gave them</button></div></div>
    <div><label class="label" for="an">Name</label><div class="field"><input id="an" name="name" required placeholder="For example, Murugan"></div></div>
    <div><label class="label" for="av">Village</label><div class="field"><input id="av" name="village" required list="vl" placeholder="For example, Vathalagundu"></div><datalist id="vl">${Object.keys(V).map(v => `<option value="${v}">`).join('')}</datalist></div>
    <div><label class="label" for="aa">Amount (₹)</label><div class="field"><input id="aa" name="amount" required inputmode="numeric" pattern="[0-9]+" placeholder="1001"></div></div>
    <div><label class="label" for="af">Function</label><div class="field"><input id="af" name="func" required placeholder="For example, Kavya’s wedding"></div></div>
    <div><label class="label" for="ad">Date</label><div class="field"><input id="ad" name="date" type="date" required value="${new Date().toISOString().slice(0,10)}"></div></div>
    <div><span class="label">Side</span><div class="seg" data-seg="side"><button type="button" class="on" data-v="bride">Bride side</button><button type="button" data-v="groom">Groom side</button></div></div>
    <button class="btn" type="submit">Save entry</button>
  </form></section>${nav('')}`;

R.functions = () => `<section class="screen"><h1 class="display" style="margin:6px 0 14px">Functions</h1>
  <button class="btn" data-act="newfn">${ic('plus')} Start a function</button>
  <p class="over">Moi tables</p><div class="list">${S.functions.slice().reverse().map(f => { const t = f.entries.reduce((s, e) => s + +e.amount, 0); return `<button class="item" data-go="#/fn/${f.id}"><span class="av" style="background:var(--maroonT);color:var(--maroon)">${ic('calendar',18)}</span><span class="grow"><span class="nm">${esc(f.name)}</span><span class="meta" style="display:block">${fdate(f.date)} · ${f.entries.length} entries · ${f.open ? 'open' : 'closed'}</span></span><span class="amt">${rupee(t)}</span></button>`; }).join('')}</div>
  <div class="note info" style="margin-top:14px">${ic('info',18)}<span>Moi table mode works offline. Entries are saved on this phone as you type.</span></div>
</section>${nav('functions')}`;

let fnDraft = {};
R.fn = id => {
  const f = S.functions.find(x => x.id === id); if (!f) return R.notfound();
  const d = fnDraft[id] ||= { name:'', village:'', amount:1001, side:'groom', mode:'cash' };
  const tot = f.entries.reduce((s, e) => s + +e.amount, 0), cash = f.entries.filter(e => e.mode === 'cash').reduce((s, e) => s + +e.amount, 0);
  const recentV = [...new Set([...f.entries].reverse().map(e => e.village).concat(['Vathalagundu','Batlagundu','Nilakottai']))].slice(0, 3);
  const last = f.entries[f.entries.length - 1];
  return `<section class="screen">${top(esc(f.name), `Moi table · ${fdate(f.date)}`, `<button class="iconbtn" data-go="#/fn/${id}/read" aria-label="Read back">${ic('list' in P ? 'list' : 'volume')}</button>`)}
    <div class="total"><div><small>Collected so far</small><div class="big">${rupee(tot)}</div></div><div style="text-align:right"><b>${f.entries.length} ${f.entries.length===1?'entry':'entries'}</b><br><small>${rupee(cash)} cash · ${rupee(tot - cash)} UPI</small></div></div>
    ${f.open ? `<form id="mtf" class="stack" style="margin-top:14px" autocomplete="off">
      <div><label class="label" for="mn">Name</label><div class="field"><input id="mn" value="${esc(d.name)}" placeholder="Guest’s name" required><button type="button" data-act="voicefill" aria-label="Say the name" style="color:var(--maroon)">${ic('mic')}</button></div></div>
      <div><label class="label" for="mv">Village</label><div class="field"><input id="mv" value="${esc(d.village)}" placeholder="Type or pick" list="vl2" required></div><datalist id="vl2">${Object.keys(V).map(v => `<option value="${v}">`).join('')}</datalist>
        <div class="chips" style="margin-top:8px">${recentV.map(v => `<button type="button" class="chip ${d.village === v ? 'on' : ''}" data-act="mv" data-v="${v}">${v}</button>`).join('')}</div></div>
      <div><span class="label">Amount</span><div class="chips">${[101,501,1001,2001].map(a => `<button type="button" class="chip ${+d.amount === a ? 'on' : ''}" data-act="ma" data-v="${a}">${rupee(a)}</button>`).join('')}<label class="field" style="min-height:40px;width:120px;padding:0 10px"><input id="mo" inputmode="numeric" placeholder="Other" value="${[101,501,1001,2001].includes(+d.amount) ? '' : d.amount}" aria-label="Other amount" style="padding:6px 0"></label></div></div>
      <div class="row"><div class="seg grow" data-seg="side"><button type="button" class="${d.side === 'bride' ? 'on' : ''}" data-v="bride">Bride side</button><button type="button" class="${d.side === 'groom' ? 'on' : ''}" data-v="groom">Groom side</button></div><div class="seg grow" data-seg="mode"><button type="button" class="${d.mode === 'cash' ? 'on' : ''}" data-v="cash">Cash</button><button type="button" class="${d.mode === 'upi' ? 'on' : ''}" data-v="upi">UPI</button></div></div>
      <button class="btn" type="submit">Add ${rupee(d.amount)}${d.name ? ' from ' + esc(d.name) : ''}</button></form>
      ${last ? `<div class="note ok" style="margin-top:12px" id="lastadd">${ic('check',18)}<span>Added: ${esc(last.name)}, ${esc(last.village)} · ${rupee(last.amount)} · ${last.side === 'bride' ? 'Bride' : 'Groom'} side</span></div>` : ''}
      <p class="cap faint" style="text-align:center;margin-top:10px">${navigator.onLine ? 'Saved on this phone as you go.' : 'You’re offline. Entries are saved on this phone.'}</p>`
    : `<div class="note info" style="margin-top:14px">${ic('check',18)}<span>This function is closed.</span></div>`}
    <button class="btn sec" style="margin-top:12px" data-go="#/fn/${id}/read">${ic('volume')} Read back the list</button>
  </section>${nav('functions')}`;
};
let rbFilter = 'all';
R.read = id => {
  const f = S.functions.find(x => x.id === id); if (!f) return R.notfound();
  const tot = f.entries.reduce((s, e) => s + +e.amount, 0); const nb = f.entries.filter(e => e.side === 'bride').length;
  const list = f.entries.filter(e => rbFilter === 'all' || e.side === rbFilter).slice().reverse();
  return `<section class="screen">${top('Read back', `${esc(f.name)} · ${f.entries.length} entries`, `<button class="iconbtn noprint" data-act="share" data-id="${id}" aria-label="Share">${ic('share')}</button>`)}
    <h2 class="print-only" style="font-family:var(--serif);margin-bottom:8px">${esc(f.name)} · ${fdate(f.date)}</h2>
    <div class="card row"><div class="grow"><span class="cap muted">Total collected</span><div class="amt" style="font-size:1.75em;color:var(--maroon)">${rupee(tot)}</div></div><button class="chip noprint" style="background:var(--maroonT);border:0;color:var(--maroon)" data-act="readall" data-id="${id}">${ic('volume',16)} Read aloud</button></div>
    <div class="chips noprint" style="margin:14px 0">${[['all',`All ${f.entries.length}`],['bride',`Bride side ${nb}`],['groom',`Groom side ${f.entries.length - nb}`]].map(([v, l]) => `<button class="chip ${rbFilter === v ? 'on' : ''}" data-act="rbf" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="list">${list.map(e => `<div class="item"><span class="av">${esc(e.name.slice(0,1))}</span><span class="grow"><span class="nm">${esc(e.name)}</span> ${sideTag(e.side)}<span class="meta" style="display:block">${esc(e.village)} · ${e.mode === 'upi' ? 'UPI' : 'cash'}</span></span><span class="amt">${rupee(e.amount)}</span></div>`).join('') || '<p class="empty">No entries yet.</p>'}</div>
    <div class="stack noprint" style="margin-top:16px">${f.open ? `<button class="btn" data-act="closefn" data-id="${id}">Close function and save PDF</button>` : `<button class="btn" data-act="print">Save as PDF</button>`}<button class="btn sec" data-act="share" data-id="${id}">Share with family</button></div>
  </section>${nav('functions')}`;
};

R.familyPage = () => `<section class="screen"><h1 class="display" style="margin:6px 0 14px">Family</h1>
  <div class="card"><p class="cap muted">Family record</p><p style="font-weight:700;font-size:1.15em">${esc(S.family.name)}</p><p class="sm muted">Shared with Selvam (keeper) and Priya (organiser)</p></div>
  <div class="section"><h3>Your give-back rule</h3></div>
  <div class="card stack"><p class="sm muted">Every family has its own custom. The suggestion always shows this rule and the reason.</p>
    <div class="seg" data-seg="rule">${[['double','Double'],['half','50% more'],['same','Same']].map(([v, l]) => `<button class="${S.rule.type === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="row"><span class="grow"><b>Add ₹1 for good luck</b><br><span class="cap muted">₹2,000 becomes ₹2,001</span></span><button class="switch ${S.rule.addOne ? 'on' : ''}" data-act="lucky" role="switch" aria-checked="${S.rule.addOne}" aria-label="Add one rupee for good luck"></button></div></div>
  <div class="section"><h3>Elder mode</h3></div>
  <div class="card row"><span class="grow"><b>Larger text, Tamil names first</b><br><span class="cap muted">20 px text and bigger buttons</span></span><button class="switch ${S.prefs.elder ? 'on' : ''}" data-act="elder" role="switch" aria-checked="${S.prefs.elder}" aria-label="Elder mode"></button></div>
  <div class="section"><h3>Your data</h3></div>
  <div class="stack"><button class="btn sec" data-act="export">Download a backup (JSON)</button><button class="btn ghost" data-act="reset">Reset demo data</button></div>
  <p class="cap faint" style="margin-top:14px">Everything is stored only on this device. Prototype by Thiyagarajan P.</p>
</section>${nav('family')}`;

let rec;
R.voice = () => `<section class="screen">${top('Voice search', 'Say a name or village')}<div class="voice"><div class="mic">${ic('mic', 44)}</div></div><h2 style="text-align:center;font-family:var(--serif)" id="vstat">Listening…</h2><p class="muted" style="text-align:center;margin:8px 0 22px">Say a name or village, like “Murugan, Vathalagundu”.</p><button class="btn sec" data-act="back">Stop</button></section>${nav('search')}`;
R.notfound = () => `<section class="screen">${top('Not found')}<p class="empty">This page doesn’t exist. <a class="link" href="#/">Go home</a></p></section>${nav('')}`;

/* ---------- router ---------- */
function render() {
  document.documentElement.classList.toggle('elder', !!S.prefs.elder);
  const h = decodeURIComponent(location.hash.slice(1) || '/'); const [path, qs] = h.split('?'); const p = path.split('/').filter(Boolean);
  let html;
  switch (p[0]) {
    case undefined: html = R.home(); break;
    case 'search': html = R.search(new URLSearchParams(qs || '').get('q') || ''); break;
    case 'village': html = R.village(p[1]); break;
    case 'family': html = p[1] ? R.family(encodeURIComponent(p[1])) : R.familyPage(); break;
    case 'give': html = R.give(encodeURIComponent(p[1])); break;
    case 'scan': html = R.scan(); break;
    case 'add': html = R.add(); break;
    case 'functions': html = R.functions(); break;
    case 'fn': html = p[2] === 'read' ? R.read(p[1]) : R.fn(p[1]); break;
    case 'voice': html = R.voice(); break;
    default: html = R.notfound();
  }
  if (p[0] !== 'voice' && rec) { try { rec.abort(); } catch {} rec = null; }
  $app.innerHTML = html;
  if (!render.keepScroll) { window.scrollTo(0, 0); }
  render.keepScroll = false;
  if (p[0] === 'voice') startVoice((t) => go('#/search?q=' + encodeURIComponent(t)));
  const q = document.getElementById('q'); if (q && R.search.focus) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); R.search.focus = false; }
}
const rerender = () => { render.keepScroll = true; const sc = $app.querySelector('.screen'); const st = sc ? sc.scrollTop : 0, sy = scrollY; render(); const sc2 = $app.querySelector('.screen'); if (sc2) sc2.scrollTop = st; scrollTo(0, sy); };
window.addEventListener('hashchange', render);

function startVoice(done) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const st = document.getElementById('vstat');
  if (!SR) { if (st) st.textContent = 'Voice search isn’t supported in this browser'; return; }
  rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onresult = e => { const t = e.results[0][0].transcript.replace(/[,.]/g, ' ').trim(); const words = t.split(/\s+/); const v = Object.keys(V).find(x => words.some(w => x.toLowerCase().startsWith(w.toLowerCase().slice(0, 5)))); done(v || words[0] || t); };
  rec.onerror = () => { if (st) st.textContent = 'Couldn’t hear that. Try again.'; };
  try { rec.start(); } catch {}
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); const a = e.target.closest('[data-act]'); const sg = e.target.closest('[data-seg] button');
  if (sg && !a) { const box = sg.parentElement; const key = box.dataset.seg; box.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === sg));
    const id = location.hash.split('/')[2];
    if (key === 'rule') { S.rule.type = sg.dataset.v; save(); rerender(); toast('Give-back rule updated'); }
    else if ((key === 'side' || key === 'mode') && fnDraft[id]) { fnDraft[id][key] = sg.dataset.v; }
    return; }
  if (a) { e.preventDefault(); act(a.dataset.act, a.dataset, a); return; }
  if (g) { e.preventDefault(); go(g.dataset.go); }
});
function act(name, d, el) {
  const id = location.hash.split('/')[2];
  switch (name) {
    case 'back': history.length > 1 ? history.back() : go('#/'); break;
    case 'pick': R.give.pick = { k:d.k, v:+d.v }; rerender(); break;
    case 'mark': { const f = families().find(x => x.key === d.k); const inv = S.invites.find(i => fkey(i.name, i.village) === d.k);
      S.toGive = S.toGive.filter(t => t.key !== d.k); S.toGive.push({ key:d.k, name:f.name, amount:+d.v, event:inv ? inv.event : 'Next function', date:inv ? inv.date : new Date().toISOString().slice(0,10) }); save(); rerender(); toast(`Marked ${rupee(d.v)} to give`); break; }
    case 'readfam': { const f = families().find(x => x.key === d.k); speak(`${f.name}, ${f.village}. ` + f.list.map(e => `${e.dir === 'in' ? 'They gave' : 'You gave'} ${e.amount} rupees at ${e.func}, ${year(e.date)}, ${e.side} side.`).join(' ')); break; }
    case 'read': { scan.stage = 'reading'; rerender(); let i = 0;
      const step = () => { const prev = document.getElementById('ln' + (i - 1)); if (prev) { prev.classList.remove('reading'); prev.classList.add('done'); } const el2 = document.getElementById('ln' + i);
        if (el2) { el2.classList.add('reading'); i++; setTimeout(step, 320); } else { scan.stage = 'review'; scan.fixed = {}; go('#/scan'); rerender(); } };
      step(); break; }
    case 'fix': scan.fixed[d.i] = PAGE.lines[d.i].unsure === 'amount' ? +d.v : d.v; rerender(); break;
    case 'savescan': { let n = 0; PAGE.lines.forEach((l, i) => { if (l.unsure && scan.fixed[i] === undefined) return; n++;
        S.entries.push({ id:uid(), dir:'in', name:l.unsure === 'name' ? scan.fixed[i] : l.name, ta:l.ta, village:l.village, amount:l.unsure === 'amount' ? scan.fixed[i] : l.amount, side:l.side, func:PAGE.func, type:PAGE.type, date:PAGE.date, book:PAGE.book, page:PAGE.page, line:i + 1, by:'Scanned by you' }); });
      const left = PAGE.lines.length - n; if (!left) S.scanned = true; save(); scan = { stage:left ? 'review' : 'camera', fixed:scan.fixed };
      if (left) { PAGE.lines.forEach((l, i) => { if (!l.unsure || scan.fixed[i] !== undefined) l._saved = true; }); }
      toast(`${n} entries saved${left ? `, ${left} still to check` : ''}`); if (!left) go('#/search?q=' + encodeURIComponent('')); else rerender(); break; }
    case 'rescan': S.scanned = false; S.entries = S.entries.filter(e => !(e.book === PAGE.book && e.page === PAGE.page)); save(); scan = { stage:'camera', fixed:{} }; rerender(); break;
    case 'newfn': { const nm = prompt('Name of the function', 'Kavya’s wedding'); if (!nm) return; const f = { id:uid(), name:nm.trim(), date:new Date().toISOString().slice(0,10), open:true, entries:[] }; S.functions.push(f); save(); go('#/fn/' + f.id); break; }
    case 'mv': fnDraft[id].village = d.v; const mv = document.getElementById('mv'); if (mv) mv.value = d.v; document.querySelectorAll('[data-act="mv"]').forEach(b => b.classList.toggle('on', b === el)); break;
    case 'ma': fnDraft[id].amount = +d.v; syncDraft(); rerender(); break;
    case 'voicefill': { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { toast('Voice input isn’t supported in this browser'); return; } const r = new SR(); r.lang = 'en-IN'; r.onresult = ev => { const t = ev.results[0][0].transcript; fnDraft[id].name = t.replace(/[.,]/g, ''); syncDraft(true); rerender(); }; r.start(); toast('Listening… say the guest’s name'); break; }
    case 'rbf': rbFilter = d.v; rerender(); break;
    case 'readall': { const f = S.functions.find(x => x.id === d.id); const list = f.entries.filter(e => rbFilter === 'all' || e.side === rbFilter); speak(list.map(e => `${e.name}, ${e.village}, ${e.amount} rupees, ${e.side} side.`).join(' ') || 'No entries yet.'); toast('Reading aloud'); break; }
    case 'closefn': { const f = S.functions.find(x => x.id === d.id); f.open = false; save(); rerender(); setTimeout(() => print(), 200); break; }
    case 'print': print(); break;
    case 'share': { const f = S.functions.find(x => x.id === d.id); const tot = f.entries.reduce((s, x) => s + +x.amount, 0); const text = `${f.name}: ${f.entries.length} moi entries, ${rupee(tot)} total.\n` + f.entries.map(x => `${x.name}, ${x.village} · ${rupee(x.amount)} · ${x.side} side`).join('\n');
      if (navigator.share) navigator.share({ title:f.name, text }).catch(() => {}); else { navigator.clipboard?.writeText(text); toast('Summary copied. Paste it to your family.'); } break; }
    case 'lucky': S.rule.addOne = !S.rule.addOne; save(); rerender(); break;
    case 'elder': S.prefs.elder = !S.prefs.elder; save(); rerender(); toast(S.prefs.elder ? 'Elder mode on' : 'Elder mode off'); break;
    case 'export': { const b = new Blob([JSON.stringify(S, null, 2)], { type:'application/json' }); const u = URL.createObjectURL(b); const x = document.createElement('a'); x.href = u; x.download = 'moi-notebook-backup.json'; x.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); break; }
    case 'reset': if (confirm('Reset to the demo data? Your changes on this device will be removed.')) { S = seed(); save(); scan = { stage:'camera', fixed:{} }; go('#/'); render(); toast('Demo data restored'); } break;
  }
}
function syncDraft(keepName) { const id = location.hash.split('/')[2]; const d = fnDraft[id]; if (!d) return; const n = document.getElementById('mn'), v = document.getElementById('mv'); if (n && !keepName) d.name = n.value; if (v) d.village = v.value; }
document.addEventListener('input', e => {
  if (e.target.id === 'q') { history.replaceState(null, '', '#/search?q=' + encodeURIComponent(e.target.value)); R.search.focus = true; render(); }
  if (e.target.hasAttribute('data-go-search')) { R.search.focus = true; go('#/search?q=' + encodeURIComponent(e.target.value)); }
  const id = location.hash.split('/')[2];
  if (fnDraft[id]) { if (e.target.id === 'mn') fnDraft[id].name = e.target.value; if (e.target.id === 'mv') fnDraft[id].village = e.target.value; if (e.target.id === 'mo') { const v = parseInt(e.target.value, 10); if (v > 0) { fnDraft[id].amount = v; document.querySelectorAll('[data-act="ma"]').forEach(b => b.classList.remove('on')); const btn = document.querySelector('#mtf button[type=submit]'); if (btn) btn.textContent = `Add ${rupee(v)}${fnDraft[id].name ? ' from ' + fnDraft[id].name : ''}`; } } }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'addf') { const fd = new FormData(e.target); const dir = e.target.querySelector('[data-seg="dir"] .on').dataset.v; const side = e.target.querySelector('[data-seg="side"] .on').dataset.v; const amt = parseInt(fd.get('amount'), 10);
    if (!(amt > 0)) { toast('Enter the amount in rupees'); return; }
    const name = fd.get('name').trim(), village = fd.get('village').trim();
    S.entries.push({ id:uid(), dir, name, village, amount:amt, side, func:fd.get('func').trim(), type:'Function', date:fd.get('date'), by:'Added by you' }); save(); toast('Entry saved'); go('#/family/' + fkey(name, village)); }
  if (e.target.id === 'mtf') { const id = location.hash.split('/')[2]; syncDraft(); const d = fnDraft[id]; const f = S.functions.find(x => x.id === id);
    if (!d.name.trim() || !d.village.trim()) { toast('Add the name and village'); return; }
    f.entries.push({ id:uid(), name:d.name.trim(), village:d.village.trim(), amount:+d.amount, side:d.side, mode:d.mode });
    S.entries.push({ id:uid(), dir:'in', name:d.name.trim(), village:d.village.trim(), amount:+d.amount, side:d.side, func:f.name, type:'Function', date:f.date, by:'Moi table' });
    save(); fnDraft[id] = { name:'', village:'', amount:d.amount, side:d.side, mode:d.mode }; render.keepScroll = true; rerender(); document.getElementById('lastadd')?.classList.add('flash'); document.getElementById('mn')?.focus(); toast('Added'); }
});
window.addEventListener('online', () => toast('Back online')); window.addEventListener('offline', () => toast('Offline. Entries still save on this phone.'));
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render();
})();
