import { price as money, localText } from "/vora/currency.js";
import { PACKAGES, ALLIN } from "/vora/roster.js";
import { CHECKOUT_IN_POUNDS, OFFER, STANDARD_SETUP, offerOn } from "/vora/market.js";

// The problem tiles. `hints` light a tile up while someone types; the server does the real matching.
const PROBLEMS = [
  { id: "front", hand: "front-desk", label: "Missed calls", say: "Rosie's team picks up, even when you're on a job.", hints: /\b(calls?|phones?|missed|voicemail|reception\w*|bookings?|no.?shows?)\b/i },
  { id: "sales", hand: "sales-team", label: "Slow quotes", say: "Max's team drafts your quotes and chases the quiet ones.", hints: /\b(quot\w+|leads?|enquir\w+|inquir\w+|estimates?)\b/i },
  { id: "accounts", hand: "accounting", label: "Unpaid invoices", say: "Penny's team gets invoices out and chases the late ones.", hints: /\b(invoic\w+|paid|payments?|overdue|xero|quickbooks|receipts?|bookkeeping)\b/i },
  { id: "care", hand: "customer-care", label: "Customer follow-up", say: "That's my team. We answer the questions and check in after every job.", hints: /\b(complain\w*|refunds?|aftercare|follow.?ups?|check.?ins?|rebook\w*|unhappy)\b/i },
  { id: "cleaner", hand: "cleaner", label: "Messy inbox", say: "Suds's team clears the inbox and tidies your files.", hints: /\b(inbox|emails?|spam|files?|filing|duplicates?|contacts)\b/i },
  { id: "ops", hand: "operations", label: "Rota and routes", say: "Otto's team sorts who goes where, and with which parts.", hints: /\b(rota|staff|sick|routes?|vans?|stock|suppliers?|schedul\w+)\b/i },
  { id: "marketing", hand: "marketing", label: "Quiet months", say: "Skye's team writes your posts and newsletters for you to approve.", hints: /\b(market\w+|social|posts?|posting|instagram|facebook|newsletters?|quiet)\b/i },
  { id: "reputation", hand: "reputation", label: "Too few reviews", say: "Ruby's team asks for reviews and keeps your Google profile right.", hints: /\b(reviews?|google|stars?|listings?|reputation)\b/i },
  { id: "compliance", hand: "compliance", label: "Certificates due", say: "Cass's team tracks renewals before they run out.", hints: /\b(certificat\w+|gas safe|niceic|insurance|renewals?|mot|compliance)\b/i },
];
const HELLO = "What would you hand over first? Tap as many as you like and I'll price it as you go.";
const packOf = (id) => PACKAGES.find((item) => item.id === id);
const problemOf = (id) => PROBLEMS.find((item) => item.id === id);
const $ = (id) => document.getElementById(id);

