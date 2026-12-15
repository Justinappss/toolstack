// Forgotten Towns · town shelf. Reads ?town=<slug>, fetches data/towns/<slug>/{town.json,books.json}. Buy button only where a live Gumroad listing exists.
import { getJSON, h, s, reduced, plural, SLUG } from './common.js';
import { aboutFooter } from './about.js';
const $ = (q) => document.querySelector(q);
const slug = new URLSearchParams(location.search).get('town') || '';
const PAL = { crimson: ['#7a2a1c', '#3a120b'], amber: ['#8a5a22', '#3f2610'], gold: ['#4d4a2a', '#23220f'], burgundy: ['#5a2430', '#26101a'], navy: ['#21468c', '#0a1a3d'] };
const hash = (str) => { let x = 2166136261; for (const c of str) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
const say = (t) => { const l = $('#live'); l.textContent = ''; setTimeout(() => (l.textContent = t), 30); };
const wrap = (t, n) => { const out = []; let line = ''; for (const w of t.split(/\s+/)) { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out; };

/* ---------- covers (original SVG art) ---------- */
function coverSVG(b, w = 300) {
  const pal = PAL[b.cover?.palette] || PAL.burgundy, id = 'c' + hash(b.id);
  if (b.cover?.image) { const sv = s('svg', { viewBox: '0 0 300 480', width: w, role: 'img', 'aria-label': `Cover of ${b.title}` }); sv.append(s('image', { href: b.cover.image, x: 0, y: 0, width: 300, height: 480, preserveAspectRatio: 'xMidYMid slice' }), s('rect', { x: .5, y: .5, width: 299, height: 479, fill: 'none', stroke: 'rgba(224,192,106,.5)' })); return sv; }
  const g = (t) => s('linearGradient', { id: id + t, x1: 0, y1: 0, x2: 1, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#8f6c22' }), s('stop', { offset: .35, 'stop-color': '#fbe9a8' }), s('stop', { offset: .65, 'stop-color': '#c79f47' }), s('stop', { offset: 1, 'stop-color': '#fff0b8' }));
  const svg = s('svg', { viewBox: '0 0 300 440', width: w, role: 'img', 'aria-label': `Cover of ${b.title}${b.placeholder ? ' (placeholder cover)' : ' (draft cover design)'}` });
  const defs = s('defs', {}, g('f'), s('linearGradient', { id: id + 'b', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': pal[0] }), s('stop', { offset: 1, 'stop-color': pal[1] })),
    s('linearGradient', { id: id + 'sky', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#07122b' }), s('stop', { offset: .62, 'stop-color': '#1b3a70' }), s('stop', { offset: 1, 'stop-color': '#c58a45' })));
  svg.append(defs);
  const T = (txt, y, size, extra = {}) => s('text', { x: 150, y, 'text-anchor': 'middle', 'font-family': 'Fraunces, Georgia, serif', 'font-weight': 700, 'font-size': size, fill: `url(#${id}f)`, ...extra }, txt);
  if (b.cover?.style === 'smokestack') {           // Thurber draft cover: night sky, brick stack, company-town roofline
    svg.append(s('rect', { width: 300, height: 440, fill: `url(#${id}sky)` }));
    for (let i = 0; i < 26; i++) { const r = hash(b.id + i); svg.append(s('circle', { cx: r % 300, cy: (r >>> 8) % 190, r: ((r >>> 4) % 3) / 2 + .5, fill: '#fff4cc', opacity: .5 + (r % 5) / 10 })); }
    svg.append(s('circle', { cx: 232, cy: 120, r: 22, fill: '#f6e3a1', opacity: .9 }), s('circle', { cx: 242, cy: 114, r: 20, fill: '#1a3566', opacity: .0 }));
    svg.append(s('path', { d: 'M0 330 Q80 300 160 322 T300 312 V440 H0Z', fill: '#101c3b' }));
    svg.append(s('path', { d: 'M138 330 L146 120 H166 L174 330Z', fill: '#7a2a1c' }), s('rect', { x: 142, y: 112, width: 28, height: 10, fill: '#5c1d12' }));
    for (let y = 140; y < 330; y += 22) svg.append(s('path', { d: `M${144 - (y - 140) * .03} ${y}H${168 + (y - 140) * .03}`, stroke: '#3a120b', 'stroke-width': 1.4 }));
    svg.append(s('path', { d: 'M156 108c-18-16 14-26-6-44 22 8 4 22 18 34 14-12 30-8 40-30-4 22-22 28-26 40z', fill: '#d9cfb4', opacity: .38 }));
    svg.append(s('path', { d: 'M0 352h38v-26l14-12 14 12v26h30v-18h40v18h32v-22l22-16 22 16v22h40v-14h20V440H0Z', fill: '#070d1f' }));
    svg.append(s('path', { d: 'M0 372h300v68H0Z', fill: '#050a18' }));
    svg.append(T('FORGOTTEN TOWNS · BOOK ONE', 38, 11.5, { 'letter-spacing': '2.4', 'font-weight': 600 }), T('Under the', 408, 31), T('Smokestack', 438 - 2, 0));
    svg.lastChild.remove(); svg.append(T('Smokestack', 432, 0));
    svg.lastChild.remove();
    svg.append(s('rect', { x: 0, y: 0, width: 300, height: 440, fill: 'none' }));
    svg.append(s('rect', { x: 14, y: 14, width: 272, height: 412, fill: 'none', stroke: `url(#${id}f)`, 'stroke-width': 2.2 }), s('rect', { x: 22, y: 22, width: 256, height: 396, fill: 'none', stroke: `url(#${id}f)`, 'stroke-width': .8, 'stroke-dasharray': '2 4' }));
    // title block over the dark ground
    svg.append(s('rect', { x: 14, y: 348, width: 272, height: 78, fill: '#050a18', opacity: .78 }));
    svg.append(T('Under the Smokestack', 384, 22.5), T('A WALK THROUGH THURBER, TEXAS', 408, 11, { 'letter-spacing': '1.6', 'font-weight': 600 }));
    return svg;
  }
  svg.append(s('rect', { width: 300, height: 440, fill: `url(#${id}b)` }), s('rect', { width: 300, height: 440, fill: 'rgba(0,0,0,.0)' }));
  svg.append(s('rect', { x: 14, y: 14, width: 272, height: 412, fill: 'none', stroke: `url(#${id}f)`, 'stroke-width': 2.2 }), s('rect', { x: 22, y: 22, width: 256, height: 396, fill: 'none', stroke: `url(#${id}f)`, 'stroke-width': .8, 'stroke-dasharray': '2 4' }));
  svg.append(s('image', { href: 'shared/img/emblem.svg', x: 105, y: 52, width: 90, height: 90, opacity: .95 }));
  svg.append(T('FORGOTTEN TOWNS', 168, 12, { 'letter-spacing': '3', 'font-weight': 600 }));
  const lines = wrap(b.title, 15).slice(0, 4); lines.forEach((l, i) => svg.append(T(l, 222 + i * 34, 29)));
  const sub = wrap(b.subtitle || '', 26).slice(0, 2); sub.forEach((l, i) => svg.append(s('text', { x: 150, y: 222 + lines.length * 34 + 14 + i * 20, 'text-anchor': 'middle', 'font-family': 'Fraunces, Georgia, serif', 'font-style': 'italic', 'font-size': 15, fill: '#e9dcb4' }, l)));
  if (b.placeholder) svg.append(s('rect', { x: 14, y: 372, width: 272, height: 40, fill: 'rgba(0,0,0,.45)' }), s('text', { x: 150, y: 398, 'text-anchor': 'middle', 'font-family': 'Lora, Georgia, serif', 'font-weight': 700, 'font-size': 16, 'letter-spacing': '3', fill: '#f6e3a1' }, 'PLACEHOLDER COVER'));
  return svg;
}

/* ---------- props for the top shelf (decor) ---------- */
const globe = () => s('svg', { viewBox: '0 0 130 168', width: 124, height: 160, 'aria-hidden': 'true' },
  s('defs', {}, s('radialGradient', { id: 'gl', cx: .35, cy: .3, r: .8 }, s('stop', { offset: 0, 'stop-color': '#2f66b0' }), s('stop', { offset: 1, 'stop-color': '#0a1c40' }))),
  s('path', { d: 'M18 110 A50 50 0 0 0 112 110', fill: 'none', stroke: '#d8b35a', 'stroke-width': 5 }), s('rect', { x: 52, y: 138, width: 26, height: 10, fill: '#a8832f' }), s('rect', { x: 36, y: 146, width: 58, height: 12, rx: 3, fill: '#d8b35a' }),
  s('circle', { cx: 65, cy: 66, r: 48, fill: 'url(#gl)', stroke: '#d8b35a', 'stroke-width': 3 }),
  s('g', { fill: 'none', stroke: '#e0c06a', 'stroke-opacity': .5, 'stroke-width': 1 }, s('ellipse', { cx: 65, cy: 66, rx: 20, ry: 48 }), s('ellipse', { cx: 65, cy: 66, rx: 38, ry: 48 }), s('path', { d: 'M17 66H113M25 40H105M25 92H105' })),
  s('path', { d: 'M40 44c8-6 16-2 20 6s-6 12-4 20-12 8-14-2-10-16-2-24zM76 72c10-4 18 4 14 14s-10 8-14 2z', fill: '#d9c595', opacity: .85 }));
const lantern = () => s('svg', { class: 'lant', viewBox: '0 0 80 150', width: 70, height: 130, 'aria-hidden': 'true' },
  s('defs', {}, s('radialGradient', { id: 'lg', cx: .5, cy: .55, r: .6 }, s('stop', { offset: 0, 'stop-color': '#fff0b8' }), s('stop', { offset: 1, 'stop-color': '#c27a1c' }))),
  s('path', { d: 'M30 20c0-12 20-12 20 0', fill: 'none', stroke: '#d8b35a', 'stroke-width': 4 }), s('path', { d: 'M24 34h32l8 8H16z', fill: '#a8832f' }),
  s('rect', { x: 20, y: 42, width: 40, height: 76, rx: 4, fill: 'url(#lg)', stroke: '#d8b35a', 'stroke-width': 3 }), s('path', { d: 'M40 42v76M20 80h40', stroke: '#6f5420', 'stroke-width': 2 }),
  s('rect', { x: 14, y: 118, width: 52, height: 12, rx: 3, fill: '#d8b35a' }));
function mapFrame(st, t) {
  const [x, y, w, hh] = st.bbox, pad = Math.max(w, hh) * .16, r = Math.max(w, hh) * .035;
  const sv = s('svg', { viewBox: `${x - pad} ${y - pad} ${w + 2 * pad} ${hh + 2 * pad}`, 'aria-hidden': 'true' },
    s('path', { d: st.d, fill: '#ecdfb8', stroke: '#8a6a22', 'stroke-width': r * .35, 'stroke-linejoin': 'round' }));
  if (t.geo?.x != null) sv.append(s('circle', { cx: t.geo.x, cy: t.geo.y, r: r * 2.6, fill: 'rgba(240,200,90,.35)' }), s('circle', { cx: t.geo.x, cy: t.geo.y, r: r * 1.3, fill: '#f0b932', stroke: '#0a1630', 'stroke-width': r * .45 }));
  return h('div', { class: 'map-frame' }, sv, h('span', { class: 'cap', text: st.name }));
}

/* ---------- boot ---------- */
function decodeText(s) {
  return String(s ?? '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}
// live.json can name a book that books.json has not caught up with. Show that one book as the real title. Leave companion placeholders as placeholders.
function bookFromLive(slug, L) {
  const title = decodeText(L.title || 'E-book');
  const cut = title.indexOf(': ');
  const dir = typeof L.dir === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(L.dir) ? L.dir : '';
  return {
    id: `${dir || slug}-live`,
    title: cut > 0 ? title.slice(0, cut) : title,
    subtitle: cut > 0 ? title.slice(cut + 2) : '',
    placeholder: false,
    blurb: '',
    cover: dir ? { style: 'image', image: `books/${dir}/assets/cover-800.jpg`, palette: 'burgundy' } : { style: 'svg', palette: 'burgundy' },
  };
}
async function main() {
  if (!SLUG.test(slug)) return fail();
  let town, bk, states;
  try { [town, bk, states] = await Promise.all([getJSON(`data/towns/${slug}/town.json`), getJSON(`data/towns/${slug}/books.json`), getJSON('data/states.json')]); } catch { return fail(); }
  const st = states.states.find(x => x.id === town.mapState), books = bk.books;
  // a real purchase URL on the book page (data/live.json) makes this shelf's real book "available", with no hand edit to books.json
  const L = (await getJSON('data/live.json').catch(() => ({ live: {} }))).live?.[slug];
  let realBook = books.find(b => !b.placeholder);
  if (L && !realBook) { realBook = bookFromLive(slug, L); books.unshift(realBook); }
  if (L && realBook) Object.assign(realBook, { status: 'available', buy: L.buy, url: L.page, price: realBook.price || L.price, note: 'Available now on Gumroad' + ((realBook.price || L.price) ? ' · from ' + (realBook.price || L.price) : '') + '.' });
  const place = town.state ? `${town.name}, ${town.state}` : town.name;
  document.title = `${place} · Forgotten Towns shelf`;
  const back = st ? `index.html#${st.id}` : 'index.html', backText = st ? `Back to the map · ${st.name}` : 'Back to the map';
  for (const id of ['back-top', 'bar-back', 'back-bottom']) $('#' + id).href = back;
  $('#back-top-t').textContent = backText;
  $('#kicker').textContent = `Forgotten Towns · ${town.state || 'State not named'}`;
  $('#town-h').textContent = place; $('#sum').textContent = town.summary || '';
  $('#chips').replaceChildren(...(town.themes || []).map(t => h('li', { text: t })));
  $('#crown-t').textContent = town.name;
  const allPh = books.every(b => b.placeholder);
  // Companion placeholders stay "coming soon". They must not make a live book look unsold. Thurber, which has no companions, already reads "E-books".
  const onSale = books.some(b => !b.placeholder && b.status !== 'coming-soon');
  const anySoon = books.some(b => !b.placeholder && b.status === 'coming-soon');
  $('#plaque').textContent = onSale ? 'E-books' : allPh ? 'Placeholder shelf · no e-books are on sale yet' : anySoon ? 'Coming soon · not on sale yet' : 'E-books';
  // props
  const props = $('#props'); if (st) props.append(mapFrame(st, town)); props.append(globe(), lantern());
  // books
  const ul = $('#books'); ul.replaceChildren(h('li', { 'aria-hidden': 'true' }, h('div', { class: 'bookend' })));
  const btns = [];
  books.forEach((b, i) => {
    const hh = hash(b.id), pal = PAL[b.cover?.palette] || PAL.burgundy, feat = !b.placeholder;
    const w = feat ? 104 : [70, 78, 86, 74][hh % 4], hgt = feat ? 330 : [270, 304, 288, 312][(hh >> 3) % 4];
    const btn = h('button', { type: 'button', class: 'book' + (feat ? ' feature' : ''), 'aria-pressed': 'false', 'data-i': i,
      'aria-label': `${b.title}. ${b.placeholder ? 'Placeholder title, not a real book yet.' : (b.status === 'coming-soon' ? 'Draft e-book. Coming soon.' : (b.price ? 'Available now, from ' + b.price + '.' : 'Available now.'))} Press to read about it.`,
      style: `--w:${w};--h:${hgt};--c1:${pal[0]};--c2:${pal[1]};--foil1:#b8923a;--foil2:#f6e3a1;--fs:${feat ? 23 : 17}` },
      h('span', { class: 't', text: b.title }));
    btn.addEventListener('click', () => select(i, true)); btns.push(btn); ul.append(h('li', {}, btn));
  });
  if (books.some(b => !b.placeholder)) {   // face-out display copy of the real book (decor; the spine is the control)
    const b = books.find(b => !b.placeholder), d = h('li', { 'aria-hidden': 'true' }, h('div', { class: 'display' }, coverSVG(b, 210), h('i', { class: 'easel' })));
    d.addEventListener('click', () => select(books.indexOf(b), false)); ul.append(d);
  } else ul.append(h('li', { 'aria-hidden': 'true' }, h('div', { class: 'frame-pin' }, h('img', { src: 'shared/img/emblem.svg', alt: '', width: 84, height: 84, style: 'filter:drop-shadow(0 0 10px rgba(224,192,106,.5));opacity:.9' }))));
  ul.append(h('li', { 'aria-hidden': 'true' }, h('div', { class: 'bookend r' })));
  let sel = -1;
  function select(i, focus) {
    if (sel === i && focus) { return clear(true); }
    sel = i; btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
    const b = books[i], box = $('#detail');
    const badges = b.placeholder ? [h('span', { class: 'badge ph', text: 'Placeholder title' })] : [h('span', { class: 'badge', text: b.status === 'coming-soon' ? 'Coming soon' : 'Available' })];
    const close = h('button', { type: 'button', class: 'btn btn-ghost close', text: 'Close' }); close.addEventListener('click', () => clear(true));
    box.replaceChildren(...[h('div', { class: 'd-head' }, h('div', {}, wrapCover(b)), h('div', {},
      b.series ? h('p', { class: 'kicker', text: b.series }) : null, h('h2', { text: b.title }), b.subtitle ? h('p', { class: 'sub', text: b.subtitle }) : null, h('div', {}, ...badges))),
      ...blurbParts(b.blurb),
      b.chapters ? h('details', {}, h('summary', { class: 'meta', style: 'cursor:pointer;min-height:48px;display:flex;align-items:center;margin-top:8px', text: `What is inside (${b.chapters.length} chapters)` }), h('ol', {}, b.chapters.map(c => h('li', { text: c })))) : null,
      h('p', { class: 'ribbon', text: b.placeholder ? 'This is a placeholder. The real e-book has not been written, and none of this is on sale.' : (b.status === 'coming-soon' ? (b.note || 'Not for sale yet.') : (b.note || (b.price ? 'Available now · from ' + b.price : 'Available now.'))) }),
      (!b.placeholder && b.status !== 'coming-soon' && (b.url || b.buy)) ? h('p', { class: 'cta' }, b.url ? h('a', { class: 'btn btn-ghost', href: b.url }, 'Read about the book ', h('span', { 'aria-hidden': 'true', text: '→' })) : null, ' ', b.buy ? h('a', { class: 'btn btn-gold', href: b.buy, target: '_blank', rel: 'noopener noreferrer' }, 'Buy on Gumroad ', h('span', { 'aria-hidden': 'true', text: '↗' })) : null) : null,
      close].filter(Boolean));
    if (focus) { box.focus({ preventScroll: true }); if (!window.matchMedia('(min-width:1100px)').matches) box.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
    say(`${b.title}. ${b.status === 'coming-soon' ? 'Coming soon.' : ''}`);
    if (!reduced() && window.gsap) window.gsap.fromTo(box.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, stagger: .05, clearProps: 'all' });
  }
  function blurbParts(t) {
    const sent = (t || '').match(/[^.!?]+[.!?]+(\s|$)/g) || [t || '']; if (sent.length <= 3) return [h('p', { text: t })];
    return [h('p', { text: sent.slice(0, 2).join('').trim() }), h('details', {}, h('summary', { class: 'meta', style: 'cursor:pointer;min-height:48px;display:flex;align-items:center', text: 'Read the full description' }), h('p', { text: sent.slice(2).join('').trim() }))];
  }
  function wrapCover(b) { const c = coverSVG(b, 116); c.setAttribute('class', 'cover'); return c; }
  function clear(focusBook) { const was = sel; sel = -1; btns.forEach(b => b.setAttribute('aria-pressed', 'false')); $('#detail').replaceChildren(h('p', { class: 'pick', text: 'Choose a book on the shelf to read about it.' })); if (focusBook && was >= 0) btns[was].focus({ preventScroll: true }); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sel >= 0) { e.preventDefault(); clear(true); } });
  const feat = books.findIndex(b => !b.placeholder); if (feat >= 0) select(feat, false);
  // lower half
  $('#about-sum').textContent = town.summary || '';
  $('#lm').replaceChildren(...(town.landmarks || []).map(t => h('li', { text: t })));
  if (!(town.landmarks || []).length) $('#lm').append(h('li', { text: 'None recorded yet' }));
  $('#vids').replaceChildren(...(town.videos || []).map(v => h('li', {}, h('a', { href: v.url, target: '_blank', rel: 'noopener noreferrer' }, h('b', { text: v.title }), h('small', { text: `${v.kind === 'short' ? 'Short' : v.kind === 'live' ? 'Live stream' : 'Video'} · ${v.published || ''} · opens YouTube` })))));
  const g = town.geo || {}; const where = g.precision === 'county' ? `Map position: the centre of ${town.region || 'its county'}. Close, but not the exact spot.` : g.precision === 'state-jitter' ? 'Map position: approximate. The source named only the state, so the pin is placed loosely inside it.' : 'This town is not pinned on the map because its state is not named in the source video.';
  $('#geo-note').textContent = [where, g.note].filter(Boolean).join(' ');
  const fm = books.find(b => b.format); if (fm) $('#note-text').after(h('p', { class: 'meta' }, h('b', { text: 'Format: ' }), fm.format));
  $('#note-text').textContent = allPh ? `The three titles on this shelf are placeholders. Real e-books for ${town.name} have not been written yet, so none of them is on sale.` : (books[0].note || (books[0].status === 'coming-soon' ? 'Draft edition. Not for sale yet.' : (books[0].price ? 'Available now · from ' + books[0].price : 'Available now.')));
  // entrance
  if (!reduced() && window.gsap) {
    const G = window.gsap; G.from('.head', { opacity: 0, y: 18, duration: .7, ease: 'power2.out', clearProps: 'all' }); G.from('.case', { opacity: 0, y: 24, duration: .9, ease: 'power2.out', clearProps: 'all' });
    G.from('.shelf-row .book', { opacity: 0, y: -50, duration: .7, delay: .4, stagger: .12, ease: 'back.out(1.4)', clearProps: 'opacity,y' });
    if (window.matchMedia('(pointer:fine)').matches) { const wl = $('.wall'), lp = $('.lamp'); const qx = G.quickTo(wl, 'x', { duration: 1.2 }), qy = G.quickTo(wl, 'y', { duration: 1.2 });
      addEventListener('pointermove', (e) => { qx((e.clientX / innerWidth - .5) * -22); qy((e.clientY / innerHeight - .5) * -14); }); }
  }
  const aboutHost = document.getElementById('about-slot'); if (aboutHost) aboutHost.replaceWith(aboutFooter());
  $('#town-h').focus({ preventScroll: true });
}
function fail() {
  document.title = 'Shelf not found · Forgotten Towns'; $('#town-h').textContent = 'We could not find that shelf';
  $('#sum').textContent = 'The town link may be out of date. The map has every town.'; $('#detail').hidden = true; document.querySelector('.casewrap').hidden = true;
}
main();
