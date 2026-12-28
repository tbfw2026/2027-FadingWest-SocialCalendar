/* Fading West 2027 Social Calendar
   Everything on the page comes from data/posts.json. See UPDATING.md. */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic = (id, c) => `<svg class="ic${c ? ' ' + c : ''}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const MN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MA = ['Jan.','Feb.','March','April','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.'];
const DA = ['Sun.','Mon.','Tue.','Wed.','Thu.','Fri.','Sat.'];
const DH = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const MK = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const STS = [['Not Started','ns'],['In Progress','ip'],['Needs Review','nr'],['Approved','ap'],['Scheduled','sc'],['Posted','po']];
const ALIAS = {'not started':'Not Started','not built':'Not Started','idea':'Not Started','in progress':'In Progress','draft':'In Progress',
  'needs review':'Needs Review','ready for review':'Needs Review','in review':'Needs Review','review':'Needs Review',
  'approved':'Approved','scheduled':'Scheduled','posted':'Posted','published':'Posted'};
const stOf = s => ALIAS[String(s || '').trim().toLowerCase().replace(/\s+/g, ' ')] || 'Not Started';
const stCls = s => 's-' + (STS.find(x => x[0] === s) || STS[0])[1];
const PFL = {ig:'Instagram', fb:'Facebook', li:'LinkedIn', story:'Stories'};
const PFS = {ig:'IG', fb:'FB', li:'IN', story:'ST'};
const LIMIT = {ig:2200, fb:63206, li:3000};
const KIND = {image:['ig','fb','li'], carousel:['ig','fb','li'], igfb:['ig','fb'], igfbcarousel:['ig','fb'], igcarousel:['ig'],
  fbimage:['fb'], liimage:['li'], story:['story'], reel:['ig','fb','li']};
const JSZIP = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';

let D = {}, P = [], BY = {}, YEAR = 2027, month = 0, view = 'month', q = '', fS = '', fP = '', fC = '', openP = null, lastId = null;

/* ---------- helpers ---------- */
const pad = n => String(n).padStart(2, '0');
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const mins = t => { const m = /^(\d{1,2})(?::(\d{2}))?\s*([ap])/i.exec(t || ''); if (!m) return 9999; let h = (+m[1]) % 12; if (m[3].toLowerCase() === 'p') h += 12; return h * 60 + (+m[2] || 0); };
const fmtD = s => { if (!s) return ''; const d = parseD(s); return `${MA[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };
const base = f => String(f).split('/').pop();
const mb = b => b ? (b / 1048576).toFixed(1) + ' MB' : '';
const isVid = f => /\.(mp4|mov|m4v|webm)$/i.test((f && f.file) || '');
const arOf = v => { if (!v) return null; if (typeof v === 'number') return v; const [a, b] = String(v).split('/').map(Number); return b ? a / b : (a || null); };
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
const toast = $('#toast'); let tt;
const say = t => { toast.textContent = t; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => toast.hidden = true, 4200); };
const postLink = p => location.origin + location.pathname + '#' + p.id;
function copyText(text) {
  // Start the async clipboard write first (it needs the page focused), then a synchronous fallback,
  // so copying still works when the same click opens Teams in a new tab.
  let ok = false;
  if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).catch(() => {}); ok = true; }
  const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
  document.body.appendChild(ta); ta.select();
  try { if (document.execCommand('copy')) ok = true; } catch (_) {}
  ta.remove();
  return ok;
}
const loadLib = (src, g) => window[g] ? Promise.resolve(window[g]) : new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.onload = () => window[g] ? res(window[g]) : rej(new Error('lib')); s.onerror = () => rej(new Error('lib')); document.head.appendChild(s);
});

