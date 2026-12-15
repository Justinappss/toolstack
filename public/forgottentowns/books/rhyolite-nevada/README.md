# Queen of the Desert book page (bookshop)

- Page: `map/books/rhyolite-nevada/index.html` (standalone: own CSS, fonts and images; doesn't touch the map's index/js/css). Modelled on `map/books/thurber-texas/`.
- Buy buttons: href is the live Gumroad URL `https://forgottentowns.gumroad.com/l/rhyolite-nevada`. Both editions use the one product URL; the edition is chosen on checkout.
- Free sample: `downloads/queen-of-the-desert-rhyolite-free-sample.{pdf,epub}` (front matter + Chapter One).
- noindex: `<meta name="robots" content="noindex, nofollow, noarchive">` (plus `map/_headers` / `map/robots.txt` if deployed from the map root).
- Links: back to `../../shelf.html?town=rhyolite-nevada` and `../../index.html`. The shelf/map does not link here yet; wiring it in is the parent's job (map index/js/css were not edited).
- Source of assets: `books-batch3/rhyolite-nevada/gumroad/images/`. Rebuilt with `_tools/make_bookpage_v2.py <site> <bookdir>`.
