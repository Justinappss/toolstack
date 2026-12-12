// Forgotten Towns · Map Room. Overview (state medallions) -> state zoom (town pins) -> glass preview card -> shelf page.
// Plain ES module. GSAP is used only for the zoom and small entrances; everything is instant under prefers-reduced-motion.
import { getJSON, h, s, reduced, plural, shelfURL, bookLine as bookLine0, SLUG } from './common.js';
import { DEAL_LINE, EDITIONS, formatGBP, permalinkOf } from './deals.mjs';
import { syncAddButtons } from './bag.js';
import { initArt } from './art.js';
import { dimText, pinEffect, buildSnow } from './effects.js';
import { aboutFooter } from './about.js';
import { startAmbient } from './ambient.js';
const $ = (q) => document.querySelector(q);
const svg = $('#map'), stage = $('#stage'), card = $('#card'), tip = $('#tip'), app = $('#main'), live = $('#live');
const wide = () => window.matchMedia('(min-width:1100px)').matches;       // panels float over the map
const cardFloats = () => window.matchMedia('(min-width:700px)').matches;  // otherwise a bottom sheet
const vb = { x: 0, y: 0, w: 975, h: 610 };
let LIVE = {}, liveOnly = false, ST = [], TW = [], REP = {}, STORIES = { towns: {} }, CATALOG = [], byState = new Map(), stateById = new Map(), bySlug = new Map(), byCatalog = new Map();
let art = { setActive() {}, known: () => [], sync() {} };
let cur = { view: 'overview', sid: null }, pinEl = new Map(), openSlug = null, pinned = false, hoverT = 0, closeT = 0, lastFocus = null;
const gsap = window.gsap;
const bookLine = (t) => (LIVE[t.slug] ? plural(t.books, 'e-book') + ' · book out now' : bookLine0(t));

/* ---------- boot ---------- */
async function boot() {
  try {
    const [st, tw, rep, sto, cat, lv] = await Promise.all([getJSON('data/states.json'), getJSON('data/towns.json'), getJSON('data/geo-report.json').catch(() => ({})), getJSON('data/stories.json').catch(() => ({ towns: {} })), getJSON('data/catalog.json').catch(() => ({ items: [] })), getJSON('data/live.json').catch(() => ({ live: {} }))]);
    ST = st.states; TW = tw.towns; REP = rep; STORIES = sto; LIVE = (lv && lv.live) || {}; CATALOG = cat.items || []; window.__GRAT = st.graticule;
    for (const item of CATALOG) byCatalog.set(item.slug, item);
  } catch (e) { stage.append(h('p', { class: 'noscript', text: 'The map data could not be loaded. Please use the list instead.' })); showList(false); return; }
  for (const t of TW) { bySlug.set(t.slug, t); if (t.sid) (byState.get(t.sid) || byState.set(t.sid, []).get(t.sid)).push(t); }
  for (const x of ST) stateById.set(x.id, x);
  buildMap(); startAmbient(stage); buildSelect(); wireUI(); mountLiveFilter(); syncCatalog(); mountOverviewCatalog(); mountEmojiLegend();
  const aboutHost = document.getElementById('about-slot'); if (aboutHost) aboutHost.replaceWith(aboutFooter());
  initArt({ svg, stage, gsap, getJSON, stateById, byState, api: { view: () => cur.view, goState: (id) => goState(id, { focus: true }), showTip, hideTip } }).then(a => { art = a; art.setActive(cur.view === 'state' ? cur.sid : null); if (cur.view === 'state') knownLine(cur.sid); syncCatalog(); }).catch(() => {});
  const nPinned = TW.filter(t => t.x != null).length, nApprox = TW.filter(t => t.prec === 'state-jitter').length;
  $('#totals').textContent = `${TW.length} towns in ${byState.size} states, from ${REP.videos || 85} videos. ${nApprox} pins are placed loosely within their state.`;
  $('#bar-count').textContent = `${TW.length} towns · ${byState.size} states`;
  layoutView(true); apply();
  route(false);
  addEventListener('popstate', () => route(true));
  let lw = 0, lh = 0; new ResizeObserver(() => { const w = stage.clientWidth, hh = stage.clientHeight; if (w === lw && hh === lh) return; lw = w; lh = hh; if (zooming()) return; layoutView(true); if (openSlug) positionCard(); }).observe(stage);
  if (!reduced() && gsap) {
    gsap.from('#map .state', { opacity: 0, duration: .9, stagger: { each: .012, from: 'random' }, clearProps: 'opacity' });
    gsap.from('.state-label', { opacity: 0, duration: .6, delay: .5, stagger: .02, clearProps: 'opacity' });
    gsap.from('.panel', { opacity: 0, y: 14, duration: .7, stagger: .12, ease: 'power2.out', clearProps: 'all' });
  }
}

