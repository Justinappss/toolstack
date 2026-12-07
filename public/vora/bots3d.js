const THREE = await import("/vora/vendor/three.module.min.js");

const COLOURS = {
  dot: 0x14b8a6,
  pip: 0x3b82f6,
  tally: 0xf59e0b,
  tick: 0x8b5cf6,
  spark: 0xec4899,
  bolt: 0x64748b,
  muddy: 0x1e293b,
};

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const modest = () => window.matchMedia("(max-width: 800px)").matches || (navigator.deviceMemory && navigator.deviceMemory <= 2);

let geos = null;
function geometries(simple) {
  if (geos) return geos;
  const s = simple ? 18 : 32;
  const t = simple ? 14 : 22;
  geos = {
    head: new THREE.SphereGeometry(0.46, s, t),
    visor: new THREE.SphereGeometry(0.34, s, t),
    eye: new THREE.SphereGeometry(0.055, 12, 10),
    smile: new THREE.TorusGeometry(0.09, 0.016, 8, 16, Math.PI),
    body: new THREE.SphereGeometry(0.38, s, t),
    arm: new THREE.CapsuleGeometry(0.055, 0.16, 4, simple ? 8 : 12),
    stick: new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8),
    bulb: new THREE.SphereGeometry(0.055, 12, 10),
    shadow: new THREE.CircleGeometry(0.55, 24),
  };
  return geos;
}

function makeEnv(renderer) {
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(8, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xf4f1ea, side: THREE.BackSide }),
  ));
  const glow = (color, x, y, z, scale) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(scale, 12, 8),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 4, roughness: 1 }),
    );
    mesh.position.set(x, y, z);
    scene.add(mesh);
  };
  glow(0xffffff, 2.2, 3.2, 2.4, 0.7);
  glow(0xd7e4ff, -3.2, 1.4, -1.6, 0.55);
  glow(0xffe7c2, 2.6, -0.4, 1.2, 0.4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(scene, 0.04).texture;
  pmrem.dispose();
  return map;
}

function studio(scene) {
  scene.add(new THREE.AmbientLight(0xfff8ef, 0.18));
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c6, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(2.4, 4.2, 3.2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xfff1dc, 0.55);
  fill.position.set(-3.2, 1.2, 2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xc9dbff, 1.65);
  rim.position.set(-2.2, 2.4, -3.4);
  scene.add(rim);
}

function accessory(name, shell, dark) {
  const group = new THREE.Group();
  const box = (w, h, d, mat, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  if (name === "dot") {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 8, 24, Math.PI), dark);
    band.rotation.z = Math.PI;
    band.position.set(0, 0.05, 0);
    group.add(band);
    box(0.16, 0.26, 0.12, dark, -0.62, -0.02, 0.16);
    box(0.16, 0.26, 0.12, dark, 0.62, -0.02, 0.16);
  } else if (name === "pip") {
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, clearcoat: 0.5 }));
    bubble.position.set(0.58, 0.12, 0.2);
    group.add(bubble);
    box(0.06, 0.06, 0.06, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25 }), 0.46, -0.02, 0.16);
  } else if (name === "tally") {
    box(0.34, 0.46, 0.05, new THREE.MeshPhysicalMaterial({ color: 0xfffaf3, roughness: 0.4 }), 0.78, -0.1, 0.22);
    box(0.24, 0.05, 0.06, dark, 0.78, 0.04, 0.26);
  } else if (name === "tick") {
    box(0.32, 0.28, 0.05, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35 }), 0.58, -0.02, 0.16);
    box(0.32, 0.08, 0.06, shell, 0.58, 0.12, 0.18);
  } else if (name === "spark") {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffd34d, emissiveIntensity: 0.55, roughness: 0.28 }));
    star.position.set(0.55, 0.22, 0.12);
    group.add(star);
  } else if (name === "bolt") {
    box(0.3, 0.22, 0.03, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.45 }), 0.58, -0.05, 0.16);
    box(0.26, 0.2, 0.03, new THREE.MeshPhysicalMaterial({ color: 0xe8eef5, roughness: 0.45 }), 0.64, -0.1, 0.22);
  } else if (name === "muddy") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf5b942, emissive: 0xf5b942, emissiveIntensity: 0.25, roughness: 0.35 }));
    cap.position.y = 0.62;
    group.add(cap);
  }
  return group;
}

