// Book bag shared by the map, the shelf, and every live book page.
// The bag lives in localStorage. Gumroad still charges; this page only
// shows the discount and puts BOOKS15 / BOOKS25 on the checkout links.
import { h } from './common.js';
import {
  DEAL_LINE,
  bookRecord,
  checkoutHref,
  formatGBP,
  quote,
} from './deals.mjs';

const KEY = 'ft-book-bag';
let memory = null;
let lastFocus = null;
let drawer;
let panel;
let bodyEl;
let bagButton;
let liveRegion;

function clone(items) {
  return items.map((item) => ({ slug: item.slug, edition: item.edition }));
}

export function loadBag() {
  if (memory) return clone(memory);
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    memory = Array.isArray(raw)
      ? raw.filter((item) => item && bookRecord(item.slug) && (item.edition === 'reader' || item.edition === 'collector'))
      : [];
  } catch {
    memory = [];
  }
  return clone(memory);
}

function saveBag(items) {
  memory = clone(items);
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* private mode */ }
  document.dispatchEvent(new CustomEvent('ft-bag'));
  refresh();
}

export function dealCallout() {
  return h('aside', { class: 'ft-deal', 'aria-label': 'Multi-book discount' },
    h('p', { class: 'ft-deal-kicker', text: 'Mix & match any towns' }),
    h('p', { class: 'ft-deal-title', text: 'Buy 2 books, save 15%. Buy 3 or more, save 25%.' }),
    h('ul', { class: 'ft-deal-tiers' },
      h('li', {}, h('b', { text: '2 books' }), ' — 15% off · code BOOKS15'),
      h('li', {}, h('b', { text: '3 or more' }), ' — 25% off · code BOOKS25')),
    h('p', { text: 'Reader’s Edition £7.99 · Collector’s Edition £11.99. Any mix of towns counts. A single book stays at full price.' }));
}

export function syncAddButtons() {
  const items = loadBag();
  document.querySelectorAll('[data-ft-add]').forEach((btn) => {
    const slug = btn.getAttribute('data-ft-add');
    const edition = btn.getAttribute('data-ft-edition');
    const inBag = items.some((item) => item.slug === slug && item.edition === edition);
    if (!btn.dataset.ftLabel) btn.dataset.ftLabel = btn.textContent.trim();
    btn.textContent = inBag ? 'In your bag' : btn.dataset.ftLabel;
    btn.setAttribute('aria-pressed', inBag ? 'true' : 'false');
    btn.dataset.inBag = inBag ? 'true' : 'false';
  });
}

function countLabel(q) {
  if (!q.count) return 'Book bag, empty';
  const books = q.count === 1 ? '1 book' : `${q.count} books`;
  return q.tier.code ? `Book bag, ${books}, ${q.tier.label}` : `Book bag, ${books}, full price`;
}

function refresh() {
  const q = quote(loadBag());
  if (bagButton) {
    bagButton.setAttribute('aria-label', countLabel(q));
    const badge = bagButton.querySelector('.ft-count');
    if (badge) {
      badge.textContent = String(q.count);
      badge.hidden = q.count === 0;
    }
  }
  syncAddButtons();
  if (drawer && !drawer.hidden) renderBody(q);
}

function say(text) {
  if (!liveRegion) return;
  liveRegion.textContent = '';
  setTimeout(() => { liveRegion.textContent = text; }, 30);
}

function moneyRow(label, value, extra) {
  return h('div', { class: extra || '' }, h('dt', { text: label }), h('dd', { text: value }));
}

