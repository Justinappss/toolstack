import { ALLIN, CHIPS, PACKAGES, POPULAR, TRADES, byId } from "/vora/roster.js";
import { price as local } from "/vora/currency.js";

const reduce = document.documentElement.classList.contains("reduce");
// Every package has a one-time set-up fee (Gumroad product: setupCheckout in roster.js). The holiday offer waives it until the end date, then it comes back by itself.
// All-In keeps its own set-up fee (ALLIN.setup) and is not part of the offer.
export const STANDARD_SETUP = 249;
export const OFFER = { name: "Christmas offer", ends: "2027-01-06", endsText: "6 January" };
export const offerOn = () => new Date() <= new Date(`${OFFER.ends}T23:59:59`);
const setupOf = (pkg) => pkg.id === "allin" ? pkg.setup || 0 : offerOn() ? 0 : STANDARD_SETUP;
const waived = (pkg) => pkg.id !== "allin" && offerOn() ? STANDARD_SETUP : 0;
const money = (pkg) => setupOf(pkg) ? `${local(setupOf(pkg))} setup + ${local(pkg.monthly)}/month` : `${local(pkg.monthly)}/month`;

function offerLine(pkg) {
  if (!waived(pkg)) return null;
  const line = el("p", "pkg-offer");
  line.append(el("s", "", `${local(STANDARD_SETUP)} set-up`), el("b", "", "Free"), document.createTextNode(` · ${OFFER.name}, ends ${OFFER.endsText}`));
  return line;
}

function renderOffer() {
  const host = document.getElementById("offer-banner");
  if (!host) return;
  host.hidden = !offerOn();
  if (host.hidden) return;
  host.replaceChildren();
  const tag = el("span", "offer-tag", `❄ ${OFFER.name}`);
  const text = el("p", "");
  text.append(el("b", "", "No set-up fee on any of the 9 packages."), document.createTextNode(` Normally ${local(STANDARD_SETUP)}. Start before ${OFFER.endsText} and it's free.`));
  host.append(tag, text);
}

// All 11 Gumroad products charge in pounds (checked 17 Dec 2026). Set false to swap buying for demo calls.
export const CHECKOUT_IN_POUNDS = true;

function cartOffers(pkg) {
  const checkout = pkg && pkg.checkout;
  if (!checkout) return [];
  if (typeof checkout === "string" && setupOf(pkg)) {
    if (!pkg.setupCheckout) return [{ href: "#demo", label: "Book a demo call", aria: `Book a demo call about ${pkg.name}` }];
    return [
      { href: pkg.setupCheckout, label: `Buy one-time setup · ${local(setupOf(pkg))}`, aria: `Buy ${pkg.name} one-time setup for ${local(setupOf(pkg))}` },
      { href: checkout, label: `Add membership · ${local(pkg.monthly)}/mo`, aria: `Add ${pkg.name} monthly membership, ${local(pkg.monthly)} a month` },
    ];
  }
  if (typeof checkout === "string") {
    return [{ href: checkout, label: "Get started", aria: `Get started with ${pkg.name}, ${money(pkg)}` }];
  }
  const offers = [];
  if (checkout.setup) {
    offers.push({
      href: checkout.setup,
      label: `Buy one-time setup · ${local(pkg.setup)}`,
      aria: `Buy ${pkg.name} one-time setup for ${local(pkg.setup)}`,
    });
  }
  if (checkout.monthly) {
    offers.push({
      href: checkout.monthly,
      label: `Add membership · ${local(pkg.monthly)}/mo`,
      aria: `Add ${pkg.name} monthly membership, ${local(pkg.monthly)} a month`,
    });
  }
  return offers;
}

function cartLink(offer) {
  const link = document.createElement("a");
  link.className = "btn btn-primary pkg-buy";
  link.href = offer.href;
  link.textContent = offer.label;
  if (offer.aria) link.setAttribute("aria-label", offer.aria);
  // Checkout is on checkout.toolstack.tech, which the Gumroad overlay doesn't catch, so open it in a new tab and keep the cart steps here.
  if (offer.href.startsWith("https://")) { link.target = "_blank"; link.rel = "noopener"; }
  link.addEventListener("click", (event) => event.stopPropagation());
  return link;
}

