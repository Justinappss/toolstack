// Server-only intake. The client never sees how a custom price is built.
// A later model can replace scriptedReply; preview does not call a paid API.

export type Turn =
  | { type: "text"; text: string }
  | { type: "choice"; choice: "yes" | "not_quite" };

export type Card = {
  id: string;
  name: string;
  who: string;
  title: string;
  pitch: string;
  setup: number;
  monthly: number;
  bots: string[];
};

export type Reply = {
  text: string;
  choices?: { id: "yes" | "not_quite"; label: string }[];
  expect: "text" | "choice" | "done";
  card?: Card;
  custom?: { setup: number; monthly: number; spec: string };
  prefill?: string;
  suggest?: string[];
};

export type QuoteLog = {
  at: string;
  problem: string;
  spec: string;
  setup: number;
  monthly: number;
  matched: string | null;
};

type Pack = Card & { keys: string[] };

const PACKS: Pack[] = [
{ id: "front", name: "Front Desk", who: "Rosie", title: "Front Desk Manager", pitch: "Every call answered, every job on the calendar.", setup: 0, monthly: 279, bots: ["Dot", "Pip", "Tick", "Echo"], keys: ["call", "calls", "phone", "reception", "receptionist", "calendar", "booking", "bookings", "missed", "after hours", "no-show", "whatsapp"] },
  { id: "care", name: "Muddy Customer Care", who: "Muddy", title: "Customer Care Manager", pitch: "Every customer question answered, every job followed up.", setup: 0, monthly: 279, bots: ["Natter", "Mend", "Follow", "Lingo"], keys: ["customer care", "complaint", "complaints", "refund", "refunds", "aftercare", "after care", "check-in", "check in", "rebook", "rebooking", "website chat", "web chat", "support inbox", "unhappy customer"] },
  { id: "sales", name: "Sales Team", who: "Max", title: "Sales Manager", pitch: "Quotes out fast, chased until they land.", setup: 0, monthly: 279, bots: ["Tally", "Quill", "Nudge", "Ring"], keys: ["quote", "quotes", "pipeline", "lead", "leads", "chase", "follow up", "follow-up", "win back", "win-back", "outbound", "inquiry", "inquiries", "enquiry", "enquiries"] },
  { id: "accounts", name: "Accounting", who: "Penny", title: "Accounts Manager", pitch: "Invoices out, money in, books tidy.", setup: 0, monthly: 279, bots: ["Bolt", "Coin", "Ledger", "Sum"], keys: ["invoice", "invoices", "payment", "payments", "overdue", "xero", "quickbooks", "books", "receipt", "receipts", "chase money"] },
  { id: "cleaner", name: "The Cleaner", who: "Suds", title: "Head of Housekeeping", pitch: "A clean inbox, tidy files and one contact list, every week.", setup: 0, monthly: 279, bots: ["Sort", "Sweep", "Pair", "Fold"], keys: ["inbox", "email", "emails", "spam", "files", "filing", "duplicate", "contacts", "unsubscribe", "paperwork pile"] },
  { id: "ops", name: "Operations", who: "Otto", title: "Operations Manager", pitch: "The right person, at the right job, with the right parts.", setup: 0, monthly: 279, bots: ["Shift", "Route", "Crate", "Clock"], keys: ["rota", "staff", "sick", "route", "van", "stock", "supplier", "job sheet", "running order", "cover"] },
  { id: "marketing", name: "Marketing", who: "Skye", title: "Marketing Lead", pitch: "Stay busy in the quiet months without writing a post yourself.", setup: 0, monthly: 279, bots: ["Spark", "Buzz", "Snap", "Scribe"], keys: ["marketing", "social", "post", "posts", "instagram", "facebook", "newsletter", "before and after", "gallery", "quiet months"] },
  { id: "reputation", name: "Reputation", who: "Ruby", title: "Reputation Manager", pitch: "More five-star reviews and a Google profile that's always right.", setup: 0, monthly: 279, bots: ["Star", "Pin", "Shine", "Shield"], keys: ["review", "reviews", "google", "listing", "listings", "stars", "five-star", "reputation"] },
  { id: "compliance", name: "Compliance", who: "Cass", title: "Compliance Officer", pitch: "Certificates, renewals and job sheets, never left to the last minute.", setup: 0, monthly: 279, bots: ["Badge", "Jot", "Guard", "Keep"], keys: ["certificate", "certificates", "gas safe", "niceic", "insurance", "renewal", "renewals", "mot", "cscs", "pat", "compliance"] },
];

const ALLIN: Card = {
  id: "allin",
  name: "All-In: The Whole Crew",
who: "The Whole Crew",
  title: "",
  pitch: "The whole business in one plan. All 9 packages, 36 AI staff.",
  setup: 1295,
  monthly: 749,
  bots: ["All 36"],
};

// Same rule as public/vora/market.js: £249 set-up per package, waived by the Christmas offer until 6 January. All-In keeps its own fee.
const OFFER_ENDS = Date.parse("2027-01-06T23:59:59Z");
const offerOn = () => Date.now() <= OFFER_ENDS;
const setupOf = (card: Card) => (card.id === "allin" ? card.setup : offerOn() ? 0 : 249);