export function createBot(name, simple) {
  const colour = COLOURS[name] || COLOURS.dot;
  const g = geometries(simple);
  const shell = new THREE.MeshPhysicalMaterial({
    color: colour,
    roughness: 0.26,
    metalness: 0.06,
    clearcoat: simple ? 0.4 : 0.9,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.15,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x12161e,
    roughness: 0.06,
    metalness: 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.5,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: colour,
    emissiveIntensity: 0.65,
    roughness: 0.18,
  });
  const group = new THREE.Group();
  const shadow = new THREE.Mesh(g.shadow, new THREE.MeshBasicMaterial({ color: 0x1c1915, transparent: true, opacity: 0.28, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.92;
  const body = new THREE.Mesh(g.body, shell);
  body.scale.set(0.86, 0.72, 0.78);
  body.position.y = -0.5;
  const armL = new THREE.Mesh(g.arm, shell);
  armL.position.set(-0.42, -0.38, 0.05);
  armL.rotation.z = 0.7;
  const armR = new THREE.Mesh(g.arm, shell);
  armR.position.set(0.42, -0.32, 0.08);
  armR.rotation.z = -0.9;
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.28;
  const head = new THREE.Mesh(g.head, shell);
  head.scale.set(1.08, 0.96, 1);
  const visor = new THREE.Mesh(g.visor, visorMat);
  visor.position.set(0, 0.02, 0.34);
  visor.scale.set(1.25, 0.78, 0.42);
  const eyeL = new THREE.Mesh(g.eye, eyeMat);
  eyeL.position.set(-0.13, 0.06, 0.5);
  eyeL.scale.setScalar(1.35);
  const eyeR = new THREE.Mesh(g.eye, eyeMat);
  eyeR.position.set(0.13, 0.06, 0.5);
  eyeR.scale.setScalar(1.35);
  const smile = new THREE.Mesh(g.smile, eyeMat);
  smile.position.set(0, -0.1, 0.48);
  smile.rotation.z = Math.PI;
  smile.scale.set(1.2, 1.2, 1);
  const stick = new THREE.Mesh(g.stick, visorMat);
  stick.position.y = 0.55;
  const bulb = new THREE.Mesh(g.bulb, eyeMat);
  bulb.position.y = 0.7;
  bulb.scale.setScalar(1.35);
  headPivot.add(head, visor, eyeL, eyeR, smile, stick, bulb, accessory(name, shell, visorMat));
  group.add(shadow, body, armL, armR, headPivot);
  return {
    group,
    head: headPivot,
    eyes: [eyeL, eyeR],
    phase: Math.random() * Math.PI * 2,
    look: new THREE.Vector2(),
  };
}

function fit(renderer, canvas) {
  const width = Math.max(1, canvas.clientWidth || canvas.width);
  const height = Math.max(1, canvas.clientHeight || canvas.height);
  const ratio = Math.min(window.devicePixelRatio || 1, modest() ? 1.15 : 1.6);
  renderer.setPixelRatio(ratio);
  renderer.setSize(width, height, false);
  return width / height;
}

function viewOf(canvas) {
  const card = canvas.closest(".agent");
  if (!card) return true;
  if (card.dataset.off === "1") return false;
  const back = Boolean(canvas.closest(".side.back"));
  const open = card.classList.contains("is-open") || card.matches(":hover") || card.matches(":focus-within");
  return back ? open : !open;
}

const views = [];

function attachPortrait(canvas) {
  if (canvas._vora) return canvas._vora;
  const simple = modest();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !simple,
    powerPreference: simple ? "low-power" : "default",
    failIfMajorPerformanceCaveat: false,
  });
  if (!renderer.getContext()) return null;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.environment = makeEnv(renderer);
  studio(scene);
  const bot = createBot(canvas.dataset.agent || "dot", simple);
  scene.add(bot.group);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  frameCharacter(camera, 1);
  const pointer = { x: 0, y: 0, on: false };
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointer.on = true;
  });
  canvas.addEventListener("pointerleave", () => { pointer.on = false; });
  const view = { canvas, renderer, scene, camera, bot, pointer, raf: 0, running: false };
  canvas._vora = view;
  views.push(view);
  const parent = canvas.closest(".mascot-panel") || canvas.parentElement;
  if (parent) parent.classList.add("is-live");
  renderView(view, performance.now());
  return view;
}

