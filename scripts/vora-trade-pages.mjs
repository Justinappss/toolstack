// Builds the VORA trade landing pages (public/vora/<slug>/index.html) from the main page.
// The main page is the master copy: header, hero scene, calculator, packages, cart and demo form
// are lifted from it, then each trade's words, pictures, calculator numbers and FAQ are swapped in.
// Run after changing the main page or the trade copy:  node scripts/vora-trade-pages.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const VORA = join(ROOT, "public/vora");
const SITE = "https://toolstack.tech";
const main = readFileSync(join(VORA, "index.html"), "utf8");

// Prices come from the same files the page uses.
const { byId } = await import(pathToFileURL(join(VORA, "roster.js")).href);
const { leaks, words } = await import(pathToFileURL(join(VORA, "calc-math.js")).href);
const marketSrc = readFileSync(join(VORA, "market.js"), "utf8");
const SETUP = Number(marketSrc.match(/STANDARD_SETUP = (\d+)/)[1]);
const OFFER_END = marketSrc.match(/endsText: "([^"]+)"/)[1];
const MONTHLY = byId("front").monthly;
const ALLIN = byId("allin");

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const VOICE_QA = { q: "Can I choose Dot's voice?", a: "Yes. During set-up you pick Dot's voice from a shortlist of natural British voices, and Dot answers with your business name." };
const PRICE_ANSWER = `Every package is 4 AI staff for £${MONTHLY} a month, plus £${SETUP} to set up (free until ${OFFER_END}). Front Desk, with Dot on the phone, includes your own local number and 300 call minutes a month (extra minutes 25p each), and is where most owners start. All-In is the whole team for £${ALLIN.monthly.toLocaleString("en-GB")} a month.`;
const APPROVE = { q: "Do I approve what goes out?", a: "Yes. Every bot drafts its work for you to check. Nothing is sent, posted or paid without your yes." };
const NUMBER = { q: "Do I have to change my phone number?", a: "No. We set Dot up on a local number of its own, and your phone passes calls to it only when you're busy or don't answer. Customers ring the number they already know, you can switch it off any time, and if you ever leave, the number is yours to take with you." };

