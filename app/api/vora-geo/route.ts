// Tells the static VORA pages which country the visitor is in, so prices can show in their currency.
export const runtime = "edge";

export function GET(request: Request): Response {
  // Crawlers always get pounds, so the visible prices match the structured data.
  const bot = /bot|crawl|spider|slurp/i.test(request.headers.get("user-agent") || "");
  const country = bot ? "GB" : request.headers.get("x-vercel-ip-country") || "GB";
  return new Response(JSON.stringify({ country }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
