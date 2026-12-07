const reduce = document.documentElement.classList.contains("reduce")
  || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const LINES = {
  dot: "I'll grab every call, even at 2am.",
  pip: "I'll answer the questions they keep asking.",
  tally: "I won't let a quote go quiet.",
  tick: "I'll keep the diary tidy for you.",
  spark: "I'll turn your work into posts.",
  bolt: "I'll keep the paperwork in order.",
  care: "Ask me anything, I'll sort it.",
};

const MOVES = { dot: "nod", pip: "wink", tally: "hop", tick: "dhop", spark: "spin", bolt: "salute" };
const NAMES = { dot: "Dot", pip: "Pip", tally: "Tally", tick: "Tick", spark: "Spark", bolt: "Bolt", care: "Muddy" };

function speech(text) {
  const el = document.createElement("span");
  el.className = "alive-speech";
  el.setAttribute("aria-hidden", "true");
  el.textContent = text;
  return el;
}

function wrapTeam(img, id, delay) {
  const panel = img.closest(".mascot-panel");
  if (!panel || panel.classList.contains("alive")) return panel;
  panel.classList.add("alive");
  panel.dataset.bot = id;
  panel.dataset.move = MOVES[id];
  panel.style.setProperty("--alive-delay", delay + "s");
  panel.tabIndex = 0;
  panel.setAttribute("role", "button");
  panel.setAttribute("aria-label", NAMES[id] + ". " + LINES[id] + " Activate to see a short move. The See the job button below flips the card.");
  const stage = document.createElement("span");
  stage.className = "alive-stage";
  const tilt = document.createElement("span");
  tilt.className = "alive-tilt";
  const body = document.createElement("span");
  body.className = "alive-body";
  img.replaceWith(stage);
  body.append(img);
  tilt.append(body);
  stage.append(tilt);
  panel.prepend(speech(LINES[id]));
  panel.append(stage);
  return panel;
}

function wrapCare(card) {
  if (!card || card.dataset.alive === "1") return card;
  card.dataset.alive = "1";
  card.classList.add("alive-care");
  const face = card.querySelector(".pkg-face") || card.querySelector(".pkg-panel");
  if (face) face.before(speech(LINES.care));
  const label = card.getAttribute("aria-label") || "Customer Care";
  if (!label.includes("Ask me anything")) {
    card.setAttribute("aria-label", label + " " + LINES.care);
  }
  return card;
}

function show(el, on) {
  el.classList.toggle("is-say", on);
}

function act(el) {
  if (reduce) return;
  el.classList.remove("is-act");
  void el.offsetWidth;
  el.classList.add("is-act");
  window.setTimeout(() => el.classList.remove("is-act"), 900);
}

function bindAlive(el) {
  if (el._aliveBound) return;
  el._aliveBound = true;
  const say = () => { show(el, true); el.classList.add("is-hover"); };
  const hide = () => { show(el, false); el.classList.remove("is-hover"); el.style.setProperty("--tilt", "0deg"); };
  el.addEventListener("pointerenter", say);
  el.addEventListener("pointerleave", hide);
  el.addEventListener("focus", say);
  el.addEventListener("blur", hide);
  el.addEventListener("pointermove", (event) => {
    if (reduce) return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    const deg = Math.max(-8, Math.min(8, x * 14));
    el.style.setProperty("--tilt", deg.toFixed(2) + "deg");
    el.style.setProperty("--tilt-y", (y * -6).toFixed(2) + "deg");
  });
  el.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = el.classList.contains("is-say");
    if (open && event.detail > 0 && el._said) {
      hide();
      el._said = false;
    } else {
      say();
      el._said = true;
      act(el);
    }
  });
  el.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    if (el.classList.contains("is-say") && el._said) {
      hide();
      el._said = false;
    } else {
      say();
      el._said = true;
      act(el);
    }
  });
}

function bindCare(card) {
  if (!card || card._aliveBound) return;
  card._aliveBound = true;
  const say = () => card.classList.add("is-say", "is-hover");
  const hide = () => card.classList.remove("is-say", "is-hover");
  card.addEventListener("pointerenter", say);
  card.addEventListener("pointerleave", hide);
  card.addEventListener("focus", say);
  card.addEventListener("blur", hide);
}

function bootTeam() {
  const ids = ["dot", "pip", "tally", "tick", "spark", "bolt"];
  ids.forEach((id, i) => {
    const img = document.querySelector('#team img.team-plush[src*="team-' + id + '"]');
    if (!img) return;
    const panel = wrapTeam(img, id, i * 0.38);
    bindAlive(panel);
  });
}

function bootCare() {
  const card = document.querySelector('#pricing .pkg[data-id="care"]');
  if (!card) return;
  wrapCare(card);
  bindCare(card);
}

function muddy(kind) {
  const av = document.querySelector(".intake-avatar");
  if (!av) return;
  if (kind === "thinking") {
    av.classList.remove("is-waving", "is-talking");
    av.classList.add("is-thinking");
  } else if (kind === "talk") {
    av.classList.remove("is-thinking");
    av.classList.add("is-talking");
    window.setTimeout(() => av.classList.remove("is-talking"), 500);
  } else if (kind === "wave" && !reduce) {
    av.classList.remove("is-thinking");
    av.classList.add("is-waving");
    window.setTimeout(() => av.classList.remove("is-waving"), 1000);
  }
}

function bootIntake() {
  const av = document.querySelector(".intake-avatar");
  if (!av) return;
  av.removeAttribute("aria-hidden");
  av.setAttribute("role", "img");
  av.setAttribute("aria-label", "Muddy, the intake assistant. " + LINES.care);
  if (!av.querySelector(".intake-typing")) {
    const dots = document.createElement("span");
    dots.className = "intake-typing";
    dots.setAttribute("aria-hidden", "true");
    dots.innerHTML = "<i></i><i></i><i></i>";
    av.append(dots);
  }
  const wave = () => muddy("wave");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        wave();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(av.closest(".intake-card") || av);
  } else wave();
  document.addEventListener("vora-muddy", (event) => muddy(event.detail));
}

bootTeam();
bootCare();
bootIntake();
document.addEventListener("vora-scan", bootCare);