/* ---------- data ---------- */
function prep() {
  YEAR = +D.year || 2027;
  const seen = new Set();
  P = (Array.isArray(D.posts) ? D.posts : []).filter(p => p && /^\d{4}-\d{2}-\d{2}$/.test(p.date || '')).map((p, i) => {
    const d = parseD(p.date);
    let id = slug(p.id) || `post-${p.date}-${i}`;
    if (MK.includes(id) || seen.has(id)) id += `-${i}`; seen.add(id);
    const variants = (Array.isArray(p.variants) ? p.variants : []).filter(v => v && KIND[v.kind]).map(v => Object.assign({}, v, {files: Array.isArray(v.files) ? v.files : []}));
    const platforms = Array.isArray(p.platforms) && p.platforms.length ? p.platforms.filter(x => PFL[x]) : [...new Set(variants.flatMap(v => KIND[v.kind]))];
    const caps = p.captions || {};
    return Object.assign({}, p, {id, variants, platforms, captions: caps, notes: Array.isArray(p.notes) ? p.notes : [],
      _d: d, _k: p.date, _m: d.getMonth(), _st: stOf(p.status),
      day: `${DA[d.getDay()]} ${MA[d.getMonth()]} ${d.getDate()}`, dateShort: `${MA[d.getMonth()]} ${d.getDate()}`, dateLong: `${MN[d.getMonth()]} ${d.getDate()}`,
      _txt: [p.title, p.campaign, p.type, caps.ig, caps.fb, caps.li].filter(Boolean).join(' ').toLowerCase()});
  }).filter(p => p._d.getFullYear() === YEAR).sort((a, b) => a._k.localeCompare(b._k) || mins(a.time) - mins(b.time));
  BY = {}; P.forEach(p => (BY[p._k] = BY[p._k] || []).push(p));
}
const pass = p => (!fS || p._st === fS) && (!fP || p.platforms.includes(fP)) && (!fC || p.campaign === fC) && (!q || p._txt.includes(q));
const filtered = () => !!(fS || fP || fC || q);
const thumbOf = p => { for (const v of p.variants) { const f = v.files[0]; if (f) return f.thumb || f.preview || (isVid(f) ? f.poster : f.file); } return null; };
const thHTML = (p, cls = 'th') => { const t = thumbOf(p); return t ? `<img class="${cls}" src="${esc(t)}" alt="" loading="lazy">` : `<span class="${cls} tbd" aria-hidden="true">Art<br>TBD</span>`; };
const pfHTML = p => p.platforms.map(x => `<span class="pf" title="${PFL[x]}">${PFS[x]}</span>`).join('');
const spHTML = s => `<span class="sp ${stCls(s)}">${s === 'Needs Review' ? ic('alert') : s === 'Approved' ? ic('check') : ''}${esc(s)}</span>`;
const fresh = p => p.change && p.updated && (Date.now() - parseD(p.updated)) / 864e5 <= 7;
const nuHTML = p => fresh(p) ? '<span class="nu">Updated</span>' : '';

/* ---------- calendar views ---------- */
const card = p => `<button type="button" class="pc ${stCls(p._st)}" data-open="${esc(p.id)}" aria-label="${esc(p.title)}, ${esc(p.day)}${p.time ? ' at ' + esc(p.time) : ''}, ${esc(p._st)}">${thHTML(p)}<span class="pt">${p.time ? `<span class="tm">${esc(p.time)}</span>` : ''}<span class="tt">${esc(p.title)}</span><span class="pm">${pfHTML(p)}${spHTML(p._st)}${nuHTML(p)}</span></span></button>`;