function frameCharacter(camera, aspect) {
  const fov = camera.fov * Math.PI / 180;
  const distance = (2.2 / (2 * Math.tan(fov / 2))) * 1.38;
  camera.aspect = aspect;
  camera.position.set(0, 0.05, distance);
  camera.lookAt(0, 0.02, 0);
  camera.updateProjectionMatrix();
}

const boundsBox = new THREE.Box3();
const boundsSize = new THREE.Vector3();
const boundsCenter = new THREE.Vector3();

function frameToBounds(camera, object, aspect) {
  object.updateWorldMatrix(true, true);
  boundsBox.setFromObject(object);
  if (boundsBox.isEmpty()) {
    frameCharacter(camera, aspect);
    return;
  }
  boundsBox.getSize(boundsSize);
  boundsBox.getCenter(boundsCenter);
  const pad = 0.16;
  const fov = camera.fov * Math.PI / 180;
  const tan = Math.tan(fov / 2);
  const fitHeight = boundsSize.y / (1 - pad * 2);
  const fitWidth = boundsSize.x / (1 - pad * 2);
  const distance = Math.max(
    (fitHeight / 2) / tan,
    (fitWidth / 2) / (tan * Math.max(aspect, 0.25)),
  );
  camera.aspect = aspect;
  camera.position.set(boundsCenter.x, boundsCenter.y, boundsCenter.z + distance);
  camera.lookAt(boundsCenter.x, boundsCenter.y, boundsCenter.z);
  camera.near = 0.05;
  camera.far = distance + boundsSize.z + 12;
  camera.updateProjectionMatrix();
}

function renderView(view, now) {
  const aspect = fit(view.renderer, view.canvas);
  const t = (now || 0) * 0.001;
  const bot = view.bot;
  const breathe = reduce() ? 0 : Math.sin(t * 1.7 + bot.phase) * 0.035;
  bot.group.position.y = breathe;
  bot.group.rotation.z = reduce() ? 0 : Math.sin(t * 1.1 + bot.phase) * 0.03;
  if (view.canvas.closest(".mascot-panel")) frameToBounds(view.camera, bot.group, aspect);
  else frameCharacter(view.camera, aspect);
  const aimX = view.pointer.on ? view.pointer.x : 0;
  const aimY = view.pointer.on ? view.pointer.y : 0;
  bot.look.x += (aimX - bot.look.x) * 0.08;
  bot.look.y += (aimY - bot.look.y) * 0.08;
  bot.head.rotation.y = bot.look.x * 0.45;
  bot.head.rotation.x = bot.look.y * 0.28;
  const blink = !reduce() && Math.sin(t * 0.65 + bot.phase * 2) > 0.985;
  bot.eyes.forEach((eye) => { eye.scale.y = blink ? 0.08 : 1; });
  view.renderer.render(view.scene, view.camera);
}

function kick(view) {
  if (!view || view.running) return;
  if (reduce()) {
    renderView(view, 0);
    return;
  }
  view.running = true;
  const loop = (now) => {
    if (!view.running) return;
    view.raf = requestAnimationFrame(loop);
    if (!viewOf(view.canvas)) {
      view.running = false;
      cancelAnimationFrame(view.raf);
      return;
    }
    renderView(view, now);
  };
  view.raf = requestAnimationFrame(loop);
}

export function mountPortraits() {
  const scan = () => {
    document.querySelectorAll("canvas.bot-live").forEach((canvas) => {
      if (!viewOf(canvas)) return;
      const view = attachPortrait(canvas);
      if (view) kick(view);
    });
  };
  scan();
  document.querySelectorAll(".agent").forEach((card) => {
    card.addEventListener("click", () => queueMicrotask(scan));
    card.addEventListener("pointerenter", scan);
    card.addEventListener("pointerleave", () => {
      card.querySelectorAll("canvas.bot-live").forEach((canvas) => {
        const view = canvas._vora;
        if (view && !viewOf(canvas)) {
          view.running = false;
          cancelAnimationFrame(view.raf);
        }
      });
      scan();
    });
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const card = entry.target;
        card.dataset.off = entry.isIntersecting ? "0" : "1";
        if (!entry.isIntersecting) {
          card.querySelectorAll("canvas.bot-live").forEach((canvas) => {
            const view = canvas._vora;
            if (!view) return;
            view.running = false;
            cancelAnimationFrame(view.raf);
          });
        } else scan();
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".agent").forEach((card) => io.observe(card));
  }
}

