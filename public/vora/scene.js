function fallback(root) {
  if (root) root.dataset.scene = "fallback";
}

async function startScene() {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const root = document.documentElement;
  const canvas = document.getElementById("hero-canvas");
  const hero = document.querySelector(".hero");
  if (!canvas || !hero) {
    fallback(root);
    return;
  }
  try {
    const THREE = await import("/vora/vendor/three.module.min.js");
    boot(THREE, root, canvas, hero);
  } catch (err) {
    console.warn("VORA hero scene unavailable", err);
    fallback(root);
  }
}

function boot(THREE, root, canvas, hero) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrowQuery = window.matchMedia("(max-width: 980px)");
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 2;
  let modest = narrowQuery.matches || saveData || lowMem;
  const colors = [0x14b8a6, 0x3b82f6, 0xf59e0b, 0x8b5cf6, 0xec4899, 0x64748b];

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !modest,
      powerPreference: modest ? "low-power" : "default",
      failIfMajorPerformanceCaveat: false,
    });
  } catch (err) {
    console.warn("VORA hero scene unavailable", err);
    fallback();
    return;
  }
  const gl = renderer.getContext();
  if (!gl) {
    fallback();
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(0, 0.15, 8.2);

  scene.add(new THREE.AmbientLight(0xfff6ea, 0.95));
  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xd9cbb3, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.05);
  key.position.set(4, 6, 5);
  scene.add(key);

  const headGeo = new THREE.SphereGeometry(0.38, modest ? 12 : 18, modest ? 10 : 14);
  const faceGeo = new THREE.CircleGeometry(0.26, modest ? 12 : 18);
  const eyeGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const smileGeo = new THREE.TorusGeometry(0.09, 0.016, 6, 12, Math.PI);
  const bodyGeo = new THREE.CapsuleGeometry(0.22, 0.2, 4, modest ? 8 : 10);
  const armGeo = new THREE.CapsuleGeometry(0.055, 0.14, 3, 6);
  const stickGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6);
  const bulbGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const visorMat = new THREE.MeshLambertMaterial({ color: 0x0b1b33 });

  const count = modest ? 5 : 10;
  const bots = [];

  for (let i = 0; i < count; i += 1) {
    const hex = colors[i % colors.length];
    const group = new THREE.Group();
    group.userData.isBot = true;
    const shell = new THREE.MeshLambertMaterial({ color: hex });
    const glow = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: hex, emissiveIntensity: 0.35 });
    const head = new THREE.Mesh(headGeo, shell);
    const face = new THREE.Mesh(faceGeo, visorMat);
    face.position.z = 0.3;
    const eyeL = new THREE.Mesh(eyeGeo, glow);
    eyeL.position.set(-0.09, 0.04, 0.36);
    const eyeR = new THREE.Mesh(eyeGeo, glow);
    eyeR.position.set(0.09, 0.04, 0.36);
    const smile = new THREE.Mesh(smileGeo, glow);
    smile.position.set(0, -0.08, 0.36);
    smile.rotation.z = Math.PI;
    const body = new THREE.Mesh(bodyGeo, shell);
    body.position.y = -0.55;
    const armL = new THREE.Mesh(armGeo, shell);
    armL.position.set(-0.32, -0.48, 0);
    armL.rotation.z = 0.6;
    const armR = new THREE.Mesh(armGeo, shell);
    armR.position.set(0.32, -0.48, 0);
    armR.rotation.z = -0.5;
    const stick = new THREE.Mesh(stickGeo, visorMat);
    stick.position.y = 0.48;
    const bulb = new THREE.Mesh(bulbGeo, glow);
    bulb.position.y = 0.62;
    group.add(head, face, eyeL, eyeR, smile, body, armL, armR, stick, bulb);
    group.userData.base = 0.5 + (i % 3) * 0.08;
    group.userData.phase = i * 1.35;
    group.userData.speed = 0.18 + (i % 4) * 0.04;
    group.userData.radius = 1.15 + (i % 5) * 0.38;
    group.userData.y = 0.85 + (i % 3) * 0.5;
    group.userData.dodge = new THREE.Vector2();
    group.userData.glow = glow;
    group.scale.setScalar(group.userData.base);
    scene.add(group);
    bots.push(group);
  }

  const pointer = { x: 0, y: 0, active: false };
  const raycaster = new THREE.Raycaster();
  const home = new THREE.Vector3();
  let hovered = null;
  let running = false;
  let raf = 0;
  let inView = true;
  let last = performance.now();
  let frameN = 0;

  function narrow() {
    return narrowQuery.matches;
  }

  function place(bot, t, target) {
    const u = bot.userData;
    const a = t * u.speed + u.phase;
    const spread = narrow() ? 1.15 : 1.7;
    const biasX = narrow() ? 0 : 1.55;
    target.set(
      biasX + Math.cos(a) * u.radius * spread + u.dodge.x,
      Math.sin(a * 1.35) * 0.42 + u.y + u.dodge.y,
      Math.sin(a * 0.72) * 1.15,
    );
    return a;
  }

  function resize() {
    modest = narrow() || saveData || lowMem;
    const w = hero.clientWidth || window.innerWidth;
    const h = hero.clientHeight || window.innerHeight;
    const dprCap = modest ? 1.25 : 1.6;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(hero);

  const canPoint = !reduce && !coarse;
  if (canPoint) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointer.active = true;
      hero.style.setProperty("--px", pointer.x.toFixed(3));
      hero.style.setProperty("--py", pointer.y.toFixed(3));
    });
    hero.addEventListener("pointerleave", () => {
      pointer.active = false;
    });
  }

  function render(now) {
    const time = (now || 0) * 0.001;
    const dt = Math.min(0.05, ((now || last) - last) / 1000 || 0.016);
    last = now || last;

    bots.forEach((bot, index) => {
      const u = bot.userData;
      home.set(0, 0, 0);
      const angle = time * u.speed + u.phase;
      const spread = narrow() ? 1.15 : 1.7;
      const biasX = narrow() ? 0 : 1.55;
      const hx = biasX + Math.cos(angle) * u.radius * spread;
      const hy = Math.sin(angle * 1.35) * 0.42 + u.y;
      const hz = Math.sin(angle * 0.72) * 1.15;

      if (pointer.active && !modest) {
        home.set(hx, hy, hz).project(camera);
        const dx = home.x - pointer.x;
        const dy = home.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (index === 0) {
          u.dodge.x += (pointer.x * 1.5 - u.dodge.x) * 0.08;
          u.dodge.y += (pointer.y * 1.05 - u.dodge.y) * 0.08;
        } else if (dist < 0.42 && dist > 0.001) {
          const push = (0.42 - dist) * 2.4;
          u.dodge.x = (dx / dist) * push;
          u.dodge.y = (dy / dist) * push;
        } else {
          u.dodge.multiplyScalar(0.9);
        }
      } else {
        u.dodge.multiplyScalar(0.9);
      }

      const a = place(bot, time, home);
      if (reduce) {
        bot.position.copy(home);
      } else {
        bot.position.x = THREE.MathUtils.damp(bot.position.x, home.x, 3.2, dt);
        bot.position.y = THREE.MathUtils.damp(bot.position.y, home.y, 3.2, dt);
        bot.position.z = THREE.MathUtils.damp(bot.position.z, home.z, 3.2, dt);
        bot.rotation.y = Math.sin(a) * 0.45;
        bot.rotation.z = Math.sin(a * 2.1) * 0.08;
      }
    });

    if (canPoint && !modest && pointer.active && frameN % 2 === 0) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(bots, true);
      let next = null;
      if (hits.length) {
        next = hits[0].object;
        while (next && !next.userData.isBot) next = next.parent;
      }
      if (hovered && hovered !== next) hovered.userData.glow.emissiveIntensity = 0.35;
      hovered = next;
      if (hovered) hovered.userData.glow.emissiveIntensity = 0.95;
    } else if (hovered && !pointer.active) {
      hovered.userData.glow.emissiveIntensity = 0.35;
      hovered = null;
    }

    bots.forEach((bot) => {
      const target = bot === hovered ? bot.userData.base * 1.28 : bot.userData.base;
      const scale = reduce ? bot.userData.base : THREE.MathUtils.damp(bot.scale.x, target, 6, dt);
      bot.scale.setScalar(scale);
    });

    if (canPoint) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.32, 2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.15 + pointer.y * 0.2, 2, dt);
    }
    camera.lookAt(narrow() ? 0 : 0.7, 0, 0);
    renderer.render(scene, camera);
    frameN += 1;
  }

  bots.forEach((bot) => {
    place(bot, 0, home);
    bot.position.copy(home);
  });
  render(performance.now());
  root.dataset.scene = "ready";

  function start() {
    if (running || reduce) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }
  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    render(now);
  }

  if (!reduce) {
    const io = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      if (inView && !document.hidden) start();
      else stop();
    }, { threshold: 0.04 });
    io.observe(hero);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (inView) start();
    });
    start();
  }

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    stop();
    fallback(root);
  });
}

startScene();