const form = $("intake-form");
const field = $("intake-text");
if (form && field) {
  const say = $("mud-say");
  const youSaid = $("mud-you");
  const picksBox = $("mud-picks");
  const replies = $("mud-replies");
  const ticket = $("mud-ticket");
  const lines = $("mud-lines");
  const total = $("mud-total");
  const setup = $("mud-setup");
  const offer = $("mud-offer");
  const talk = $("mud-ask");
  const reset = $("mud-reset");
  const buy = $("mud-buy");
  const still = document.documentElement.classList.contains("reduce") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const picked = []; // package ids, in the order they were tapped
  let whole = false; // All-In chosen
  let custom = null; // one-off priced by the server
  let turns = [];
  let busy = false;
  let run = 0; // goes up on reset, so a late answer from an old chat is ignored
  let shown = 0;
  let lastNote = "";

  const mood = (kind) => document.dispatchEvent(new CustomEvent("vora-muddy", { detail: kind }));

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(className, text, onClick) {
    const node = make("button", className, text);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  function hand(name) {
    const img = make("img");
    img.src = `/vora/hands/${name}.webp`;
    img.alt = "";
    img.width = 512;
    img.height = 512;
    img.decoding = "async";
    return img;
  }

  function speak(text) {
    say.textContent = text;
    if (!still) say.animate([{ opacity: 0.2, transform: "translateY(6px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" });
    mood("talk");
  }

  /* ---- The quote ---- */

  const sum = () => (whole ? ALLIN.monthly : picked.reduce((all, id) => all + packOf(id).monthly, 0)) + (custom ? custom.monthly : 0);
  const packSetup = () => (whole || offerOn() ? 0 : picked.length * STANDARD_SETUP);
  const setupSum = () => (whole ? ALLIN.setup : 0) + (custom ? custom.setup : 0) + packSetup();

  let counting = 0;
  function countTo(end) {
    cancelAnimationFrame(counting);
    const start = shown;
    shown = end;
    if (still || start === end) { total.textContent = money(end); return; }
    const began = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - began) / 480);
      total.textContent = money(Math.round(start + (end - start) * (1 - (1 - t) ** 3)));
      if (t < 1) counting = requestAnimationFrame(tick);
    };
    counting = requestAnimationFrame(tick);
  }

  function line(key, handName, name, job, amount, onOpen, onRemove) {
    const row = make("li", "mud-line");
    row.dataset.key = key;
    const face = make("span", "mud-face");
    face.append(hand(handName));
    const copy = make("div", "mud-line-copy");
    if (onOpen) {
      const open = button("mud-open", name, onOpen);
      open.setAttribute("aria-label", `See what's in ${name}`);
      copy.append(open);
    } else copy.append(make("b", "", name));
    copy.append(make("span", "", job));
    const cross = button("mud-x", "×", onRemove);
    cross.setAttribute("aria-label", `Remove ${name}`);
    row.append(face, copy, make("b", "mud-amount", money(amount)), cross);
    return row;
  }

  const openPackage = (id) => document.dispatchEvent(new CustomEvent("vora-open-package", { detail: id }));

  function render() {
    const before = new Set([...lines.children].map((row) => row.dataset.key));
    const rows = [];
    if (whole) rows.push(line("allin", "all-in", "The Whole Crew", "All 9 packages, 36 AI staff", ALLIN.monthly, () => openPackage("allin"), () => { whole = false; render(); speakTotal(); focusTiles(); }));
    else picked.forEach((id) => rows.push(line(id, problemOf(id).hand, packOf(id).name, problemOf(id).label, packOf(id).monthly, () => openPackage(id), () => { toggle(id); focusTiles(); })));
    if (custom) rows.push(line("custom", "customer-care", "Built for you", custom.job, custom.monthly, null, () => { custom = null; render(); speakTotal(); focusTiles(); }));
    lines.replaceChildren(...rows);
    if (!still) rows.filter((row) => !before.has(row.dataset.key)).forEach((row) => row.animate([{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.3,1)" }));

    const filled = rows.length > 0;
    ticket.classList.toggle("has-lines", filled);
    const once = setupSum();
    const free = !whole && offerOn() && picked.length ? ` · ${OFFER.name}: no set-up fee` : "";
    setup.textContent = once ? `Plus ${money(once)} once, to set up${free}` : free ? free.slice(3) : filled ? "No set-up fee" : "";
    countTo(sum());

    const separate = picked.reduce((all, id) => all + packOf(id).monthly, 0);
    offer.hidden = whole || separate <= ALLIN.monthly;
    $("mud-offer-text").textContent = `All 9 packages cost ${money(ALLIN.monthly)} a month, after ${money(ALLIN.setup)} to set up.`;

    picksBox.querySelectorAll("button").forEach((tile) => {
      const on = whole || picked.includes(tile.dataset.id);
      tile.classList.toggle("is-in", on);
      tile.setAttribute("aria-pressed", String(on));
    });
    reset.hidden = !filled && !turns.length;

    // One package: buy it here. The Whole Crew is two purchases, so open its panel. Anything else: talk to us.
    const one = !whole && !custom && picked.length === 1 ? packOf(picked[0]) : null;
    buy.hidden = !CHECKOUT_IN_POUNDS || !(one || (whole && !custom));
    if (one) { buy.href = one.checkout; buy.textContent = `Get started with ${one.name}`; }
    else if (whole) { buy.href = "#pricing"; buy.textContent = "Get started with the Whole Crew"; }
    talk.classList.toggle("is-quiet", !buy.hidden);
    talk.textContent = buy.hidden ? "Talk to us about this" : "Got a question? Talk to us";
  }

  // The button that was just pressed has gone, so put keyboard users somewhere sensible.
  function focusTiles() {
    (picksBox.hidden ? reset : picksBox.querySelector("button")).focus({ preventScroll: true });
  }

  function jump(from, key) {
    const target = lines.querySelector(`[data-key="${key}"] .mud-face`);
    if (still || !from || !target) return;
    const a = from.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    if (b.top > window.innerHeight) return; // quote is off screen on phones
    const flyer = from.cloneNode();
    flyer.className = "mud-flyer";
    Object.assign(flyer.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(flyer);
    target.style.visibility = "hidden";
    const dx = b.left + b.width / 2 - a.left - a.width / 2;
    const dy = b.top + b.height / 2 - a.top - a.height / 2;
    const hop = flyer.animate([
      { transform: "none" },
      { transform: `translate(${dx * 0.5}px, ${Math.min(0, dy) - 70}px) scale(1.35) rotate(14deg)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${b.width / a.width})` },
    ], { duration: 560, easing: "cubic-bezier(.4,0,.3,1)" });
    const land = () => { flyer.remove(); target.style.visibility = ""; };
    hop.onfinish = land;
    hop.oncancel = land;
  }

  const speakTotal = () => speak(sum() ? `No problem, I've taken that off. You're at ${money(sum())} a month.` : HELLO);

  function toggle(id, from) {
    if (whole) {
      speak("The Whole Crew already covers that one.");
      return;
    }
    const at = picked.indexOf(id);
    if (at >= 0) {
      picked.splice(at, 1);
      render();
      speakTotal();
      return;
    }
    picked.push(id);
    render();
    jump(from, id);
    const separate = sum();
    speak(`${problemOf(id).say} ${picked.length + (custom ? 1 : 0) > 1 ? `That makes ${money(separate)} a month.` : `That's ${money(separate)} a month.`}`);
  }

  function takeWhole() {
    whole = true;
    custom = null;
    render();
    speak(`Everyone's in. ${money(ALLIN.monthly)} a month for all 9 packages, after ${money(ALLIN.setup)} to set up.`);
  }

  PROBLEMS.forEach((item) => {
    const tile = button("mud-tile", "", () => toggle(item.id, tile.querySelector("img")));
    tile.dataset.id = item.id;
    tile.append(hand(item.hand), make("span", "", item.label));
    picksBox.append(tile);
  });

  $("mud-switch").addEventListener("click", () => { takeWhole(); talk.focus({ preventScroll: true }); });

  buy.addEventListener("click", (event) => {
    if (!whole) return;
    event.preventDefault();
    openPackage("allin");
  });

  talk.addEventListener("click", () => {
    const notes = $("notes");
    if (!notes || (notes.value.trim() && notes.value !== lastNote)) return; // keep anything they wrote
    const names = whole ? ["The Whole Crew"] : picked.map((id) => packOf(id).name);
    if (custom) names.push(`a one-off for "${custom.job}"`);
    const once = setupSum();
    notes.value = `I'm interested in ${names.join(", ")}. Muddy's price was ${money(sum())} a month${once ? ` plus ${money(once)} to set up` : ""}.`;
    lastNote = notes.value;
  });

  /* ---- Typing to Muddy ---- */

  field.addEventListener("input", () => {
    if (turns.length) return;
    let count = 0;
    let first = null;
    PROBLEMS.forEach((item) => {
      const hit = item.hints.test(field.value);
      picksBox.querySelector(`[data-id="${item.id}"]`).classList.toggle("is-hint", hit);
      if (hit) { count += 1; first = first || item; }
    });
    const text = !count ? "Go on, I'm listening." : count === 1 ? `Sounds like one for ${packOf(first.id).who}. Send it and I'll check.` : "A few of the team could help with that. Send it and I'll check.";
    if (field.value.trim() && say.textContent !== text) speak(text);
  });

  function setBusy(on) {
    busy = on;
    say.classList.toggle("is-thinking", on);
    form.querySelector("button").disabled = on;
    if (on) {
      replies.replaceChildren();
      say.textContent = "Let me think…";
      mood("thinking");
    }
  }

  function showReplies(items) {
    replies.replaceChildren(...items.map(({ label, turn, main }) => button(main ? "mud-chip is-main" : "mud-chip", label, () => send(label, turn))));
  }

  function land(reply) {
    if (reply.card) {
      if (reply.card.id === "allin") { whole = true; custom = null; }
      else if (!whole && !picked.includes(reply.card.id)) picked.push(reply.card.id);
    } else if (reply.custom) {
      askSpecial(turns.find((turn) => turn.type === "text").text);
      return;
    }
    render();
    if (!reply.card && !reply.custom) return;
    if (reply.card) speak(`${reply.card.name.replace(/^All-In: /, "")} is on your quote. That makes ${money(sum())} a month.`);
    else speak(`I've put that on your quote as a one-off, at ${money(custom.monthly)} a month plus ${money(custom.setup)} to set up.`);
    if (window.matchMedia("(max-width: 1100px)").matches) ticket.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  }

  async function send(label, turn) {
    if (busy) return;
    const mine = run;
    turns.push(turn);
    picksBox.hidden = true;
    reset.hidden = false;
    youSaid.hidden = false;
    youSaid.textContent = label;
    setBusy(true);
    let reply = null;
    try {
      const response = await fetch("/api/vora-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turns }),
      });
      reply = (await response.json()).reply;
    } catch {
      reply = null;
    }
    if (mine !== run) return;
    setBusy(false);
    if (!reply || typeof reply.text !== "string") {
      turns.pop();
      speak("That didn't go through. Try it once more.");
      showReplies([{ label: "Try again", turn, main: true }]);
      return;
    }
    if (!reply.card && !reply.custom) speak(localText(reply.text));
    form.hidden = reply.expect !== "text";
    if (reply.expect === "choice" && Array.isArray(reply.choices)) {
      showReplies(reply.choices.map((item) => ({ label: item.label, turn: { type: "choice", choice: item.id }, main: item.id === "yes" })));
      replies.firstChild.focus({ preventScroll: true });
    } else if (reply.expect === "done") {
      land(reply);
      replies.replaceChildren(button("mud-chip is-main", "Add something else", () => { startAgain(false); focusTiles(); }));
    } else {
      field.placeholder = "Or type your answer";
      if (Array.isArray(reply.suggest)) showReplies(reply.suggest.map((text) => ({ label: text, turn: { type: "text", text } })));
      (replies.firstChild || field).focus({ preventScroll: true });
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = field.value.trim();
    if (!text || busy) return;
    field.value = "";
    send(text, { type: "text", text });
  });

  function startAgain(clear) {
    run += 1;
    turns = [];
    if (clear) {
      picked.length = 0;
      whole = false;
      custom = null;
    }
    setBusy(false);
    replies.replaceChildren();
    youSaid.hidden = true;
    form.hidden = false;
    picksBox.hidden = false;
    field.value = "";
    field.placeholder = "Or type it here";
    picksBox.querySelectorAll(".is-hint").forEach((tile) => tile.classList.remove("is-hint"));
    render();
    speak(clear ? HELLO : "What else is eating your time?");
  }
  reset.addEventListener("click", () => { startAgain(true); focusTiles(); });

  document.addEventListener("vora-currency", render);

  // Muddy leans towards the pointer.
  const card = document.querySelector(".mud");
  const avatar = card.querySelector(".intake-avatar");
  if (!still && window.matchMedia("(hover: hover)").matches) {
    card.addEventListener("pointermove", (event) => {
      const box = avatar.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / 420));
      const y = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height / 2) / 420));
      avatar.style.transform = `translate(${x * 7}px, ${y * 5}px) rotate(${x * 9}deg)`;
    });
    card.addEventListener("pointerleave", () => { avatar.style.transform = ""; });
  }

  say.textContent = HELLO;
  render();
}