function renderBody(q) {
  const parts = [
    h('p', { class: 'ft-nudge', text: q.nudge }),
    h('ol', { class: 'ft-tierbar' },
      tierStep('1', 'Full price', q.count <= 1),
      tierStep('2', '15% · BOOKS15', q.count === 2),
      tierStep('3+', '25% · BOOKS25', q.count >= 3)),
  ];
  if (!q.count) {
    parts.push(
      h('p', { class: 'ft-empty', text: 'Your bag is empty. Add any Forgotten Towns e-books. Two towns unlock 15% off, and a third unlocks 25%.' }),
      h('p', {}, h('a', { class: 'ft-browse', href: '/forgottentowns/' }, 'Browse the map')),
    );
  } else {
    parts.push(h('ul', { class: 'ft-lines' }, q.lines.map(lineView)));
    parts.push(h('dl', { class: 'ft-money', 'aria-live': 'polite' },
      moneyRow('Subtotal', formatGBP(q.subtotal)),
      moneyRow('Discount', q.tier.percent ? `${q.tier.percent}% off` : 'None yet'),
      moneyRow('You save', formatGBP(q.savings)),
      moneyRow('Total', formatGBP(q.total), 'ft-total')));
    if (q.tier.code) {
      parts.push(codeBox(q.tier.code, q.tier.percent));
      parts.push(h('p', { class: 'ft-note', text: 'Gumroad checks out one title at a time. Each button below already includes your code. On Gumroad, choose the edition named here. The same percent comes off either price. If the code box is empty, paste the code.' }));
    } else {
      parts.push(h('p', { class: 'ft-note', text: 'One book is full price, so this checkout has no code. Add another town and BOOKS15 is added for you.' }));
    }
    parts.push(h('div', { class: 'ft-pays' }, q.lines.map((line) => payLink(line, q.tier.code))));
  }
  bodyEl.replaceChildren(...parts);
}

function tierStep(mark, label, on) {
  return h('li', { class: on ? 'is-on' : '', 'aria-current': on ? 'step' : null },
    h('b', { text: mark }),
    h('span', { text: label }));
}

function lineView(line) {
  const img = h('img', { src: line.book.cover, alt: '', width: '54', height: '86' });
  img.addEventListener('error', () => img.remove());
  const remove = h('button', {
    type: 'button',
    class: 'ft-remove',
    'data-ft-remove': line.slug,
    'data-ft-edition': line.edition,
    text: 'Remove',
  });
  remove.setAttribute('aria-label', `Remove ${line.book.title}, ${line.label}`);
  return h('li', {},
    img,
    h('div', {},
      h('p', { class: 'ft-line-title', text: line.book.title }),
      h('p', { class: 'ft-line-meta', text: `${line.label} · ${line.book.place}` }),
      h('p', { class: 'ft-line-price', text: formatGBP(line.pence) })),
    remove);
}

function codeBox(code, percent) {
  const input = h('input', {
    class: 'ft-code',
    readonly: 'readonly',
    value: code,
    'aria-label': `Discount code ${code}, ${percent}% off`,
  });
  const copy = h('button', { type: 'button', class: 'ft-copy', text: 'Copy code' });
  copy.addEventListener('click', () => copyCode(code, input, copy));
  return h('div', { class: 'ft-codebox' },
    h('p', { class: 'ft-code-label', text: `${percent}% off · applied to every checkout link` }),
    h('div', { class: 'ft-code-row' }, input, copy));
}

async function copyCode(code, input, button) {
  input.focus();
  input.select();
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(code);
      ok = true;
    }
  } catch { /* fall through to the selected field */ }
  if (!ok) {
    try { ok = document.execCommand('copy'); } catch { ok = false; }
  }
  button.textContent = ok ? 'Copied' : 'Select the code';
  say(ok ? `${code} copied.` : `${code} is selected. Copy it from the field.`);
  setTimeout(() => { if (button.isConnected) button.textContent = 'Copy code'; }, 1800);
}

function payLink(line, code) {
  const href = checkoutHref(line.book.buy, code);
  const label = code
    ? `Pay · ${line.book.title} · ${line.label}`
    : `Buy now on Gumroad · ${line.book.title}`;
  return h('a', { class: 'ft-pay', href, rel: 'noopener' }, label);
}