/* ---------- drawing ---------- */
function buildMap() {
  const all = ST.filter(x => !x.inset).map(x => x.d).join(''), allIn = ST.filter(x => x.inset).map(x => x.d).join('');
  const defs = s('defs', {},
    s('linearGradient', { id: 'land', x1: 0, y1: 0, x2: 1, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#f1e5c1' }), s('stop', { offset: 1, 'stop-color': '#d9c595' })),
    s('radialGradient', { id: 'pinGrad', cx: .38, cy: .35, r: .75 }, s('stop', { offset: 0, 'stop-color': '#fff1b8' }), s('stop', { offset: .55, 'stop-color': '#f0b932' }), s('stop', { offset: 1, 'stop-color': '#b87814' })),
    s('linearGradient', { id: 'landHot', x1: 0, y1: 0, x2: 1, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#fbefc2' }), s('stop', { offset: 1, 'stop-color': '#e6cb7d' })),
    s('filter', { id: 'flagMute', 'color-interpolation-filters': 'sRGB' },
      s('feColorMatrix', { type: 'saturate', values: '0.28' }),
      s('feColorMatrix', { type: 'matrix', values: '.35 .20 .08 0 .04  .12 .22 .30 0 .07  .10 .18 .42 0 .14  0 0 0 1 0' })));
  const ak = ST.find(x => x.id === 'ak');
  if (ak) defs.append(s('clipPath', { id: 'clipAK' }, s('path', { d: ak.d })));
  defs.append(s('linearGradient', { id: 'liveGrad', x1: 0, y1: 0, x2: 1, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#ff4d1a' }), s('stop', { offset: 1, 'stop-color': '#f2a51e' })));
  defs.append(s('clipPath', { id: 'fxpool' }, s('circle', { cx: 0, cy: 6, r: 24 })));
  const flag = s('image', { class: 'usflag', href: 'assets/flags/svg/us.svg', x: -40, y: 20, width: 1055, height: 560, preserveAspectRatio: 'xMidYMid slice', filter: 'url(#flagMute)', 'aria-hidden': 'true' });
  const ocean = s('g', { id: 'ocean' }, s('rect', { x: -4000, y: -3000, width: 9000, height: 7000, fill: 'none' }), flag, s('path', { class: 'grat', d: window.__GRAT }));
  const coast = s('g', {}, ...[[16, .06], [9, .09], [4, .16]].map(([w, o]) => s('path', { class: 'coast', d: all, 'stroke-width': w, 'stroke-opacity': o })),
    ...[[16, .06], [9, .09], [4, .16]].map(([w, o]) => s('path', { class: 'coast icoast', d: allIn, 'stroke-width': w, 'stroke-opacity': o })));
  const states = s('g', { id: 'states' }), leaders = s('g', { id: 'leaders' }), medals = s('g', { id: 'medals' });
  for (const x of ST) {
    const n = (byState.get(x.id) || []).length;
    const p = s('path', { class: 'state ' + (n ? 'has' : 'none') + (x.inset ? ' inset' : ''), d: x.d, 'data-id': x.id, 'aria-hidden': 'true' });
    if (n) {
      p.addEventListener('click', (e) => { if (cur.view === 'overview') { ripple(e); goState(x.id); } else if (x.id !== cur.sid) goState(x.id); else closeCard(); });
      p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') liftState(x.id, true); });
      p.addEventListener('pointermove', (e) => { if (cur.view === 'overview' && e.pointerType === 'mouse') showTip(((STORIES.states && STORIES.states[x.id]) ? STORIES.states[x.id].emoji + ' ' : '') + x.name, e.clientX, e.clientY, true); });
      p.addEventListener('pointerleave', () => { hideTip(); liftState(x.id, false); });
    }
    states.append(p);
    if (x.id === 'ak') {   // falling snow while Alaska is hovered, focused or open
      p.addEventListener('pointerenter', (e) => { if (cur.view === 'overview' && e.pointerType === 'mouse') snow(true); });
      p.addEventListener('pointerleave', () => snow(false));
    }
    if (!n) continue;
    const [mx, my] = x.medal, [lx, ly] = x.label;
    if (Math.hypot(mx - lx, my - ly) > 14) leaders.append(s('line', { class: 'leader', x1: lx, y1: ly, x2: mx, y2: my }));
    const m = s('g', { class: 'state-label medal', role: 'button', tabindex: 0, 'data-id': x.id, 'aria-label': `${x.name}. Press Enter to open this state and see its towns.`, style: `--tx:${mx}px;--ty:${my}px` },
      s('circle', { class: 'hit', r: 36 }), dimText(x.name, { 'text-anchor': 'middle', y: 6 }, 'state-name'), s('circle', { class: 'ring', r: 22, fill: 'none' }));
    const sf = STORIES.states && STORIES.states[x.id];
    if (sf && x.id !== 'pa') m.append(s('text', { class: 'state-emoji', 'text-anchor': 'middle', y: -11, 'aria-hidden': 'true' }, sf.emoji));
    if (x.id === 'ak') {
      m.addEventListener('pointerenter', (e) => { if (cur.view === 'overview' && e.pointerType === 'mouse') snow(true); }); m.addEventListener('pointerleave', () => snow(false));
      m.addEventListener('focus', () => snow(true)); m.addEventListener('blur', () => snow(false));
    }
    const go = () => goState(x.id, { focus: true });
    m.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') liftState(x.id, true); }); m.addEventListener('pointerleave', () => liftState(x.id, false));
    m.addEventListener('focus', () => liftState(x.id, true)); m.addEventListener('blur', () => liftState(x.id, false));
    m.addEventListener('click', (e) => { if (e.detail) ripple(e); go(); });
    m.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    m.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showTip(sf ? sf.emoji + ' ' + x.name : x.name, e.clientX, e.clientY, false, m); });
    m.addEventListener('pointerleave', hideTip); m.addEventListener('focus', () => showTip(x.name, 0, 0, false, m)); m.addEventListener('blur', hideTip);
    medals.append(m);
  }
  svg.replaceChildren(defs, ocean, coast, states, s('path', { id: 'lift', class: 'lift', d: '', 'aria-hidden': 'true' }), (ak ? buildSnow(ak.bbox, matchMedia('(max-width:700px)').matches ? 34 : 120) : null), s('g', { id: 'catalog-art', 'aria-hidden': 'true' }), leaders, overFx(), liveMarks(), medals, s('g', { id: 'clickfx', 'aria-hidden': 'true' }), s('g', { id: 'pins', class: 'pins' }), s('g', { id: 'catalog-pins', class: 'pins' }));
}
/* ---------- round 2: state lift, click ripple, rich pin tooltip ---------- */
function liftState(id, on) {
  const l = $('#lift'); if (!l) return;
  if (!on || cur.view !== 'overview') { l.classList.remove('on'); return; }
  const x = stateById.get(id); if (!x) return;
  l.setAttribute('d', x.d); l.classList.add('on');
}
function ripple(e) {
  const g = $('#clickfx'); if (!g || reduced() || !gsap || !e.clientX) return;
  const m = svg.getScreenCTM(); if (!m) return; const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  const u = vb.w / (stage.clientWidth || 1), c = s('circle', { cx: pt.x, cy: pt.y, r: 4 * u, fill: 'none', stroke: '#ffe9a8', 'stroke-width': 2.2 * u, opacity: .9 });
  g.append(c); gsap.to(c, { attr: { r: 70 * u }, opacity: 0, duration: .75, ease: 'power2.out', onComplete: () => c.remove() });
}
let ptip = null, ptipFor = null;
function oneLine(sum, n = 118) {
  const t = (sum || '').replace(/\s+/g, ' ').trim(); if (t.length <= n) return t;
  const cut = t.slice(0, n), i = Math.max(cut.lastIndexOf('; '), cut.lastIndexOf(', '), cut.lastIndexOf(' '));
  return cut.slice(0, i > 60 ? i : n).replace(/[;,]$/, '') + '…';
}
function showPinTip(slug, el) {
  const t = bySlug.get(slug); if (!t || !el) return;
  if (!ptip) { ptip = h('div', { class: 'pin-tip', id: 'pin-tip', role: 'tooltip', 'aria-hidden': 'true', hidden: true }); stage.append(ptip); }
  const st = storyOf(slug), L = LIVE[slug];
  ptip.replaceChildren(
    h('div', { class: 'pt-h' }, h('span', { class: 'pt-em', text: st.emoji || '📍' }), h('span', { class: 'pt-n' }, h('b', { text: t.name }), h('small', { text: t.state || '' }))),
    h('p', { class: 'pt-s', text: oneLine(t.summary) }),
    h('div', { class: 'pt-f' }, L ? h('span', { class: 'live-pill', text: 'LIVE' }) : h('span', { class: 'soon-pill', text: 'Coming soon' }), h('span', { class: 'pt-tip', text: L ? 'Book out now' + (L.price ? ' · ' + L.price : '') : (st.tip || '') })));
  ptip.hidden = false; ptip.classList.toggle('live', !!L); ptipFor = slug;
  const sr = stage.getBoundingClientRect(), b = (el.querySelector('.core, .lm-core') || el).getBoundingClientRect();
  const px = b.left + b.width / 2 - sr.left, py = b.top + b.height / 2 - sr.top, w = ptip.offsetWidth, hh = ptip.offsetHeight;
  let left = Math.max(leftInset() + 10, Math.min(px - w / 2, sr.width - w - 10)), top = py - hh - 34, below = false;
  if (top < 10) { top = py + 30; below = true; }
  ptip.classList.toggle('below', below); ptip.style.setProperty('--ax', Math.max(18, Math.min(w - 18, px - left)) + 'px');
  ptip.style.left = left + 'px'; ptip.style.top = top + 'px';
  if (!reduced() && gsap) gsap.fromTo(ptip, { opacity: 0, y: below ? -8 : 8, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: .24, ease: 'back.out(1.6)', overwrite: true, transformOrigin: below ? '50% 0%' : '50% 100%' }); else ptip.style.opacity = 1;
  $('#pins').classList.add('has-hover'); const pe = pinEl.get(slug); if (pe) pe.classList.add('is-hover');
}
function hidePinTip() {
  if (ptip && !ptip.hidden) { if (!reduced() && gsap) gsap.to(ptip, { opacity: 0, y: 4, duration: .14, overwrite: true, onComplete: () => { if (ptipFor === null) ptip.hidden = true; } }); else ptip.hidden = true; }
  ptipFor = null; $('#pins')?.classList.remove('has-hover'); pinEl.forEach(e => e.classList.remove('is-hover'));
  if (ptip && (reduced() || !gsap)) ptip.hidden = true;
}

/* ---------- emoji effects: Alaska snow, Centralia flame in the overview ---------- */
let snowT = 0;
function snow(on) {
  const g = $('#snow'); if (!g) return;
  clearTimeout(snowT);
  if (on) { g.classList.add('on'); return; }
  snowT = setTimeout(() => { if (!(cur.view === 'state' && cur.sid === 'ak')) g.classList.remove('on'); }, 260);
}
function liveBadge(y = -42) {   // small animated LIVE badge above a pin
  return s('g', { class: 'live-badge', transform: `translate(0 ${y})`, 'aria-hidden': 'true' },
    s('g', { class: 'lb-in' }, s('rect', { x: -19, y: -9, width: 38, height: 18, rx: 9, fill: 'url(#liveGrad)', stroke: '#fff3c4', 'stroke-width': 1.2 }),
      s('circle', { class: 'ld', cx: -9, cy: 0, r: 2.8, fill: '#fff' }), s('text', { x: 3, y: 4.3, 'text-anchor': 'middle' }, 'LIVE')));
}
function liveMarks() {   // overview: every live book is visible at a glance, with its own click target
  const g = s('g', { id: 'live-marks' });
  for (const slug of Object.keys(LIVE)) {
    const t = bySlug.get(slug); if (!t || t.x == null) continue;
    const m = s('g', { class: 'live-mark', role: 'button', tabindex: 0, 'data-slug': slug, 'aria-label': `${t.name}, ${t.state}. Book out now. Press Enter to open ${t.state}.`, style: `--tx:${t.x}px;--ty:${t.y}px` },
      s('circle', { class: 'hit', r: 22 }), s('circle', { class: 'lm-halo', r: 14 }), s('circle', { class: 'lm-core', r: 6.5 }), liveBadge(-22));
    const go = () => goState(t.sid, { slug, focus: true });
    m.addEventListener('click', (e) => { e.stopPropagation(); go(); });
    m.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    m.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showPinTip(slug, m); });
    m.addEventListener('pointerleave', hidePinTip); m.addEventListener('focus', () => showPinTip(slug, m)); m.addEventListener('blur', hidePinTip);
    g.append(m);
  }
  return g;
}
function overFx() {
  const c = bySlug.get('centralia-pennsylvania'); if (!c || c.x == null) return null;
  return s('g', { id: 'over-fx', 'aria-hidden': 'true' },
    s('g', { class: 'over-flame', style: `--tx:${c.x}px;--ty:${c.y}px` },
      s('circle', { class: 'og', r: 14, fill: 'url(#a-glow)', opacity: .8 }),
      s('text', { class: 'flame-em', 'text-anchor': 'middle', y: 2 }, '\u{1F525}')));
}
function showTip(text, cx, cy, follow, el) {
  const r = stage.getBoundingClientRect(); let x = cx, y = cy;
  if (el) { const b = (el.querySelector('.hit') || el).getBoundingClientRect(); x = b.left + b.width / 2; y = b.top; }
  tip.textContent = text; tip.hidden = false; tip.style.left = (x - r.left) + 'px'; tip.style.top = (y - r.top) + 'px';
  if (follow) { tip.style.top = (y - r.top - 6) + 'px'; }
}
function hideTip() { tip.hidden = true; }

/* ---------- view math ---------- */
function leftInset() { return wide() ? 446 : 0; }
function viewFor(bb, maxScale) {
  const sw = stage.clientWidth, sh = stage.clientHeight, L = leftInset(), pad = Math.min(56, sw * .07);
  const aw = Math.max(sw - L - 2 * pad, 120), ah = Math.max(sh - 2 * pad, 120);
  const sc = Math.min(aw / bb[2], ah / bb[3], maxScale || 14);
  return { x: bb[0] + bb[2] / 2 - (L + (sw - L) / 2) / sc, y: bb[1] + bb[3] / 2 - sh / 2 / sc, w: sw / sc, h: sh / sc };
}
const currentTarget = () => cur.view === 'state' ? viewFor(stateById.get(cur.sid).bbox) : viewFor([0, 0, 975, 610], 3);
function layoutView(instant) { Object.assign(vb, currentTarget()); apply(); if (cur.view === 'state') requestAnimationFrame(placeLabels); else nameLabels(); }
function nameLabels() {   // hide a 3D state name only when it would collide with another at this scale
  if (cur.view !== 'overview') return;
  const sw = stage.clientWidth, sh = stage.clientHeight;
  const taken = [], phone = matchMedia('(max-width:699px)').matches;   // phones: drop a LIVE badge that would sit on another
  [...svg.querySelectorAll('.live-mark')].sort((a, b) => bySlug.get(a.dataset.slug).y - bySlug.get(b.dataset.slug).y).forEach(m => {   // northernmost first, so no dot paints over a kept badge
    const t = bySlug.get(m.dataset.slug), x = (t.x - vb.x) / vb.w * sw, y = (t.y - vb.y) / vb.h * sh - 22;
    const bad = phone && taken.some(q => Math.abs(q[0] - x) < 40 && Math.abs(q[1] - y) < 20);
    m.querySelector('.live-badge').classList.toggle('off', bad); if (!bad) taken.push([x, y]);
  });
  const ms = [...svg.querySelectorAll('.state-label')].map(m => { const x = stateById.get(m.dataset.id); return { m, x, sx: (x.medal[0] - vb.x) / vb.w * sw, sy: (x.medal[1] - vb.y) / vb.h * sh }; });
  const hit = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  const placed = [];
  ms.sort((a, b) => b.x.bbox[2] * b.x.bbox[3] - a.x.bbox[2] * a.x.bbox[3]);
  ms.forEach(o => {
    const w = o.x.name.length * 9.2 + 12, box = [o.sx - w / 2, o.sy - 12, w, 24];
    const tight = (o.x.bbox[2] / vb.w * sw) < w * 0.55;
    const bad = tight && placed.some(q => hit(box, q));
    o.m.classList.toggle('off', bad); if (!bad) placed.push(box);
  });
}

function apply() {
  svg.setAttribute('viewBox', `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`);
  svg.style.setProperty('--u', (vb.w / (stage.clientWidth || 1)).toFixed(5));
}
let zoomTween = null;
const zooming = () => !!(zoomTween && zoomTween.isActive());
function animateTo(t, done) {   // fly the camera: eased pan + zoom with a gentle pull-back on long hops
  if (zoomTween) zoomTween.kill();
  stage.classList.remove('flying');
  if (reduced() || !gsap) { Object.assign(vb, t); apply(); done && done(); return; }
  const cx0 = vb.x + vb.w / 2, cy0 = vb.y + vb.h / 2, cx1 = t.x + t.w / 2, cy1 = t.y + t.h / 2, w0 = vb.w, w1 = t.w, hr = t.h / t.w;
  const dist = Math.hypot(cx1 - cx0, cy1 - cy0) / Math.max(w0, w1), hop = Math.min(.42, .05 + dist * .55);
  const p = { e: 0 }; stage.classList.add('flying');
  zoomTween = gsap.to(p, { e: 1, duration: 1.05 + Math.min(.55, dist * .5), ease: 'power4.inOut',
    onUpdate: () => { const e = p.e, w = Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * e) * (1 + hop * Math.sin(Math.PI * e)); const cx = cx0 + (cx1 - cx0) * e, cy = cy0 + (cy1 - cy0) * e; vb.w = w; vb.h = w * hr; vb.x = cx - w / 2; vb.y = cy - vb.h / 2; apply(); },
    onComplete: () => { stage.classList.remove('flying'); Object.assign(vb, t); apply(); done && done(); } });
}

/* ---------- state view ---------- */

function featureTowns(list) {   // up to 10: real book first (Thurber), then more videos, then A–Z
  return list.slice().sort((a, b) => {
    const ar = isLive(a.slug) ? 0 : (a.slug === 'thurber-texas' || a.placeholder === false ? 1 : 2);
    const br = isLive(b.slug) ? 0 : (b.slug === 'thurber-texas' || b.placeholder === false ? 1 : 2);
    if (ar !== br) return ar - br;
    if ((b.videos || 0) !== (a.videos || 0)) return (b.videos || 0) - (a.videos || 0);
    return a.name.localeCompare(b.name);
  }).slice(0, 10);
}
const isLive = (slug) => !!LIVE[slug];   // a real purchase URL is wired in (data/live.json, built from the book pages)
function storyOf(slug) { return (STORIES.towns && STORIES.towns[slug]) || {}; }
function emojiMark(st) {   // the story emoji beside a pin; its tooltip says why
  if (!st || !st.emoji) return null;
  return s('text', { class: 'nicon nemoji nem-' + (st.rule || 'x'), x: 18, y: -11, 'text-anchor': 'middle', 'aria-hidden': 'true' }, s('title', {}, st.tip || ''), st.emoji);
}
function burnFx(st) {   // Centralia: a big red flame with rising embers, over the existing ember glow
  if (!st || st.effect !== 'minefire') return null;
  const g = s('g', { class: 'burn', 'aria-hidden': 'true' }, s('text', { class: 'burn-flame', 'text-anchor': 'middle', y: -22 }, '\u{1F525}'));
  for (let i = 0; i < 7; i++) g.append(s('circle', { class: 'spark sp' + (i % 4), cx: -16 + i * 5.2, cy: -26, r: 1.3 + (i % 3) * .5 }));
  return g;
}
function iconUse(icon, x, y, size) {
  if (!icon) return null;
  return s('use', { class: 'nicon', href: '#ic-' + icon, x, y, width: size, height: size });
}


/* ---------- catalogue (two companion titles only) ---------- */
const VA_ROUTE = 'M 824 306 C 830 298 830 288 820 286 C 808 282 800 276 792 280 C 778 286 768 292 752 310 C 742 320 736 322 728 320';

function catalogItem(slug) { return byCatalog.get(slug); }
function fieldGuide() { return CATALOG.find(x => x.placement === 'virginia'); }
function journalItem() { return CATALOG.find(x => x.placement === 'compass'); }

function catalogRow(item, opts = {}) {
  const thumb = item.cover ? h('img', { class: 'cat-thumb', src: item.cover, alt: '' }) : null;
  const ico = !thumb && item.icon ? (() => { const w = h('span', { class: 'nicon-wrap', 'aria-hidden': 'true' }); const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 64 64'); sv.classList.add('nicon'); sv.innerHTML = `<use href="#ic-${item.icon}"/>`; w.append(sv); return w; })() : null;
  const a = h('a', { class: 'row catalog-row', href: item.href, target: '_blank', rel: 'noopener noreferrer', 'data-slug': item.slug, 'data-gumroad-ignore': 'true' },
    thumb || ico,
    h('span', { class: 'grow' }, h('b', { text: item.short || item.title }), h('small', { text: opts.sub || item.where })));
  a.addEventListener('click', (e) => { e.preventDefault(); openCard(item.slug, { pin: true, focusLink: true }); });
  a.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') previewFromList(item.slug); });
  a.addEventListener('pointerleave', listLeave);
  a.addEventListener('focus', () => previewFromList(item.slug));
  a.addEventListener('blur', listLeave);
  return h('li', { class: 'catalog-li' }, a);
}

function mountLiveFilter() {   // Show: All towns / Live books only, plus a tiny key
  if ($('#live-filter')) return;
  const nLive = Object.keys(LIVE).length;
  const mk = (label, on) => { const b = h('button', { type: 'button', class: 'lf-btn', 'aria-pressed': String(on === liveOnly) }, label); b.addEventListener('click', () => setLiveOnly(on)); return b; };
  const box = h('div', { class: 'live-filter glass', id: 'live-filter', role: 'group', 'aria-label': 'Show on the map' },
    h('span', { class: 'lf-label', text: 'Show' }), mk('All towns', false), mk([h('span', { class: 'lf-dot', 'aria-hidden': 'true' }), 'Live books only'], true),
    h('p', { class: 'lf-key' }, h('span', { class: 'key-live', text: 'LIVE' }), ' book out now', h('span', { class: 'key-soon', 'aria-hidden': 'true' }), ' coming soon'),
    h('p', { class: 'lf-empty', id: 'lf-empty', hidden: true }));
  const mq = matchMedia('(max-width:699px)');   // phones: the control sits above the map instead of covering it
  const place = () => { if (mq.matches) { if (box.parentElement !== stage.parentElement) stage.before(box); } else if (box.parentElement !== stage) stage.append(box); };
  place(); mq.addEventListener('change', place);
  liveMeta = box; box.dataset.n = String(nLive);
}
let liveMeta = null;
function setLiveOnly(on) {
  liveOnly = on; svg.classList.toggle('live-only', on); stage.classList.toggle('live-only', on); $('#town-list')?.classList.toggle('live-only', on);
  liveMeta?.querySelectorAll('.lf-btn').forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === on)));
  svg.querySelectorAll('.state').forEach(p => p.classList.toggle('nolive', on && !hasLive(p.dataset.id)));
  svg.querySelectorAll('.state-label').forEach(m => m.classList.toggle('nolive', on && !hasLive(m.dataset.id)));
  refreshLiveEmpty();
  say(on ? 'Showing towns with a live book only.' : 'Showing all towns.');
}
const hasLive = (sid) => (byState.get(sid) || []).some(t => isLive(t.slug));
function refreshLiveEmpty() {
  const e = $('#lf-empty'); if (!e) return;
  const none = liveOnly && cur.view === 'state' && !hasLive(cur.sid);
  e.hidden = !none; if (none) e.textContent = `No live book in ${stateById.get(cur.sid).name} yet. Switch to All towns to see what is coming.`;
}
function mountEmojiLegend() {   // small key to the story emoji; each town's tooltip says why it got its one
  const host = $('#v-state') && $('#v-state').parentElement; const L = STORIES.legend || []; if (!host || !L.length || $('#emoji-legend')) return;
  const d = h('details', { class: 'emoji-legend', id: 'emoji-legend' }, h('summary', { text: 'What the little emoji mean' }),
    h('ul', { class: 'em-grid' }, ...L.map(x => h('li', { 'data-rule': x.rule }, h('span', { class: 'em', 'aria-hidden': 'true', text: x.emoji }), h('span', { text: x.label })))),
    h('p', { class: 'hint', text: 'Each town gets one emoji for its main story, taken from the notes on its videos. Hover or tap a pin to read why.' }));
  if (matchMedia('(min-width:1100px)').matches) d.open = true;
  host.append(d);
}
function mountOverviewCatalog() {
  const host = $('#catalog-overview');
  if (!host) return;
  const ul = h('ul', { class: 'towns catalog-list', 'aria-label': 'Companion titles' });
  ul.append(...CATALOG.map(item => catalogRow(item)));
  host.replaceChildren(h('h2', { class: 'cat-head', text: 'From the catalogue' }), ul,
    h('p', { class: 'hint', text: 'Two companion titles sit on this map with the e-books. The field guide lives in Virginia; the journal sits by the compass, for your own forgotten places.' }));
}

function syncCatalog() {
  const art = $('#catalog-art') || (() => { const g = s('g', { id: 'catalog-art', 'aria-hidden': 'true' }); ($('#states') || svg).after(g); return g; })();
  const pins = $('#catalog-pins') || (() => { const g = s('g', { id: 'catalog-pins', class: 'pins' }); ($('#pins') || svg).after(g); return g; })();
  const vaOn = cur.sid === 'va';
  art.replaceChildren();
  pins.replaceChildren();
  pinEl.delete('virginia-field-guide');
  const fg = fieldGuide();
  if (fg && vaOn) {
    const route = s('path', { class: 'va-route' + (cur.view === 'state' ? ' is-loud' : ' is-soft'), d: VA_ROUTE, fill: 'none' });
    art.append(route);
    const label = cur.view === 'state' ? dimText(fg.short || fg.title, { x: 22, y: 6 }, 'town-name') : null;
    const p = s('g', { class: 'pin catalog-pin fx-on fx-guide', role: 'button', tabindex: 0, 'data-slug': fg.slug,
      'aria-label': `${fg.title}. ${fg.where}. ${fg.cta}.`, style: `--tx:${fg.x}px;--ty:${fg.y}px` },
      pinEffect('guide'), s('circle', { class: 'hit', r: 26 }), s('circle', { class: 'halo', r: 16 }), s('circle', { class: 'core', r: 8 }), s('circle', { class: 'ring', r: 19 }),
      iconUse(fg.icon, 8, -28, 18), label);
    p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(closeT); clearTimeout(hoverT); hoverT = setTimeout(() => openCard(fg.slug, {}), 130); } });
    p.addEventListener('pointerleave', () => { clearTimeout(hoverT); scheduleClose(); });
    p.addEventListener('click', (e) => { e.stopPropagation(); if (cur.view === 'overview') goState('va', { slug: fg.slug, focus: true }); else openCard(fg.slug, { pin: true }); });
    p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cur.view === 'overview') goState('va', { slug: fg.slug, focus: true }); else openCard(fg.slug, { pin: true, focusLink: true }); } });
    p.addEventListener('focus', () => { clearTimeout(closeT); if (!pinned) openCard(fg.slug, {}); });
    p.addEventListener('blur', () => setTimeout(() => { if (!card.contains(document.activeElement) && !pinned) scheduleClose(); }, 0));
    pins.append(p); pinEl.set(fg.slug, p);
  }
  mountJournalPin();
}