function renderCal() {
  const first = new Date(YEAR, month, 1), off = (first.getDay() + 6) % 7, dim = new Date(YEAR, month + 1, 0).getDate();
  const weeks = Math.ceil((off + dim) / 7), tk = key(new Date());
  let h = DH.map(d => `<div class="dh" role="columnheader">${d}</div>`).join('');
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(YEAR, month, 1 - off + i), k = key(d), out = d.getMonth() !== month, ps = (BY[k] || []).filter(pass);
    h += `<div class="dc${i % 7 > 4 ? ' we' : ''}${out ? ' out' : ''}${k === tk ? ' td' : ''}" role="gridcell" aria-label="${DA[d.getDay()]} ${MA[d.getMonth()]} ${d.getDate()}${ps.length ? `, ${ps.length} post${ps.length > 1 ? 's' : ''}` : ''}"><div class="dn"><span>${d.getDate()}</span>${out && d.getDate() === 1 ? `<small>${MA[d.getMonth()]}</small>` : ''}</div>${ps.map(card).join('')}</div>`;
  }
  $('#cal').innerHTML = h;
}
function renderList() {
  const groups = [];
  P.filter(p => p._m === month && pass(p)).forEach(p => {
    const d = p._d, mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)), k = key(mon);
    let g = groups.find(x => x.k === k); if (!g) { g = {k, mon, ps: []}; groups.push(g); } g.ps.push(p);
  });
  $('#list').innerHTML = groups.map(g => `<section class="wk"><h3>Week of Mon. ${MA[g.mon.getMonth()]} ${g.mon.getDate()}</h3>${g.ps.map(p => `<button type="button" class="lr ${stCls(p._st)}" data-open="${esc(p.id)}"><span class="ld"><b>${p._d.getDate()}</b><span>${DA[p._d.getDay()].replace('.', '')}</span></span>${thHTML(p)}<span class="lx"><span class="lt">${esc(p.title)}</span><span class="lm">${p.time ? `<span>${esc(p.time)} MT</span>` : ''}${p.campaign ? `<span>${esc(p.campaign)}</span>` : ''}${pfHTML(p)}${spHTML(p._st)}${nuHTML(p)}</span></span>${ic('chev-r')}</button>`).join('')}</section>`).join('');
}
function renderBoard() {
  const ps = P.filter(p => p._m === month && pass(p));
  $('#board').innerHTML = STS.filter(([s]) => !fS || s === fS).map(([s, c]) => {
    const col = ps.filter(p => p._st === s);
    return `<section class="col" aria-label="${s}"><h3><i class="dot s-${c}"></i>${s}<b>${col.length}</b></h3>${col.length ? col.map(p => card(Object.assign({}, p, {time: `${p.dateShort}${p.time ? ' · ' + p.time : ''}`}))).join('') : '<p class="empty">None</p>'}</section>`;
  }).join('');
}
function renderNext() {
  const tk = key(new Date()), p = P.find(x => x._k >= tk && x._st !== 'Posted'), el = $('#next');
  if (!p) { el.hidden = true; return; }
  el.innerHTML = `<span class="lab">Next up</span><button type="button" class="pc" data-open="${esc(p.id)}">${thHTML(p)}<span><span class="nt">${esc(p.title)}</span><br><span class="nm">${esc(p.day)}${p.time ? ' · ' + esc(p.time) + ' MT' : ''}</span></span></button>${spHTML(p._st)}`;
  el.hidden = false;
}
function render() {
  $('#mname').textContent = MN[month];
  $('#prev').disabled = month === 0; $('#nextm').disabled = month === 11;
  $('#ms').innerHTML = MN.map((n, i) => { const c = P.filter(p => p._m === i && pass(p)).length;
    return `<button type="button" data-m="${i}" class="${c ? 'has' : ''}"${i === month ? ' aria-current="true"' : ''} aria-label="${n}, ${c} post${c === 1 ? '' : 's'}">${n.slice(0, 3)}${c ? `<b>${c}</b>` : ''}</button>`; }).join('');
  $('#clear').hidden = !filtered();
  $('#cal').hidden = view !== 'month'; $('#list').hidden = view !== 'list'; $('#board').hidden = view !== 'board';
  ({month: renderCal, list: renderList, board: renderBoard})[view]();
  const n = P.filter(p => p._m === month).length, nf = P.filter(p => p._m === month && pass(p)).length, note = $('#note');
  note.textContent = !P.length ? 'Nothing on the calendar yet. Posts show up here as they are added.'
    : !n ? `Nothing planned for ${MN[month]} yet.` : !nf ? `No posts in ${MN[month]} match these filters.` : '';
  note.hidden = !note.textContent || (view === 'month' && !!n && !!nf);
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  const cm = $('#ms [aria-current]'); if (cm) { const ms = $('#ms'); ms.scrollLeft += cm.getBoundingClientRect().left - ms.getBoundingClientRect().left - ms.clientWidth / 2 + cm.offsetWidth / 2; }
}
const setHash = h => { if (location.hash !== '#' + h) { try { history.replaceState(null, '', '#' + h); } catch (_) {} } };
function setMonth(m) { month = Math.max(0, Math.min(11, m)); render(); if (!openP) setHash(MK[month]); }

/* ---------- mock-ups ---------- */
const GAL = {}; let galN = 0;
const av = () => `<img class="av" src="${esc((D.account || {}).avatar || 'assets/brand/avatar.png')}" alt="">`;
const A = () => D.account || {name: 'Fading West', handle: 'fadingwestdevelopment'};
const cap = (p, pl) => { const c = p.captions; return c[pl] || c.ig || c.fb || c.li || ''; };
function capPv(text, n, label, prefix) {
  const flat = text.replace(/\s*\n+\s*/g, ' ').trim(), pre = prefix ? `<b>${esc(prefix)}</b> ` : '';
  if (flat.length <= n) return `${pre}<span class="full" style="white-space:pre-wrap">${esc(text)}</span>`;
  let cut = flat.slice(0, n); cut = cut.slice(0, cut.lastIndexOf(' ')).replace(/[.,;:!?]+$/, '');
  return `${pre}<span class="short">${esc(cut)}… <button type="button" class="more" data-more>${label}</button></span><span class="full" style="white-space:pre-wrap" hidden>${esc(text)}</span>`;
}
const mediaEl = f => isVid(f)
  ? `<video muted loop playsinline preload="metadata"${f.poster ? ` poster="${esc(f.poster)}"` : ''} src="${esc(f.file)}" aria-label="${esc(f.alt || 'Video')}. Select to play or pause."></video>`
  : `<img src="${esc(f.preview || f.file)}" alt="${esc(f.alt || '')}" decoding="async" loading="lazy">`;
const sndBtn = `<button type="button" class="snd" aria-label="Turn sound on" aria-pressed="false">${ic('muted')}<span>Tap for sound</span></button><div class="paused"${reduce ? '' : ' hidden'}><span>${ic('play')}</span></div>`;
const ratio = (v, f, dflt) => arOf((f && f.aspect) || v.aspect) || dflt;

