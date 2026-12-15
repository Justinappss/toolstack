// About copy and the YouTube link carried from the old ToolStack store page, rewritten for this e-book map shop.
import { h } from './common.js';
export const YT = 'https://www.youtube.com/@TheForgottenTowns';
export function aboutFooter() {
  return h('footer', { class: 'site-about glass wrap', id: 'about' },
    h('h2', { text: 'About Forgotten Towns' }),
    h('p', { text: 'Forgotten Towns goes back to the places everyone else left — ghost towns, abandoned streets, and buildings that still hold the shape of whoever lived there last.' }),
    h('p', { text: 'This map is a shelf of e-books from those places, written to be read on a phone, a tablet or an e-reader, together with two companion titles from the catalogue: the Virginia Ghost Towns Field Guide and the Memory Lane Journal. Prices are shown on each e-book that is on sale.' }),
    h('p', { text: 'The films that started the project are on the Forgotten Towns YouTube channel, documenting lost places across America, one state at a time.' }),
    h('p', { class: 'links' },
      h('a', { href: YT, target: '_blank', rel: 'noopener noreferrer' }, 'Watch on YouTube ↗'),
    ),
    h('p', { class: 'hint', text: 'This is the live shop. State flags are public-domain files from Wikimedia Commons, kept on this site.' }),
  );
}