function mountJournalPin() {
  const item = journalItem(); if (!item) return;
  let btn = $('#journal-pin');
  if (!btn) {
    btn = h('button', { type: 'button', class: 'catalog-float journal-pin', id: 'journal-pin' });
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('viewBox', '0 0 64 64'); sv.setAttribute('aria-hidden', 'true'); sv.classList.add('jp-icon');
    sv.innerHTML = '<use href="#ic-journal"/>';
    btn.append(sv, h('span', { class: 'jp-copy' }, h('b', { text: item.short }), h('small', { text: 'Your own forgotten places' })));
    btn.addEventListener('click', (e) => { e.stopPropagation(); openCard(item.slug, { pin: true, focusLink: true }); });
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(closeT); clearTimeout(hoverT); hoverT = setTimeout(() => openCard(item.slug, {}), 130); } });
    btn.addEventListener('pointerleave', () => { clearTimeout(hoverT); scheduleClose(); });
    stage.append(btn);
  }
  btn.setAttribute('aria-label', `${item.title}. ${item.where}. ${item.cta}.`);
}

function goState(sid, o = {}) {
  const st = stateById.get(sid); if (!st || !byState.has(sid)) return;
  const all = byState.get(sid).slice().sort((a, b) => a.name.localeCompare(b.name));
  const towns = featureTowns(all);
  closeCard(); hideTip();
  cur = { view: 'state', sid }; app.dataset.view = 'state'; svg.classList.add('zoomed'); svg.classList.toggle('hide-insets', !st.inset);
  svg.querySelectorAll('.state').forEach(p => p.classList.toggle('active', p.dataset.id === sid));
  art.setActive(sid); knownLine(sid); snow(sid === 'ak'); if (sid !== 'ak') $('#snow')?.classList.remove('on');
  buildPins(towns); syncCatalog(); refreshLiveEmpty();
  $('#v-overview').hidden = true; $('#v-state').hidden = false;
  $('#state-title').textContent = st.name;
  const extra = all.length - towns.length;
  $('#state-sub').textContent = extra > 0
    ? `Showing ${towns.length} of ${all.length} towns here — the ones with a book, or the most often filmed. Hover or tap a gold pin, or pick a town below.`
    : `${plural(towns.length, 'town')} on this map. Hover or tap a gold pin, or pick a town below.`;
  $('#state-select').value = sid;
  document.querySelectorAll('.more-all').forEach(n => n.remove());
  const ul = $('#town-list');
  const rowFor = (t) => {
    const st = storyOf(t.slug);
    const ico = st.emoji ? h('span', { class: 'row-emoji', 'aria-hidden': 'true', title: st.tip || '', text: st.emoji }) : null;
    const a = h('a', { class: 'row', href: shelfURL(t.slug), 'data-slug': t.slug },
      ico, h('span', { class: 'grow' }, h('b', { text: t.name }), h('small', { text: (st.tip ? st.tip + ' · ' : '') + (isLive(t.slug) ? 'Book out now · open the shelf' : 'Coming soon · open the shelf') })));
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') previewFromList(t.slug); }); a.addEventListener('pointerleave', listLeave);
    a.addEventListener('focus', () => previewFromList(t.slug)); a.addEventListener('blur', listLeave);
    if (isLive(t.slug)) a.prepend(h('span', { class: 'row-live', text: 'LIVE' }));
    return h('li', { class: isLive(t.slug) ? 'is-live-row' : 'soon-row' }, a);
  };
  const catRows = sid === 'va' && fieldGuide() ? [catalogRow(fieldGuide(), { sub: 'Companion title · Virginia' })] : [];
  ul.replaceChildren(...catRows, ...towns.map(rowFor));
  if (extra > 0) {
    const more = h('button', { type: 'button', class: 'btn btn-ghost', text: `See all ${all.length} towns in ${st.name}` });
    more.addEventListener('click', () => { ul.replaceChildren(...catRows, ...all.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(rowFor)); more.remove(); });
    ul.after(more); more.classList.add('more-all');
  } else { document.querySelectorAll('.more-all').forEach(n => n.remove()); }

  setHash(o.slug ? `#${sid}/${o.slug}` : `#${sid}`, o.replace);
  say(`${st.name}. ${plural(towns.length, 'town')}.`);
  animateTo(viewFor(st.bbox), () => { placeLabels(); if (o.slug) openCard(o.slug, { pin: true }); });
  if (o.focus !== false) { $('#state-title').focus({ preventScroll: true }); }
  if (!wide()) stage.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
}
function knownLine(sid) {   // text twin of the little icons on the map
  const k = $('#state-known'), L = art.known(sid); if (!L.length) { k.hidden = true; return; }
  k.replaceChildren(h('b', { text: 'On the map: ' }), L.join('; ') + '.'); k.hidden = false;
}
function goOverview(o = {}) {
  const prev = cur.sid; closeCard();
  cur = { view: 'overview', sid: null }; app.dataset.view = 'overview'; svg.classList.remove('zoomed', 'hide-insets');
  svg.querySelectorAll('.state.active').forEach(p => p.classList.remove('active'));
  art.setActive(null); $('#state-known').hidden = true; $('#snow')?.classList.remove('on');
  $('#pins').replaceChildren(); pinEl.clear(); syncCatalog(); refreshLiveEmpty();
  $('#v-state').hidden = true; $('#v-overview').hidden = false; $('#state-select').value = '';
  document.querySelectorAll('.more-all').forEach(n => n.remove());
  setHash('', o.replace); say('Showing the whole map.');
  animateTo(viewFor([0, 0, 975, 610], 3));
  if (o.focus !== false) { const m = prev && svg.querySelector(`.medal[data-id="${prev}"]`); (m && m.getBoundingClientRect().width ? m : $('#h1')).focus({ preventScroll: true }); }
}
function buildPins(towns) {
  const g = $('#pins'); g.replaceChildren(); pinEl.clear();
  for (const t of towns.slice().sort((a, b) => (isLive(a.slug) ? 1 : 0) - (isLive(b.slug) ? 1 : 0))) {   // live pins last: their badge sits on top
    if (t.x == null) continue;
    const st = storyOf(t.slug);
    const label = dimText(t.name, { x: 22, y: 6 }, 'town-name');
    const live = isLive(t.slug);
    const p = s('g', { class: 'pin' + (live ? ' is-live' : ' is-soon') + (t.prec === 'state-jitter' ? ' approx' : '') + (st.effect && st.effect !== 'none' ? ' fx-on fx-' + st.effect : ''), role: 'button', tabindex: 0, 'data-slug': t.slug,
      'aria-label': `${t.name}, ${t.state}. ${st.tip ? st.tip + '. ' : ''}${live ? 'Book out now.' : 'Coming soon.'} ${'Open the shelf.'}${t.prec === 'state-jitter' ? ' Approximate location.' : ''} Press Enter for details.`, style: `--tx:${t.x}px;--ty:${t.y}px` },
      pinEffect(st.effect), s('circle', { class: 'hit', r: 26 }), s('circle', { class: 'halo', r: 16 }), s('circle', { class: 'core', r: 8 }), s('circle', { class: 'ring', r: 19 }),
      emojiMark(st), burnFx(st), live ? liveBadge() : null, label);
    if (st.sub) p.classList.add('is-sub');
    p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showPinTip(t.slug, p); });
    p.addEventListener('pointerleave', hidePinTip);
    p.addEventListener('click', (e) => { e.stopPropagation(); hidePinTip(); openCard(t.slug, { pin: true }); });
    p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hidePinTip(); openCard(t.slug, { pin: true, focusLink: true }); } });
    p.addEventListener('focus', () => { if (!pinned) showPinTip(t.slug, p); });
    p.addEventListener('blur', () => { hidePinTip(); setTimeout(() => { if (!card.contains(document.activeElement) && !pinned) scheduleClose(); }, 0); });
    g.append(p); pinEl.set(t.slug, p);
  }
  if (!reduced() && gsap) gsap.from('#pins .pin', { opacity: 0, duration: .5, delay: .55, stagger: .03, clearProps: 'opacity' });
}
function placeLabels() {
  if (cur.view !== 'state') return;
  const sw = stage.clientWidth, sh = stage.clientHeight, L = leftInset();
  const pts = [...pinEl].map(([slug, el]) => { const t = bySlug.get(slug) || byCatalog.get(slug); if (!t || t.x == null) return null; return { slug, el, t, sx: (t.x - vb.x) / vb.w * sw, sy: (t.y - vb.y) / vb.h * sh, name: t.name || t.short || t.title }; }).filter(Boolean);
  const boxes = new Map(pts.map(p => [p.slug, isLive(p.slug) ? [p.sx - 22, p.sy - 54, 44, 72] : [p.sx - 18, p.sy - 18, 36, 36]]));   // a live pin also reserves room for its badge
  const hit = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + b[3] > b[1];
  const IW = 20, GAP = 4;
  const placed = [];
  const layers = [[3, 3], [2, 2], [1, 1], [-0.6, -0.7]];
  for (const p of pts.sort((a, b) => (a.name || '').length - (b.name || '').length)) {
    const txg = p.el.querySelector('.dimtext'); if (!txg) continue;
    const tx = txg.querySelector('.face'); txg.classList.remove('off');
    const tw = tx.getComputedTextLength() || (p.name || p.t.name || '').length * 9;
    const w = tw + IW + GAP + 8, hh = 24;
    const cands = [
      { anchor: 'start', fx: 36, fy: 6, ix: 16, iy: -10, box: [p.sx + 14, p.sy - 14, w, hh] },
      { anchor: 'end', fx: -20, fy: 6, ix: -20 - tw - IW - GAP, iy: -10, box: [p.sx - 18 - w, p.sy - 14, w, hh] },
      { anchor: 'start', fx: 8, fy: -28, ix: -12, iy: -44, box: [p.sx - 14, p.sy - 50, w, hh] },
      { anchor: 'start', fx: 8, fy: 32, ix: -12, iy: 16, box: [p.sx - 14, p.sy + 16, w, hh] },
    ];
    let ok = null;
    for (const c of cands) {
      const b = c.box;
      if (b[0] < L + 6 || b[0] + b[2] > sw - 6 || b[1] < 6 || b[1] + b[3] > sh - 6) continue;
      if (placed.some(q => hit(b, q)) || [...boxes].some(([k, q]) => k !== p.slug && hit(b, q))) continue;
      ok = c; break;
    }
    if (!ok) { txg.classList.add('off'); continue; }
    txg.querySelectorAll('text').forEach(n => n.setAttribute('text-anchor', ok.anchor));
    txg.querySelectorAll('text.ex').forEach((n, i) => { n.setAttribute('x', ok.fx + layers[i][0]); n.setAttribute('y', ok.fy + layers[i][1]); });
    tx.setAttribute('x', ok.fx); tx.setAttribute('y', ok.fy);
    const ico = p.el.querySelector('.nicon');
    if (ico) { if (ico.tagName === 'text') { ico.setAttribute('x', ok.ix + 10); ico.setAttribute('y', ok.iy + 17); } else { ico.setAttribute('x', ok.ix); ico.setAttribute('y', ok.iy); } }
    placed.push(ok.box);
  }
}