function igMedia(v) {
  const fs = v.files, r = ratio(v, fs[0], .8);
  if (fs.length === 1) return `<div class="media" style="--ar:${r}">${mediaEl(fs[0])}${isVid(fs[0]) ? sndBtn : ''}</div>`;
  return `<div class="media" data-car style="--ar:${r}"><div class="track" tabindex="0" aria-label="Carousel, ${fs.length} slides">${fs.map(mediaEl).join('')}</div>
    <span class="count">1/${fs.length}</span><button type="button" class="nav prev" aria-label="Previous slide" hidden>${ic('chev-l')}</button><button type="button" class="nav next" aria-label="Next slide">${ic('chev-r')}</button></div>`;
}
function gal(fs, rows) {
  const g = 'g' + (galN++); GAL[g] = fs; let i = 0; const shown = rows.reduce((a, r) => a + r[0], 0);
  return `<div class="gal">${rows.map(([k, r]) => `<div class="r">${Array.from({length: k}, () => { const j = i++, f = fs[j];
    const extra = j === shown - 1 && fs.length > shown ? `<span class="plus">+${fs.length - shown}</span>` : '';
    return `<button type="button" class="tile" style="aspect-ratio:${r}" data-gal="${g}" data-i="${j}" aria-label="Open image ${j + 1} of ${fs.length}">${isVid(f) ? `<img src="${esc(f.poster || '')}" alt="">` : `<img src="${esc(f.thumb && fs.length > 3 && j ? f.preview || f.file : f.preview || f.file)}" alt="${esc(f.alt || '')}" loading="lazy">`}${extra}</button>`; }).join('')}</div>`).join('')}</div>`;
}
// Facebook multi-photo layouts: a landscape first photo shows full width at about 3:2 (it gets cropped), then a row of up to 4.
function fbMedia(v) {
  const fs = v.files, n = fs.length, r0 = ratio(v, fs[0], .8);
  if (n === 1) return `<div class="media" style="--ar:${Math.min(1.91, Math.max(.8, r0))}">${mediaEl(fs[0])}${isVid(fs[0]) ? sndBtn : ''}</div>`;
  if (r0 > 1.05) { const k = Math.min(n - 1, 4); return gal(fs, n === 2 ? [[1, '3/2'], [1, '3/2']] : [[1, '3/2'], [k, k === 1 ? '3/2' : '1/1']]); }
  if (n === 2) return gal(fs, [[2, '4/5']]);
  if (n === 3) return gal(fs, [[1, '1/1'], [2, '1/1']]);
  if (n === 4) return gal(fs, [[1, '1/1'], [3, '1/1']]);
  return gal(fs, [[2, '4/5'], [3, '1/1']]);
}
function liMedia(v) {
  const fs = v.files, n = fs.length, r0 = ratio(v, fs[0], 1.91);
  if (n === 1) return `<div class="media" style="--ar:${Math.min(1.91, Math.max(.75, r0))}">${mediaEl(fs[0])}${isVid(fs[0]) ? sndBtn : ''}</div>`;
  if (n === 2) return gal(fs, [[2, '4/5']]);
  return gal(fs, [[1, String(Math.min(1.91, Math.max(1, r0)))], [Math.min(3, n - 1), '1/1']]);
}
const igFeed = (p, v) => `<div class="app"><div class="row">${av()}<b>${esc(A().handle)}</b>${ic('dots', 'ml')}</div>${igMedia(v)}
  <div class="row ig-act">${ic('heart')}${ic('comment')}${ic('send')}${v.files.length > 1 ? `<span class="dots">${v.files.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>` : ''}${ic('bookmark', 'ml')}</div>
  <div class="ig-cap">${capPv(cap(p, 'ig'), 125, 'more', A().handle)}</div><div class="ig-date">${esc(p.dateLong)}</div></div>`;
const fbFeed = (p, v) => `<div class="app"><div class="row">${av()}<div class="who"><b>${esc(A().name)}</b><span>${esc(p.dateShort)} · ${ic('globe')}</span></div>${ic('dots', 'ml')}</div>
  <div class="fb-text">${capPv(cap(p, 'fb'), 200, 'See more')}</div>${fbMedia(v)}
  <div class="foot2"><span>${ic('like')}Like</span><span>${ic('comment')}Comment</span><span>${ic('share')}Share</span></div></div>`;
const liFeed = (p, v, f) => `<div class="app"><div class="row">${av()}<div class="who"><b>${esc(A().name)}</b><span>${esc(p.dateShort)} · ${ic('globe')}</span></div><span class="follow ml">${ic('plus')}Follow</span></div>
  <div class="li-text">${capPv(cap(p, 'li'), 210, '…more')}</div>${f ? `<div class="media" style="--ar:${ratio(v, f, .8)}">${mediaEl(f)}${sndBtn}</div>` : liMedia(v)}
  <div class="foot2"><span>${ic('like')}Like</span><span>${ic('comment')}Comment</span><span>${ic('repost')}Repost</span><span>${ic('send')}Send</span></div></div>`;
const story = (p, v) => `<div class="vert"${v.files.length > 1 ? ` data-story="0" tabindex="0" role="button" aria-label="Story, ${v.files.length} frames. Select for the next frame."` : ''}>${v.files.map((f, i) => isVid(f) ? mediaEl(f) : `<img class="st-f${i ? '' : ' on'}" src="${esc(f.preview || f.file)}" alt="${esc(f.alt || '')}">`).join('')}
  <div class="shade-t"></div><div class="shade-b"></div><div class="st-top"><div class="bars">${v.files.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
  <div class="row">${av()}<b>${esc(A().handle)}</b><span class="t">Now</span>${ic('dots', 'ml')}${ic('x')}</div></div>
  <div class="row st-bot"><span class="pill">Send message</span>${ic('heart')}${ic('send')}</div></div>`;
const reel = (p, v, pl) => `<div class="vert">${mediaEl(v.files[0])}${isVid(v.files[0]) ? sndBtn : ''}<div class="shade-t"></div><div class="shade-b"></div>
  <div class="rail">${ic(pl === 'fb' ? 'like' : 'heart')}${ic('comment')}${ic(pl === 'fb' ? 'share' : 'send')}${ic('dots')}</div>
  <div class="rl-bot"><div class="row">${av()}<b>${esc(pl === 'fb' ? A().name : A().handle)}</b><span class="fol">Follow</span></div><div class="rl-cap">${esc(cap(p, pl).split('\n')[0])}</div></div></div>`;

function mockFor(p, v, pl) {
  const fs = v.files;
  if (!fs.length) return `<div class="mock"><div class="app"><div class="media"><div class="ph-box">Artwork not delivered yet</div></div></div></div>`;
  if (v.kind === 'story') return `<div class="mock">${story(p, v)}</div>`;
  if (v.kind === 'reel') {
    if (pl === 'li') return `<div class="mock">${liFeed(p, v, v.liFile || fs[0])}</div>`;
    return `<div class="mock">${reel(p, v, pl)}</div>`;
  }
  const r0 = ratio(v, fs[0], .8);
  if (pl === 'ig') return `<div class="mock${r0 > 1.05 ? ' wide' : ''}">${igFeed(p, v)}</div>`;
  if (pl === 'fb') return `<div class="mock${r0 > 1.05 ? ' wide' : ''}">${fbFeed(p, v)}</div>`;
  return `<div class="mock${r0 > 1.05 ? ' wide' : ''}">${liFeed(p, v)}</div>`;
}
// For each platform, show the most specific variant (a Facebook-only image beats an Instagram + Facebook one).
function variantsFor(p, pl) {
  const c = p.variants.filter(v => KIND[v.kind].includes(pl));
  if (!c.length) return [];
  const best = Math.min(...c.map(v => KIND[v.kind].length));
  return c.filter(v => KIND[v.kind].length === best);
}
const PLNOTE = {ig: 'Instagram feed', fb: 'Facebook feed', li: 'LinkedIn feed', story: 'Instagram and Facebook Stories'};

/* ---------- post sheet ---------- */
const pv = $('#pv');
let tab = 'ig';
function renderPost(p) {
  const i = P.indexOf(p); $('#pv-pos').textContent = `Post ${i + 1} of ${P.length}`;
  $$('[data-step]').forEach(b => b.disabled = (+b.dataset.step < 0 ? i <= 0 : i >= P.length - 1));
  const sizes = [...new Set(p.variants.flatMap(v => v.liFile ? [v.size, v.liFile.size] : [v.size]).filter(Boolean))];
  const chips = [...(p.type ? [p.type] : []), ...p.platforms.map(x => PFL[x]), ...sizes].map(c => `<span class="chip">${esc(c)}</span>`).join('') +
    `<span class="chip st ${stCls(p._st)}">${p._st === 'Needs Review' ? ic('alert') : p._st === 'Approved' ? ic('check') : ''}${esc(p._st)}</span>`;
  const tabs = ['ig', 'fb', 'li', 'story'].filter(x => p.platforms.includes(x) || variantsFor(p, x).length);
  if (!tabs.includes(tab)) tab = tabs[0] || 'ig';
  const groups = []; ['ig', 'fb', 'li'].filter(k => p.platforms.includes(k) || (k === 'ig' && p.platforms.includes('story') && !p.platforms.some(x => x !== 'story'))).forEach(k => {
    const t = cap(p, k); if (!t) return; const g = groups.find(x => x.t === t); g ? g.k.push(k) : groups.push({t, k: [k]}); });
  const caps = groups.length ? groups.map((g, gi) => { const lim = Math.min(...g.k.map(k => LIMIT[k])), over = g.t.length > lim;
    return `<h4 class="cap-pl">${esc(and(g.k.map(k => PFL[k])))}</h4><div class="cap-box" id="cap-${gi}">${esc(g.t)}</div><div class="cap-meta"><span class="${over ? 'over' : ''}">${g.t.length.toLocaleString('en-US')} characters${over ? `, over the ${lim.toLocaleString('en-US')} limit` : ''}</span><button type="button" class="btn ghost sm" data-copy="cap-${gi}">${ic('copy')}Copy</button></div>`; }).join('')
    : `<div class="cap-box">${esc(p.capNote || (p.platforms.length === 1 && p.platforms[0] === 'story' ? 'Story only: no caption.' : 'Caption not written yet.'))}</div>`;
  const all = p.variants.flatMap(v => [...v.files, ...(v.liFile ? [v.liFile] : [])]);
  const files = p.variants.map(v => `<div class="fgroup"><div class="fgroup-h">${esc([v.label, v.size].filter(Boolean).join(' · '))}</div>
    ${!v.files.length ? '<div class="frow"><span class="th tbd" aria-hidden="true">TBD</span><div class="fname">File not delivered yet</div></div>' : ''}
    ${[...v.files, ...(v.liFile ? [v.liFile] : [])].map(f => `<div class="frow"><img class="${v.kind === 'story' || v.kind === 'reel' ? 'tall' : ''}" src="${esc(f.thumb || f.preview || (isVid(f) ? f.poster : f.file) || '')}" alt=""><div class="fname">${esc(base(f.file))}<small>${esc(f.type || base(f.file).split('.').pop().toUpperCase())}${f.bytes ? ' · ' + mb(f.bytes) : ''}${f.note ? ' · ' + esc(f.note) : ''}</small></div><a class="btn ghost sm" href="${esc(f.file)}" download="${esc(base(f.file))}" aria-label="Download ${esc(base(f.file))}">${ic('down')}Download</a></div>`).join('')}</div>`).join('');
  const fb = D.feedback || {};
  $('#pvb').innerHTML = `<article aria-labelledby="pv-t">
   <div class="ph"><div><div class="eb">${esc(p.day)}${p.time ? ` · ${esc(p.time)} MT` : ''}${p.campaign ? ` · ${esc(p.campaign)}` : ''}</div><h2 id="pv-t">${esc(p.title)}</h2></div><div class="chips">${chips}</div></div>
   <div class="actions">${fb.url ? `<button type="button" class="btn gold" data-feedback>${ic('chat')}Feedback in Teams</button>` : ''}<button type="button" class="btn ghost" data-link>${ic('link')}Copy link</button>${all.length > 1 ? `<button type="button" class="btn ghost" data-zip>${ic('down')}All ${all.length} files (.zip)</button>` : ''}</div>
   ${p.change ? `<div class="chg"><b>Updated ${esc(fmtD(p.updated))}</b><span>${esc(p.change)}</span></div>` : ''}
   <div class="pgrid${tabs.length ? '' : ' nomock'}">${tabs.length ? `<div class="pleft"><div class="ptabs" role="tablist">${tabs.map(x => `<button type="button" role="tab" data-tab="${x}" aria-selected="${x === tab}">${PFL[x]}</button>`).join('')}</div><div class="pane" id="pane" role="tabpanel"></div></div>` : ''}
   <div class="pright"><div class="panel"><h3>Caption${groups.length > 1 ? 's' : ''}</h3>${caps}</div>
    <div class="panel"><h3>Files</h3>${files || '<p class="fname" style="color:var(--muted);margin:0">No files yet.</p>'}
     ${p.notes.length ? `<div class="notes"><strong>Before posting</strong><ul>${p.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div></div></div></article>`;
  renderPane(p);
}
function renderPane(p) {
  const el = $('#pane'); if (!el) return;
  $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  const vs = variantsFor(p, tab);
  if (!vs.length) {
    const msg = tab === 'story' && p.variants.length ? 'No separate Story graphic. Share the feed post to Stories.' : (p.pending || 'Artwork for this platform isn’t in yet.');
    el.innerHTML = `<div class="pend"><b>${tab === 'story' ? 'Story' : 'Artwork pending'}</b>${esc(msg)}</div>`;
  } else {
    el.innerHTML = `<p class="lbl">${PLNOTE[tab]}${vs.length === 1 && vs[0].label ? ' · ' + esc(vs[0].label) : ''}</p>` + vs.map(v => mockFor(p, v, tab)).join('');
  }
  initCarousels(); initVideos();
}
function openPost(p) {
  openP = p; lastId = p.id; if (p._m !== month) { month = p._m; render(); }
  renderPost(p);
  if (!pv.open) { try { pv.showModal(); } catch (_) { pv.setAttribute('open', ''); } }
  $('.sheet-body').scrollTop = 0; setHash(p.id);
}
function stepPost(d) { if (!openP) return; const p = P[P.indexOf(openP) + d]; if (p) openPost(p); }
pv.addEventListener('close', () => { openP = null; if (io) io.disconnect(); $('#pvb').innerHTML = ''; setHash(MK[month]);
  const c = lastId && $$('[data-open]').find(x => x.dataset.open === lastId); if (c) c.focus(); });
pv.addEventListener('keydown', e => { if (e.target.closest('.track,input,textarea,select')) return; if (e.key === 'ArrowRight') stepPost(1); if (e.key === 'ArrowLeft') stepPost(-1); });

/* carousels, videos, stories */
function initCarousels() { $$('#pane [data-car]').forEach(m => {
  const t = m.querySelector('.track'), n = t.children.length, cnt = m.querySelector('.count'), pv_ = m.querySelector('.prev'), nx = m.querySelector('.next');
  const dots = m.closest('.app').querySelectorAll('.dots i');
  const upd = () => { const i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); cnt.textContent = (i + 1) + '/' + n; pv_.hidden = i <= 0; nx.hidden = i >= n - 1; dots.forEach((d, j) => d.classList.toggle('on', j === i)); };
  t.addEventListener('scroll', () => requestAnimationFrame(upd), {passive: true});
  pv_.addEventListener('click', () => t.scrollBy({left: -t.clientWidth})); nx.addEventListener('click', () => t.scrollBy({left: t.clientWidth}));
  t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); t.scrollBy({left: t.clientWidth}); } if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); t.scrollBy({left: -t.clientWidth}); } });
}); }
let io = null;
const mark = v => { const o = v.parentElement.querySelector('.paused'); if (o) o.hidden = !v.paused; };
function setSound(v, on) { const b = v.parentElement.querySelector('.snd'); v.muted = !on;
  if (b) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); b.innerHTML = on ? ic('sound') : `${ic('muted')}<span>Tap for sound</span>`; } }
function initVideos() {
  if (io) io.disconnect();
  const vids = $$('#pane video');
  vids.forEach(v => { v.addEventListener('click', () => { v.paused ? v.play().catch(() => {}) : v.pause(); }); v.addEventListener('play', () => mark(v)); v.addEventListener('pause', () => { mark(v); if (!v.muted) setSound(v, false); }); });
  if (!reduce && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && e.intersectionRatio >= .4) v.play().catch(() => mark(v)); else v.pause(); }), {threshold: [0, .4]});
    vids.forEach(v => io.observe(v));
  }
}
function stepStory(st) { const fr = st.querySelectorAll('img.st-f'), bars = st.querySelectorAll('.bars i'); if (fr.length < 2) return; const i = ((+st.dataset.story) + 1) % fr.length; st.dataset.story = i;
  fr.forEach((f, j) => f.classList.toggle('on', j === i)); bars.forEach((b, j) => { b.classList.toggle('done', j < i); b.classList.toggle('on', j === i); }); }

/* lightbox */
const lb = $('#lb'), lbImg = $('#lb-img'), lbCount = $('#lb-count'); let lg = null, li = 0;
const show = () => { const f = GAL[lg][li]; lbImg.src = isVid(f) ? (f.poster || '') : (f.preview || f.file); lbImg.alt = f.alt || ''; lbCount.textContent = `${li + 1} of ${GAL[lg].length}`; };
const lstep = d => { li = (li + d + GAL[lg].length) % GAL[lg].length; show(); };
$('#lb-prev').onclick = () => lstep(-1); $('#lb-next').onclick = () => lstep(1); $('#lb-close').onclick = () => lb.close();
lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') lstep(1); if (e.key === 'ArrowLeft') lstep(-1); });
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

/* ---------- actions ---------- */
function feedback(p) {
  const fb = D.feedback || {};
  const text = `Feedback on "${p.title}" (${p.day}${p.time ? ', ' + p.time + ' MT' : ''}): ${postLink(p)}\n`;
  const ok = copyText(text);
  if (fb.url) window.open(fb.url, '_blank', 'noopener');
  say(ok ? `Post link copied. Paste it in ${fb.label || 'Teams'} and add your feedback.` : `Open ${fb.label || 'Teams'} and paste this post's link with your feedback.`);
}
async function zipAll(p, btn) {
  btn.disabled = true; say('Preparing the zip…');
  try {
    const J = await loadLib(JSZIP, 'JSZip'), zip = new J();
    for (const v of p.variants) for (const f of [...v.files, ...(v.liFile ? [v.liFile] : [])]) { const r = await fetch(f.file); if (!r.ok) throw new Error('fetch'); zip.file(base(f.file), await r.blob()); }
    const blob = await zip.generateAsync({type: 'blob'}), u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = `${p.id}.zip`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    say('Downloading ' + p.id + '.zip.');
  } catch (_) { say("Couldn't build the zip. Download the files one at a time."); }
  finally { btn.disabled = false; }
}

document.addEventListener('click', e => {
  const t = e.target;
  if (t === pv) { pv.close(); return; }
  const o = t.closest('[data-open]'); if (o) { const p = P.find(x => x.id === o.dataset.open); if (p) openPost(p); return; }
  const m = t.closest('[data-m]'); if (m) { setMonth(+m.dataset.m); return; }
  const vw = t.closest('[data-view]'); if (vw) { view = vw.dataset.view; try { localStorage.setItem('fw27View', view); } catch (_) {} render(); return; }
  if (t.closest('#prev')) { setMonth(month - 1); return; }
  if (t.closest('#nextm')) { setMonth(month + 1); return; }
  if (t.closest('#today')) { const n = new Date(); setMonth(n.getFullYear() === YEAR ? n.getMonth() : n.getFullYear() < YEAR ? 0 : 11); return; }
  if (t.closest('#clear')) { q = fS = fP = fC = ''; $('#q').value = ''; $('#fs').value = ''; $('#fp').value = ''; $('#fc').value = ''; render(); return; }
  if (t.closest('[data-close]')) { pv.close(); return; }
  const sp = t.closest('[data-step]'); if (sp) { stepPost(+sp.dataset.step); return; }
  const tb = t.closest('[data-tab]'); if (tb && openP) { tab = tb.dataset.tab; renderPane(openP); return; }
  const snd = t.closest('.snd'); if (snd) { e.stopPropagation(); const v = snd.parentElement.querySelector('video'); const on = v.muted; $$('video').forEach(x => { if (x !== v && !x.muted) setSound(x, false); }); setSound(v, on); if (on && v.paused) v.play().catch(() => {}); return; }
  const st = t.closest('[data-story]'); if (st) { stepStory(st); return; }
  const more = t.closest('[data-more]'); if (more) { const s = more.closest('.short'); s.hidden = true; s.parentElement.querySelector('.full').hidden = false; return; }
  const tile = t.closest('[data-gal]'); if (tile) { lg = tile.dataset.gal; li = +tile.dataset.i; show(); try { lb.showModal(); } catch (_) { lb.setAttribute('open', ''); } return; }
  if (t.closest('[data-feedback]') && openP) { feedback(openP); return; }
  if (t.closest('[data-link]') && openP) { say(copyText(postLink(openP)) ? 'Link copied. It opens this post.' : postLink(openP)); return; }
  const z = t.closest('[data-zip]'); if (z && openP) { zipAll(openP, z); return; }
  const c = t.closest('[data-copy]'); if (c) { const el = document.getElementById(c.dataset.copy); say(copyText(el.textContent) ? 'Caption copied.' : 'Select the caption and copy it.'); return; }
});
document.addEventListener('keydown', e => { const st = e.target.closest && e.target.closest('[data-story]'); if (st && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); stepStory(st); } });
let qt; $('#q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { q = e.target.value.trim().toLowerCase(); render(); }, 150); });
$('#fs').addEventListener('change', e => { fS = e.target.value; render(); });
$('#fp').addEventListener('change', e => { fP = e.target.value; render(); });
$('#fc').addEventListener('change', e => { fC = e.target.value; render(); });

/* routing: #jan … #dec opens a month, #post-id opens a post */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(), p = P.find(x => x.id === h);
  if (p) { openPost(p); return; }
  const mi = MK.indexOf(h); if (mi >= 0) { month = mi; render(); }
  if (pv.open) pv.close();
}
addEventListener('hashchange', route);

/* ---------- start ---------- */
$('#fs').insertAdjacentHTML('beforeend', STS.map(([s]) => `<option>${s}</option>`).join(''));
$('#legend').innerHTML = STS.map(([s, c]) => `<span class="s-${c}"><i class="dot"></i>${s}</span>`).join('');
try { const v = localStorage.getItem('fw27View'); view = ['month', 'list', 'board'].includes(v) ? v : (innerWidth < 720 ? 'list' : 'month'); } catch (_) { view = innerWidth < 720 ? 'list' : 'month'; }
fetch('data/posts.json', {cache: 'no-store'}).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => {
  D = j || {}; prep();
  $('#upd').textContent = `${P.length} post${P.length === 1 ? '' : 's'} planned${D.updated ? ' · Updated ' + fmtD(D.updated) : ''}`;
  const camps = [...new Set(P.map(p => p.campaign).filter(Boolean))].sort();
  $('#fc').insertAdjacentHTML('beforeend', camps.map(c => `<option>${esc(c)}</option>`).join('')); $('#fc').closest('label').hidden = !camps.length;
  const now = new Date(), tk = key(now);
  month = now.getFullYear() === YEAR ? now.getMonth() : ((P.find(x => x._k >= tk) || P[0] || {_m: 0})._m);
  const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); if (MK.includes(h)) month = MK.indexOf(h);
  renderNext(); render();
  if (P.some(x => x.id === h)) route();
}).catch(() => { $('#upd').textContent = "Couldn't load the calendar."; const n = $('#note'); n.textContent = "Couldn't load the calendar. Refresh the page to try again."; n.hidden = false; render(); });
})();
