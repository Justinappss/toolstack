function startPage() {
if (typeof document === "undefined" || typeof window === "undefined") return;
const root = document.documentElement;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduce) root.classList.add("reduce");

const header = document.querySelector(".site");
const menuButton = document.getElementById("menu-btn");
const nav = document.getElementById("nav");
const progress = document.querySelector(".progress");

function onScroll() {
  if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  if (progress) {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = height > 0 ? `${(window.scrollY / height) * 100}%` : "0";
  }
}
onScroll();
document.addEventListener("scroll", onScroll, { passive: true });

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

const reveals = document.querySelectorAll(".reveal");
if (!reduce && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((node) => io.observe(node));
} else {
  reveals.forEach((node) => node.classList.add("in"));
}

document.querySelectorAll(".agent").forEach((card) => {
  const button = card.querySelector(".agent-hit");
  if (!button) return;
  const show = button.getAttribute("data-show") || "Show this job";
  const hide = button.getAttribute("data-hide") || "Hide this job";
  button.addEventListener("click", () => {
    const open = card.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? hide : show);
  });
});

const team = [
  { id: "dot", name: "Dot", role: "AI receptionist", job: "Greets customers and gathers the details of every inquiry." },
  { id: "pip", name: "Pip", role: "Customer support", job: "Answers the questions customers ask again and again, in your business's words." },
  { id: "tally", name: "Tally", role: "Quote agent", job: "Keeps track of potential work so a quote never goes quiet by accident." },
  { id: "tick", name: "Tick", role: "Booking agent", job: "Keeps the diary tidy by gathering booking requests and nudging reminders." },
  { id: "spark", name: "Spark", role: "Marketing agent", job: "Turns your work into posts, promotions and useful articles." },
  { id: "bolt", name: "Bolt", role: "Admin agent", job: "Helps keep routine paperwork and information organised." },
];
const badgeArt = document.getElementById("badge-art");
const badgeName = document.getElementById("badge-name");
const badgeRole = document.getElementById("badge-role");
const badgeJob = document.getElementById("badge-job");
const badgeLive = document.getElementById("badge-live");
let badgeIndex = 0;
document.getElementById("next-teammate")?.addEventListener("click", () => {
  badgeIndex = (badgeIndex + 1) % team.length;
  const member = team[badgeIndex];
  if (badgeArt) badgeArt.dataset.show = member.id;
  if (badgeName) badgeName.textContent = member.name;
  if (badgeRole) badgeRole.textContent = `${member.role} · Sample service business`;
  if (badgeJob) badgeJob.textContent = member.job;
  if (badgeLive) badgeLive.textContent = `Showing ${member.name}, ${member.role}. Sample staff card.`;
});

const activity = document.getElementById("activity");
const dashNote = document.getElementById("dash-note");
document.querySelectorAll(".qa button").forEach((button) => {
  button.addEventListener("click", () => {
    if (!activity) return;
    const row = document.createElement("div");
    row.className = "row";
    const label = document.createElement("span");
    const mark = document.createElement("i");
    mark.className = "dot";
    mark.style.background = "#14b8a6";
    label.appendChild(mark);
    label.appendChild(document.createTextNode(button.dataset.sample || "Sample updated"));
    row.appendChild(label);
    activity.prepend(row);
    while (activity.children.length > 4) activity.removeChild(activity.lastElementChild);
    if (dashNote) dashNote.textContent = "Sample preview. Nothing was sent.";
  });
});

document.querySelectorAll(".trade").forEach((button) => {
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") === "true";
    document.querySelectorAll(".trade").forEach((other) => other.setAttribute("aria-pressed", "false"));
    if (!on) button.setAttribute("aria-pressed", "true");
  });
});