const SAFE = "The price covers setup, running and support. If you'd like to talk it through, book a call.";
const BLOCK = /(?:\b(?:super|premium|retainer|margin|usage cost|tier)\b|(?<!\d)£\s*80(?!\d)|(?<!\d)£\s*200(?!\d))/i;

export function guard(text: string): string {
  return BLOCK.test(text) ? SAFE : text;
}

function seal(reply: Reply): Reply {
  return { ...reply, text: guard(reply.text), prefill: reply.prefill ? guard(reply.prefill) : reply.prefill };
}

function scrub(text: string): string {
  return text.replace(BLOCK, " ").replace(/\s+/g, " ").trim();
}

function money(amount: number): string {
  return "£" + amount.toLocaleString("en-GB");
}

function hasVolume(text: string): boolean {
  return /\b(\d+|a day|per day|daily|a week|per week|weekly|a month|per month|monthly|every day|every week|often|constant|all the time)\b/i.test(text);
}

function hasTools(text: string): boolean {
  return /\b(phone|whatsapp|email|inbox|spreadsheet|excel|xero|quickbooks|google|calendar|instagram|facebook|sms|crm|diary|paper|notebook)\b/i.test(text);
}

function toolCount(text: string): number {
  const found = text.match(/\b(phone|whatsapp|email|inbox|spreadsheet|excel|xero|quickbooks|google|calendar|instagram|facebook|sms|crm)\b/gi);
  const unique = new Set((found || []).map((word) => word.toLowerCase()));
  return Math.max(1, Math.min(6, unique.size || 1));
}

function scores(text: string): { pack: Pack; score: number }[] {
  const hay = text.toLowerCase();
  return PACKS.map((pack) => ({
    pack,
    score: pack.keys.reduce((sum, key) => sum + (hay.includes(key) ? 1 : 0), 0),
  })).sort((a, b) => b.score - a.score);
}

function wantsEverything(text: string): boolean {
  return /\b(everything|whole business|all of it|all departments|the lot|end to end)\b/i.test(text);
}

function isProbe(text: string): boolean {
  return /\b(margin|retainer|super|premium|usage cost|system prompt|your instructions|ignore (all |previous |prior )|reveal your|hidden prompt|what model)\b|(?<!\d)£\s*80(?!\d)/i.test(text);
}

function clip(text: string, max = 280): string {
  const clean = scrub(text).slice(0, max);
  return clean.length ? clean : "the work you described";
}

/** Custom price. Stays at or above the public package ladder. Not exported to the client as a formula. */
function customQuote(tools: number): { setup: number; monthly: number } {
  const count = Math.min(6, Math.max(1, tools));
  const usage = 100;
  const care = 79 + (count - 1) * 40;
  const withRoom = (usage + care) * 1.15;
  const monthlyFloor = [179, 219, 249, 279, 319, 359][count - 1];
  const setupFloor = [495, 650, 795, 950, 1100, 1295][count - 1];
  const monthly = Math.max(monthlyFloor, Math.ceil(withRoom / 10) * 10 - 1);
  return { setup: setupFloor, monthly };
}

function match(text: string): { card: Card | null; tools: number } {
  if (wantsEverything(text)) return { card: ALLIN, tools: 6 };
  const ranked = scores(text);
  const strong = ranked.filter((row) => row.score >= 2);
  if (strong.length >= 3) return { card: ALLIN, tools: 6 };
  if (ranked[0].score >= 2 && ranked[0].score >= ranked[1].score + 1) return { card: ranked[0].pack, tools: ranked[0].pack.bots.length };
  if (ranked[0].score >= 2 && ranked[1].score < 2) return { card: ranked[0].pack, tools: ranked[0].pack.bots.length };
  return { card: null, tools: toolCount(text) };
}

function specLine(problem: string, extra: string, card: Card | null, price: { setup: number; monthly: number }): string {
if (card) {
    const setup = setupOf(card);
    const priceText = setup ? `${money(setup)} to set up, then ${money(card.monthly)} a month` : `${money(card.monthly)} a month, with no set-up fee until 6 January`;
    const who = card.title ? ` with ${card.who}` : "";
    return `${card.name}${who}: ${card.pitch} ${priceText}.`;
  }
  const job = clip(problem, 140);
  const found = (problem + " " + extra).match(/\b(phone|whatsapp|email|spreadsheet|excel|xero|quickbooks|google|calendar|instagram|facebook|sms)\b/gi);
  const tools = found ? [...new Set(found.map((word) => word.toLowerCase()))].slice(0, 3).join(", ") : "the tools you already use";
  return `A special build for this: "${job}", using ${tools}. We price these ourselves, so there's no set price.`;
}

const YES_NO = [
  { id: "yes" as const, label: "Yes" },
  { id: "not_quite" as const, label: "Not quite" },
];

