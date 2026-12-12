// Forgotten Towns multi-book discount.
// Reader’s Edition £7.99 and Collector’s Edition £11.99, any mix of towns.
// Two books: 15% off, Gumroad code BOOKS15.
// Three or more: 25% off, Gumroad code BOOKS25.
// One book stays at full price, with no code.

export const READER_PENCE = 799;
export const COLLECTOR_PENCE = 1199;

export const DEAL_LINE = 'Buy 2 books, save 15% · Buy 3+, save 25% — mix & match any towns.';

export const EDITIONS = {
  reader: { id: 'reader', label: 'Reader’s Edition', pence: READER_PENCE },
  collector: { id: 'collector', label: 'Collector’s Edition', pence: COLLECTOR_PENCE },
};

// Gumroad permalinks for the eight live e-books. Titles match the book pages.
// Companion catalogue titles (field guide, journal) are not part of this deal.
export const BOOKS = {
  'calumet-keweenaw-michigan': { title: 'When Copper Was King', place: 'Calumet, Michigan' },
  'elkmont-great-smoky-mountains': { title: 'Where the Fireflies Keep Time', place: 'Elkmont, Tennessee' },
  'proctor-hazel-creek-north-carolina': { title: 'The Promised Road', place: 'Proctor & Hazel Creek, North Carolina' },
  'thurber-texas': { title: 'Under the Smokestack', place: 'Thurber, Texas' },
  'thurmond-west-virginia': { title: 'Where the Steam Trains Stopped', place: 'Thurmond, West Virginia' },
  'old-cahawba-alabama': { title: 'Columns in the Meadow', place: 'Old Cahawba, Alabama' },
  'bodie-california': { title: 'The Town They Left Standing', place: 'Bodie, California' },
  'centralia-pennsylvania': { title: 'The Ground Beneath Them', place: 'Centralia, Pennsylvania' },
};

export function bookRecord(slug) {
  const book = BOOKS[slug];
  if (!book) return null;
  return {
    slug,
    title: book.title,
    place: book.place,
    buy: `https://forgottentowns.gumroad.com/l/${slug}`,
    page: `/forgottentowns/books/${slug}/`,
    cover: `/forgottentowns/books/${slug}/assets/cover-800.jpg`,
  };
}

export function permalinkOf(buy) {
  try {
    const parts = new URL(buy).pathname.split('/').filter(Boolean);
    const marker = parts.lastIndexOf('l');
    const slug = marker >= 0 ? parts[marker + 1] : parts[parts.length - 1];
    return BOOKS[slug] ? slug : '';
  } catch {
    return '';
  }
}

export function tierFor(count) {
  if (count >= 3) return { count, percent: 25, code: 'BOOKS25', label: '25% off' };
  if (count === 2) return { count, percent: 15, code: 'BOOKS15', label: '15% off' };
  return { count, percent: 0, code: null, label: 'Full price' };
}

export function nudgeFor(count) {
  if (count <= 0) return 'Add 2 books to unlock 15% off.';
  if (count === 1) return 'Add 1 more book to unlock 15% off.';
  if (count === 2) return 'Add 1 more book to unlock 25% off.';
  return 'Best rate unlocked: 25% off every book in this bag.';
}

// One discount on the whole bag, rounded to the nearest penny (half up).
export function quote(items) {
  const lines = [];
  for (const item of items || []) {
    const book = bookRecord(item && item.slug);
    const edition = EDITIONS[item && item.edition];
    if (!book || !edition) continue;
    lines.push({ slug: book.slug, edition: edition.id, label: edition.label, book, pence: edition.pence });
  }
  const subtotal = lines.reduce((sum, line) => sum + line.pence, 0);
  const tier = tierFor(lines.length);
  const savings = Math.round((subtotal * tier.percent) / 100);
  return {
    lines,
    count: lines.length,
    subtotal,
    savings,
    total: subtotal - savings,
    tier,
    nudge: nudgeFor(lines.length),
  };
}

// Gumroad reads ?offer_code= on /l/<permalink> and the overlay keeps that query.
// A null code leaves the single-book link untouched.
export function checkoutHref(buy, code) {
  const url = new URL(buy);
  if (code) url.searchParams.set('offer_code', code);
  else url.searchParams.delete('offer_code');
  return url.toString();
}

export function formatGBP(pence) {
  const negative = pence < 0;
  const amount = Math.abs(Math.round(pence));
  const pounds = Math.floor(amount / 100);
  const pennies = String(amount % 100).padStart(2, '0');
  return `${negative ? '-' : ''}£${pounds}.${pennies}`;
}
