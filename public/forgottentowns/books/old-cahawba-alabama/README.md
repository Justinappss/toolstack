# Columns in the Meadow book page (bookshop)

- Page: `map/books/old-cahawba-alabama/index.html` (standalone: own CSS, fonts and images; doesn't touch the map's index/js/css). Modelled on `map/books/thurber-texas/`.
- Buy buttons: href is the placeholder token `GUMROAD_OLD_CAHAWBA_ALABAMA_URL`. Replace it with the live Gumroad URL (e.g. `https://forgottentowns.gumroad.com/l/old-cahawba-alabama`) once Justin publishes the product. Both editions use the one product URL; the edition is chosen on checkout.
- Free sample: `downloads/columns-in-the-meadow-old-cahawba-free-sample.{pdf,epub}` (front matter + Chapter One).
- noindex: `<meta name="robots" content="noindex, nofollow, noarchive">` (plus `map/_headers` / `map/robots.txt` if deployed from the map root).
- Links: back to `../../shelf.html?town=old-cahawba-alabama` and `../../index.html`. The shelf/map does not link here yet; wiring it in is the parent's job (map index/js/css were not edited).
- Source of assets: `books-batch2/old-cahawba-alabama/gumroad/images/`. Rebuilt with `books-batch2/_tools/make_bookpage_v2.py` run from the book folder.