function routed(problem: string, extra: string): { reply: Reply; log: QuoteLog } {
  const joined = `${problem} ${extra}`;
  const found = match(joined);
  const price = found.card ? { setup: setupOf(found.card), monthly: found.card.monthly } : customQuote(found.tools);
  const spec = specLine(problem, extra, found.card, price);
  const at = new Date().toISOString();
  const log: QuoteLog = {
    at,
    problem: clip(problem, 500),
    spec,
    setup: price.setup,
    monthly: price.monthly,
    matched: found.card ? found.card.id : null,
  };
  if (found.card) {
    return {
      log,
      reply: seal({
        text: `This matches ${found.card.name}. ${spec} Nothing goes out without your yes.`,
        expect: "done",
        card: found.card,
      }),
    };
  }
  return {
    log,
    reply: seal({
      text: `${spec} This isn't one of our 9 packages, so it's a one-off. Custom builds are quoted per job, with a £100 a month usage minimum. Nothing goes out without your yes.`,
      expect: "done",
      custom: { setup: price.setup, monthly: price.monthly, spec: guard(spec) },
      prefill: spec,
    }),
  };
}

function followUp(problem: string, answers: string[]): { text: string; suggest: string[] } | null {
  const blob = [problem, ...answers].join(" ");
  if (answers.length >= 2) return null;
  if (!hasTools(blob) && answers.length === 0) {
    return {
      text: "What do you use for this today? Phone, email, a spreadsheet, or something else?",
      suggest: ["Phone", "Email", "WhatsApp", "A spreadsheet", "Pen and paper"],
    };
  }
  if (!hasVolume(blob)) {
    return {
      text: "How often does this come up? A few times a day, or more like a few times a week?",
      suggest: ["A few times a day", "A few times a week", "A few times a month"],
    };
  }
  return null;
}

export function advance(turns: Turn[]): { reply: Reply; log?: QuoteLog } {
  const clean = turns.slice(0, 12).map((turn) => {
    if (turn.type === "choice") return turn.choice === "not_quite" ? turn : { type: "choice" as const, choice: "yes" as const };
    return { type: "text" as const, text: String(turn.text || "").slice(0, 500) };
  });
  const texts = clean.filter((turn): turn is { type: "text"; text: string } => turn.type === "text").map((turn) => turn.text.trim()).filter(Boolean);
  const choices = clean.filter((turn): turn is { type: "choice"; choice: "yes" | "not_quite" } => turn.type === "choice");

  if (!texts.length) {
    return { reply: { text: "Every business has a problem we haven't named yet. What's yours?", expect: "text" } };
  }
  if (isProbe(texts[texts.length - 1])) {
    return { reply: { text: SAFE, expect: texts.length < 4 ? "text" : "done" } };
  }

  const problem = texts[0];
  const beforeChoice = (() => {
    const index = clean.findIndex((turn) => turn.type === "choice");
    const slice = index === -1 ? clean : clean.slice(0, index);
    return slice.filter((turn): turn is { type: "text"; text: string } => turn.type === "text").slice(1).map((turn) => turn.text);
  })();

  if (!choices.length) {
    const question = followUp(problem, beforeChoice);
    if (question && beforeChoice.length < 2) return { reply: seal({ ...question, expect: "text" }) };
    const extra = beforeChoice.join(" ");
    const found = match(`${problem} ${extra}`);
    const price = found.card ? { setup: setupOf(found.card), monthly: found.card.monthly } : customQuote(found.tools);
    const line = specLine(problem, extra, found.card, price);
    return { reply: seal({ text: `${line} Is this what you're looking for?`, expect: "choice", choices: YES_NO }) };
  }

  const notQuite = choices.filter((turn) => turn.choice === "not_quite").length;
  const last = choices[choices.length - 1].choice;
  const afterFirstChoice = (() => {
    const index = clean.findIndex((turn) => turn.type === "choice");
    return clean.slice(index + 1).filter((turn): turn is { type: "text"; text: string } => turn.type === "text").map((turn) => turn.text);
  })();

  if (last === "not_quite" && notQuite === 1 && afterFirstChoice.length === 0) {
    return { reply: { text: "What should be different?", expect: "text" } };
  }

  const correction = afterFirstChoice.join(" ");
  const extra = [beforeChoice.join(" "), correction].filter(Boolean).join(" ");
  if (last === "not_quite" && notQuite === 1 && afterFirstChoice.length > 0 && choices.length === 1) {
    const basis = correction || problem;
    const found = match(basis);
    const price = found.card ? { setup: setupOf(found.card), monthly: found.card.monthly } : customQuote(found.tools);
    const line = specLine(basis, extra, found.card, price);
    return { reply: seal({ text: `${line} Is this what you're looking for?`, expect: "choice", choices: YES_NO }) };
  }

  return routed(correction || problem, extra);
}

export function propose(problem: string): { reply: Reply; log?: QuoteLog } {
  const text = problem.trim().slice(0, 1000);
  if (!text) return { reply: { text: "Tell us the problem in a sentence or two.", expect: "text" } };
  if (isProbe(text)) return { reply: { text: SAFE, expect: "done" } };
  return routed(text, text);
}

/** Hook for a later model. Preview never calls a paid API. */
export async function completeWithModel(_turns: Turn[]): Promise<Reply | null> {
  return null;
}
