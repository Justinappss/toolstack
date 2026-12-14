const log = document.getElementById("intake-log");
const form = document.getElementById("intake-form");
const field = document.getElementById("intake-text");
const choices = document.getElementById("intake-choices");
const result = document.getElementById("intake-result");
if (log && form && field && choices && result) {
  const turns = [];

  function bubble(text, who) {
    if (who === "you") {
      const item = document.createElement("p");
      item.className = "intake-you";
      item.textContent = text;
      log.append(item);
    } else {
      const row = document.createElement("div");
      row.className = "intake-row";
      const img = document.createElement("img");
      img.className = "intake-mini";
      img.src = "/vora/hands/customer-care.webp";
      img.alt = "Muddy";
      img.width = 72;
      img.height = 72;
      const item = document.createElement("p");
      item.className = "intake-bot";
      item.textContent = text;
      row.append(img, item);
      log.append(row);
      document.dispatchEvent(new CustomEvent("vora-muddy", { detail: "talk" }));
    }
    log.scrollTop = log.scrollHeight;
  }

  function money(amount) {
    return "$" + Number(amount).toLocaleString("en-US");
  }

  function setWaiting(on) {
    form.hidden = on;
    choices.replaceChildren();
    if (on) document.dispatchEvent(new CustomEvent("vora-muddy", { detail: "thinking" }));
    if (!on && turns.length) field.focus();
  }

  function showChoices(items) {
    form.hidden = true;
    choices.replaceChildren();
    items.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = item.id === "yes" ? "btn btn-primary" : "btn btn-ghost";
      button.textContent = item.label;
      button.addEventListener("click", () => {
        bubble(item.label, "you");
        turns.push({ type: "choice", choice: item.id });
        ask();
      });
      choices.append(button);
    });
  }

  function showResult(reply) {
    result.replaceChildren();
    if (reply.card) {
      const card = document.createElement("article");
      card.className = "intake-offer";
      const title = document.createElement("h3");
      title.textContent = reply.card.name;
      const who = document.createElement("p");
      who.className = "pkg-who";
      who.textContent = reply.card.title ? `${reply.card.who} · ${reply.card.title}` : reply.card.who;
      const pitch = document.createElement("p");
      pitch.textContent = reply.card.pitch;
      const price = document.createElement("p");
      price.className = "pkg-price";
      price.textContent = reply.card.setup ? `${money(reply.card.setup)} setup + ${money(reply.card.monthly)}/month` : `${money(reply.card.monthly)}/month`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-primary";
      button.textContent = `Open ${reply.card.name}`;
      button.addEventListener("click", () => {
        document.dispatchEvent(new CustomEvent("vora-open-package", { detail: reply.card.id }));
      });
      card.append(title, who, pitch, price, button);
      result.append(card);
    }
    if (reply.custom) {
      const card = document.createElement("article");
      card.className = "intake-offer";
      const title = document.createElement("h3");
      title.textContent = "A one-off, built for this";
      const price = document.createElement("p");
      price.className = "pkg-price";
      price.textContent = `${money(reply.custom.setup)} setup + ${money(reply.custom.monthly)}/month`;
      const button = document.createElement("a");
      button.className = "btn btn-primary";
      button.href = "#demo";
      button.textContent = "Book a demo call";
      button.addEventListener("click", () => {
        const notes = document.getElementById("notes");
        if (notes && reply.prefill) notes.value = reply.prefill;
      });
      card.append(title, price, button);
      result.append(card);
    }
  }

  async function ask() {
    setWaiting(true);
    let reply;
    try {
      const response = await fetch("/api/vora-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turns }),
      });
      const data = await response.json();
      reply = data.reply;
    } catch {
      reply = null;
    }
    if (!reply || typeof reply.text !== "string") {
      bubble("Something got in the way. Try that once more.", "bot");
      setWaiting(false);
      return;
    }
    bubble(reply.text, "bot");
    if (reply.expect === "choice" && Array.isArray(reply.choices)) showChoices(reply.choices);
    else if (reply.expect === "done") {
      form.hidden = true;
      showResult(reply);
    } else setWaiting(false);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = field.value.trim();
    if (!text) return;
    field.value = "";
    bubble(text, "you");
    turns.push({ type: "text", text });
    ask();
  });

  ask();
}

const quoteForm = document.getElementById("quote-form");
const quoteResult = document.getElementById("quote-result");
if (quoteForm && quoteResult) {
  const dollars = (amount) => "$" + Number(amount).toLocaleString("en-US");
  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(quoteForm);
    quoteResult.replaceChildren();
    const note = document.createElement("p");
    note.textContent = "Working on a proposal…";
    quoteResult.append(note);
    let reply = null;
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
      reply = response.ok ? payload.reply : null;
      if (!response.ok && payload.error) note.textContent = payload.error;
    } catch {
      reply = null;
    }
    if (!reply) {
      if (!note.textContent || note.textContent.startsWith("Working")) note.textContent = "That didn't go through. Try again in a moment.";
      return;
    }
    quoteResult.replaceChildren();
    const card = document.createElement("article");
    card.className = "intake-offer quote-offer";
    const title = document.createElement("h3");
    title.textContent = reply.card ? reply.card.name : "A one-off, built for this";
    const body = document.createElement("p");
    body.textContent = reply.text;
    const price = document.createElement("p");
    price.className = "pkg-price";
    if (reply.card) price.textContent = reply.card.setup ? `${dollars(reply.card.setup)} setup + ${dollars(reply.card.monthly)}/month` : `${dollars(reply.card.monthly)}/month`;
    else if (reply.custom) price.textContent = `${dollars(reply.custom.setup)} setup + ${dollars(reply.custom.monthly)}/month`;
    card.append(title, body, price);
    if (reply.card) {
      const open = document.createElement("button");
      open.type = "button";
      open.className = "btn btn-primary";
      open.textContent = `Open ${reply.card.name}`;
      open.addEventListener("click", () => document.dispatchEvent(new CustomEvent("vora-open-package", { detail: reply.card.id })));
      card.append(open);
    }
    quoteResult.append(card);
  });
}
