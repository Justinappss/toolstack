// Subtle pin atmospheres and a 3D name helper. Effects are only mounted on visible (zoomed) pins.
import { s } from './common.js';

export function dimText(str, attrs = {}, cls = '') {
  const g = s('g', { class: ('dimtext ' + cls).trim() });
  const x = attrs.x ?? 0, y = attrs.y ?? 0;
  const base = { ...attrs };
  delete base.x; delete base.y;
  // Extrusion (dark) then a pale highlight, then the face. Static — no animation.
  [[3, 3, '#1a1206', .9], [2, 2, '#2a1a08', .75], [1, 1, '#5a3c14', .8], [-0.6, -0.7, '#fff6d2', .55]].forEach(([dx, dy, fill, op]) => {
    g.append(s('text', { ...base, class: 'ex', x: x + dx, y: y + dy, fill, 'fill-opacity': op, 'aria-hidden': 'true' }, str));
  });
  g.append(s('text', { ...base, class: 'face', x, y }, str));
  return g;
}

function flame(kind) {
  // minefire: wider ember bed; fire: lighter tongues only
  const bed = kind === 'minefire'
    ? '<ellipse class="ember" cx="0" cy="10" rx="34" ry="13" fill="#ff7a1a" opacity=".45"/><ellipse class="ember" cx="0" cy="8" rx="24" ry="9" fill="url(#a-glow)" opacity=".95"/>'
    : '<ellipse class="ember" cx="0" cy="8" rx="16" ry="6" fill="url(#a-glow)" opacity=".6"/>';
  return `${bed}
    <g class="flames" fill="url(#a-lamp)">
      <path d="M-8 10 C-14 -6 -6 -22 0 -34 C6 -18 12 0 4 10Z"/>
      <path d="M4 10 C-2 -2 4 -16 10 -26 C14 -10 16 4 8 10Z" opacity=".9"/>
      <path d="M-2 8 C-6 -2 -2 -12 2 -18 C6 -8 6 4 1 8Z" fill="#fff6d0"/>
    </g>
    <g class="embers" fill="#ffcc66">
      <circle class="e1" cx="-10" cy="-8" r="1.8"/><circle class="e2" cx="8" cy="-16" r="1.4"/><circle class="e3" cx="14" cy="-4" r="1.5"/>
    </g>`;
}