function onAdd(btn) {
  const slug = btn.getAttribute('data-ft-add');
  const edition = btn.getAttribute('data-ft-edition');
  const book = bookRecord(slug);
  if (!book || (edition !== 'reader' && edition !== 'collector')) return;
  const items = loadBag();
  const exists = items.some((item) => item.slug === slug && item.edition === edition);
  if (exists) {
    openDrawer(btn);
    return;
  }
  items.push({ slug, edition });
  saveBag(items);
  const q = quote(items);
  const editionLabel = edition === 'collector' ? 'Collector’s Edition' : 'Reader’s Edition';
  say(`Added ${book.title}, ${editionLabel}. ${q.nudge} Total ${formatGBP(q.total)}.`);
  openDrawer(btn);
}

function onRemove(btn) {
  const slug = btn.getAttribute('data-ft-remove');
  const edition = btn.getAttribute('data-ft-edition');
  const book = bookRecord(slug);
  saveBag(loadBag().filter((item) => !(item.slug === slug && item.edition === edition)));
  if (book) say(`Removed ${book.title}.`);
}

function focusable() {
  return [...panel.querySelectorAll('button, a, input, select, [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.hidden && !el.disabled);
}

export function openDrawer(opener) {
  if (!drawer) return;
  lastFocus = opener || document.activeElement;
  drawer.hidden = false;
  document.body.classList.add('ft-bag-open');
  renderBody(quote(loadBag()));
  const close = panel.querySelector('[data-ft-close]');
  if (close) close.focus();
}

function closeDrawer() {
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  document.body.classList.remove('ft-bag-open');
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function onKey(event) {
  if (!drawer || drawer.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeDrawer();
    return;
  }
  if (event.key !== 'Tab') return;
  const items = focusable();
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    event.stopImmediatePropagation();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    event.stopImmediatePropagation();
    first.focus();
  }
}

function onClick(event) {
  const closer = event.target.closest('[data-ft-close]');
  if (closer && drawer && drawer.contains(closer)) {
    event.preventDefault();
    closeDrawer();
    return;
  }
  const opener = event.target.closest('[data-ft-open-bag]');
  if (opener) {
    event.preventDefault();
    openDrawer(opener);
    return;
  }
  const add = event.target.closest('[data-ft-add]');
  if (add) {
    event.preventDefault();
    onAdd(add);
    return;
  }
  const remove = event.target.closest('[data-ft-remove]');
  if (remove) {
    event.preventDefault();
    onRemove(remove);
    return;
  }
  const pay = event.target.closest('a.ft-pay');
  if (pay) closeDrawer();
}

function buildChrome() {
  liveRegion = h('p', { id: 'ft-bag-live', class: 'ft-sr', role: 'status', 'aria-live': 'polite' });
  const close = h('button', { type: 'button', class: 'ft-drawer-close', 'data-ft-close': 'true', text: 'Close' });
  close.setAttribute('aria-label', 'Close book bag');
  bodyEl = h('div', { class: 'ft-drawer-body' });
  panel = h('div', { class: 'ft-panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ft-bag-title' },
    h('div', { class: 'ft-panel-head' },
      h('div', {},
        h('p', { class: 'ft-deal-kicker', text: 'Forgotten Towns' }),
        h('h2', { id: 'ft-bag-title', text: 'Your book bag' })),
      close),
    h('p', { class: 'ft-panel-deal', text: DEAL_LINE }),
    bodyEl);
  const backdrop = h('div', { class: 'ft-backdrop', 'data-ft-close': 'true' });
  backdrop.setAttribute('aria-hidden', 'true');
  drawer = h('div', { class: 'ft-drawer', hidden: true }, backdrop, panel);
  document.body.append(liveRegion, drawer);

  const header = document.querySelector('header.bar');
  if (header && !header.querySelector('.ft-bag-btn')) {
    bagButton = h('button', { type: 'button', class: 'ft-bag-btn', 'data-ft-open-bag': 'true' },
      h('span', { text: 'Bag' }),
      h('span', { class: 'ft-count', hidden: true, text: '0' }));
    header.append(bagButton);
  }
}

function mount() {
  if (!document.body || document.body.dataset.ftBag === 'on') return;
  document.body.dataset.ftBag = 'on';
  buildChrome();
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    memory = null;
    refresh();
  });
  refresh();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
