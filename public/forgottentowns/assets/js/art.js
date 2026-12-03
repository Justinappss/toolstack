// Map Room v2 art layer: sailing ships on the open water + little 3D-style flag and town-theme icons on each state.
// Loaded by map.js. Everything here is decoration: aria-hidden, no focus stops. The state panel carries the same facts as text.
// Motion policy: nothing animates under prefers-reduced-motion; phones run few animations (3 ships, flags only in the zoomed state).
import { s, reduced, plural } from './common.js';
import { defsMarkup } from './art-svg.js';

const tierNow = () => (innerWidth < 700 ? 1 : innerWidth < 1100 ? 2 : 3);
const SHIP_PX = { 1: 0.34, 2: 0.44, 3: 0.5 };          // sprite px per box unit (box is 120 wide): 41 / 53 / 60 px
const ICON_BASE = 24 / 64;                                // overview: 24px icons (about 70px when a state is zoomed)
const rnd = (a) => { let t = (a += 0x6D2B79F5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hashStr = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

export async function initArt({ svg, stage, gsap, getJSON, stateById, byState, api }) {
  let data;
  try { data = await getJSON('data/art.json'); } catch (e) { return stub(); }
  const defs = s('defs', { id: 'art-defs' }); defs.innerHTML = defsMarkup(); svg.prepend(defs);
  const shipsG = s('g', { id: 'ships', 'aria-hidden': 'true' }), iconsG = s('g', { id: 'art-icons', 'aria-hidden': 'true' });
  svg.querySelector('#states').before(shipsG);
  svg.querySelector('#leaders').before(iconsG);

  /* ---------- icons ---------- */
  const flagSet = new Map(), known = new Map(); let sizes = {};
  try { sizes = await getJSON('assets/flags/sizes.json'); } catch (e) {}
  const clothPath = (W, H, a1, a2) => { const x = 16.6, y = 9; return `M${x} ${y}C${x + W / 3} ${y - a1} ${x + 2 * W / 3} ${y + a1} ${x + W} ${y + a2}L${x + W} ${y + H + a2}C${x + 2 * W / 3} ${y + H + a1} ${x + W / 3} ${y + H - a1} ${x} ${y + H}Z`; };
  function flagArt(sid, st) {
    const [fw, fh] = sizes[sid] || [180, 120], W = Math.max(24, Math.min(46, 28 * fw / fh)), H = 28, id = 'cl-' + sid, ph = (rnd(hashStr(sid)) * 2.4).toFixed(2);
    const A = clothPath(W, H, 2.6, 1.3), B = clothPath(W, H, -2.6, -1.3);
    const g = s('g', { class: 'ib' });
    g.innerHTML = `<g transform="translate(-32 -32)"><ellipse cx="22" cy="58" rx="19" ry="3.6" fill="url(#a-sh)"/>
      <rect x="13" y="7" width="3.6" height="51" rx="1.6" fill="url(#a-brass)"/><rect x="13" y="7" width="1.2" height="51" fill="#fff" opacity=".55"/>
      <clipPath id="${id}"><path d="${A}">${reduced() ? '' : `<animate attributeName="d" dur="2.6s" begin="-${ph}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${A};${B};${A}"/>`}</path></clipPath>
      <g clip-path="url(#${id})"><rect x="16.6" y="6" width="${W}" height="${H + 6}" fill="#e9dcb6"/><image class="fimg" x="16.6" y="9" width="${W}" height="${H}" preserveAspectRatio="none"/>
      <rect x="14" y="5" width="${W + 8}" height="${H + 8}" fill="url(#a-fold)">${reduced() ? '' : `<animate attributeName="x" dur="2.6s" begin="-${ph}s" repeatCount="indefinite" values="14;19;14"/>`}</rect><rect x="16.6" y="5" width="2.4" height="${H + 10}" fill="#000" opacity=".28"/></g>
      <circle cx="14.8" cy="6" r="3.1" fill="url(#a-brass)"/><circle cx="13.9" cy="5" r="1" fill="#fff" opacity=".85"/></g>`;
    return g;
  }
  const tipFor = { flag: (st) => `Flag of ${st.name}` };
  for (const [sid, d] of Object.entries(data.icons)) {
    const st = stateById.get(sid); if (!st) continue;
    const set = s('g', { class: 'ico-set', 'data-id': sid });
    const mk = (slot, kind, inner, label, extra = '') => {
      const g = s('g', { class: `ico ${kind}${slot.ov ? ' ov' : ''}${slot.zoom_clear ? ' zc' : ''}`, 'data-ic': kind, style: `--tx:${slot.x}px;--ty:${slot.y}px;--s:${ICON_BASE}` }, inner);
      g.append(s('circle', { class: 'ihit', r: 30, fill: 'transparent' })); g.__tip = label; g.__sid = sid; set.append(g); return g;
    };
    const fl = mk(d.flag, 'flag', flagArt(sid, st), `Flag of ${st.name}`); flagSet.set(sid, fl);
    const lines = [`Flag of ${st.name}`];
    for (const it of d.items) {
      const inner = s('g', { class: 'ib' }); inner.innerHTML = `<use href="#ic-${it.icon}" x="-32" y="-32" width="64" height="64"/>`;
      const total = (byState.get(sid) || []).length, why = `${it.n} of ${total} ${total === 1 ? 'town' : 'towns'} in ${st.name} ${it.n === 1 ? 'is' : 'are'} tagged ${it.noun}`;
      mk(it, it.icon, inner, `${it.label} · ${why}`); lines.push(`${it.label} (${why})`);
    }
    known.set(sid, lines);
    set.addEventListener('pointerenter', (e) => { if (api.view() === 'state' && e.pointerType === 'mouse') { const t = e.target.closest('.ico'); if (t) tipAt(t); } });
    set.addEventListener('pointerleave', () => api.hideTip());
    set.addEventListener('click', (e) => {
      const t = e.target.closest('.ico'); if (!t) return;
      if (api.view() === 'overview') { api.goState(t.__sid); return; }
      tipAt(t); spin(t); clearTimeout(tipT); tipT = setTimeout(api.hideTip, 3200);
    });
    set.addEventListener('pointerover', (e) => { const t = e.target.closest('.ico'); if (t && api.view() === 'state' && e.pointerType === 'mouse') { tipAt(t); if (t !== lastHover) { lastHover = t; spin(t); } } });
    set.addEventListener('pointerout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.ico')) lastHover = null; });
    iconsG.append(set);
  }
  let tipT = 0, lastHover = null;
  function tipAt(t) { const r = (t.querySelector('.ib') || t).getBoundingClientRect(); api.showTip(t.__tip, r.left + r.width / 2, r.top + 2, false); }
  function spin(t) { if (reduced()) return; const ib = t.querySelector('.ib'); ib.classList.remove('spin'); void ib.getBoundingClientRect(); ib.classList.add('spin'); ib.addEventListener('animationend', () => ib.classList.remove('spin'), { once: true }); }
  const loadFlag = (sid) => { const fl = flagSet.get(sid); if (!fl) return; const im = fl.querySelector('.fimg'); if (im && !im.getAttribute('href')) im.setAttribute('href', `assets/flags/${sid}.webp`); };
  const preload = () => { if (innerWidth >= 700) for (const [sid, d] of Object.entries(data.icons)) if (d.flag.ov) loadFlag(sid); };
  preload();

  /* ---------- hover reveal: states too crowded for icons in the overview pop their icons up over the medallion ---------- */
  const popG = s('g', { id: 'art-pop', 'aria-hidden': 'true' }); svg.querySelector('#medals').after(popG);
  let popped = null; const LOCAL = ICON_BASE;   // px per local icon unit at k=1
  function unpop() {
    if (!popped) return;
    popped.querySelectorAll('.ico.pop').forEach(e => { e.classList.remove('pop'); e.style.setProperty('--tx', e.__orig[0]); e.style.setProperty('--ty', e.__orig[1]); });
    iconsG.append(popped); popped = null;
  }
  function pop(sid) {
    if (api.view() !== 'overview' || innerWidth < 700) return;
    const set = iconsG.querySelector(`.ico-set[data-id="${sid}"]`), st = stateById.get(sid); if (!set || !st) return;
    if (popped === set) return; unpop();
    const hid = [...set.querySelectorAll('.ico')].filter(e => !e.classList.contains('ov')); if (!hid.length) return;
    // choose the open side of the medallion: the direction (8 candidates, 56px out) farthest from every other medallion
    const u = parseFloat(svg.style.getPropertyValue('--u')) || 1, others = [...stateById.values()].filter(o => o.id !== sid && byState.has(o.id));
    let best = [0, 1, -1];
    for (let a = 0; a < 5; a++) { const dx = Math.cos(a * Math.PI / 4), dy = Math.sin(a * Math.PI / 4), cx = st.medal[0] + dx * 56 * u, cy = st.medal[1] + dy * 56 * u;
      const d = Math.min(...others.map(o => Math.hypot(o.medal[0] - cx, o.medal[1] - cy) / u)); if (d > best[2]) best = [dx, dy, d, a]; }
    hid.forEach((e, i) => { e.__orig = [e.style.getPropertyValue('--tx'), e.style.getPropertyValue('--ty')];
      const along = (i - (hid.length - 1) / 2) * 28, horiz = Math.abs(best[0]) < .5;   // fan the icons out sideways when the open side is above/below
      e.style.setProperty('--tx', (st.medal[0] + best[0] * 56 * u + (horiz ? along * u : 0)) + 'px'); e.style.setProperty('--ty', (st.medal[1] + best[1] * 56 * u + (horiz ? 0 : along * u)) + 'px'); e.classList.add('pop'); });
    popG.append(set); popped = set;
  }
  svg.querySelectorAll('.state.has, .medal').forEach(el => { const sid = el.dataset.id;
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pop(sid); }); el.addEventListener('pointerleave', unpop);
    el.addEventListener('focus', () => pop(sid)); el.addEventListener('blur', unpop); });

  /* ---------- ships ---------- */
  const SHIP_NS = 'sh-';
  const wake = `<g class="wake" fill="none" stroke="#f1e5c1" stroke-linecap="round"><path class="w1" d="M-56 1Q-84 -3 -116 5" stroke-width="1.4" opacity=".6"/><path class="w2" d="M-56 3Q-88 7 -120 0" stroke-width="1.2" opacity=".5"/><ellipse cx="-70" cy="1.5" rx="8" ry="1.5" stroke-width=".8" opacity=".55"/><ellipse cx="-96" cy="2.5" rx="11" ry="1.8" stroke-width=".8" opacity=".4"/></g>`;
  const lap = `<path class="lap" d="M-58 2q4 -3.2 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0" fill="none" stroke="#f1e5c1" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`;
  const SHIPS = data.ships.map((sp, i) => {
    const el = s('g', { class: `ship t${sp.tier} ${sp.type}`, 'data-id': sp.id });
    const dir = sp.x1 >= sp.x0 ? 1 : -1, tilt = Math.max(-28, Math.min(28, Math.atan2(sp.y1 - sp.y0, Math.abs(sp.x1 - sp.x0) || 1) * 180 / Math.PI)) * dir * .8;   // bow points the way she is heading
    const face = s('g', { class: 'face', transform: `rotate(${tilt.toFixed(1)}) scale(${dir} 1)` });
    face.innerHTML = `<g class="bob" style="--bd:${(2.8 + rnd(i * 7 + 3) * 1.6).toFixed(2)}s;--bl:-${(rnd(i + 11) * 3).toFixed(2)}s">${wake}<use href="#${SHIP_NS}${sp.type}" x="-60" y="-76" width="120" height="100"/>${lap}<ellipse class="ring" cx="0" cy="2" rx="30" ry="5" fill="none" stroke="#f0c85a" stroke-width="1.6"/></g><ellipse class="hit" cx="0" cy="-26" rx="42" ry="36" fill="transparent"/>`;
    el.append(face);
    el.style.setProperty('--ss', String(sp.scale)); el.__sp = sp; el.__p = 0;
    shipsG.append(el); return el;
  });
  let tweens = [], running = false;
  const SHIPS_ON = () => SHIPS.filter(e => e.__sp.tier <= tierNow());
  function place(el, p) {
    const sp = el.__sp, x = sp.x0 + (sp.x1 - sp.x0) * p, y = sp.y0 + (sp.y1 - sp.y0) * p;
    el.style.setProperty('--sx', x.toFixed(2) + 'px'); el.style.setProperty('--sy', y.toFixed(2) + 'px');
    el.style.opacity = String(Math.max(0, Math.min(1, Math.min(p / .07, (1 - p) / .07))));
    el.__p = p;
  }
  function sizeShips() { const px = SHIP_PX[tierNow()]; svg.style.setProperty('--sp', String(px)); for (const e of SHIPS) e.style.display = e.__sp.tier <= tierNow() ? '' : 'none'; }
  function startShips() {
    stopShips(); sizeShips();
    const list = SHIPS_ON();
    for (const [i, el] of list.entries()) {
      const phase = (0.12 + i * 0.331) % 1;
      if (reduced() || !gsap) { place(el, 0.2 + ((i * 0.23) % 0.5)); el.style.opacity = '1'; continue; }
      const proxy = { p: phase };
      const tw = gsap.to(proxy, { p: phase + 1, duration: el.__sp.dur, ease: 'none', repeat: -1, onUpdate: () => place(el, proxy.p % 1) });
      place(el, phase); tweens.push(tw); el.__tw = tw;
    }
    running = true; window.__shipsRunning = !reduced() && !!gsap;
  }
  function stopShips() { for (const t of tweens) t.kill(); tweens = []; running = false; window.__shipsRunning = false; }
  const pauseShips = (on) => { for (const t of tweens) on ? t.pause() : t.resume(); window.__shipsRunning = !on && !reduced() && tweens.length > 0; };
  // hover / tap on a ship: it eases to a stop, salutes, and a small tooltip says what it is
  let shipT = 0;
  for (const el of SHIPS) {
    const sp = el.__sp;
    const show = (e) => {
      if (api.view() !== 'overview') return;
      const r = el.querySelector('.hit').getBoundingClientRect();
      api.showTip(`${sp.name} · ${sp.basin} · just for decoration`, e && e.clientX ? e.clientX : r.left + r.width / 2, r.top + r.height * .25, false);
      if (!reduced()) { el.classList.remove('salute'); void el.getBoundingClientRect(); el.classList.add('salute'); if (el.__tw) gsap.to(el.__tw, { timeScale: 0, duration: .5, overwrite: true }); }
    };
    const leave = () => { api.hideTip(); if (el.__tw && !reduced()) gsap.to(el.__tw, { timeScale: 1, duration: 1.2, overwrite: true }); };
    el.addEventListener('pointerenter', show); el.addEventListener('pointerleave', leave);
    el.addEventListener('click', (e) => { show(e); clearTimeout(shipT); shipT = setTimeout(leave, 2800); });
    el.addEventListener('animationend', (e) => { if (e.animationName === 'salute') el.classList.remove('salute'); });
  }

  /* ---------- view / motion sync ---------- */
  function sync() {
    const motion = !reduced() && (tierNow() === 3 || api.view() === 'state');
    try { motion ? svg.unpauseAnimations() : svg.pauseAnimations(); } catch (e) {}
    svg.classList.toggle('calm', reduced()); svg.dataset.tier = String(tierNow());
  }
  function setActive(sid) {
    unpop();
    iconsG.querySelectorAll('.ico-set').forEach(g => g.classList.toggle('active', g.dataset.id === sid));
    if (sid) loadFlag(sid);
    pauseShips(!!sid); sync();
  }
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { startShips(); sync(); });
  let rw = innerWidth; addEventListener('resize', () => { if (tierNow() !== (rw < 700 ? 1 : rw < 1100 ? 2 : 3)) { rw = innerWidth; startShips(); preload(); sync(); } else rw = innerWidth; });
  startShips(); sync();
  window.__art = { ships: SHIPS, tier: tierNow, data };
  return {
    setActive,
    known: (sid) => known.get(sid) || [],
    sync,
  };
}
const stub = () => ({ setActive() {}, known: () => [], sync() {} });
