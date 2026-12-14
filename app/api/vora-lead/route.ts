// Vercel edge function: validates a demo request and delivers it to Justin's Telegram
// through CallMeBot (same path as /api/contact and /api/tool-requests), with the
// optional LEAD_WEBHOOK_URL email relay as a backup. Success means at least one
// delivery worked.
export const runtime = "edge";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function sendTelegram(lead: {
  name: string; business: string; email: string; phone: string; type: string; notes: string; interests: string[];
}): Promise<boolean> {
  try {
    const lines = [
      "🚀 *Vora Demo Request*",
      `👤 ${lead.name}`,
      `🏢 ${lead.business}`,
      `📧 ${lead.email}`,
      lead.phone ? `📞 ${lead.phone}` : "",
      `🏷️ ${lead.type}`,
      lead.interests.length ? `⭐ ${lead.interests.join(", ")}` : "",
      lead.notes ? `💬 "${lead.notes.slice(0, 600)}"` : "",
    ].filter(Boolean);
    const botMessage = lines.join("\n").slice(0, 1500);
    const r = await fetch(`https://api.callmebot.com/text.php?user=@Juspir&text=${encodeURIComponent(botMessage)}`, {
      signal: AbortSignal.timeout(8000),
    });
    const body = (await r.text()).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
    console.log(`[vora-lead] CallMeBot status ${r.status}: ${body}`);
    return r.ok && !/error|not sent|failed|invalid/i.test(body);
  } catch (e) {
    console.error("[vora-lead] CallMeBot failed:", e instanceof Error ? e.message : String(e));
    return false;
  }
}

async function sendWebhook(lead: unknown): Promise<boolean> {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return false;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.LEAD_WEBHOOK_SECRET) headers.Authorization = `Bearer ${process.env.LEAD_WEBHOOK_SECRET}`;
    const r = await fetch(url, { method: "POST", headers, body: JSON.stringify(lead), signal: AbortSignal.timeout(8000) });
    console.log(`[vora-lead] webhook backup status ${r.status}`);
    return r.ok;
  } catch (e) {
    console.error("[vora-lead] webhook backup failed:", e instanceof Error ? e.message : String(e));
    return false;
  }
}

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const extra = (process.env.ALLOWED_ORIGINS || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (!origin || !(new URL(origin).host === host || extra.includes(origin))) return json({ error: "Request not allowed." }, 403);

  const raw = await request.text();
  if (raw.length > 8000) return json({ error: "Request too large." }, 413);
  let b: any; try { b = JSON.parse(raw); } catch { return json({ error: "Invalid request." }, 400); }

  if (b.website) return json({ ok: true }); // honeypot: bots only; humans never fill this
  const lead = {
    name: s(b.name, 100), business: s(b.business, 120), email: s(b.email, 200), phone: s(b.phone, 30),
    type: s(b.type, 60), notes: s(b.notes, 1000),
    interests: Array.isArray(b.interests) ? b.interests.slice(0, 8).map((x: unknown) => s(x, 40)) : [],
    consent: b.consent === true, source: "vora", receivedAt: new Date().toISOString(),
  };
  if (!lead.name || !lead.business || !lead.type || !lead.consent || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))
    return json({ error: "Please check the form and try again." }, 400);

  const [telegramOk, webhookOk] = await Promise.all([sendTelegram(lead), sendWebhook(lead)]);
  console.log(`[vora-lead] delivered telegram=${telegramOk} webhook=${webhookOk}`);
  if (telegramOk || webhookOk) return json({ ok: true });
  return json({ error: "We couldn't pass your request on, so it was not sent. Please try again shortly." }, 502);
}
