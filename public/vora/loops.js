function startLoops() {
  if (typeof document === "undefined") return;
  const reduce = document.documentElement.classList.contains("reduce");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const specs = {
    dot: {
      bot: "bot-dot",
      summary: "Sample. Dot answers Maya Khan, notes a Thursday 10:00 visit, and books it in the diary.",
      steps: [
        { pip: "Rings", title: "Incoming call", lines: ["Maya Khan", "Thursday morning"] },
        { pip: "Picks up", title: "Dot answers", lines: ["Hello, how can I help?"] },
        { pip: "Transcript", title: "Call notes", lines: ["First visit", "Thursday, 10:00"] },
        { pip: "Details", title: "Details saved", lines: ["Maya Khan", "Thu 10:00"] },
        { pip: "Diary", title: "In the diary", lines: ["Thu 10:00", "Maya Khan"], end: "Booked" },
      ],
    },
    pip: {
      bot: "bot-pip",
      summary: "Sample. Pip looks up Saturday hours and replies that you are open until 1pm.",
      steps: [
        { pip: "Question", title: "Customer asks", lines: ["Are you open Saturday?"] },
        { pip: "Lookup", title: "Hours checked", lines: ["Sat 8:00 to 13:00"] },
        { pip: "Reply", title: "Pip replies", lines: ["Yes, until 1pm."] },
        { pip: "Done", title: "Question closed", lines: ["No follow-up needed"], end: "Resolved" },
      ],
    },
    tally: {
      bot: "bot-tally",
      summary: "Sample. Tally checks a lead, makes a short call, and books a Tuesday demo.",
      calendar: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      calOn: 1,
      calLabel: "Demo",
      steps: [
        { pip: "Lead", title: "New lead", lines: ["Amina Shah", "Asked for a look"] },
        { pip: "Fit", title: "Fit check", lines: ["Local · taking bookings"] },
        { pip: "Call", title: "Short call", lines: ["Shall I show you it?"] },
        { pip: "Interest", title: "Amina replies", lines: ["Yes, I am interested"] },
        { pip: "Diary", title: "Demo held", lines: ["Tue 10:00", "Amina Shah"], end: "Demo booked" },
      ],
    },
    tick: {
      bot: "bot-tick",
      summary: "Sample. Tick offers Priya Nair a Friday 9:00 slot and sets a reminder.",
      steps: [
        { pip: "Request", title: "Booking request", lines: ["Priya Nair", "Friday morning"] },
        { pip: "Offer", title: "Slot offered", lines: ["Fri 9:00 is free"] },
        { pip: "Confirm", title: "Priya confirms", lines: ["Yes, book 9:00"] },
        { pip: "Remind", title: "Reminder set", lines: ["Fri 8:00 · text Priya"], end: "In the diary" },
      ],
    },
    spark: {
      bot: "bot-spark",
      summary: "Sample. Spark drafts this week's post and holds it for your approval.",
      steps: [
        { pip: "Brief", title: "From this week", lines: ["Three jobs finished"] },
        { pip: "Draft", title: "Post drafted", lines: ["A short update"] },
        { pip: "Check", title: "Ready for you", lines: ["Waiting on approval"] },
        { pip: "Out", title: "Approved post", lines: ["Ready to publish"], end: "Draft ready" },
      ],
    },
    bolt: {
      bot: "bot-bolt",
      summary: "Sample. Bolt chases an overdue £480 invoice. The reminder goes out and it is marked paid.",
      count: 480,
      steps: [
        { pip: "Overdue", title: "Overdue · £480", lines: ["Northside · invoice 104"] },
        { pip: "Reminder", title: "Reminder sent", lines: ["A polite note"] },
        { pip: "Waiting", title: "Day 6", lines: ["Still open"] },
        { pip: "Paid", title: "Payment in", lines: ["£480 received"], end: "Paid" },
      ],
    },
  };

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  document.querySelectorAll(".demo").forEach((demo) => {
    const spec = specs[demo.dataset.demo];
    if (!spec) return;
    demo.replaceChildren();
    const pips = el("ol", "demo-pips");
    spec.steps.forEach((step) => pips.append(el("li", "pip", step.pip)));
    const board = el("div", "demo-board");
    const mascot = el("div", "demo-mascot");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 160 184");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#${spec.bot}`);
    svg.append(use);
    mascot.append(svg);
    board.append(mascot, el("i", "skel a"), el("i", "skel b"), el("i", "skel c"), el("i", "ring"));
    const mover = el("div", "mover");
    mover.append(el("strong", "mover-title"), el("span", "mover-line"));
    board.append(mover);
    if (spec.calendar) {
      const week = el("div", "week");
      spec.calendar.forEach((day, index) => {
        week.append(el("i", index === spec.calOn ? "on" : "", index === spec.calOn ? spec.calLabel : day));
      });
      board.append(week);
    }
    const end = el("div", "demo-end");
    board.append(end);
    if (spec.count) board.append(el("p", "note count-line", "Collected · sample"));
    pips.setAttribute("aria-hidden", "true");
    board.setAttribute("aria-hidden", "true");
    demo.append(pips, board, el("p", "sr-only", spec.summary));
    demo._spec = spec;
    show(demo, reduce ? spec.steps.length - 1 : 0);
  });

  function show(demo, step) {
    const spec = demo._spec;
    if (!spec) return;
    const last = spec.steps.length - 1;
    const index = Math.max(0, Math.min(last, step));
    demo.dataset.step = String(index);
    demo.classList.toggle("is-end", index === last);
    demo.querySelectorAll(".pip").forEach((pip, i) => pip.classList.toggle("on", i === index));
    const current = spec.steps[index];
    const title = demo.querySelector(".mover-title");
    const line = demo.querySelector(".mover-line");
    if (title) title.textContent = current.title;
    if (line) line.textContent = current.lines.join(" · ");
    const mover = demo.querySelector(".mover");
    const shift = last === 0 ? 0 : (index / last) * 42;
    if (mover) mover.style.transform = `translateX(${shift}%)`;
    const end = demo.querySelector(".demo-end");
    if (end) end.textContent = current.end || "";
    const count = demo.querySelector(".count-line");
    if (count) count.textContent = index === last ? "Collected · £480 · sample" : "Collected · £0 · sample";
  }

  const timers = new Map();

  function playing(card) {
    if (reduce || card.dataset.off === "1" || card.dataset.hold === "1") return false;
    if (card.classList.contains("is-open")) return true;
    if (fine && (card.matches(":hover") || card.matches(":focus-within"))) return true;
    return false;
  }

  function stop(card) {
    const demo = card.querySelector(".demo");
    const timer = timers.get(demo);
    if (timer) window.clearInterval(timer);
    timers.delete(demo);
  }

  function start(card) {
    const demo = card.querySelector(".demo");
    if (!demo || !demo._spec || timers.has(demo)) return;
    const timer = window.setInterval(() => {
      const spec = demo._spec;
      const next = (Number(demo.dataset.step || 0) + 1) % spec.steps.length;
      show(demo, next);
    }, 1600);
    timers.set(demo, timer);
  }

  function sync(card) {
    if (playing(card)) start(card);
    else stop(card);
  }

  document.querySelectorAll(".agent").forEach((card) => {
    if (!card.querySelector(".demo")) return;
    card.addEventListener("click", () => sync(card));
    card.addEventListener("pointerenter", () => sync(card));
    card.addEventListener("pointerleave", () => sync(card));
    card.addEventListener("focusin", () => sync(card));
    card.addEventListener("focusout", () => sync(card));
  });

  if ("IntersectionObserver" in window) {
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.dataset.off = entry.isIntersecting ? "0" : "1";
        sync(entry.target);
      });
    }, { threshold: 0.2 });
    document.querySelectorAll(".agent").forEach((card) => watch.observe(card));
  }

  document.addEventListener("visibilitychange", () => {
    document.querySelectorAll(".agent").forEach((card) => {
      if (document.hidden) stop(card);
      else sync(card);
    });
  });

  window.__voraDemo = {
    show(id, step) {
      const demo = document.querySelector(`.demo[data-demo="${id}"]`);
      const card = demo && demo.closest(".agent");
      if (!demo || !card) return;
      card.dataset.hold = "1";
      card.classList.add("is-open");
      const button = card.querySelector(".agent-hit");
      if (button) button.setAttribute("aria-expanded", "true");
      stop(card);
      show(demo, step);
    },
  };
}

startLoops();