const TRADES = [
  {
    slug: "plumbers",
    label: "Plumbers",
    market: "trades",
    type: "Plumber",
    title: "AI receptionist for plumbers and heating engineers | VORA",
    description: "VORA is an AI receptionist for UK plumbers and heating engineers. It takes the calls you miss on a job, books the work in and drafts quotes for your yes.",
    audience: "Plumbers and heating engineers in the United Kingdom",
    eyebrow: "For plumbers and heating engineers",
    h1: "Your hands are under a sink. Dot's got the phone.",
    lede: "Dot answers the calls you can't get to, takes the address and the job, and books it in. The rest of the team drafts your quotes, chases invoices and reminds last year's customers about their boiler service. You approve what goes out.",
    call: true,
    alt: "A plumber asleep in an armchair in his workshop at night while the VORA team works at the bench.",
    altMorning: "The same plumber awake in the morning sun, smiling with a mug of tea.",
    mates: {
      dot: ["7:40pm", "Answered a call about a leak"],
      tick: ["7:42pm", "Booked it in for Thursday at 9"],
      pip: ["9:02pm", "Answered a question about boiler services"],
      tally: ["9:40pm", "Bathroom quote drafted for your yes"],
      spark: ["10:15pm", "Wrote a post about frozen pipes"],
      bolt: ["10:30pm", "Invoice reminder ready to send"],
    },
    dawn: ["<b>1 call answered</b> and a leak booked for Thursday", "<b>1 bathroom quote drafted</b>, waiting for your yes", "<b>1 post written</b> about frozen pipes", "<b>1 invoice reminder</b> ready to send"],
    calc: { value: 200, calls: 6, callsShare: 40, replies: 3, repliesShare: 30, quotes: 5, quotesShare: 30, noun: "job", valueLabel: "What one job is worth to you" },
    fits: [
      ["dot", "Calls while you're on a job", "Dot answers, asks whether the water is off, and takes the name, address and job. You tell us what counts as urgent, and those calls come to you first."],
      ["tally", "Quotes out the same day", "Tally turns your job notes into a tidy quote. You check it, change anything you like, and say yes."],
      ["tick", "Boiler service reminders", "Tick drafts a reminder when last year's service customers are due again, so the work comes back to you."],
    ],
    faq: [
      { q: "Can Dot tell an emergency from a routine job?", a: "You decide what counts as urgent, like no heating or water that won't stop. Dot asks the right questions and passes those calls to you first. Everything else is booked in or saved for you." },
      { q: "Will Dot give prices over the phone?", a: "Only if you want it to. Most plumbers have Dot take the details, and Tally drafts a quote for you to check." },
      NUMBER,
      APPROVE,
      { q: "How much does it cost?", a: PRICE_ANSWER }, VOICE_QA,
    ],
  },
  {
    slug: "electricians",
    label: "Electricians",
    market: "trades",
    type: "Electrician",
    title: "AI receptionist for electricians | VORA",
    description: "VORA is an AI receptionist for UK electricians. It takes the calls you miss up a ladder, books visits and drafts quotes and certificate reminders for your yes.",
    audience: "Electricians in the United Kingdom",
    eyebrow: "For electricians",
    h1: "You're up a ladder. Dot's got the phone.",
    lede: "Dot answers the calls you can't get to, takes the address and what needs doing, and books the visit. The rest of the team drafts quotes, chases invoices and reminds landlords when their certificates are due. You approve what goes out.",
    call: false,
    alt: "An electrician asleep in an armchair in her workshop at night while the VORA team works at the bench.",
    altMorning: "The same electrician awake in the morning sun, smiling with a mug of tea.",
    mates: {
      dot: ["7:40pm", "Answered a call about a tripping fuse board"],
      tick: ["7:42pm", "Booked a visit for Friday at 8"],
      pip: ["9:02pm", "Answered a question about EV chargers"],
      tally: ["9:40pm", "Rewire quote drafted for your yes"],
      spark: ["10:15pm", "Wrote a post about EV chargers"],
      bolt: ["10:30pm", "Invoice reminder ready to send"],
    },
    dawn: ["<b>1 call answered</b> and a visit booked for Friday", "<b>1 rewire quote drafted</b>, waiting for your yes", "<b>2 certificate reminders</b> drafted for landlords", "<b>1 invoice reminder</b> ready to send"],
    calc: { value: 250, calls: 5, callsShare: 40, replies: 3, repliesShare: 30, quotes: 5, quotesShare: 30, noun: "job", valueLabel: "What one job is worth to you" },
    fits: [
      ["dot", "Calls while you're on the tools", "Dot answers, takes the name, address and what's gone wrong, and books the visit. Anything you mark as urgent comes to you first."],
      ["tally", "Quotes out the same day", "Rewires, consumer units, EV chargers. Tally drafts the quote from your notes, and you check it and say yes."],
      ["tick", "Certificate reminders", "Tick drafts a reminder when a landlord's electrical certificate is coming up, so the repeat work comes back to you."],
    ],
    faq: [
      { q: "Can Dot tell an emergency from a routine job?", a: "You decide what counts as urgent, like a power cut or a burning smell. Dot passes those calls to you first and books in or saves everything else." },
      { q: "Can it remind landlords when their certificate is due?", a: "Yes. Tick drafts the reminder from the dates you give it, and nothing is sent until you say yes." },
      NUMBER,
      APPROVE,
      { q: "How much does it cost?", a: PRICE_ANSWER }, VOICE_QA,
    ],
  },
  {
    slug: "dental",
    label: "Dental",
    market: "salons",
    type: "Dental practice",
    title: "AI receptionist for UK dental practices | VORA",
    description: "VORA is an AI receptionist for UK dental practices. It takes the calls your front desk misses, gathers appointment requests and drafts reminders for your yes.",
    audience: "Dental practices in the United Kingdom",
    eyebrow: "For dental practices",
    h1: "Every new patient call answered, even at lunch.",
    lede: "Dot picks up when the front desk is busy, takes the caller's name, number and what they need, and gathers the appointment request. Tick drafts reminders, and the rest of the team looks after reviews and admin. Dot handles bookings and enquiries only. Clinical questions always go to your team.",
    call: false,
    alt: "A dentist asleep in an armchair in the practice staff room at night while the VORA team works at the bench.",
    altMorning: "The same dentist awake in the morning sun, smiling with a mug of tea.",
    mates: {
      dot: ["1:10pm", "Took a new patient enquiry at lunch"],
      tick: ["6:30pm", "Drafted tomorrow's reminders"],
      pip: ["8:15pm", "Answered: are you taking new patients?"],
      tally: ["9:40pm", "Whitening quote follow-up drafted"],
      spark: ["10:15pm", "Wrote a post about the new hygienist"],
      bolt: ["10:30pm", "Payment reminder ready to send"],
    },
    dawn: ["<b>3 new patient enquiries</b> taken and saved", "<b>12 reminders drafted</b> for tomorrow's diary", "<b>1 post written</b> for you to check", "<b>1 payment reminder</b> ready to send"],
    calc: { value: 150, calls: 8, callsShare: 30, replies: 4, repliesShare: 30, quotes: 6, quotesShare: 25, noun: "patient", valueLabel: "What one new patient is worth to you", quotesLabel: "Treatment quotes that go quiet in a month" },
    fits: [
      ["dot", "New patients at lunch and after hours", "Dot answers when the desk is busy, takes the details and the reason for the call, and gathers the appointment request for your team."],
      ["tick", "Fewer empty chairs", "Tick drafts a reminder before each visit and offers a no-show two new slots, ready for your yes."],
      ["spark", "Reviews and posts", "The team asks happy patients for a Google review and drafts posts for you to check. A bad review comes to you first."],
    ],
    faq: [
      { q: "Does Dot give clinical advice?", a: "No. Dot handles bookings and enquiries only. Anything clinical, including pain or an emergency, goes straight to your team." },
      { q: "Does it replace our receptionist?", a: "No. Dot catches the calls your team can't get to, at lunch, after hours and when the line is busy." },
      { q: "Can it book into our practice software?", a: "We check this on your demo call. Where your system allows it, bookings go straight in. Otherwise Dot gathers the request for your team to confirm." },
      APPROVE,
      { q: "How much does it cost?", a: PRICE_ANSWER }, NUMBER, VOICE_QA,
    ],
  },
  {
    slug: "beauty",
    label: "Beauty",
    market: "salons",
    type: "Salon or barber",
    title: "AI receptionist for UK salons and beauty businesses | VORA",
    description: "VORA is an AI receptionist for UK salons, barbers and beauty businesses. It takes the calls you miss mid-appointment, gathers bookings and drafts reminders for your yes.",
    audience: "Salons, barbers and beauty businesses in the United Kingdom",
    eyebrow: "For salons, barbers and beauty",
    h1: "Booked out, even while you're mid-colour.",
    lede: "Dot answers when your hands are full, takes the booking request and fills the gaps in your diary. Tick drafts reminders so fewer clients no-show, and the rest of the team looks after reviews and posts. You approve what goes out.",
    call: false,
    alt: "A salon owner asleep in a salon chair at night while the VORA team works at the counter.",
    altMorning: "The same salon owner awake in the morning sun, smiling with a mug of tea.",
    mates: {
      dot: ["6:05pm", "Took a booking request mid-colour"],
      tick: ["6:30pm", "Drafted tomorrow's reminders"],
      pip: ["8:15pm", "Answered a question about gel nails"],
      tally: ["9:40pm", "Bridal party quote drafted"],
      spark: ["10:15pm", "Wrote a post with this week's free slots"],
      bolt: ["10:30pm", "Deposit reminder ready to send"],
    },
    dawn: ["<b>4 booking requests</b> taken while you worked", "<b>9 reminders drafted</b> for tomorrow", "<b>1 post written</b> with this week's free slots", "<b>1 deposit reminder</b> ready to send"],
    calc: { value: 50, calls: 10, callsShare: 50, replies: 6, repliesShare: 40, quotes: 3, quotesShare: 30, noun: "booking", valueLabel: "What one booking is worth to you" },
    fits: [
      ["dot", "Calls while you're with a client", "Dot answers, takes the name, the treatment and a good time, and gathers the booking. You never stop mid-appointment to grab the phone."],
      ["tick", "Fewer no-shows", "Tick drafts a reminder the day before and offers a no-show two new slots, so the chair doesn't sit empty."],
      ["spark", "Reviews and posts", "The team asks happy clients for a Google review and drafts posts with your free slots, ready for your yes."],
    ],
    faq: [
      { q: "Can it take bookings for different treatments?", a: "Yes. You give us your treatment list, times and prices, and Dot gathers the request with the right details." },
      { q: "What about no-shows?", a: "Tick drafts a reminder before every visit and offers a no-show two new slots. Nothing is sent until you say yes." },
      NUMBER,
      APPROVE,
      { q: "How much does it cost?", a: PRICE_ANSWER }, VOICE_QA,
    ],
  },
  {
    slug: "trades",
    label: "Trades",
    market: "trades",
    type: "",
    title: "AI receptionist for UK trades businesses | VORA",
    description: "VORA is an AI team for UK trades: builders, roofers, landscapers, plumbers and electricians. It takes the calls you miss on a job and drafts quotes for your yes.",
    audience: "Trades businesses in the United Kingdom",
    eyebrow: "For builders, roofers, landscapers and every trade",
    h1: "On the tools all day? Your phone isn't.",
    lede: "Dot answers the calls you miss on a job, takes the details and books the work in. The rest of the team drafts quotes, chases invoices and keeps your reviews coming. You approve what goes out. Plumber or electrician? See the pages for <a href=\"/vora/plumbers\">plumbers</a> and <a href=\"/vora/electricians\">electricians</a>.",
    call: true,
    alt: "A tradesperson asleep in an armchair in their workshop at night while the VORA team works at the bench.",
    altMorning: "The same tradesperson awake in the morning sun, smiling with a mug of tea.",
    mates: null,
    dawn: null,
    calc: { value: 200, calls: 5, callsShare: 40, replies: 3, repliesShare: 30, quotes: 5, quotesShare: 30, noun: "job", valueLabel: "What one job is worth to you" },
    fits: [
      ["dot", "Calls while you're on a job", "Dot answers, takes the name, address and job, and books it in. Anything you mark as urgent comes to you first."],
      ["tally", "Quotes out the same day", "Tally turns your notes into a tidy quote. You check it and say yes, and it goes out while the customer still remembers you."],
      ["bolt", "Invoices that get paid", "Bolt drafts a polite reminder when an invoice is overdue, so you don't have to chase it yourself."],
    ],
    faq: [
      { q: "Which trades is VORA for?", a: "Any trade that loses work to missed calls: builders, roofers, landscapers, plumbers, electricians, cleaners and more. We set Dot up with your services on the demo call." },
      { q: "Will Dot give prices over the phone?", a: "Only if you want it to. Most owners have Dot take the details, and Tally drafts a quote for you to check." },
      NUMBER,
      APPROVE,
      { q: "How much does it cost?", a: PRICE_ANSWER }, VOICE_QA,
    ],
  },
];

