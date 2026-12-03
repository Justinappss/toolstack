// Clean coming-soon book page for every town except Thurber (which links to books/thurber-texas/).
import { getJSON, h, reduced, SLUG, bookURL } from './common.js';
import { aboutFooter } from './about.js';

const $ = (q) => document.querySelector(q);

async function main() {
  document.querySelector('#about')?.replaceWith(aboutFooter());
  const q = new URLSearchParams(location.search).get('town') || '';
  if (!SLUG.test(q)) return fail('We could not find that town.');
  if (q === 'thurber-texas') { location.replace(bookURL('thurber-texas')); return; }
  let town, books, stories;
  try {
    [town, books, stories] = await Promise.all([
      getJSON(`data/towns/${q}/town.json`),
      getJSON(`data/towns/${q}/books.json`).catch(() => ({ books: [] })),
      getJSON('data/stories.json').catch(() => ({ towns: {} })),
    ]);
  } catch (e) { return fail('We could not find that town.'); }
  const st = (stories.towns && stories.towns[q]) || {};
  document.title = `${town.name}: coming soon · Forgotten Towns`;
  $('#kicker').textContent = [town.state, town.region].filter(Boolean).join(' · ');
  $('#title').textContent = town.name;
  $('#sum').textContent = `${town.name} will have its own e-book on this shelf. It has not been written yet, and it is not for sale.`;
  const why = st.why ? ` On the map this town is marked for ${st.rule === 'none' ? 'its story' : (st.why.replace(/^Assigned /, '').split(' because')[0])}.` : '';
  $('#story').textContent = (town.summary || town.distinctive || '') + (why ? '' : '');
  if (town.summary) $('#story').textContent = town.summary;
  const vids = town.videos || [];
  if (vids.length) {
    $('#vids-h').hidden = false;
    $('#vids').replaceChildren(...vids.map(v => h('li', {}, h('a', { href: v.url, target: '_blank', rel: 'noopener noreferrer' }, h('b', { text: v.title }), h('small', { text: `${v.kind === 'short' ? 'Short' : v.kind === 'live' ? 'Live stream' : 'Video'} · ${v.published || ''} · opens YouTube` })))));
  }
  const back = `index.html${town.mapState || town.geo?.state_id || town.sid ? '#' + (town.mapState || town.geo?.state_id || '') : ''}`;
  // fix back links if we know the state
  const sid = (town.mapState || (town.geo && town.geo.state_id) || '').replace(/^#/, '');
  document.querySelectorAll('a[href="index.html"]').forEach(a => { if (sid) a.href = 'index.html#' + sid; });
  $('#title').focus({ preventScroll: true });
}
function fail(msg) {
  document.title = 'Book not found · Forgotten Towns';
  $('#title').textContent = 'We could not find that book';
  $('#sum').textContent = msg + ' The map has every town.';
}
main();
