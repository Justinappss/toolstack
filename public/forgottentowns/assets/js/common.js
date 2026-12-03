// Shared helpers for the map version. No dependencies, no network except same-folder JSON.
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export async function getJSON(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) e.setAttribute(k, v);
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
export const shelfURL = (slug) => `shelf.html?town=${encodeURIComponent(slug)}`;
// Thurber's finished book page is built by another worker at this path. Do not invent a page here.
export const THURBER_BOOK = 'books/thurber-texas/';
export const bookURL = (slug) => slug === 'thurber-texas' ? THURBER_BOOK : `book.html?town=${encodeURIComponent(slug)}`;

// "3 e-books" wording, honest about placeholders
export function bookLine(t) {
  const n = plural(t.books, 'e-book');
  if (t.placeholder) return `${n} · placeholder titles`;
  return t.soon ? `${n} · coming soon` : n;
}
export function whenMotionOK(fn) { if (!reduced()) fn(); }
