// VORA prices are set in pounds. Visitors elsewhere see a converted guide price.
// Rates are per £1, taken 15 Dec 2026. Fixed on purpose so prices don't move day to day. Update them here.
const CURRENCIES = {
  GBP: { rate: 1, locale: "en-GB", name: "pounds" },
  USD: { rate: 1.286, locale: "en-US", name: "US dollars" },
  EUR: { rate: 1.196, locale: "en-IE", name: "euros" },
  CAD: { rate: 1.855, locale: "en-CA", name: "Canadian dollars" },
  AUD: { rate: 1.988, locale: "en-AU", name: "Australian dollars" },
  NZD: { rate: 2.402, locale: "en-NZ", name: "New Zealand dollars" },
  ZAR: { rate: 22.64, locale: "en-ZA", name: "South African rand" },
};
const COUNTRIES = { US: "USD", CA: "CAD", AU: "AUD", NZ: "NZD", ZA: "ZAR" };
"AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK".split(" ").forEach((code) => { COUNTRIES[code] = "EUR"; });

let current = "GBP";

/** Format a pound amount in the visitor's currency. */
export function price(pounds) {
  const { rate, locale } = CURRENCIES[current];
  return new Intl.NumberFormat(locale, { style: "currency", currency: current, maximumFractionDigits: 0 }).format(Math.round(pounds * rate));
}

/** Convert every £ amount inside a sentence. */
export function localText(text) {
  return current === "GBP" ? text : text.replace(/£(\d[\d,]*)/g, (_, amount) => price(Number(amount.replace(/,/g, ""))));
}

async function detect() {
  // ?currency=USD previews another currency.
  const asked = (new URLSearchParams(location.search).get("currency") || "").toUpperCase();
  let code = asked;
  if (!CURRENCIES[code]) {
    try {
      const { country } = await (await fetch("/api/vora-geo")).json();
      code = COUNTRIES[country] || "GBP";
    } catch {
      code = "GBP";
    }
  }
  if (code === "GBP") return;
  current = code;
  document.querySelectorAll("[data-price]").forEach((node) => { node.textContent = localText(node.textContent); });
  document.querySelectorAll("[data-price-note]").forEach((node) => {
    node.textContent = `Prices are shown in ${CURRENCIES[code].name} as a guide. You are billed in pounds.`;
    node.hidden = false;
  });
  document.dispatchEvent(new Event("vora-currency"));
}

detect();
