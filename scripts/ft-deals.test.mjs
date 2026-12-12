import assert from 'node:assert/strict';
import { checkoutHref, formatGBP, nudgeFor, quote, tierFor } from '../public/forgottentowns/assets/js/deals.mjs';

const reader = (slug) => ({ slug, edition: 'reader' });
const collector = (slug) => ({ slug, edition: 'collector' });

assert.equal(formatGBP(0), '£0.00');
assert.equal(formatGBP(799), '£7.99');
assert.equal(formatGBP(1199), '£11.99');
assert.equal(formatGBP(240), '£2.40');

assert.deepEqual(
  { percent: tierFor(0).percent, code: tierFor(0).code },
  { percent: 0, code: null },
);
assert.equal(tierFor(1).code, null);
assert.equal(tierFor(2).code, 'BOOKS15');
assert.equal(tierFor(2).percent, 15);
assert.equal(tierFor(3).code, 'BOOKS25');
assert.equal(tierFor(8).percent, 25);
assert.equal(nudgeFor(1), 'Add 1 more book to unlock 15% off.');
assert.equal(nudgeFor(2), 'Add 1 more book to unlock 25% off.');

const empty = quote([]);
assert.equal(empty.count, 0);
assert.equal(empty.total, 0);
assert.equal(empty.tier.code, null);

const one = quote([reader('thurber-texas')]);
assert.equal(one.lines[0].edition, 'reader');
assert.equal(one.lines[0].label, 'Reader’s Edition');
assert.equal(one.subtotal, 799);
assert.equal(one.savings, 0);
assert.equal(one.total, 799);
assert.equal(one.tier.code, null);

const twoReaders = quote([reader('thurber-texas'), reader('bodie-california')]);
assert.equal(twoReaders.subtotal, 1598);
assert.equal(twoReaders.savings, 240);
assert.equal(twoReaders.total, 1358);
assert.equal(twoReaders.tier.code, 'BOOKS15');

const mixed = quote([reader('thurber-texas'), collector('thurber-texas')]);
assert.equal(mixed.count, 2);
assert.equal(mixed.subtotal, 1998);
assert.equal(mixed.savings, 300);
assert.equal(mixed.total, 1698);
assert.equal(mixed.tier.code, 'BOOKS15');

const three = quote([
  reader('thurber-texas'),
  reader('bodie-california'),
  collector('centralia-pennsylvania'),
]);
assert.equal(three.count, 3);
assert.equal(three.subtotal, 2797);
assert.equal(three.savings, 699);
assert.equal(three.total, 2098);
assert.equal(three.tier.code, 'BOOKS25');
assert.equal(three.nudge, 'Best rate unlocked: 25% off every book in this bag.');

const junk = quote([
  reader('not-a-book'),
  { slug: 'thurber-texas', edition: 'paperback' },
  reader('elkmont-great-smoky-mountains'),
]);
assert.equal(junk.count, 1);
assert.equal(junk.total, 799);

const plain = checkoutHref('https://forgottentowns.gumroad.com/l/thurber-texas', null);
assert.equal(plain, 'https://forgottentowns.gumroad.com/l/thurber-texas');
const coded = checkoutHref('https://forgottentowns.gumroad.com/l/thurber-texas', 'BOOKS15');
assert.equal(coded, 'https://forgottentowns.gumroad.com/l/thurber-texas?offer_code=BOOKS15');
const replaced = checkoutHref(coded, 'BOOKS25');
assert.equal(replaced, 'https://forgottentowns.gumroad.com/l/thurber-texas?offer_code=BOOKS25');
const cleared = checkoutHref(coded, null);
assert.equal(cleared, 'https://forgottentowns.gumroad.com/l/thurber-texas');

console.log('ft-deals: all assertions passed');