const ALL_LINKS = [["plumbers", "Plumbers"], ["electricians", "Electricians"], ["trades", "Trades"], ["beauty", "Beauty"], ["dental", "Dental"]];

function cut(text, start, end, includeEnd = true) {
  const a = text.indexOf(start);
  if (a < 0) throw new Error(`Marker not found: ${start}`);
  const b = text.indexOf(end, a + start.length);
  if (b < 0) throw new Error(`End marker not found: ${end}`);
  return text.slice(a, includeEnd ? b + end.length : b);
}

function swap(text, from, to) {
  if (!text.includes(from)) throw new Error(`Text to replace not found: ${from.slice(0, 80)}`);
  return text.replace(from, () => to);
}

function picture(slug, name) {
  return existsSync(join(VORA, slug, `${name}.webp`)) ? `/vora/${slug}/${name}.webp` : `/vora/hero/${name}.webp`;
}

function jsonLd(t, url) {
  const graph = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: t.title,
      description: t.description,
      inLanguage: "en-GB",
      isPartOf: { "@id": `${SITE}/vora#org` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      about: { "@id": `${url}#service` },
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "#answers h2", "#answers .faq p"] },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ToolStack", item: SITE },
        { "@type": "ListItem", position: 2, name: "VORA", item: `${SITE}/vora` },
        { "@type": "ListItem", position: 3, name: t.label, item: url },
      ],
    },
    {
      "@type": "Service",
      "@id": `${url}#service`,
      name: `VORA for ${t.label.toLowerCase()}`,
      serviceType: "AI receptionist for service businesses",
      url,
      description: t.description,
      areaServed: { "@type": "Country", name: "United Kingdom" },
      provider: { "@id": `${SITE}/vora#org` },
      audience: { "@type": "BusinessAudience", audienceType: t.audience },
      offers: { "@type": "Offer", price: String(MONTHLY), priceCurrency: "GBP", description: `Front Desk: 4 AI staff, £${MONTHLY} a month` },
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: t.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];
  return `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2)}\n  </script>`;
}