const form = document.getElementById("demo-form");
if (form) {
  const ok = document.getElementById("ok");
  const bad = document.getElementById("bad");
  const submit = document.getElementById("demo-submit");
  const messages = {
    name: "Please enter your name.",
    business: "Please enter your business name.",
    email: "Please enter a valid email address.",
    phone: "Please enter a number we can call you on.",
    type: "Please enter your type of business.",
    consent: "Please tick to agree so we can contact you.",
  };

  function setError(key, message) {
    const slot = form.querySelector(`[data-for="${key}"]`);
    if (slot) slot.textContent = message;
    const field = form.elements.namedItem(key);
    if (field && "setAttribute" in field) {
      if (message) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (ok) ok.hidden = true;
    if (bad) bad.hidden = true;
    const data = new FormData(form);
    const text = (key) => String(data.get(key) || "").trim();
    let first = "";
    Object.keys(messages).forEach((key) => {
      const value = text(key);
      const invalid = key === "email"
        ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        : !value;
      setError(key, invalid ? messages[key] : "");
      if (invalid && !first) first = key;
    });
    if (first) {
      const field = form.elements.namedItem(first);
      if (field && "focus" in field) field.focus();
      return;
    }
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending…";
    }
    try {
      const response = await fetch("/api/vora-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          business: text("business"),
          email: text("email"),
          phone: text("phone"),
          type: text("type"),
          interests: data.getAll("interests"),
          notes: text("notes"),
          website: data.get("website"),
          consent: true,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (response.ok) {
        const first = text("name").split(/\s+/)[0];
        const phone = text("phone");
        const email = text("email");
        const title = document.getElementById("ok-title");
        const body = document.getElementById("ok-text");
        if (title && first) title.textContent = `You're booked in, ${first}.`;
        if (body) body.textContent = phone
          ? `Thanks for your interest in VORA. We'll read what you sent and call you on ${phone} soon to talk it through.`
          : `Thanks for your interest in VORA. We'll read what you sent and email you at ${email} soon to set up a time to talk it through.`;
        form.reset();
        form.classList.add("sent");
        if (ok) {
          ok.hidden = false;
          ok.scrollIntoView({ block: "center" });
          ok.focus({ preventScroll: true });
        }
      } else if (bad) {
        bad.textContent = payload.error || "Sorry, something went wrong and your request was not sent. Please try again.";
        bad.hidden = false;
      }
    } catch {
      if (bad) {
        bad.textContent = "We couldn't reach the server, so your request was not sent. Please check your connection and try again.";
        bad.hidden = false;
      }
    }
    if (submit) {
      submit.disabled = false;
      submit.textContent = "Book my demo call";
    }
  });
}
}

startPage();

const callAudio = document.getElementById("call-audio");
const callPlay = document.getElementById("call-play");
if (callAudio && callPlay) {
  const call = document.getElementById("call");
  const fill = document.getElementById("call-fill");
  const sync = () => {
    const on = !callAudio.paused && !callAudio.ended;
    call.classList.toggle("is-playing", on);
    callPlay.setAttribute("aria-label", on ? "Pause the sample call" : "Play the sample call");
  };
  callPlay.addEventListener("click", () => {
    if (callAudio.paused) callAudio.play().catch(sync);
    else callAudio.pause();
  });
  ["play", "pause", "ended"].forEach((name) => callAudio.addEventListener(name, sync));
  callAudio.addEventListener("timeupdate", () => {
    if (callAudio.duration) fill.style.width = `${(callAudio.currentTime / callAudio.duration) * 100}%`;
  });
}

