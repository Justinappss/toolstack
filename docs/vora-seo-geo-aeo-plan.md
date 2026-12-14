# VORA optimisation plan

Page: https://toolstack.tech/vora
Audience: UK owners of small service businesses (trades, cleaners, salons and clinics, shops).
Constraint: no invented prices, clients, testimonials, statistics or reviews. Prices below are the ones already published on the page, in US dollars.

## Target keywords

Primary

- AI receptionist
- AI receptionist for small business
- AI receptionist UK

Secondary, each mapped to something the page already says

- AI phone agent / AI call answering: Dot answers calls and takes the name, address and job
- missed call handling: a missed call still gets a reply, with the caller's details saved
- appointment booking automation: Tick gathers appointment requests and reminders
- service business automation: quotes, bookings and admin, with approval before anything goes out
- AI for trades, cleaners, salons and clinics, shops: the trade filter already on the page

Dental, beauty and trades now have their own pages. Each one uses only the jobs already described on the main page. A dental practice is treated as a clinic, which is already in the Salons and clinics filter. No dental-only software, NHS workflow or treatment list is claimed.

## 1. Traditional SEO

### What was wrong

- The title and meta description said "AI team" and never "AI receptionist", "missed calls", "appointment bookings" or "UK".
- The H1 was "Bots that work while you sleep." The keyword a UK owner would search was not in the heading.
- Canonical and Open Graph URLs used `https://toolstack.tech/vora/`, which returns 308 to `/vora`.
- `/vora/index.html` was a second 200 of the same page.
- Sitemap entries used the trailing-slash URLs.
- Six team portraits had empty alt text. Package images already had alt text.
- The visible FAQ and the FAQ schema asked different questions.
- Nothing on VORA linked to the rest of toolstack.tech, and the ToolStack footer did not link to VORA.
- There is no page that answers a dental, beauty, trades or clinic query on its own. Those trades only appear as a filter on the one page.
- Prices are in US dollars on a page for UK owners. Changing them would invent a conversion.
- The page loads Three.js, a 3D bot script and the Gumroad overlay script. That is the main speed cost. Images are already WebP.

### What this change does

Title, meta, H1, the hero line, the about paragraph and the FAQ heading now use the primary keywords, still describing only the jobs already on the page. Team images have alt text. Canonicals, sitemap and the `/vora/index.html` redirect point at the URL that returns 200. The footer links to ToolStack, Justin Pirrie and contact. The ToolStack footer and Justin's about page link back to VORA.

## 2. GEO

### What was wrong

- `public/llms.txt` had no VORA entry, so a model reading the site file would not see what VORA is.
- There was no plain-text mirror at `/vora/index.md`. Other ToolStack pages have one.
- The page did not name Justin Pirrie, and it did not say United Kingdom. The published operator is ToolStack Tech Ltd., 71-75 Shelton Street, Covent Garden, London, WC2H 9JQ, on the ToolStack footer.
- The privacy notice was a draft with bracketed placeholders.

### What this change does

`llms.txt` now has a VORA section: what it is, who it is for, where (United Kingdom), who founded it, the published prices, and the rule that nothing goes out without a yes. `/vora/index.md` repeats those facts in plain text. The about block names Justin Pirrie and links to https://toolstack.tech/about/justin. The privacy notice uses the company name and address already printed on the ToolStack footer, and the contact email already used on the ToolStack privacy page.

## 3. AEO

### What was wrong

- JSON-LD had Organization, WebPage, Service and FAQPage, but no BreadcrumbList, no founder, no area served, and the FAQ questions did not match the page.
- The Service aggregate offer set `highPrice` to 549 and `offerCount` to 9. The nine packages run from $179 to $279. $549 is the All-In monthly price, not one of those nine.
- FAQ headings were questions, which is right, but they did not answer "missed calls", "appointments" or "AI phone agent" in one or two sentences.
- No `aggregateRating` was present. None was added.

### What this change does

The homepage graph is Organization, WebPage, BreadcrumbList, Service and FAQPage. Organization names Justin Pirrie as founder and ToolStack Tech Ltd. as the parent, with the London address and `areaServed` United Kingdom. Service offers are an aggregate of the nine packages ($179–$279) plus a separate All-In offer ($549 a month, described with the $1,295 setup). FAQPage is generated from the visible questions, including three new ones with one or two sentence answers. The privacy page has WebPage and BreadcrumbList. Both blocks parse as JSON.

## Prioritised actions

### High

| Item | Status |
| --- | --- |
| Title, meta description, Open Graph and Twitter tags include AI receptionist, missed calls, appointment bookings and UK | DONE |
| H1 and hero line name the AI receptionist and missed calls, same layout | DONE |
| FAQ heading is a question; new one- and two-sentence answers for missed calls, appointments and the AI phone agent | DONE |
| JSON-LD: Organization, WebPage, BreadcrumbList, Service, FAQPage, founder Justin Pirrie, UK, no aggregateRating | DONE |
| FAQ schema matches the visible questions word for word | DONE |
| Offer schema: nine packages $179–$279, All-In $549 a month and $1,295 setup, as already published | DONE |
| Canonical, og:url and sitemap use the 200 URLs `/vora` and `/vora/privacy` | DONE |
| Redirect `/vora/index.html` to `/vora` | DONE |
| Alt text on the six team portraits | DONE |
| `llms.txt` VORA entry and `/vora/index.md` with the same facts | DONE |
| Internal links: VORA footer to ToolStack, Justin and contact; ToolStack footer and Justin's about page to VORA | DONE |
| Privacy notice: remove the draft banner and fill the controller from the published ToolStack footer | DONE |
| Privacy Open Graph image, Twitter card and canonical | DONE |
| All-In monthly checkout linked to the live Gumroad product | DONE |
| Remove the "Draft pricing" label in the package drawer | DONE |
| Pages for trades, salons and beauty, and dental practices, using only jobs already on the main page | DONE |
| Three.js and the Gumroad script load when the packages section is near, so the hero does not wait on them. The 3D team still loads | DONE |
| Show prices in pounds only after a real GBP price exists. Do not convert the published USD prices | QUEUED |
| `LEAD_WEBHOOK_URL` as the way demo requests are delivered. Superseded: main sends them to Justin on Telegram. This branch does not edit `app/api/vora-lead/route.ts` | QUEUED |

### Medium

| Item | Status |
| --- | --- |
| One Offer object per package. Left queued: Justin said the real per-package prices are not set for schema | QUEUED |
| Question-style H2s on the main page, same sections | DONE |
| A short guide or blog. Left queued: it needs a copy direction, and the vertical pages now answer the same searches | QUEUED |
| Privacy notice names Telegram as the way a demo request reaches Justin. No webhook URL | DONE |
| Customer proof, only when a real customer has agreed to be named | QUEUED |

### Low

| Item | Status |
| --- | --- |
| Apple touch icon at `/vora/apple-touch-icon.png`, same mark as the favicon | DONE |
| Speakable schema on the homepage and the three vertical pages | DONE |
| Unused `.soon` rule removed | DONE |
| Muddy portrait alt text: "Muddy, customer care" | DONE |
| Sample dashboard labels. They are an honest disclosure, not a stub | QUEUED |

## Left unchanged on purpose

- The vora-lead route and its environment variables.
- Layout, colours and the package grid.
- USD prices, package names and the "early access" label.
- No testimonials, ratings, client names or new statistics.
