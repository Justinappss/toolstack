// Missed-call calculator. The visitor's own estimates in, a monthly figure out.
// Defaults come from data attributes on [data-calc], so each trade page can set its own.
import { byId } from "/vora/roster.js";
import { OFFER, STANDARD_SETUP, offerOn } from "/vora/market.js";
import { price } from "/vora/currency.js";

const WEEKS_A_MONTH = 52 / 12;
const MAX_DOTS = 120;

function setup(root) {
  const monthly = byId("front").monthly;
  const noun = root.dataset.noun || "job";
  const field = (name) => root.querySelector(`[data-in="${name}"]`);
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const inputs = { missed: field("missed"), share: field("share"), value: field("value") };
  const dots = out("dots");
  let shown = 0;
  let frame = 0;

  inputs.missed.value = root.dataset.missed || 5;
  inputs.share.value = root.dataset.share || 40;
  inputs.value.value = root.dataset.value || 200;

  function countTo(target) {
    cancelAnimationFrame(frame);
    const from = shown;
    const start = performance.now();
    const reduce = document.documentElement.classList.contains("reduce");
    const step = (now) => {
      const t = reduce ? 1 : Math.min(1, (now - start) / 420);
      shown = from + (target - from) * (1 - (1 - t) ** 3);
      out("lost").textContent = price(shown);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function paintDots(calls, booked) {
    const total = Math.min(MAX_DOTS, calls);
    const lit = Math.min(total, booked);
    while (dots.children.length < total) dots.append(document.createElement("i"));
    while (dots.children.length > total) dots.lastChild.remove();
    [...dots.children].forEach((dot, index) => dot.classList.toggle("is-job", index < lit));
    out("dots-note").textContent = calls > MAX_DOTS ? `Showing ${MAX_DOTS} of ${calls} missed calls.` : "";
  }

  function render() {
    const missed = Number(inputs.missed.value);
    const share = Number(inputs.share.value);
    const value = Number(inputs.value.value);
    const callsAMonth = Math.round(missed * WEEKS_A_MONTH);
    const jobs = Math.round(callsAMonth * (share / 100));
    const lost = jobs * value;

    out("missed").textContent = String(missed);
    out("share").textContent = `${share}%`;
    out("value").textContent = price(value);
    out("calls").textContent = String(callsAMonth);
    out("jobs").textContent = String(jobs);
    out("year").textContent = price(lost * 12);
    out("price").textContent = price(monthly);
    countTo(lost);
    paintDots(callsAMonth, jobs);

    const needed = value > 0 ? Math.ceil(monthly / value) : 0;
    out("even").textContent = value > 0
      ? `Front Desk costs ${price(monthly)} a month. It pays for itself if it catches ${needed} ${needed === 1 ? noun : `${noun}s`} a month you would have missed.`
      : `Front Desk costs ${price(monthly)} a month.`;

    const bar = Math.max(lost, monthly) || 1;
    root.style.setProperty("--lost", (lost / bar).toFixed(3));
    root.style.setProperty("--cost", (monthly / bar).toFixed(3));
    root.classList.toggle("is-zero", lost === 0);

    const setupNote = out("setup");
    if (setupNote) {
      setupNote.textContent = offerOn()
        ? `Plus a ${price(STANDARD_SETUP)} set-up fee, free until ${OFFER.endsText}.`
        : `Plus a ${price(STANDARD_SETUP)} set-up fee.`;
    }
  }

  Object.values(inputs).forEach((input) => input.addEventListener("input", render));
  document.addEventListener("vora-currency", render);
  render();
}

document.querySelectorAll("[data-calc]").forEach(setup);

// Tabs for the calculator and the build-your-team chat (main page only).
const tabs = [...document.querySelectorAll('.tools-tabs [role="tab"]')];
if (tabs.length) {
  const panelOf = (t) => document.getElementById(t.getAttribute("aria-controls"));
  const show = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panelOf(t).hidden = !on;
    });
    if (focus) tab.focus();
  };
  const byHash = () => tabs.find((t) => "#" + t.getAttribute("aria-controls") === location.hash);
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      show(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
    });
  });
  show(byHash() || tabs[0]);
  addEventListener("hashchange", () => {
    const tab = byHash();
    if (tab) { show(tab); document.getElementById("tools").scrollIntoView(); }
  });
}
