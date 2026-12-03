#!/usr/bin/env python3
"""Idempotent SEO pass for public/forgottentowns. Usage: forgotten-towns-seo.py [--noindex]
The site is LIVE and indexable by default; --noindex is only for preview builds."""
import json, re, sys, html
from pathlib import Path
INDEX = '--noindex' not in sys.argv
R = Path(__file__).resolve().parent.parent / 'public/forgottentowns'
SITE = 'https://toolstack.tech/forgottentowns/'
PAGE = SITE.rstrip('/')
ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1' if INDEX else 'noindex, nofollow, noarchive'
S, E = '<!--seo:start-->', '<!--seo:end-->'
def strip(h):
    h = re.sub(re.escape(S) + r'.*?' + re.escape(E), '', h, flags=re.S)
    return re.sub(r'<meta name="robots"[^>]*>\s*', '', h)
def ld(*objs): return ''.join('<script type="application/ld+json">%s</script>' % json.dumps(o, ensure_ascii=False) for o in objs)
def head(h, block):
    return h.replace('</head>', S + block + E + '</head>', 1)
def esc(s): return html.escape(s, quote=True)
live = json.load(open(R/'data/live.json'))['live']
towns = json.load(open(R/'data/towns.json'))['towns']
org = {"@type": "Organization", "@id": SITE + "#org", "name": "Forgotten Towns", "url": SITE,
       "logo": SITE + "shared/img/emblem.svg",
       "description": "Illustrated, fully sourced e-books about America's vanished towns."}

# ---- home ----
p = R/'index.html'; h = strip(p.read_text())
title = "Forgotten Towns: E-books About America's Ghost Towns & Vanished Places"
desc = ("An interactive map of America's forgotten towns. Pick a state, open a town's shelf, and read illustrated, "
        "fully sourced e-books on ghost towns, company towns and drowned villages.")
h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % esc(title), h, flags=re.S)
h = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="%s">' % esc(desc), h)
by = {}
for t in towns:
    if t.get('state') and '/' not in t['state']: by.setdefault(t['state'], []).append(t)