/* ---------- preview card ---------- */
function openCard(slug, o = {}) {
  const cat = byCatalog.get(slug); if (cat) return openCatalogCard(cat, o);
  const t = bySlug.get(slug); if (!t) return; clearTimeout(closeT);
  if (o.pin) pinned = true;
  const was = openSlug; openSlug = slug;
  pinEl.forEach((el, k) => el.classList.toggle('is-on', k === slug));
  document.querySelectorAll('#town-list .row').forEach(r => r.classList.toggle('hot', r.dataset.slug === slug));
  const approx = t.prec === 'state-jitter' ? h('p', { class: 'approx', text: 'Approximate spot: the source gave only the state, so this pin is placed loosely.' }) : null;
  const close = h('button', { type: 'button', class: 'btn btn-ghost close', 'aria-label': 'Close preview', text: '×' }); close.addEventListener('click', () => closeCard(true));
  const L = LIVE[t.slug];
  const perm = L && L.buy ? permalinkOf(L.buy) : '';
  const link = h('a', { class: 'btn ' + (L ? 'btn-ghost' : 'btn-gold'), href: shelfURL(t.slug) }, 'Open the bookshelf ', h('span', { 'aria-hidden': 'true', text: '→' }));
  const liveLine = L ? h('p', { class: 'live-line' }, h('span', { class: 'live-pill', text: 'LIVE' }), ' Book out now · ' + (L.title || 'E-book') + (L.price ? ' · ' + L.price : '')) : h('p', { class: 'soon-line', text: 'Coming soon · not on sale yet' });
  const buy = L && L.page ? h('a', { class: 'btn btn-gold', href: L.page }, 'See the book ', h('span', { 'aria-hidden': 'true', text: '→' })) : null;
  const deal = perm ? h('p', { class: 'ft-deal-chip', text: DEAL_LINE }) : null;
  const addReader = perm ? h('button', { type: 'button', class: 'btn btn-ghost ft-add', 'data-ft-add': perm, 'data-ft-edition': 'reader', text: `Add Reader’s Edition · ${formatGBP(EDITIONS.reader.pence)}` }) : null;
  const addCollector = perm ? h('button', { type: 'button', class: 'btn btn-gold ft-add', 'data-ft-add': perm, 'data-ft-edition': 'collector', text: `Add Collector’s Edition · ${formatGBP(EDITIONS.collector.pence)}` }) : null;
  card.replaceChildren(...[close, h('h2', { text: t.name }), h('p', { class: 'where', text: t.state || 'State not named' }), (storyOf(t.slug).emoji ? h('p', { class: 'story-line' }, h('span', { class: 'sl-em', 'aria-hidden': 'true', text: storyOf(t.slug).emoji }), ' ' + (storyOf(t.slug).tip || '')) : null),
    liveLine, h('span', { class: 'books' }, h('span', { 'aria-hidden': 'true', text: '▤' }), L ? plural(t.books, 'e-book') : bookLine(t)), h('p', { class: 'sum', text: t.summary || '' }), approx, deal, addReader, addCollector, buy, buy ? ' ' : null, link].filter(Boolean));
  if (perm) syncAddButtons();
  card.setAttribute('aria-label', `${t.name}, ${t.state}: preview`);
  hidePinTip(); if (gsap) gsap.killTweensOf(card); if (card.hidden) card.dataset.fresh = '1'; card.hidden = false; positionCard(); cardIn(slug, was);
  if (o.focusLink) { lastFocus = pinEl.get(slug); link.focus(); }
  if (o.pin && matchMedia('(max-width:699px)').matches) setTimeout(() => {   // phones: bring the tapped pin above the bottom sheet, once the zoom has settled
    const el = pinEl.get(slug); if (openSlug !== slug || !el) return;
    const b = (el.querySelector('.core') || el).getBoundingClientRect(), room = innerHeight - card.offsetHeight - 10;
    if (b.top < 20 || b.bottom > room - 20) scrollBy({ top: b.top - room / 2, behavior: reduced() ? 'auto' : 'smooth' });
  }, 900);
  if (o.pin) say(`${t.name}, ${t.state}. ${bookLine(t)}. Visit the shelf link is available.`);
}

