# The Town the River Moved book page (bookshop)

- Page: `map/books/grafton-utah/index.html` (standalone: own CSS, fonts and images; doesn't touch the map's index/js/css). Modelled on `map/books/thurber-texas/`.
- Buy buttons: href is the live Gumroad URL `https://forgottentowns.gumroad.com/l/grafton-utah`. Both editions use the one product URL; the edition is chosen on checkout.
- Free sample: `downloads/the-town-the-river-moved-grafton-free-sample.{pdf,epub}` (front matter + Chapter One).
- Indexable: index, follow, max-image-preview:large, max-snippet:-1; includes canonical, Open Graph and JSON-LD metadata.
- Links: back to `../../shelf.html?town=grafton-utah` and `../../index.html`. The shelf/map links here through data/live.json.
- Source of assets: `books-batch5/grafton-utah/gumroad/images/`. Rebuilt with `_tools/make_bookpage_v2.py <site> <bookdir>`.