// Night hero: a light that visits each teammate, or follows the visitor's pointer.
const night = document.querySelector(".hero.night");
const nightScene = document.getElementById("night-scene");
if (night && nightScene) {
  const reduce = document.documentElement.classList.contains("reduce");
  const mates = [...nightScene.querySelectorAll(".mate")];
  const dot = mates.find((mate) => mate.dataset.mate === "dot");
  const light = { x: 0, y: 0, toX: 0, toY: 0 };
  let active = null;
  let pointerAt = -Infinity;
  let frame = 0;
  let visible = true;

  const aim = (mate) => {
    const a = mate.getBoundingClientRect();
    const b = nightScene.getBoundingClientRect();
    light.toX = a.left - b.left + a.width / 2;
    light.toY = a.top - b.top + a.height / 2;
  };
  const wake = (mate) => {
    active = mate;
    mates.forEach((item) => item.classList.toggle("is-on", item === mate));
  };
  const paint = () => {
    light.x += (light.toX - light.x) * 0.09;
    light.y += (light.toY - light.y) * 0.09;
    nightScene.style.setProperty("--lx", `${light.x.toFixed(1)}px`);
    nightScene.style.setProperty("--ly", `${light.y.toFixed(1)}px`);
    frame = visible && Math.hypot(light.toX - light.x, light.toY - light.y) > 0.5 ? requestAnimationFrame(paint) : 0;
  };
  const move = () => {
    if (reduce) { light.x = light.toX; light.y = light.toY; }
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const onCall = () => callAudio && !callAudio.paused;

  wake(dot);
  aim(dot);
  light.x = light.toX;
  light.y = light.toY;
  move();

  night.addEventListener("pointermove", (event) => {
    const box = nightScene.getBoundingClientRect();
    light.toX = event.clientX - box.left;
    light.toY = event.clientY - box.top;
    pointerAt = performance.now();
    move();
  });
  mates.forEach((mate) => {
    const show = () => { if (!onCall()) wake(mate); pointerAt = performance.now(); };
    mate.addEventListener("pointerenter", show);
    mate.addEventListener("focus", () => { show(); aim(mate); move(); });
    mate.addEventListener("click", () => { show(); if (mate === dot) callPlay?.click(); });
  });
  ["play", "pause", "ended"].forEach((name) => callAudio?.addEventListener(name, () => {
    dot.classList.toggle("is-calling", onCall());
    if (onCall()) { wake(dot); aim(dot); move(); }
  }));
  window.addEventListener("resize", () => { if (active) { aim(active); move(); } });
  if ("IntersectionObserver" in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(nightScene);
  if (!reduce) {
    window.setInterval(() => {
      if (!visible || onCall() || performance.now() - pointerAt < 3500) return;
      if (nightScene.classList.contains("is-dawn")) return;
      wake(mates[(mates.indexOf(active) + 1) % mates.length]);
      aim(active);
      move();
    }, 3200);
  }

  // Scrolling turns night into morning. Only where the scene is pinned (see the CSS for when that is).
  const pin = document.getElementById("night-pin");
  const dawn = document.getElementById("dawn");
  const copy = night.querySelector(".hero-copy");
  const site = document.querySelector(".site");
  const ramp = (value, from, to) => {
    const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  const fade = (node, amount, shift) => {
    node.style.opacity = amount;
    node.style.transform = `translateY(${shift}px)`;
    node.style.visibility = amount < 0.02 ? "hidden" : "visible";
  };
  const scrub = () => {
    const pinned = getComputedStyle(pin).position === "sticky";
    const box = night.getBoundingClientRect();
    const room = box.height - pin.offsetHeight;
    const p = pinned && room > 0 ? Math.min(1, Math.max(0, (pin.offsetTop) / room)) : 0;
    const light = ramp(p, 0.12, 0.72);
    nightScene.style.setProperty("--sun", light.toFixed(3));
    nightScene.classList.toggle("is-dawn", light > 0.3);
    if (pinned) {
      fade(copy, 1 - ramp(p, 0.1, 0.36), -50 * ramp(p, 0.1, 0.36));
      fade(dawn, ramp(p, 0.5, 0.74), 40 * (1 - ramp(p, 0.5, 0.74)));
    } else {
      [copy, dawn].forEach((node) => { node.style.cssText = ""; });
    }
    night.classList.toggle("has-moved", p > 0.04);
    site?.classList.toggle("on-night", light < 0.45 && box.bottom > 120);
  };
  document.addEventListener("scroll", scrub, { passive: true });
  window.addEventListener("resize", scrub);
  scrub();
}

// Night-shift film: plays muted on its own while it is on screen, with a button for sound.
// Reduced motion, data-saver, or a browser that blocks autoplay get the round play button instead.
const film = document.querySelector(".watch-video");
const filmPlay = document.querySelector(".watch-play");
const filmSound = document.querySelector(".watch-sound");
if (film && filmPlay && filmSound) {
  const showPlayButton = () => { filmPlay.hidden = false; filmSound.hidden = true; };
  const withSound = () => {
    film.muted = false;
    film.loop = false;
    film.controls = true;
    filmPlay.hidden = true;
    filmSound.hidden = true;
  };
  filmPlay.addEventListener("click", () => { withSound(); film.play(); });
  filmSound.addEventListener("click", () => { withSound(); film.currentTime = 0; film.play(); });

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
  if (!still && "IntersectionObserver" in window) {
    film.muted = true;
    film.loop = true;
    filmPlay.hidden = true;
    filmSound.hidden = false;
    new IntersectionObserver(([entry]) => {
      if (!film.muted) return; // once they've chosen sound, scrolling never stops or starts it for them
      if (entry.isIntersecting) film.play().catch(showPlayButton);
      else film.pause();
    }, { threshold: 0.35 }).observe(film);
  }
}
