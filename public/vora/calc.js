// Leak calculator: missed calls, slow replies and quotes nobody chases, priced from the visitor's own numbers.
// Defaults come from data attributes on [data-calc], so each trade page can set its own.
import { byId } from "/vora/roster.js";
import { OFFER, STANDARD_SETUP, offerOn } from "/vora/market.js";
import { price } from "/vora/currency.js";
import { leaks, words } from "/vora/calc-math.js";

const FIELDS = { value: 200, calls: 5, callsShare: 40, replies: 3, repliesShare: 30, quotes: 5, quotesShare: 30 };
const PERCENT = new Set(["callsShare", "repliesShare", "quotesShare"]);

function setup(root) {
  const noun = root.dataset.noun || "job";
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const inputs = Object.fromEntries(Object.keys(FIELDS).map((name) => [name, root.querySelector(`[data-in="${name}"]`)]));
  let shown = 0;
  let frame = 0;

  Object.entries(inputs).forEach(([name, input]) => { input.value = root.dataset[name] || FIELDS[name]; });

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

  function render() {
    const input = Object.fromEntries(Object.entries(inputs).map(([name, el]) => [name, Number(el.value)]));
    const result = leaks(input, (id) => byId(id).monthly);
    const text = words(result, noun, price);

    Object.keys(FIELDS).forEach((name) => {
      out(name).textContent = name === "value" ? price(input.value) : PERCENT.has(name) ? `${input[name]}%` : String(input[name]);
    });
    countTo(result.total);
    out("year").textContent = text.year;
    out("won").textContent = text.won;

    const biggest = Math.max(...result.rows.map((row) => row.lost)) || 1;
    result.rows.forEach((row) => {
      out(`${row.id}-lost`).textContent = text.rows[row.id].lost;
      out(`${row.id}-note`).textContent = text.rows[row.id].note;
      out(`${row.id}-lost`).closest("li").style.setProperty("--w", (row.lost / biggest).toFixed(3));
    });
    result.packages.forEach((p) => { out(`plan-${p.id}`).textContent = text.plans[p.id]; });
    root.classList.toggle("is-zero", result.total === 0);

    const setupNote = out("setup");
    if (setupNote) {
      setupNote.textContent = offerOn()
        ? `Each package also has a ${price(STANDARD_SETUP)} set-up fee, free until ${OFFER.endsText}.`
        : `Each package also has a ${price(STANDARD_SETUP)} set-up fee.`;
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