function appendCartLinks(parent, pkg) {
  if (!CHECKOUT_IN_POUNDS) {
    parent.append(cartLink({ href: "#demo", label: "Book a demo call", aria: `Book a demo call about ${pkg.name}` }));
    return;
  }
  cartOffers(pkg).forEach((offer) => parent.append(cartLink(offer)));
  if (parent.classList.contains("drawer-actions")) return; // the panel has its own demo button
  const talk = el("a", "pkg-talk", "Got a question? Talk to us");
  talk.href = "#demo";
  talk.addEventListener("click", (event) => event.stopPropagation());
  parent.append(talk);
}

const LEAD = 3;

const state = {
  chip: "all",
  trade: "all",
  sort: "popular",
  crew: [],
  open: null,
  tab: "front",
  playing: null,
  all: false,
};

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

const HANDS = {
  front: "front-desk",
  care: "customer-care",
  sales: "sales-team",
  accounts: "accounting",
  cleaner: "cleaner",
  ops: "operations",
  marketing: "marketing",
  reputation: "reputation",
  compliance: "compliance",
  allin: "all-in",
};

function face(id, label) {
  const wrap = el("div", "pkg-panel pkg-face");
  wrap.dataset.hand = id;
  const img = document.createElement("img");
  img.className = "pkg-hand";
  img.src = `/vora/hands/${HANDS[id]}.webp`;
  img.alt = label ? `${label} character: a friendly smiling hand` : "";
  img.width = 512;
  img.height = 512;
  img.decoding = "async";
  img.loading = "lazy";
  img.draggable = false;
  const loop = el("div", "pkg-loop");
  loop.hidden = true;
  loop.append(el("p", "pkg-loop-title"), el("p", "pkg-loop-line"), el("p", "pkg-loop-end"));
  wrap.append(img, loop);
  return wrap;
}

function paintLoop(host, step) {
  const box = host.querySelector(".pkg-loop");
  if (!box) return;
  host.classList.add("is-playing");
  box.hidden = false;
  box.querySelector(".pkg-loop-title").textContent = step.title;
  box.querySelector(".pkg-loop-line").textContent = step.line;
  const end = box.querySelector(".pkg-loop-end");
  end.textContent = step.end || "";
  end.hidden = !step.end;
}

function stopPlay(host) {
  if (!host) return;
  window.clearInterval(host._loopTimer);
  host._loopTimer = 0;
  host.classList.remove("is-playing");
  const box = host.querySelector(".pkg-loop");
  if (box) box.hidden = true;
  if (state.playing === host) state.playing = null;
}

function playOnce(host, steps) {
  if (reduce || !host || !steps || !steps.length) return;
  if (state.playing && state.playing !== host) stopPlay(state.playing);
  stopPlay(host);
  state.playing = host;
  let index = 0;
  paintLoop(host, steps[0]);
  const started = performance.now();
  host._loopTimer = window.setInterval(() => {
    index += 1;
    if (index >= steps.length || performance.now() - started > 8000) {
      stopPlay(host);
      return;
    }
    paintLoop(host, steps[index]);
  }, 1500);
}

const perStaff = (pkg) => `${pkg.bots.length} AI staff in one package · about ${local(Math.round(pkg.monthly / pkg.bots.length))} each a month`;

function roster(pkg) {
  const list = el("ul", "pkg-roster");
  list.setAttribute("aria-label", `${pkg.bots.length} AI staff included`);
  pkg.bots.forEach((bot) => {
    const row = el("li", "");
    const badge = el("span", "pkg-roster-mark", bot.name[0]);
    badge.setAttribute("aria-hidden", "true");
    row.append(badge, el("strong", "", bot.name), el("span", "", bot.role));
    list.append(row);
  });
  return list;
}