const FX = {
  minefire: flame('minefire'),
  fire: flame('fire'),
  flood: `<g class="water">
      <circle class="pool" cx="0" cy="6" r="24" fill="url(#a-water)" opacity=".42"/>
      <g clip-path="url(#fxpool)"><g class="wv wv1"><path d="M-48 8 q6 -7 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V30 H-48Z" fill="#9fd2ff" opacity=".55"/></g>
        <g class="wv wv2"><path d="M-48 14 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V34 H-48Z" fill="#4f8fd0" opacity=".6"/></g>
        <g class="bub" fill="none" stroke="#e8f6ff" stroke-width="1"><circle class="b1" cx="-7" cy="18" r="1.8"/><circle class="b2" cx="3" cy="20" r="1.4"/><circle class="b3" cx="10" cy="17" r="1.6"/></g></g>
      <circle class="rim" cx="0" cy="6" r="24" fill="none" stroke="#bfe3ff" stroke-width="1.4" opacity=".75"/>
    </g>
    <g class="ripples" fill="none" stroke="#c5e4ff" stroke-linecap="round">
      <circle class="r1" cx="0" cy="6" r="14" stroke-width="1.6" opacity=".85"/>
      <circle class="r2" cx="0" cy="6" r="22" stroke-width="1.3" opacity=".6"/>
      <circle class="r3" cx="0" cy="6" r="30" stroke-width="1.1" opacity=".4"/>
    </g>`,
  hurricane: `<g class="rain" stroke="#d7e8ff" stroke-linecap="round" stroke-width="1.4">
      <path d="M-12 -10 L-18 8"/><path d="M-4 -14 L-10 8"/><path d="M4 -12 L-2 8"/><path d="M12 -10 L6 8"/>
    </g>`,
  disease: `<g class="veil" opacity=".7">
      <ellipse cx="0" cy="-4" rx="20" ry="16" fill="#e8e0f0" opacity=".35"/>
      <ellipse cx="4" cy="2" rx="16" ry="10" fill="#d8d0e4" opacity=".3"/>
    </g>`,
  oil: `<g class="heat" fill="none" stroke="#f0c85a" stroke-width="1.2" opacity=".7">
      <path class="h1" d="M-6 8 C-8 0 -2 -8 -6 -16"/><path class="h2" d="M2 8 C0 0 6 -8 2 -16"/><path class="h3" d="M8 8 C10 0 6 -8 10 -16"/>
    </g>`,
  mining: `<g class="lantern">
      <ellipse class="lg" cx="0" cy="-2" rx="16" ry="16" fill="url(#a-glow)" opacity=".7"/>
      <rect x="-4" y="-6" width="8" height="10" rx="1" fill="url(#a-lamp)" stroke="#5a3c14" stroke-width=".8"/>
      <path d="M-4 -6 H4 L2 -10 H-2Z" fill="#2a1c08"/>
    </g>`,
  rail: `<g class="steam" fill="#f4efe4">
      <circle class="s1" cx="-4" cy="-8" r="4" opacity=".7"/><circle class="s2" cx="2" cy="-14" r="5" opacity=".5"/><circle class="s3" cx="8" cy="-18" r="3.5" opacity=".35"/>
    </g>`,
  boom: `<g class="motes" fill="#f0c85a">
      <circle class="m1" cx="-10" cy="-4" r="1.3"/><circle class="m2" cx="0" cy="-12" r="1.5"/><circle class="m3" cx="9" cy="-6" r="1.2"/>
    </g>`,
  fog: `<g class="fog">
      <ellipse class="f1" cx="-6" cy="4" rx="18" ry="6" fill="#e8e0d0" opacity=".45"/>
      <ellipse class="f2" cx="8" cy="0" rx="16" ry="5" fill="#f2eadc" opacity=".4"/>
      <ellipse class="f3" cx="0" cy="-4" rx="14" ry="4.5" fill="#ddd4c4" opacity=".35"/>
    </g>`,
  dust: `<g class="fog dust">
      <ellipse class="f1" cx="-8" cy="4" rx="18" ry="6" fill="#c4a06a" opacity=".5"/>
      <ellipse class="f2" cx="8" cy="-2" rx="16" ry="5" fill="#d4b07a" opacity=".4"/>
      <ellipse class="f3" cx="0" cy="2" rx="12" ry="4" fill="#b89058" opacity=".35"/>
    </g>`,

  guide: `<g class="route-ring" fill="none" stroke="#e0c06a">
      <circle class="rr" cx="0" cy="0" r="20" stroke-width="1.3" stroke-dasharray="2.2 3.2" opacity=".8"/>
      <circle class="rr2" cx="0" cy="0" r="26" stroke-width="0.9" stroke-dasharray="1.5 4" opacity=".4"/>
    </g>`,
  lamp: `<g class="lampglow">
      <ellipse class="lg" cx="0" cy="4" rx="24" ry="16" fill="#f0c85a" opacity=".32"/>
      <ellipse class="lg2" cx="0" cy="-2" rx="14" ry="14" fill="url(#a-glow)" opacity=".75"/>
      <g class="page" fill="#f7f0de" stroke="#5a3c14" stroke-width=".7">
        <path d="M-7 2 Q0 -8 9 -2 L7 10 Q0 6 -7 10Z"/>
      </g>
    </g>`,
};

/* ---- Alaska snow: SVG flakes clipped to the state shape (CSS-animated, paused when not visible) ---- */
export function buildSnow(bbox, count) {
  const [x, y, w, hh] = bbox, g = s('g', { id: 'snow', class: 'snow', 'aria-hidden': 'true', 'clip-path': 'url(#clipAK)', style: `--H:${(hh + 24).toFixed(0)}px` });
  g.append(s('rect', { class: 'snow-wash', x, y, width: w, height: hh }));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    const big = i < Math.max(4, count / 12), r = big ? 0 : (0.55 + rnd() * 0.85);
    const dur = (big ? 7 + rnd() * 4 : 3.2 + rnd() * 3.6).toFixed(2), delay = (-rnd() * dur).toFixed(2), dx = ((rnd() - .5) * 26).toFixed(1);
    const f = s('g', { class: 'fl', style: `--dur:${dur}s;--delay:${delay}s;--dx:${dx}px` });
    f.append(s('g', { class: 'sz' }, big ? s('text', { class: 'glyph', 'text-anchor': 'middle', 'font-size': (5 + rnd() * 3).toFixed(1) }, '\u2744') : s('circle', { class: 'flake', r: r.toFixed(2) })));
    g.append(s('g', { transform: `translate(${(x + rnd() * w).toFixed(1)} ${y - 6})` }, f));
  }
  return g;
}

export function pinEffect(effect) {
  if (!effect || effect === 'none' || !FX[effect]) return null;
  const g = s('g', { class: 'fx fx-' + effect, 'aria-hidden': 'true' });
  g.innerHTML = FX[effect];
  return g;
}
