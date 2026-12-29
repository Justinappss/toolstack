// Preview intake. Quotes are logged as VORA_QUOTE lines in the function log.
// There is no database on this preview that works without new env vars, so the log line is the audit record.
// Justin: open the Vercel project, Logs, and filter for VORA_QUOTE. Each line is one JSON object with
// at, problem, spec, setup, monthly, and matched (a package id, or null when the quote is custom).
export const runtime = "edge";

import { advance, completeWithModel, propose, type Turn } from "./logic";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

function allowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const clip = (text: string, max: number) => (text.length > max ? text.slice(0, max - 1) + "…" : text);

// Telegram alert to Justin via CallMeBot (same path as /api/vora-lead). Never throws.
async function sendTelegram(msg: string): Promise<void> {
  try {
    const r = await fetch(`https://api.callmebot.com/text.php?user=@Juspir&text=${encodeURIComponent(msg.slice(0, 1200))}`, {
      signal: AbortSignal.timeout(5000),
    });
    const body = (await r.text()).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
    console.log(`[vora-intake] CallMeBot status ${r.status}: ${body}`);
  } catch (e) {
    console.error("[vora-intake] CallMeBot failed:", e instanceof Error ? e.message : String(e));
  }
}

function muddyAlert(turns: Turn[]): string | null {
  const latest = turns[turns.length - 1];
  if (!latest || latest.type !== "text") return null;
  const text = latest.text.trim();
  if (!text) return null;
  const previous = turns
    .slice(0, -1)
    .filter((t): t is Extract<Turn, { type: "text" }> => t.type === "text" && t.text.trim() !== "")
    .slice(-2)
    .map((t) => `↩️ "${clip(t.text.trim(), 150)}"`);
  return ["🟤 *Muddy lead*", `💬 "${clip(text, 400)}"`, `Turns: ${turns.length}`, ...previous].join("\n");
}

function quoteAlert(
  lead: { name: string; business: string; email: string; problem: string },
  log: unknown,
): string {
  const q = (log && typeof log === "object" ? log : {}) as Record<string, unknown>;
  const field = (key: string, max: number) => (q[key] == null ? "" : clip(String(q[key]), max));
  const lines = [
    "💼 *Vora special bot request*",
    `👤 ${lead.name}`,
    `🏢 ${lead.business}`,
    `📧 ${lead.email}`,
    `📝 "${clip(lead.problem.trim(), 500)}"`,
  ];
  if (log) {
    lines.push(`📦 Matched: ${field("matched", 60) || "custom"}`);
    const spec = field("spec", 200);
    if (spec) lines.push(`🧩 Spec: ${spec}`);
    const setup = field("setup", 40);
    const monthly = field("monthly", 40);
    if (setup || monthly) lines.push(`💷 Auto-estimate (not shown to them): Setup ${setup || "?"} · Monthly ${monthly || "?"}`);
  }
  return lines.join("\n");
}

function turnsOf(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];
  const turns: Turn[] = [];
  for (const item of value.slice(0, 12)) {
    if (!item || typeof item !== "object") continue;
    const row = item as { type?: unknown; text?: unknown; choice?: unknown };
    if (row.type === "choice" && (row.choice === "yes" || row.choice === "not_quite")) {
      turns.push({ type: "choice", choice: row.choice });
    } else if (row.type === "text" && typeof row.text === "string") {
      turns.push({ type: "text", text: row.text.slice(0, 500) });
    }
  }
  return turns;
}

export async function POST(request: Request): Promise<Response> {
  if (!allowed(request)) return json({ error: "Request not allowed." }, 403);
  const raw = await request.text();
  if (raw.length > 8000) return json({ error: "Request too large." }, 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const record = body as { mode?: unknown; turns?: unknown; problem?: unknown; name?: unknown; business?: unknown; email?: unknown };
  if (record.mode === "proposal") {
    const problem = typeof record.problem === "string" ? record.problem.slice(0, 1000) : "";
    const name = typeof record.name === "string" ? record.name.trim().slice(0, 100) : "";
    const business = typeof record.business === "string" ? record.business.trim().slice(0, 80) : "";
    const email = typeof record.email === "string" ? record.email.trim().slice(0, 200) : "";
    if (!problem || !name || !business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Add your name, business type, email, and the problem." }, 400);
    }
    const result = propose(problem);
    if (result.log) {
      console.log("VORA_QUOTE " + JSON.stringify({ ...result.log, name, business, email, source: "custom-form" }));
    }
    await sendTelegram(quoteAlert({ name, business, email, problem }, result.log));
    return json({ ok: true });
  }
  const turns = turnsOf(record.turns);
  const alert = muddyAlert(turns);
  const telegram = alert ? sendTelegram(alert) : Promise.resolve();
  const modelled = await completeWithModel(turns);
  const result = modelled ? { reply: modelled } : advance(turns);
  if ("log" in result && result.log) console.log("VORA_QUOTE " + JSON.stringify(result.log));
  await telegram;
  return json({ reply: result.reply });
}
