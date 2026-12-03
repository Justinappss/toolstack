// Immersive layer: soft vignette, two slow fog banks (CSS) and a few drifting gold dust motes (one small canvas).
// Everything is decoration (aria-hidden, pointer-events:none). Off under prefers-reduced-motion except the static vignette.
// Phones: one fog bank, fewer motes, 30 fps, canvas paused whenever the tab or the map is off-screen.
const RM = matchMedia('(prefers-reduced-motion: reduce)');

function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d');
  const g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(.25, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,200,90,0)');
  x.fillStyle = g; x.fillRect(0, 0, 48, 48); return c;
}

export function startAmbient(stage) {
  const mk = (cls) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); return d; };
  const fog = mk('stage-fog'); fog.append(mk('fog fog-a'), mk('fog fog-b'));
  const vig = mk('stage-vig');
  const cv = document.createElement('canvas'); cv.className = 'stage-motes'; cv.setAttribute('aria-hidden', 'true');
  const frame = stage.querySelector('.stage-frame');
  stage.insertBefore(fog, frame); stage.insertBefore(cv, frame); stage.insertBefore(vig, frame);

  const phone = () => matchMedia('(max-width:699px)').matches;
  const ctx = cv.getContext('2d'), spr = sprite();
  let W = 0, H = 0, dpr = 1, motes = [], raf = 0, last = 0, running = false, visible = true;
  const seed = (n) => { motes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 7, vx: (Math.random() - .35) * .006, vy: -(.004 + Math.random() * .01), ph: Math.random() * 6.28, sp: .4 + Math.random() * 1.1, a: .25 + Math.random() * .5 })); };
  const size = () => { dpr = Math.min(window.devicePixelRatio || 1, phone() ? 1 : 1.5); W = stage.clientWidth; H = stage.clientHeight; cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr); seed(phone() ? 14 : 44); };
  function frameFn(t) {
    raf = requestAnimationFrame(frameFn);
    if (stage.classList.contains('flying')) return;   // the camera flight gets every frame
    const step = phone() ? 33 : 16; if (t - last < step) return; const dt = Math.min(.1, (t - last) / 1000 || .016); last = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.x += m.vx * dt * 60 * .35 + Math.sin(t / 1600 * m.sp + m.ph) * .00018; m.y += m.vy * dt * 60 * .35;
      if (m.y < -.05) { m.y = 1.05; m.x = Math.random(); } if (m.x < -.05) m.x = 1.05; if (m.x > 1.05) m.x = -.05;
      const tw = .55 + .45 * Math.sin(t / 900 * m.sp + m.ph);
      ctx.globalAlpha = m.a * tw; const r = m.r; ctx.drawImage(spr, m.x * W - r, m.y * H - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
  function go() { if (running || RM.matches || document.hidden || !visible) return; running = true; last = 0; raf = requestAnimationFrame(frameFn); }
  function halt() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, cv.width, cv.height); }
  function sync() { stage.classList.toggle('amb-on', !RM.matches); RM.matches ? halt() : go(); }
  size(); new ResizeObserver(() => { size(); }).observe(stage);
  document.addEventListener('visibilitychange', () => (document.hidden ? halt() : go()));
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; visible ? go() : halt(); }, { threshold: 0 }).observe(stage);
  RM.addEventListener('change', sync); sync();
}