export async function mountHero(canvas, hero, root) {
  const simple = modest();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !simple,
      powerPreference: simple ? "low-power" : "default",
      failIfMajorPerformanceCaveat: false,
    });
  } catch (err) {
    console.warn("VORA hero scene unavailable", err);
    if (root) root.dataset.scene = "fallback";
    return;
  }
  if (!renderer.getContext()) {
    if (root) root.dataset.scene = "fallback";
    return;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.environment = makeEnv(renderer);
  studio(scene);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  const names = ["dot", "pip", "tally", "tick", "spark", "bolt"];
  const labels = [...hero.querySelectorAll(".hero-names li")];
  const bots = names.map((name, index) => {
    const bot = createBot(name, simple);
    bot.home = { phase: index * 0.7 };
    scene.add(bot.group);
    return bot;
  });
  const pointer = { x: 0, y: 0, on: false };
  if (!simple && !reduce()) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointer.on = true;
      hero.style.setProperty("--px", pointer.x.toFixed(3));
      hero.style.setProperty("--py", pointer.y.toFixed(3));
    });
    hero.addEventListener("pointerleave", () => { pointer.on = false; });
  }
  const resize = () => {
    const aspect = fit(renderer, canvas);
    const fov = camera.fov * Math.PI / 180;
    const span = simple ? 8.4 : 7.4;
    const height = aspect < 3.2 ? 2.7 : 2.2;
    const zWidth = (span / Math.max(aspect, 0.4)) / (2 * Math.tan(fov / 2));
    const zHeight = height / (2 * Math.tan(fov / 2));
    camera.aspect = aspect;
    camera.position.set(0, 0.12, Math.max(zWidth, zHeight));
    camera.lookAt(0, 0.02, 0);
    camera.updateProjectionMatrix();
    const half = Math.tan(fov / 2);
    bots.forEach((bot, index) => {
      const t = (index - 2.5) / 2.5;
      const z = -Math.abs(t) * 0.55;
      const narrow = camera.aspect < 3.2;
      const inset = narrow ? 0.74 : 0.88;
      const ndc = (((index + 0.5) / names.length) * 2 - 1) * inset;
      const depth = camera.position.z - z;
      bot.group.position.x = ndc * depth * half * camera.aspect;
      bot.group.position.z = z;
      bot.group.rotation.y = -t * 0.16;
      const label = labels[index];
      if (label) {
        label.style.left = narrow ? "" : `${(ndc * 0.5 + 0.5) * 100}%`;
        label.style.width = "";
      }
    });
  };
  resize();
  new ResizeObserver(resize).observe(hero);
  let running = !reduce();
  let raf = 0;
  const render = (now) => {
    const t = (now || 0) * 0.001;
    bots.forEach((bot) => {
      const phase = bot.home.phase;
      const bob = reduce() ? 0 : Math.sin(t * 1.6 + phase) * 0.045;
      bot.group.position.y = bob;
      const aimX = pointer.on ? pointer.x * 0.35 : Math.sin(t * 0.4 + phase) * 0.08;
      bot.head.rotation.y += (aimX - bot.head.rotation.y) * 0.08;
      bot.head.rotation.x += ((pointer.on ? pointer.y * 0.15 : 0) - bot.head.rotation.x) * 0.08;
      const blink = !reduce() && Math.sin(t * 0.7 + phase) > 0.986;
      bot.eyes.forEach((eye) => { eye.scale.y = blink ? 0.08 : 1; });
    });
    camera.lookAt(0, 0.05, 0);
    renderer.render(scene, camera);
  };
  render(performance.now());
  if (root) root.dataset.scene = "ready";
  const heroVisible = { on: true };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      heroVisible.on = entries.some((entry) => entry.isIntersecting);
      if (!heroVisible.on) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reduce() && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    }, { threshold: 0.05 });
    io.observe(hero);
  }
  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (document.hidden || !heroVisible.on) return;
    render(now);
  }
  if (!reduce()) {
    running = true;
    raf = requestAnimationFrame(loop);
  }
}

if (typeof document !== "undefined") {
  const boot = () => {
    mountPortraits();
    const canvas = document.getElementById("hero-canvas");
    const hero = document.querySelector(".hero");
    if (canvas && hero) mountHero(canvas, hero, document.documentElement);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
}