const quoteForm = document.getElementById("quote-form");
const quoteResult = document.getElementById("quote-result");
if (quoteForm && quoteResult) {
  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(quoteForm);
    quoteResult.replaceChildren();
    const note = document.createElement("p");
    note.textContent = "Sending to Muddy…";
    quoteResult.append(note);
    let ok = false;
    try {
      const response = await fetch("/api/vora-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "proposal",
          name: String(data.get("name") || ""),
          business: String(data.get("business") || ""),
          email: String(data.get("email") || ""),
          problem: String(data.get("problem") || ""),
        }),
      });
      const payload = await response.json();
      ok = response.ok && payload.ok === true;
      if (!response.ok && payload.error) note.textContent = payload.error;
    } catch {
      ok = false;
    }
    if (!ok) {
      if (note.textContent.startsWith("Sending")) note.textContent = "That didn't go through. Try again in a moment.";
      return;
    }
    quoteForm.hidden = true;
    const card = document.createElement("div");
    card.className = "special-done";
    const title = document.createElement("h3");
    title.textContent = `Thanks, ${String(data.get("name") || "").trim().split(/\s+/)[0]}. Muddy's passed it on.`;
    const body = document.createElement("p");
    body.textContent = `We'll look at what you need and email ${String(data.get("email") || "").trim()} with a price within 2 working days.`;
    card.append(title, body);
    quoteResult.replaceChildren(card);
  });
}

// Muddy's chat sends jobs that aren't a package here, already filled in.
function askSpecial(job) {
  const say = document.getElementById("mud-say");
  if (say) say.textContent = "That sounds like a special build, so we'll price it ourselves. Leave your email in the form I've opened for you and we'll come back within 2 working days.";
  const problem = document.getElementById("quote-problem");
  const block = document.getElementById("custom-quote");
  if (!problem || !block || !quoteForm || quoteForm.hidden) return;
  if (!problem.value.trim()) problem.value = job.slice(0, 1000);
  setTimeout(() => {
    window.scrollTo({ top: block.getBoundingClientRect().top + window.scrollY - 110, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.getElementById("quote-name")?.focus({ preventScroll: true });
  }, 1400);
}
