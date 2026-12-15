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

const needsText = document.getElementById("needs-text");
const needsFeedback = document.getElementById("need-feedback");
const samples = [
  "Send a quote for a new inquiry",
  "Confirm Thursday's appointment",
  "Reply to a customer who called",
  "Review this week's social post",
];
let sampleIndex = 0;
let sampleTimer = 0;
function showSample(index) {
  if (!needsText) return;
  sampleIndex = index % samples.length;
  needsText.textContent = samples[sampleIndex];
}
if (needsText && !reduce) {
  sampleTimer = window.setInterval(() => showSample(sampleIndex + 1), 4200);
}
function stopSamples(message) {
  window.clearInterval(sampleTimer);
  if (needsFeedback) needsFeedback.textContent = message;
}
document.getElementById("approve")?.addEventListener("click", () => {
  stopSamples("Sample only. In your workspace, you would approve this before it is sent.");
});
document.getElementById("dismiss")?.addEventListener("click", () => {
  stopSamples("Sample only. Nothing was sent.");
  showSample(sampleIndex + 1);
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
