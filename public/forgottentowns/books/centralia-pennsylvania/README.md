# The Ground Beneath Them book page (bookshop)

- Page: `map/books/centralia-pennsylvania/index.html` (standalone: own CSS, fonts and images; doesn't touch the map's index/js/css). Modelled on `map/books/thurber-texas/`.
- Buy buttons: href is the placeholder token `GUMROAD_CENTRALIA_PENNSYLVANIA_URL`. Replace it with the live Gumroad URL (e.g. `https://forgottentowns.gumroad.com/l/centralia-pennsylvania`) once Justin publishes the product. Both editions use the one product URL; the edition is chosen on checkout.
- Free sample: `downloads/the-ground-beneath-them-centralia-free-sample.{pdf,epub}` (front matter + Chapter One).
- noindex: `<meta name="robots" content="noindex, nofollow, noarchive">` (plus `map/_headers` / `map/robots.txt` if deployed from the map root).
- Links: back to `../../shelf.html?town=centralia-pennsylvania` and `../../index.html`. The shelf/map does not link here yet; wiring it in is the parent's job (map index/js/css were not edited).
- Source of assets: `books-batch2/centralia-pennsylvania/gumroad/images/`. Rebuilt with `books-batch2/_tools/make_bookpage_v2.py` run from the book folder.