function card(pkg) {
  const article = el("article", "pkg");
  article.dataset.id = pkg.id;
  article.dataset.fn = pkg.fn;
  article.append(face(pkg.id, pkg.who));
  if (pkg.id === "front") article.append(el("span", "pkg-start", "Start here"));
  const body = el("div", "pkg-body");
  body.append(el("p", "pkg-team", `Team of ${pkg.bots.length} · led by ${pkg.who}`));
  body.append(el("h3", "pkg-name", pkg.name));
  body.append(el("p", "pkg-pitch", pkg.pitch));
  if (pkg.id === "front") body.append(el("p", "pkg-each", "Includes 300 call minutes a month."));
  body.append(roster(pkg));
  body.append(el("p", "pkg-price", money(pkg)));
  const cardOffer = offerLine(pkg);
  if (cardOffer) body.append(cardOffer);
  body.append(el("p", "pkg-each", perStaff(pkg)));
  const actions = el("div", "pkg-actions");
  appendCartLinks(actions, pkg);
  const open = el("button", "pkg-open", "Open ›");
  open.type = "button";
  open.setAttribute("aria-label", `Open ${pkg.name}`);
  open.addEventListener("click", (event) => {
    event.stopPropagation();
    openDrawer(pkg.id);
  });
  actions.append(open);
  body.append(actions);
  const flag = el("span", "pkg-flag", "✓ In your team");
  flag.hidden = true;
  body.append(flag);
  article.append(body);
  article._pkg = pkg;
  return article;
}

function renderGrid() {
  const grid = document.getElementById("pkg-grid");
  if (!grid) return;
  const list = PACKAGES.filter((pkg) => state.chip === "all" || pkg.fn === state.chip);
  const order = TRADES[state.trade] || POPULAR;
  list.sort((a, b) => {
    if (state.sort === "price") return a.monthly - b.monthly || a.name.localeCompare(b.name);
    if (state.sort === "bots") return a.bots.length - b.bots.length || a.name.localeCompare(b.name);
    // Trade landing pages can put one package first (<body data-first="front">).
    const first = document.body.dataset.first;
    if (first && (a.id === first || b.id === first)) return a.id === first ? -1 : 1;
    return order.indexOf(a.id) - order.indexOf(b.id);
  });
  grid.replaceChildren();
  list.forEach((pkg, index) => {
    const node = card(pkg);
    node.hidden = !state.all && index >= LEAD;
    if (state.crew.includes(pkg.id)) node.classList.add("is-in");
    const boosted = state.trade !== "all" && order.indexOf(pkg.id) < 3;
    node.classList.toggle("is-fit", boosted);
    const flag = node.querySelector(".pkg-flag");
    if (flag) flag.hidden = !state.crew.includes(pkg.id);
    grid.append(node);
  });
  const empty = document.getElementById("pkg-empty");
  if (empty) empty.hidden = list.length > 0;
  document.dispatchEvent(new Event("vora-scan"));
}

function renderAllIn() {
  const host = document.getElementById("allin");
  if (!host) return;
  host.className = "allin";
  host.replaceChildren();
  const stage = el("div", "allin-stage");
  stage.append(face("allin", "The Whole Crew"));
  const copy = el("div", "allin-copy");
copy.append(el("p", "allin-kicker", `Best value · all 9 packages · ${PACKAGES.reduce((sum, item) => sum + item.bots.length, 0)} AI staff`));
  copy.append(el("h3", "", "All-In: The Whole Crew"));
  copy.append(el("p", "pkg-pitch", ALLIN.pitch));
  const prices = el("p", "allin-prices");
  const was = el("s", "", `${local(ALLIN.wasMonthly)}/month`);
  prices.append(was, document.createTextNode(`  ${local(ALLIN.setup)} setup + ${local(ALLIN.monthly)}/month`));
  copy.append(prices);
  const staff = PACKAGES.reduce((sum, item) => sum + item.bots.length, 0);
  copy.append(el("p", "pkg-each", `${staff} AI staff · about ${local(Math.round(ALLIN.monthly / staff))} each a month`));
  copy.append(el("p", "note", `You save ${local(ALLIN.saveMonthly)} a month versus buying the packages separately.`));
  copy.append(el("p", "note", `The ${local(ALLIN.monthly)}/mo membership starts after setup.`));
  const actions = el("div", "pkg-actions");
  appendCartLinks(actions, ALLIN);
  const open = el("button", "btn btn-quiet", "See the Whole Crew");
  open.type = "button";
  open.addEventListener("click", () => openDrawer("allin"));
  actions.append(open);
  copy.append(actions);
  host.append(stage, copy);
  host.classList.toggle("is-in", state.crew.includes("allin"));
}