function cardIn(slug, was) {   // animated open: the card grows out of its pin, content follows in a quick cascade
  if (reduced() || !gsap) return;
  const el = pinEl.get(slug), cr = card.getBoundingClientRect(); let org = '50% 100%';
  if (el && cardFloats()) { const b = (el.querySelector('.core') || el).getBoundingClientRect(); org = `${Math.round(b.left + b.width / 2 - cr.left)}px ${Math.round(b.top + b.height / 2 - cr.top)}px`; }
  if (was !== slug || card.dataset.fresh === '1') gsap.fromTo(card, { opacity: 0, y: 14, scale: .9, transformOrigin: org }, { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(1.5)', clearProps: 'transform,opacity', overwrite: true });
  if (card.dataset.fresh === '1' || was !== slug) gsap.from(card.children, { opacity: 0, y: 10, duration: .32, stagger: .045, delay: .1, ease: 'power2.out', clearProps: 'opacity,transform' });
  delete card.dataset.fresh;
}
function openCatalogCard(item, o = {}) {
  clearTimeout(closeT);
  if (o.pin) pinned = true;
  const was = openSlug; openSlug = item.slug;
  pinEl.forEach((el, k) => el.classList.toggle('is-on', k === item.slug));
  document.querySelectorAll('#town-list .row, #catalog-overview .row').forEach(r => r.classList.toggle('hot', r.dataset.slug === item.slug));
  const jp = $('#journal-pin'); if (jp) jp.classList.toggle('is-on', item.slug === 'memory-lane-journal');
  const close = h('button', { type: 'button', class: 'btn btn-ghost close', 'aria-label': 'Close preview', text: '×' }); close.addEventListener('click', () => closeCard(true));
  const cover = item.cover ? h('img', { class: 'cat-cover', src: item.cover, alt: '' }) : null;
  const link = h('a', { class: 'btn btn-gold', href: item.href, target: '_blank', rel: 'noopener noreferrer', 'data-gumroad-ignore': 'true' }, item.cta + ' ', h('span', { 'aria-hidden': 'true', text: '↗' }));
  card.replaceChildren(...[close, cover, h('h2', { text: item.title }), item.subtitle ? h('p', { class: 'where', text: item.subtitle }) : null, h('p', { class: 'where', text: item.where }), h('p', { class: 'sum', text: item.blurb }), link].filter(Boolean));
  card.setAttribute('aria-label', `${item.title}: preview`);
  hidePinTip(); if (gsap) gsap.killTweensOf(card); if (card.hidden) card.dataset.fresh = '1'; card.hidden = false; positionCard(); cardIn(item.slug, was);
  if (o.focusLink) { lastFocus = pinEl.get(item.slug) || $('#journal-pin'); link.focus(); }
  if (o.pin) say(`${item.title}. ${item.where}.`);
}
function positionCard() {
  const t = bySlug.get(openSlug) || byCatalog.get(openSlug), el = pinEl.get(openSlug) || (openSlug === 'memory-lane-journal' ? $('#journal-pin') : null);
  if (!cardFloats()) { card.style.left = card.style.top = ''; return; }
  const sr = stage.getBoundingClientRect(); let px = sr.width / 2, py = sr.height / 2;
  if (el) { const b = (el.querySelector && el.querySelector('.core')) ? el.querySelector('.core').getBoundingClientRect() : el.getBoundingClientRect(); px = b.left + b.width / 2 - sr.left; py = b.top + b.height / 2 - sr.top; }
  const cw = card.offsetWidth || 390, ch = card.offsetHeight || 300, minL = leftInset() + 8;
  let left = px + 30; if (left + cw > sr.width - 12) left = px - 30 - cw; left = Math.max(minL, Math.min(left, sr.width - cw - 12));
  const top = Math.max(12, Math.min(py - ch / 2, sr.height - ch - 12));
  card.style.left = left + 'px'; card.style.top = top + 'px';
}
function scheduleClose() { clearTimeout(closeT); closeT = setTimeout(() => { if (!pinned && !card.matches(':hover') && !card.contains(document.activeElement)) closeCard(); }, 420); }
function closeCard(returnFocus) {
  clearTimeout(hoverT); clearTimeout(closeT);
  const had = openSlug; openSlug = null; pinned = false;
  if (!card.hidden && !reduced() && gsap) { gsap.killTweensOf(card); gsap.to(card, { opacity: 0, y: 12, scale: .94, duration: .22, ease: 'power2.in', onComplete: () => { if (!openSlug) { card.hidden = true; } gsap.set(card, { clearProps: 'transform,opacity' }); } }); } else card.hidden = true;
  pinEl.forEach(el => el.classList.remove('is-on')); document.querySelectorAll('#town-list .row.hot, #catalog-overview .row.hot').forEach(r => r.classList.remove('hot'));
  const jp = $('#journal-pin'); if (jp) jp.classList.remove('is-on');
  if (returnFocus && had && pinEl.get(had)) pinEl.get(had).focus({ preventScroll: true });
}
card.addEventListener('pointerenter', () => clearTimeout(closeT)); card.addEventListener('pointerleave', () => { if (!pinned) scheduleClose(); });
card.addEventListener('focusout', (e) => { if (!pinned && !card.contains(e.relatedTarget)) scheduleClose(); });
function previewFromList(slug) { clearTimeout(closeT); if (!pinned) openCard(slug, {}); }
function listLeave() { if (!pinned) scheduleClose(); }
svg.addEventListener('click', (e) => { if (!e.target.closest('.pin') && openSlug) closeCard(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (openSlug) { e.preventDefault(); closeCard(card.contains(document.activeElement)); }
  else if (cur.view === 'state' && !document.body.classList.contains('is-list')) { e.preventDefault(); goOverview(); }
});

/* ---------- search, select, list ---------- */
const norm = (x) => (x || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
function find(q, limit = 8) {
  q = norm(q); if (q.length < 2) return { states: [], towns: [], catalog: [], total: 0 };
  const sts = ST.filter(x => byState.has(x.id) && norm(x.name).includes(q)).sort((a, b) => (norm(a.name).startsWith(q) ? 0 : 1) - (norm(b.name).startsWith(q) ? 0 : 1));
  const sc = (t) => norm(t.name).startsWith(q) ? 0 : norm(t.name).includes(q) ? 1 : norm(t.state).includes(q) ? 2 : norm(t.region).includes(q) ? 3 : 9;
  const all = TW.map(t => [sc(t), t]).filter(a => a[0] < 9).sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name)).map(a => a[1]);
  const cc = (item) => {
    const blob = norm([item.title, item.short, item.subtitle, item.where, item.blurb].filter(Boolean).join(' '));
    if (norm(item.short).startsWith(q) || norm(item.title).startsWith(q)) return 0;
    return blob.includes(q) ? 1 : 9;
  };
  const cats = CATALOG.map(item => [cc(item), item]).filter(a => a[0] < 9).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  return { states: sts.slice(0, 3), towns: all.slice(0, limit), catalog: cats, total: all.length, all };
}
function renderResults() {
  const q = $('#q').value, ul = $('#results'); $('#q-clear').hidden = !q;
  if (norm(q).length < 2) { ul.replaceChildren(); $('#q-help').textContent = 'Type at least two letters. Results appear below.'; return; }
  const r = find(q), items = [];
  for (const x of r.states) {
    const b = h('button', { type: 'button', class: 'row', style: 'grid-column:1/-1;text-align:left;font:inherit;cursor:pointer' }, h('b', { text: `${x.name}` }), h('small', { text: `State · ${plural((byState.get(x.id) || []).length, 'town')} · zoom in on the map` }));
    b.addEventListener('click', () => { closeCard(); goState(x.id, { focus: true }); }); items.push(h('li', {}, b));
  }
  for (const item of (r.catalog || [])) {
    const a = h('a', { class: 'row catalog-row', href: item.href, target: '_blank', rel: 'noopener noreferrer', 'data-gumroad-ignore': 'true' }, h('b', { text: item.short || item.title }), h('small', { text: item.where }));
    a.addEventListener('click', (e) => { e.preventDefault(); if (item.sid) goState(item.sid, { slug: item.slug, focus: false }); else openCard(item.slug, { pin: true }); });
    items.push(h('li', {}, a));
  }
  for (const t of r.towns) {
    const a = h('a', { class: 'row', href: shelfURL(t.slug) }, h('b', { text: t.name }), h('small', { text: `${t.state || 'State not named'} · ${bookLine(t)}` }));
    const m = h('button', { type: 'button', class: 'btn btn-ghost mini', 'aria-label': `Show ${t.name} on the map`, text: 'On map' }); if (t.x == null) m.disabled = true;
    m.addEventListener('click', () => { if (t.x != null) { goState(t.sid, { slug: t.slug, focus: false }); } });
    items.push(h('li', {}, a, m));
  }
  if (r.total > r.towns.length) { const b = h('button', { type: 'button', class: 'btn btn-ghost btn-wide', text: `Show all ${r.total} matches in the list` }); b.addEventListener('click', () => showList(true, q)); items.push(h('li', { style: 'grid-column:1/-1' }, b)); }
  if (!items.length) items.push(h('li', { class: 'res-empty', text: 'No town or state matches that. Try fewer letters, or use the state list.' }));
  ul.replaceChildren(...items);
  $('#q-help').textContent = r.total ? `${plural(r.total, 'town')} found.` : 'Nothing found.';
}
function buildSelect() {
  const sel = $('#state-select'); sel.append(h('option', { value: '', text: 'Choose a state…' }));
  for (const x of ST.filter(x => byState.has(x.id))) sel.append(h('option', { value: x.id, text: `${x.name} (${byState.get(x.id).length})` }));
  sel.addEventListener('change', () => { if (sel.value) goState(sel.value, { focus: true }); else if (cur.view === 'state') goOverview(); });
}
let listBuilt = false;
function buildList() {
  if (listBuilt) return; listBuilt = true; const body = $('#list-body'); const groups = new Map();
  for (const t of TW) { const k = t.sid || '_none'; (groups.get(k) || groups.set(k, []).get(k)).push(t); }
  const order = [...groups.keys()].sort((a, b) => (a === '_none') - (b === '_none') || (stateById.get(a)?.name || '').localeCompare(stateById.get(b)?.name || ''));
  for (const k of order) {
    const ts = groups.get(k).sort((a, b) => a.name.localeCompare(b.name)), name = k === '_none' ? 'State not named' : stateById.get(k).name;
    body.append(h('section', { class: 'lstate', 'data-name': norm(name) }, h('h3', {}, name, h('span', { text: plural(ts.length, 'town') })),
      h('ul', { class: 'lgrid' }, ts.map(t => h('li', { 'data-k': norm(`${t.name} ${t.state} ${t.region}`) }, h('a', { class: 'row', href: shelfURL(t.slug) }, h('b', { text: t.name }), h('small', { text: t.prec === 'none' ? 'State not named in the video · not on the map' : bookLine(t) })))))));
  }
}
function filterList() {
  const q = norm($('#lf').value); let n = 0;
  document.querySelectorAll('#list-body .lstate').forEach(sec => {
    let any = false; sec.querySelectorAll('li').forEach(li => { const m = !q || li.dataset.k.includes(q) || sec.dataset.name.includes(q); li.hidden = !m; if (m) { any = true; n++; } }); sec.hidden = !any;
  });
  $('#lf-status').textContent = q ? `${plural(n, 'town')} shown.` : `${TW.length} towns shown.`;
}
function showList(push = true, filter) {
  buildList(); closeCard(); document.body.classList.add('is-list'); $('#list').hidden = false;
  $('#lf').value = filter || ''; filterList(); if (push) setHash('#list'); $('#list-h').focus({ preventScroll: true }); scrollTo(0, 0); say('Showing the list of every town, by state.');
}
function hideList(push = true) { document.body.classList.remove('is-list'); $('#list').hidden = true; if (push) { cur.view === 'state' ? setHash(`#${cur.sid}`) : setHash(''); } requestAnimationFrame(() => { layoutView(true); ($('#show-list')).focus({ preventScroll: true }); }); }

/* ---------- routing ---------- */
let quiet = false;
function setHash(hh, replace) { const url = hh || location.pathname + location.search; if ((location.hash || '') === (hh || '') && !replace) return; quiet = true; (replace ? history.replaceState : history.pushState).call(history, null, '', url); quiet = false; }
function route(animate) {
  const hh = decodeURIComponent(location.hash.slice(1)); const [a, b] = hh.split('/');
  if (a === 'list') { showList(false); return; }
  if (document.body.classList.contains('is-list')) { document.body.classList.remove('is-list'); $('#list').hidden = true; }
  if (a === 'journal' || a === 'memory-lane-journal') { if (cur.view === 'state') goOverview({ focus: false, replace: true }); openCard('memory-lane-journal', { pin: true }); return; }
  if (a && stateById.has(a) && byState.has(a) && (!b || SLUG.test(b))) goState(a, { slug: b && (bySlug.has(b) || byCatalog.has(b)) ? b : null, focus: false, replace: true });
  else if (cur.view === 'state') goOverview({ focus: false, replace: true });
}
function say(t) { live.textContent = ''; setTimeout(() => (live.textContent = t), 30); }

/* ---------- wiring ---------- */
function wireUI() {
  $('#back-all').addEventListener('click', () => goOverview());
  $('#show-list').addEventListener('click', () => showList(true));
  $('#skip-link').addEventListener('click', (e) => { e.preventDefault(); showList(true); });
  $('#back-map').addEventListener('click', () => hideList(true));
  $('#lf').addEventListener('input', filterList);
  const q = $('#q'); q.addEventListener('input', renderResults);
  $('#search-form').addEventListener('reset', () => setTimeout(renderResults, 0));
  $('#search-form').addEventListener('submit', (e) => { e.preventDefault(); const f = $('#results .row'); if (f) f.click ? f.click() : null; if (f && f.href) location.href = f.href; });
  q.addEventListener('keydown', (e) => { if (e.key === 'Escape' && q.value) { e.stopPropagation(); q.value = ''; renderResults(); } });
  document.addEventListener('visibilitychange', () => {});
}
boot();