function build(t) {
  const url = `${SITE}/vora/${t.slug}`;
  const night = picture(t.slug, "night");
  const nightPhone = picture(t.slug, "night-phone");
  const morning = picture(t.slug, "morning");
  const morningPhone = picture(t.slug, "morning-phone");

  // Head, header and the bot sprite.
  let top = main.slice(0, main.indexOf('    <section class="hero night" id="top">'));
  const oldTitle = cut(top, "<title>", "</title>");
  const oldDesc = top.match(/<meta name="description" content="([^"]+)">/)[1];
  top = top.split(oldTitle).join(`<title>${esc(t.title)}</title>`);
  top = top.split(oldTitle.replace(/<\/?title>/g, "")).join(esc(t.title));
  top = top.split(oldDesc).join(esc(t.description));
  top = top.split(`content="${SITE}/vora"`).join(`content="${url}"`);
  top = swap(top, `<link rel="canonical" href="${SITE}/vora">`, `<link rel="canonical" href="${url}">`);
  top = swap(top, 'href="/vora/hero/night.webp" media=', `href="${night}" media=`);
  top = swap(top, 'href="/vora/hero/night-phone.webp" media=', `href="${nightPhone}" media=`);
  top = top.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, jsonLd(t, url));
  top = swap(top, "<body>", `<body data-trade="${t.market}" data-first="front">`);
  top = swap(top, cut(top, '<nav class="main" id="nav" aria-label="Main">', "</nav>"), `<nav class="main" id="nav" aria-label="Main">
        <a href="#calc">Calculator</a>
        <a href="#fit">How it helps</a>
        <a href="#pricing">Packages</a>
        <a href="#answers">Questions</a>
        <a href="/vora">All of VORA</a>
        <a class="btn btn-primary" href="#demo">Request a demo</a>
      </nav>`);

  // Hero: the same night-to-morning scene, with this trade's words and pictures.
  let hero = cut(main, '    <section class="hero night" id="top">', '    <div class="tools" id="tools">', false);
  hero = swap(hero, cut(hero, '<p class="eyebrow">', "</p>"), `<p class="eyebrow"><span class="pill">Early access</span> ${esc(t.eyebrow)}</p>`);
  hero = swap(hero, cut(hero, "<h1>", "</h1>"), `<h1>${esc(t.h1)}</h1>`);
  hero = swap(hero, cut(hero, '<p class="lede">', "</p>"), `<p class="lede">${t.lede}</p>`);
  if (!t.call) hero = swap(hero, cut(hero, '<div class="call" id="call">', '</audio>\n          </div>\n'), "");
  hero = swap(hero, 'srcset="/vora/hero/night-phone.webp"', `srcset="${nightPhone}"`);
  hero = hero.replace(/(<img class="night-bg" src=")[^"]+(" alt=")[^"]+"/, `$1${night}$2${esc(t.alt)}"`);
  hero = swap(hero, 'src="/vora/hero/morning.webp"', `src="${morning}"`);
  hero = hero.replace(/(<img class="dawn-pic" src=")[^"]+(" alt=")[^"]+"/, `$1${morningPhone}$2${esc(t.altMorning)}"`);
  if (t.mates) {
    for (const [id, [time, job]] of Object.entries(t.mates)) {
      const name = id[0].toUpperCase() + id.slice(1);
      const re = new RegExp(`<button type="button" class="mate" data-mate="${id}" aria-label="[^"]*">\\s*<span class="mate-say" aria-hidden="true"><small>[^<]*</small><b>[^<]*</b></span>`);
      if (!re.test(hero)) throw new Error(`Mate not found: ${id}`);
      const aria = id === "dot" && t.call ? `${name}, ${time}: ${job}. Play the sample call` : `${name}, ${time}: ${job}`;
      hero = hero.replace(re, `<button type="button" class="mate" data-mate="${id}" aria-label="${esc(aria)}">
            <span class="mate-say" aria-hidden="true"><small>${name} · ${time}</small><b>${esc(job)}</b></span>`);
    }
  }
  if (t.dawn) hero = swap(hero, cut(hero, "<ul>", "</ul>"), `<ul>\n${t.dawn.map((line) => `            <li>${line}</li>`).join("\n")}\n          </ul>`);
  hero = hero.replace('href="#pricing">See the packages</a>\n          <p class="note">', 'href="#calc">What&#39;s slipping through the cracks?</a>\n          <p class="note">');

  // Leak calculator with this trade's starting numbers.
  let calc = cut(main, '    <section id="calc" class="calc-sec"', "    </section>\n");
  calc = calc.replace(' role="tabpanel" aria-labelledby="tab-calc"', "");
  const { noun, valueLabel, quotesLabel, ...start } = t.calc;
  const attrs = Object.entries(start).map(([k, v]) => `data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${v}"`).join(" ");
  calc = calc.replace(/data-calc [^>]*data-noun="job"/, () => `data-calc ${attrs} data-noun="${noun}"`);
  if (valueLabel) calc = swap(calc, "What one job is worth to you", esc(valueLabel));
  if (quotesLabel) calc = swap(calc, "Quotes that go quiet in a month", esc(quotesLabel));
  // Fill every number in the HTML too, so crawlers and no-JS readers never see the main page's figures or £0.
  const gbp = (n) => `£${n.toLocaleString("en-GB")}`;
  const result = leaks(start, (id) => byId(id).monthly);
  const text = words(result, noun, gbp);
  const outs = {
    lost: text.lost, year: text.year, won: text.won,
    ...Object.fromEntries(Object.entries(start).map(([k, v]) => [k, k === "value" ? gbp(v) : k.endsWith("Share") ? `${v}%` : String(v)])),
    ...Object.fromEntries(result.rows.flatMap((row) => [[`${row.id}-lost`, text.rows[row.id].lost], [`${row.id}-note`, text.rows[row.id].note]])),
    ...Object.fromEntries(result.packages.map((p) => [`plan-${p.id}`, text.plans[p.id]])),
  };
  for (const [name, value] of Object.entries(outs)) {
    const pattern = new RegExp(`(data-out="${name}"[^>]*>)[^<]*`);
    if (!pattern.test(calc)) throw new Error(`Calculator output not found: ${name}`);
    calc = calc.replace(pattern, (_, open) => open + esc(value));
  }

  const fit = `    <section id="fit" class="fit">
      <div class="wrap">
        <p class="eyebrow">How it helps</p>
        <h2>Built around your working day.</h2>
        <div class="fit-grid">
${t.fits.map(([bot, title, text]) => `          <article class="fit-card reveal">
            <img src="/vora/hands/team-${bot}.webp" alt="" width="512" height="512" loading="lazy">
            <h3>${esc(title)}</h3>
            <p>${esc(text)}</p>
          </article>`).join("\n")}
        </div>
        <p class="fit-yes"><b>Every bot drafts. Nothing goes out without your yes.</b> You check the quote, the reminder or the reply, then say yes.</p>
      </div>
    </section>

`;

  let pricing = cut(main, '    <section id="pricing">', '<div class="crew" id="crew" hidden></div>\n');
  // The custom-build form needs intake.js, which trade pages leave out, so drop it here.
  const qa = pricing.indexOf('        <div class="quote-block special" id="custom-quote">');
  const qz = pricing.indexOf("</div><!-- /custom-quote -->\n", qa);
  if (qa < 0 || qz < 0) throw new Error("custom-quote block not found in main page");
  pricing = pricing.slice(0, qa) + pricing.slice(qz + "</div><!-- /custom-quote -->\n".length);
  let demo = cut(main, '<section class="band demo" id="demo">', "    </section>\n");
  if (t.type) demo = swap(demo, 'id="type" name="type" required', `id="type" name="type" value="${esc(t.type)}" required`);

  const answers = `    <section id="answers">
      <div class="wrap">
        <p class="eyebrow">Questions</p>
        <h2>What do ${esc(t.label.toLowerCase())} owners ask before a demo?</h2>
        <div class="faqs">
${t.faq.map(({ q, a }) => `          <details class="faq reveal"><summary><h3>${esc(q)}</h3></summary><p data-price>${esc(a)}</p></details>`).join("\n")}
        </div>
        <p class="more-trades">VORA is also for ${ALL_LINKS.filter(([slug]) => slug !== t.slug).map(([slug, name]) => `<a href="/vora/${slug}">${name.toLowerCase()}</a>`).join(", ")}. <a href="/vora">See all of VORA</a>.</p>
      </div>
    </section>
`;

  let foot = main.slice(main.indexOf("  </main>"));
  foot = foot.replace(/<a href="#demo">Request a demo<\/a> · [\s\S]*?<a href="\/vora\/privacy">Privacy notice<\/a>/, `<a href="#demo">Request a demo</a> · <a href="/vora">VORA</a> · ${ALL_LINKS.map(([slug, name]) => `<a href="/vora/${slug}">${name}</a>`).join(" · ")} · <a href="/vora/privacy">Privacy notice</a>`);
  foot = swap(foot, '  <script type="module" src="/vora/intake.js"></script>\n', "");

  return `${top}    ${hero.trimStart()}${calc}\n${fit}${pricing}    ${demo}\n${answers}${foot}`;
}

for (const trade of TRADES) {
  const html = build(trade);
  writeFileSync(join(VORA, trade.slug, "index.html"), html);
  console.log(`wrote /vora/${trade.slug} (${Math.round(html.length / 1024)} KB)`);
}