function staffCard(bot) {
  const card = el("article", "staff");
  const top = el("div", "staff-top");
  const mark = el("span", "staff-mark", bot.name[0]);
  mark.setAttribute("aria-hidden", "true");
  const name = el("div", "");
  name.append(el("h4", "", bot.name), el("p", "staff-role", bot.role));
  top.append(mark, name);
  card.append(top, el("p", "staff-line", bot.line));
  const steps = el("ol", "staff-steps");
  steps.setAttribute("aria-label", `How ${bot.name} works`);
  bot.loop.forEach((item) => {
    const li = el("li", "");
    li.append(el("b", "", item.title), el("span", "", item.line));
    steps.append(li);
  });
  card.append(steps);
  return card;
}

function staffGrid(bots) {
  const grid = el("div", "staff-grid");
  bots.forEach((bot) => grid.append(staffCard(bot)));
  return grid;
}

const PROMISES = [
  "Set up and looked after by Justin",
  "Uses your business details, so replies sound like you",
  "Drafts everything. Nothing goes out without your yes",
  "One monthly price for the whole team",
];

function fillDrawer(id) {
  const pkg = byId(id);
  const drawer = document.getElementById("pkg-drawer");
  const body = document.getElementById("drawer-body");
  const title = document.getElementById("drawer-title");
  if (!pkg || !drawer || !body) return;
  state.open = id;
  title.textContent = pkg.name;
  body.replaceChildren();
  const source = document.querySelector(id === "allin" ? "#allin" : `.pkg[data-id="${id}"]`);
  const glow = source ? getComputedStyle(source).getPropertyValue("--glow").trim() : "";
  drawer.querySelector(".drawer-panel").style.setProperty("--glow", glow || "#5eead4");
  const staffCount = id === "allin" ? PACKAGES.reduce((sum, item) => sum + item.bots.length, 0) : pkg.bots.length;

  const head = el("div", "drawer-head");
  head.append(face(id, pkg.who));
  const who = el("div", "drawer-intro");
  who.append(el("p", "pkg-team", id === "allin" ? `All 9 packages · ${staffCount} AI staff` : `Team of ${staffCount} · led by ${pkg.who}`));
  who.append(el("p", "pkg-pitch", pkg.pitch));
  const price = el("div", "drawer-price");
  price.append(el("p", "pkg-price", money(pkg)));
  const drawerOffer = offerLine(pkg);
  if (drawerOffer) price.append(drawerOffer);
  if (id === "front") price.append(el("p", "pkg-each", "Your own local number, 300 call minutes a month, then 25p a minute. You choose Dot's voice."));
  price.append(el("p", "pkg-each", `${staffCount} AI staff · about ${local(Math.round(pkg.monthly / staffCount))} each a month`));
  if (id === "allin") price.append(el("p", "pkg-each", `The ${local(ALLIN.monthly)}/mo membership starts after setup.`));
  who.append(price);
  head.append(who);
  body.append(head);

  body.append(el("h3", "drawer-label", id === "allin" ? "Who you get, department by department" : `Who you get: ${staffCount} AI staff`));
  if (id === "allin") {
    const tabs = el("div", "drawer-tabs");
    tabs.setAttribute("role", "tablist");
    PACKAGES.forEach((item) => {
      const tab = el("button", "drawer-tab", item.name);
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(item.id === state.tab));
      tab.classList.toggle("on", item.id === state.tab);
      tab.addEventListener("click", () => {
        state.tab = item.id;
        fillDrawer("allin");
      });
      tabs.append(tab);
    });
    body.append(tabs);
    body.append(staffGrid(byId(state.tab).bots));
  } else {
    body.append(staffGrid(pkg.bots));
  }

  const promises = el("ul", "drawer-promises");
  PROMISES.forEach((line) => promises.append(el("li", "", line)));
  body.append(el("h3", "drawer-label", "Every package includes"), promises);
  const actions = el("div", "drawer-actions");
  if (CHECKOUT_IN_POUNDS) appendCartLinks(actions, pkg);
  const add = el("button", "btn btn-primary", state.crew.includes(id) ? "Remove from my team" : "Add to my team");
  add.type = "button";
  add.addEventListener("click", () => {
    const adding = !state.crew.includes(id);
    toggleCrew(id);
    if (adding) closeDrawer();
  });
  const demo = el("a", "btn btn-ghost", "Book a demo call");
  demo.href = "#demo";
  demo.addEventListener("click", closeDrawer);
  actions.append(add, demo);
  if (id !== "allin") {
    const link = el("button", "text-link", "Or get every department with All-In");
    link.type = "button";
    link.addEventListener("click", () => openDrawer("allin"));
    actions.append(link);
  }
  body.append(actions);
  drawer.hidden = false;
  document.body.classList.add("drawer-open");
  document.getElementById("drawer-close")?.focus();
}