faq = [
 ("What is Forgotten Towns?", "Forgotten Towns is a series of illustrated, fully sourced e-books about vanished American places: ghost towns, company towns, drowned villages and towns that lost the railroad."),
 ("Which towns are covered?", "The map lists %d forgotten towns across the United States. Five books are available now: Thurber, Texas; Thurmond, West Virginia; Calumet, Michigan; Elkmont, Tennessee; and Proctor and Hazel Creek, North Carolina. The rest are coming soon." % len(towns)),
 ("What format are the e-books?", "Each book comes as an EPUB and an illustrated PDF, with maps, archive photographs and a visitor's guide."),
 ("Is there a free sample?", "Yes. The Thurber, Texas book includes a free sample you can download as a PDF or EPUB."),
]
items = [{"@type": "ListItem", "position": i+1, "name": v['title'], "url": SITE + v['page'].rstrip('/')} for i, v in enumerate({v['dir']: v for v in live.values()}.values())]
for i, it in enumerate(items): it['position'] = i+1; it['name'] = html.unescape(it['name'])
block = ('<link rel="canonical" href="%s">' % PAGE + '<meta name="robots" content="%s">' % ROBOTS +
 '<meta property="og:type" content="website"><meta property="og:site_name" content="Forgotten Towns">'
 '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">'
 '<meta property="og:image" content="%sassets/og-home.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
 '<meta property="og:image:alt" content="Parchment map of the United States with glowing pins marking forgotten towns">'
 '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="%s"><meta name="twitter:description" content="%s"><meta name="twitter:image" content="%sassets/og-home.jpg">'
 % (esc(title), esc(desc), PAGE, SITE, esc(title), esc(desc), SITE) +
 ld({"@context": "https://schema.org", "@graph": [
   org,
   {"@type": "WebSite", "@id": SITE + "#site", "url": PAGE, "name": "Forgotten Towns", "publisher": {"@id": SITE + "#org"}, "inLanguage": "en"},
   {"@type": "CollectionPage", "@id": SITE + "#page", "url": PAGE, "name": title, "description": desc, "isPartOf": {"@id": SITE + "#site"}, "mainEntity": {"@type": "ItemList", "itemListElement": items}},
   {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Forgotten Towns", "item": PAGE}]},
   {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]}))
h = head(h, block)
rows = []
for st in sorted(by):
    li = []
    for t in sorted(by[st], key=lambda x: x['name']):
        s = esc(t.get('summary') or '')
        k = [k for k, v in live.items() if k == t['slug']]
        if k:
            li.append('<li><a href="%s">%s</a> <span>%s</span></li>' % (live[k[0]]['page'].rstrip('/'), esc(t['name']), s))
        else:
            li.append('<li>%s <span>%s</span></li>' % (esc(t['name']), s))
    rows.append('<section><details><summary><h3>%s</h3> <span>%d town%s</span></summary><ul>%s</ul></details></section>' % (esc(st), len(li), '' if len(li) == 1 else 's', ''.join(li)))
idx = (S + '<section class="seo-index" aria-labelledby="seo-h"><h2 id="seo-h">About Forgotten Towns</h2>'
 '<p>Forgotten Towns is a series of illustrated, fully sourced e-books about vanished American places. Choose a town on the map, or browse the full index below.</p>'
 '<h2>Questions</h2>' + ''.join('<h3>%s</h3><p>%s</p>' % (esc(q), esc(a)) for q, a in faq) +
 '<h2>Every town, by state</h2>' + ''.join(rows) + '</section>' + E)
h = h.replace('<noscript>', idx + '<noscript>', 1) if '<noscript>' in h else h.replace('</body>', idx + '</body>', 1)
p.write_text(h)

# ---- live book pages ----
for d in sorted((R/'books').iterdir()):
    p = d/'index.html'
    if not p.exists(): continue
    h = strip(p.read_text()); url = SITE + 'books/%s' % d.name
    v = next(v for v in live.values() if v['dir'] == d.name)
    ttl = re.search(r'<title>(.*?)</title>', h, re.S).group(1)
    dsc = html.unescape(re.search(r'<meta name="description" content="(.*?)">', h).group(1))
    h = re.sub(r'<meta property="og:title"[^>]*>', '<meta property="og:title" content="%s">' % esc(html.unescape(ttl)), h)
    h = re.sub(r'<meta property="og:image"[^>]*>\s*', '', h)
    img = url + '/assets/og-600.jpg'; cover = url + '/assets/cover-800.jpg'
    price = re.sub(r'[^\d.]', '', v['price'])
    book = {"@context": "https://schema.org", "@type": "Book", "name": html.unescape(v['title']), "url": url, "image": cover,
            "description": dsc, "inLanguage": "en", "bookFormat": "https://schema.org/EBook", "publisher": {"@id": SITE + "#org"},
            "author": {"@id": SITE + "#org"},
            "offers": {"@type": "Offer", "price": price, "priceCurrency": "GBP", "availability": "https://schema.org/InStock", "url": v['buy']}}
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Forgotten Towns", "item": PAGE},
        {"@type": "ListItem", "position": 2, "name": html.unescape(v['title']), "item": url}]}
    blk = ('<link rel="canonical" href="%s"><meta name="robots" content="%s"><meta property="og:type" content="book">'
           '<meta property="og:site_name" content="Forgotten Towns"><meta property="og:url" content="%s"><meta property="og:image" content="%s">'
           '<meta property="og:description" content="%s"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="%s">'
           % (url, ROBOTS, url, img, esc(dsc), img)) + ld(book, crumbs)
    p.write_text(head(h, blk))

# ---- query pages: never indexed, canonical to home ----
for f in ('book.html', 'shelf.html', '404.html'):
    p = R/f
    if p.exists():
        h = strip(p.read_text())
        p.write_text(head(h, '<meta name="robots" content="noindex, follow"><link rel="canonical" href="%s">' % PAGE))

print('mode:', 'INDEX' if INDEX else 'noindex', '| towns:', len(towns), '| live books:', len(items))
