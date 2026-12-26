# A Steeple Over the Marsh book page (bookshop)

- Page: `map/books/portsmouth-village-north-carolina/index.html` (standalone: own CSS, fonts and images; doesn't touch the map's index/js/css). Modelled on `map/books/thurber-texas/`.
- Buy buttons: href is the live Gumroad URL `https://forgottentowns.gumroad.com/l/portsmouth-village-north-carolina`. Both editions use the one product URL; the edition is chosen on checkout.
- Free sample: `downloads/a-steeple-over-the-marsh-portsmouth-free-sample.{pdf,epub}` (front matter + Chapter One).
- Indexable: index, follow, max-image-preview:large, max-snippet:-1; includes canonical, Open Graph and JSON-LD metadata.
- Links: back to `../../shelf.html?town=portsmouth-village-north-carolina` and `../../index.html`. The shelf/map links here through data/live.json.
- Source of assets: `books-batch5/portsmouth-village-north-carolina/gumroad/images/`. Rebuilt with `_tools/make_bookpage_v2.py <site> <bookdir>`.