function openDrawer(id) {
  fillDrawer(id);
}

function closeDrawer() {
  const drawer = document.getElementById("pkg-drawer");
  if (!drawer || drawer.hidden) return;
  const id = state.open;
  drawer.querySelectorAll(".pkg-panel").forEach((panel) => stopPlay(panel));
  drawer.hidden = true;
  document.body.classList.remove("drawer-open");
  state.open = null;
  document.querySelector(`.pkg[data-id="${id}"]`)?.focus();
}

const CART_KEY = "vora-team";

function saveCrew() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(state.crew)); } catch {}
}

function loadCrew() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    state.crew = Array.isArray(saved) ? saved.filter((id) => byId(id)) : [];
  } catch {
    state.crew = [];
  }
}

function toggleCrew(id) {
  const adding = !state.crew.includes(id);
  if (id === "allin") {
    state.crew = adding ? ["allin"] : [];
  } else if (!adding) {
    state.crew = state.crew.filter((item) => item !== id);
  } else {
    state.crew = state.crew.filter((item) => item !== "allin");
    state.crew.push(id);
  }
  saveCrew();
  renderGrid();
  renderAllIn();
  renderTray(adding);
  if (document.getElementById("cart-sheet")?.hidden === false) fillCart();
  if (state.open) fillDrawer(state.open);
}

function crewTotals() {
  const items = state.crew.map(byId).filter(Boolean);
  const staffOf = (pkg) => pkg.id === "allin" ? PACKAGES.reduce((sum, item) => sum + item.bots.length, 0) : pkg.bots.length;
  return {
    items,
    monthly: items.reduce((sum, pkg) => sum + pkg.monthly, 0),
    setup: items.reduce((sum, pkg) => sum + setupOf(pkg), 0),
    saved: items.reduce((sum, pkg) => sum + waived(pkg), 0),
    staff: items.reduce((sum, pkg) => sum + staffOf(pkg), 0),
    staffOf,
  };
}

function renderTray(bump) {
  const tray = document.getElementById("crew");
  if (!tray) return;
  const { items, monthly, staff } = crewTotals();
  if (!items.length) {
    tray.hidden = true;
    tray.replaceChildren();
    return;
  }
  tray.hidden = false;
  tray.replaceChildren();
  const count = el("span", "crew-count", String(items.length));
  count.setAttribute("aria-hidden", "true");
  const text = el("p", "");
  const noun = items.length === 1 ? "package" : "packages";
  text.append(el("b", "", "Your team"), el("span", "", `${items.length} ${noun} · ${staff} AI staff · ${local(monthly)}/month`));
  const view = el("button", "btn crew-view", "View team ›");
  view.type = "button";
  view.addEventListener("click", openCart);
  tray.append(count, text, view);
  tray.setAttribute("aria-live", "polite");
  if (bump && !reduce) {
    tray.classList.remove("bump");
    void tray.offsetWidth;
    tray.classList.add("bump");
  }
}

