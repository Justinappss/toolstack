// Leak calculator maths and wording, shared by calc.js (live) and scripts/vora-trade-pages.mjs
// (numbers baked into the static HTML), so the two can never disagree. No browser code here.

export const WEEKS_A_MONTH = 52 / 12;

// Each leak is plugged by one package. Two leaks share Front Desk, so costs are counted per package.
export const LEAKS = [
  { id: "calls", pkg: "front", perWeek: true },
  { id: "replies", pkg: "front", perWeek: true },
  { id: "quotes", pkg: "sales", perWeek: false },
];

export const PACKAGES = {
  front: { name: "Front Desk", plugs: "missed calls and slow replies" },
  sales: { name: "Sales Team", plugs: "quotes nobody chases" },
};

// input: { value, calls, callsShare, replies, repliesShare, quotes, quotesShare }; monthlyOf(pkgId) → price.
export function leaks(input, monthlyOf) {
  const rows = LEAKS.map((leak) => {
    const count = Math.round(input[leak.id] * (leak.perWeek ? WEEKS_A_MONTH : 1));
    const won = Math.round((count * input[`${leak.id}Share`]) / 100);
    return { ...leak, count, won, lost: won * input.value };
  });
  const packages = Object.keys(PACKAGES).map((id) => {
    const monthly = monthlyOf(id);
    const lost = rows.filter((row) => row.pkg === id).reduce((sum, row) => sum + row.lost, 0);
    return { id, ...PACKAGES[id], monthly, lost, needed: input.value > 0 ? Math.ceil(monthly / input.value) : 0 };
  });
  return {
    rows,
    packages,
    total: rows.reduce((sum, row) => sum + row.lost, 0),
    won: rows.reduce((sum, row) => sum + row.won, 0),
  };
}

const plural = (n, noun) => (n === 1 ? noun : `${noun}s`);

// Every sentence the answer shows. money(n) formats pounds: price() on the page, plain £ in the generator.
export function words(result, noun, money) {
  return {
    lost: money(result.total),
    year: money(result.total * 12),
    won: `${result.won} ${plural(result.won, noun)}`,
    rows: Object.fromEntries(result.rows.map((row) => [row.id, {
      lost: money(row.lost),
      note: `${row.count} a month, ${row.won} ${plural(row.won, noun)} lost · ${PACKAGES[row.pkg].name}`,
    }])),
    plans: Object.fromEntries(result.packages.map((p) => [p.id, p.lost >= p.monthly && p.lost > 0
      ? `${p.name} costs ${money(p.monthly)} a month and plugs ${p.plugs} (${money(p.lost)} a month here). It pays for itself at ${p.needed} ${plural(p.needed, noun)} a month.`
      : `${p.name} costs ${money(p.monthly)} a month, more than the ${money(p.lost)} these numbers put on ${p.plugs}. Not worth it for you yet.`])),
  };
}