function cartSheet() {
  let sheet = document.getElementById("cart-sheet");
  if (sheet) return sheet;
  sheet = el("div", "drawer cart-sheet");
  sheet.id = "cart-sheet";
  sheet.hidden = true;
  const scrim = el("div", "drawer-scrim");
  scrim.addEventListener("click", closeCart);
  const panel = el("div", "drawer-panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "cart-title");
  const top = el("div", "drawer-top");
  const title = el("h2", "", "Your AI team");
  title.id = "cart-title";
  const close = el("button", "btn btn-ghost", "Close");
  close.type = "button";
  close.id = "cart-close";
  close.addEventListener("click", closeCart);
  top.append(title, close);
  const body = el("div", "");
  body.id = "cart-body";
  panel.append(top, body);
  sheet.append(scrim, panel);
  document.body.append(sheet);
  sheet.addEventListener("keydown", (event) => { if (event.key === "Escape") closeCart(); });
  return sheet;
}

function fillCart() {
  const sheet = cartSheet();
  const body = document.getElementById("cart-body");
  const { items, monthly, setup, saved, staff, staffOf } = crewTotals();
  body.replaceChildren();
  if (!items.length) {
    body.append(el("p", "cart-empty", "Your team is empty. Open a package and tap \"Add to my team\"."));
    return;
  }
  const glowOf = (id) => {
    const source = document.querySelector(id === "allin" ? "#allin" : `.pkg[data-id="${id}"]`);
    return (source && getComputedStyle(source).getPropertyValue("--glow").trim()) || "#5eead4";
  };
  const everyone = items.flatMap((pkg) => (pkg.id === "allin" ? PACKAGES : [pkg]).flatMap((item) => item.bots.map((bot) => ({ bot, glow: glowOf(item.id) }))));
  const hero = el("div", "cart-hero");
  const stack = el("div", "cart-stack");
  stack.setAttribute("aria-hidden", "true");
  everyone.slice(0, 14).forEach(({ bot, glow }, index) => {
    const mark = el("span", "staff-mark", bot.name[0]);
    mark.style.setProperty("--glow", glow);
    mark.style.setProperty("--i", index);
    stack.append(mark);
  });
  if (everyone.length > 14) stack.append(el("span", "staff-mark cart-more", `+${everyone.length - 14}`));
  hero.append(stack);
  hero.append(el("p", "cart-hero-big", `${staff} AI staff joining your business`));
  hero.append(el("p", "cart-hero-small", everyone.length <= 8 ? everyone.map(({ bot }) => bot.name).join(", ") : `Across ${items.reduce((sum, pkg) => sum + (pkg.id === "allin" ? PACKAGES.length : 1), 0)} departments`));
  body.append(hero);

  const list = el("ul", "cart-list");
  items.forEach((pkg) => {
    const row = el("li", "cart-item");
    row.style.setProperty("--glow", glowOf(pkg.id));
    const pic = face(pkg.id, "");
    pic.classList.add("cart-pic");
    const copy = el("div", "cart-copy");
    copy.append(el("h3", "", pkg.name), el("p", "", `Team of ${staffOf(pkg)} · ${money(pkg)}`));
    const remove = el("button", "cart-remove", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${pkg.name}`);
    remove.addEventListener("click", () => toggleCrew(pkg.id));
    const crew = el("ul", "cart-crew");
    if (pkg.id === "allin") {
      PACKAGES.forEach((item) => crew.append(el("li", "cart-dept", `${item.name} · ${item.bots.length}`)));
    } else {
      pkg.bots.forEach((bot) => {
        const li = el("li", "");
        const mark = el("span", "staff-mark", bot.name[0]);
        mark.setAttribute("aria-hidden", "true");
        li.append(mark, el("b", "", bot.name), el("span", "", bot.role));
        crew.append(li);
      });
    }
    row.append(pic, copy, remove, crew);
    list.append(row);
  });
  body.append(list);

  const total = el("div", "cart-total");
  total.append(el("p", "cart-total-label", "Total"));
  total.append(el("p", "pkg-price", `${local(monthly)}/month`));
  total.append(el("p", "pkg-each", setup ? `Plus ${local(setup)} once, to set up · ${staff} AI staff` : `${staff} AI staff`));
  if (saved) {
    const deal = el("p", "pkg-offer cart-saved");
    deal.append(document.createTextNode("Set-up "), el("s", "", local(saved)), el("b", "", local(0)), document.createTextNode(` · ${OFFER.name}, you save ${local(saved)}`));
    total.append(deal);
  }
  body.append(total);

  if (!state.crew.includes("allin") && monthly > ALLIN.monthly) {
    const nudge = el("div", "cart-nudge");
    nudge.append(el("p", "", `All 9 packages cost ${local(ALLIN.monthly)}/month with All-In (plus ${local(ALLIN.setup)} to set up). That's ${local(monthly - ALLIN.monthly)} a month less than this team.`));
    const swap = el("button", "btn btn-ghost", "Switch to All-In");
    swap.type = "button";
    swap.addEventListener("click", () => {
      state.crew = ["allin"];
      saveCrew();
      renderGrid();
      renderAllIn();
      renderTray();
      fillCart();
    });
    nudge.append(swap);
    body.append(nudge);
  }

  const pay = el("div", "cart-pay");
  if (CHECKOUT_IN_POUNDS) {
    pay.append(el("h3", "drawer-label", "Check out"));
    if (items.length > 1 || setup) pay.append(el("p", "cart-help", "Each package is its own monthly membership, so you pay for them one at a time. Each step opens a secure Gumroad checkout."));
    const links = el("ol", "cart-steps");
    const offers = items.flatMap((pkg) => cartOffers(pkg).map((offer) => ({ pkg, offer })));
    offers.forEach(({ pkg, offer }, index) => {
      const li = el("li", "cart-step");
      li.style.setProperty("--glow", glowOf(pkg.id));
      const link = cartLink(offer);
      link.className = "cart-step-link pkg-buy";
      link.replaceChildren();
      const num = el("span", "cart-step-num", offers.length > 1 ? String(index + 1) : "✓");
      const text = el("span", "cart-step-text");
      const isSetup = offer.href === pkg.setupCheckout || offer.href === pkg.checkout?.setup;
      const part = isSetup ? "set-up" : "monthly plan";
      text.append(el("b", "", offers.length > 1 ? `Step ${index + 1} of ${offers.length}: ${pkg.name} ${part}` : `Start ${pkg.name}`));
      text.append(el("span", "", isSetup ? `One-time · ${local(setupOf(pkg))}` : pkg.id === "allin" ? `${local(pkg.monthly)}/month` : `${pkg.bots.map((bot) => bot.name).join(", ")} · ${local(pkg.monthly)}/month`));
      link.append(num, text, el("span", "cart-step-go", "Pay ›"));
      li.append(link);
      links.append(li);
    });
    pay.append(links);
  }
  const talk = el("a", "btn btn-ghost cart-talk", "Book a call about this team");
  talk.href = "#demo";
  talk.addEventListener("click", () => {
    const notes = document.getElementById("notes");
    if (notes && !notes.value.trim()) notes.value = `I'm interested in: ${items.map((pkg) => pkg.name).join(", ")} (${local(monthly)}/month).`;
    closeCart();
  });
  pay.append(talk);
  pay.append(el("p", "cart-help", "Nothing goes out without your yes. Set up and looked after by Justin."));
  body.append(pay);
  return sheet;
}

function openCart() {
  if (state.open) closeDrawer();
  const sheet = fillCart();
  sheet.hidden = false;
  document.body.classList.add("drawer-open");
  document.getElementById("cart-close")?.focus();
}

function closeCart() {
  const sheet = document.getElementById("cart-sheet");
  if (!sheet || sheet.hidden) return;
  sheet.hidden = true;
  document.body.classList.remove("drawer-open");
  document.querySelector("#crew .crew-view")?.focus();
}

function bind() {
  document.addEventListener("vora-currency", () => {
    renderGrid();
    renderAllIn();
    renderTray();
    if (state.open) fillDrawer(state.open);
  });
  document.addEventListener("vora-open-package", (event) => {
    const id = event.detail;
    if (!id) return;
    document.getElementById("pricing")?.scrollIntoView({ behavior: document.documentElement.classList.contains("reduce") ? "auto" : "smooth", block: "start" });
    openDrawer(id);
  });
  const bar = document.getElementById("market-bar");
  if (!bar) return;
  const more = document.getElementById("pkg-more");
  more?.addEventListener("click", () => {
    state.all = !state.all;
    if (!state.all) {
      state.chip = "all";
      bar.querySelectorAll("[data-chip]").forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.chip === "all")));
      state.trade = "all";
      state.sort = "popular";
      ["trade", "sheet-trade"].forEach((id) => { const node = document.getElementById(id); if (node) node.value = "all"; });
      ["sort", "sheet-sort"].forEach((id) => { const node = document.getElementById(id); if (node) node.value = "popular"; });
    }
    bar.hidden = !state.all;
    more.setAttribute("aria-expanded", String(state.all));
    more.textContent = state.all ? "Show fewer" : `See all ${PACKAGES.length} packages`;
    renderGrid();
    if (!state.all) document.getElementById("pricing")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });
  bar.querySelectorAll("[data-chip]").forEach((button) => {
    button.addEventListener("click", () => {
      state.chip = button.dataset.chip;
      bar.querySelectorAll("[data-chip]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      renderGrid();
    });
  });
  document.getElementById("trade")?.addEventListener("change", (event) => {
    state.trade = event.target.value;
    renderGrid();
  });
  document.getElementById("sort")?.addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderGrid();
  });
  document.getElementById("pkg-grid")?.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) return;
    const cardNode = event.target.closest(".pkg");
    if (!cardNode) return;
    openDrawer(cardNode.dataset.id);
  });
  document.getElementById("pkg-grid")?.addEventListener("keydown", (event) => {
    if (event.target.closest("a, button")) return;
    const cardNode = event.target.closest(".pkg");
    if (!cardNode || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    openDrawer(cardNode.dataset.id);
  });
  const grid = document.getElementById("pkg-grid");
  grid?.addEventListener("pointerenter", (event) => {
    const cardNode = event.target.closest(".pkg");
    if (!cardNode || cardNode.dataset.off === "1" || cardNode.contains(event.relatedTarget)) return;
    playOnce(cardNode.querySelector(".pkg-panel"), cardNode._pkg.loop);
  }, true);
  grid?.addEventListener("focusin", (event) => {
    const cardNode = event.target.closest(".pkg");
    if (!cardNode) return;
    playOnce(cardNode.querySelector(".pkg-panel"), cardNode._pkg.loop);
  });
  grid?.addEventListener("pointerleave", (event) => {
    const cardNode = event.target.closest(".pkg");
    if (!cardNode || cardNode.contains(event.relatedTarget)) return;
    stopPlay(cardNode.querySelector(".pkg-panel"));
  }, true);
  const allin = document.getElementById("allin");
  allin?.addEventListener("pointerenter", () => playOnce(allin.querySelector(".pkg-panel"), ALLIN.loop));
  allin?.addEventListener("pointerleave", () => stopPlay(allin.querySelector(".pkg-panel")));
  allin?.addEventListener("focusin", () => playOnce(allin.querySelector(".pkg-panel"), ALLIN.loop));

  document.getElementById("drawer-close")?.addEventListener("click", closeDrawer);
  document.getElementById("drawer-scrim")?.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDrawer();
  });

  document.getElementById("filter-open")?.addEventListener("click", () => {
    document.getElementById("filter-sheet").hidden = false;
  });
  document.getElementById("filter-close")?.addEventListener("click", () => {
    document.getElementById("filter-sheet").hidden = true;
  });
  document.getElementById("sheet-trade")?.addEventListener("change", (event) => {
    state.trade = event.target.value;
    const desk = document.getElementById("trade");
    if (desk) desk.value = state.trade;
    renderGrid();
  });
  document.getElementById("sheet-sort")?.addEventListener("change", (event) => {
    state.sort = event.target.value;
    const desk = document.getElementById("sort");
    if (desk) desk.value = state.sort;
    renderGrid();
  });

  if ("IntersectionObserver" in window) {
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const row = entry.target;
        row.dataset.off = entry.isIntersecting ? "0" : "1";
        if (!entry.isIntersecting) {
          stopPlay(row.querySelector(".pkg-panel"));
          return;
        }
        if (reduce) return;
        const narrow = window.matchMedia("(max-width: 800px)").matches;
        const steps = row.classList.contains("bot-row") ? row._steps : row._pkg?.loop || (row.classList.contains("allin") ? ALLIN.loop : null);
        if (!steps) return;
        if (!narrow && row.classList.contains("pkg")) return;
        if (narrow && state.playing && state.playing !== row.querySelector(".pkg-panel")) return;
        playOnce(row.querySelector(".pkg-panel"), steps);
      });
    }, { threshold: 0.6 });
    const arm = () => {
      document.querySelectorAll(".bot-row, .pkg, .allin").forEach((node) => {
        if (node._armed) return;
        node._armed = true;
        watch.observe(node);
      });
    };
    document.addEventListener("vora-scan", arm);
    arm();
  }
}

function boot() {
  const chips = document.getElementById("market-chips");
  if (!chips) return;
  CHIPS.forEach((chip, index) => {
    const button = el("button", "chip", chip.label);
    button.type = "button";
    button.dataset.chip = chip.id;
    button.setAttribute("aria-pressed", String(index === 0));
    chips.append(button);
  });
  // Trade landing pages open with their trade already picked (<body data-trade="trades">).
  const preset = document.body.dataset.trade;
  if (TRADES[preset]) {
    state.trade = preset;
    ["trade", "sheet-trade"].forEach((id) => { const node = document.getElementById(id); if (node) node.value = preset; });
  }
  loadCrew();
  renderOffer();
  renderGrid();
  renderAllIn();
  renderTray();
  bind();
}

boot();
