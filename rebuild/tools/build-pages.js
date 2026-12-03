// Builds the six inner workspace pages (rebuild/<slug>/index.html) in the homepage design.
//   node tools/build-pages.js
// Shared chrome (icon sprite, top bar, header, connect form, join band, footer) is copied
// from rebuild/index.html, so edit those on the homepage and re-run this script.
// Page text lives in tools/workspaces.json (taken from the old lpone.in pages).
// Videos: tools/build-section-videos.ps1 (assets/video/pages + assets/video/cards).

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const home = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, "workspaces.json"), "utf8"));
const order = ["virtual-offices", "day-pass", "dedicated-desk", "flexi-desk", "private-offices", "remote-desk", "conference-rooms"];
const SITE = "https://lpone.in";
// offerings that can be booked straight away in the booking flow (others book a free tour)
const BOOKABLE = new Set(["day-pass", "conference-rooms"]);

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function slice(startMarker, endMarker) {
  const i = home.indexOf(startMarker);
  const j = home.indexOf(endMarker, i + 1);
  if (i < 0 || j < 0) throw new Error("homepage marker missing: " + startMarker + " / " + endMarker);
  return home.slice(i, j);
}

// Rewrite homepage-relative URLs for a page one folder deep.
const LOCAL_ANCHORS = new Set(["enquire", "location", "main"]);
function rel(html) {
  return html
    .replace(/(src|href|poster|data-src)="assets\//g, '$1="../assets/')
    .replace(/url\((['"]?)assets\//g, "url($1../assets/")
    .replace(/href="\.\/"/g, 'href="../"')
    .replace(/href="favicon\.ico"/g, 'href="../favicon.ico"')
    .replace(/href="((?:virtual-offices|day-pass|private-offices|dedicated-desk|flexi-desk|remote-desk|conference-rooms|conference-day-pass|contact-us|privacy-policy|booking)\/[^"]*)"/g, 'href="../$1"')
    // section anchors that only exist on the homepage point back to it; icon sprite refs (#ic-*) stay
    .replace(/href="#([\w-]+)"/g, (m, id) => (LOCAL_ANCHORS.has(id) || id.startsWith("ic-") ? m : `href="../#${id}"`));
}

// keyword -> sprite icon for feature / audience / benefit items
const ICONS = [
  [/wi-?fi|internet|connectivity/i, "ic-wifi"],
  [/mail|courier/i, "ic-mail"],
  [/phone|call/i, "ic-phone"],
  [/meeting|conference|presentation|client/i, "ic-meeting"],
  [/address|location|presence|calicut/i, "ic-pin"],
  [/print|scan|stationery|supplies/i, "ic-printer"],
  [/secur|keycard|locker|storage|privacy|lockable|cctv/i, "ic-shield"],
  [/24\/7|anytime|hour/i, "ic-clock"],
  [/air|power|backup/i, "ic-zap"],
  [/coffee|tea|pantry|refresh/i, "ic-coffee"],
  [/registration|legal|credib|trust/i, "ic-award"],
  [/housekeep|support|assist|admin|reception/i, "ic-bell"],
  [/communit|network|collaborat|event/i, "ic-users"],
  [/seat|ergonomic|chair|comfort/i, "ic-sofa"],
  [/desk|workspace|furnish/i, "ic-desk"],
  [/international|global|expand/i, "ic-globe"],
  [/freelanc|remote|nomad|anywhere|creative|\bit\b/i, "ic-laptop"],
  [/startup|entrepreneur|business|compan|corporat|consult|team/i, "ic-briefcase"],
  [/flexib|lease|pricing|affordable|cost/i, "ic-sparkle"],
  [/professional/i, "ic-award"],
];
const match = (text) => (ICONS.find(([re]) => re.test(text)) || [])[1];
// the item title decides first; the description is only a fallback
const iconFor = (title, desc = "") => match(title) || match(desc) || "ic-check";
const svg = (id, size) => `<svg${size ? ` width="${size}" height="${size}"` : ""} aria-hidden="true"><use href="#${id}"/></svg>`;
const arrow = (n = 17) => `<svg class="arrow" width="${n}" height="${n}" aria-hidden="true"><use href="#ic-arrow"/></svg>`;

/* ---------- shared pieces from the homepage ---------- */
const noscript = slice("<noscript>", "</noscript>") + "</noscript>";
const skipAndSprite = slice('<a class="skip-link"', "<!-- ============ TOP BAR ============ -->");
const chrome = slice("<!-- ============ TOP BAR ============ -->", '<main id="main">');
const connect = slice("<!-- ============ CONNECT (enquiry + map) ============ -->", "<!-- ============ JOIN BAND ============ -->");
const join = slice("<!-- ============ JOIN BAND ============ -->", "</main>");
// "Book a room" band (conference rooms) - shown on every page, not just the homepage
const conferenceBand = slice("<!-- ============ CONFERENCE ROOMS BAND ============ -->", "<!-- ============ CONNECT (enquiry + map) ============ -->");
const footer = home.slice(home.indexOf("<!-- ============ FOOTER ============ -->"));

function headerFor(p) {
  let h = rel(chrome);
  // Workspaces is the active item; the current page is marked in the dropdown
  h = h.replace('<a class="nav__link is-active" href="../">Home</a>', '<a class="nav__link" href="../">Home</a>');
  h = h.replace('<a class="nav__link" href="../#workspaces"', '<a class="nav__link is-active" href="../#workspaces"');
  h = h.replace(`<a href="../${p.slug}/">`, `<a href="../${p.slug}/" aria-current="page">`);
  return h;
}

function connectFor(p) {
  let c = rel(connect);
  c = c.replace(`<option>${p.option}</option>`, `<option selected>${p.option}</option>`);
  c = c.replace("<h2>Connect with <span class=\"accent\">LP One</span></h2>",
                `<h2>Enquire about a <span class="accent">${esc(p.name)}</span></h2>`);
  return c;
}

/* ---------- page sections ---------- */
function head(p) {
  const [main, sub] = p.title.split(" – ");
  const url = `${SITE}/${p.slug}/`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Workspaces", item: SITE + "/#workspaces" },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${p.name} – LP One, Calicut`,
      serviceType: p.name,
      description: p.desc,
      url,
      areaServed: { "@type": "City", name: "Kozhikode" },
      provider: { "@id": SITE + "/#organization", "@type": "CoworkingSpace", name: "LP One", telephone: "+91-9567044401",
        address: { "@type": "PostalAddress", streetAddress: "Level 2, Venture Arcade, Mavoor Road, Thondayad", addressLocality: "Kozhikode", addressRegion: "Kerala", postalCode: "673016", addressCountry: "IN" } },
    },
  ];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1a3a">

<title>${esc(main)} | ${esc(sub || "LP One, Calicut")}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">

<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="LP One">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/video/pages/${p.slug}.jpg">
<meta name="twitter:card" content="summary_large_image">

<link rel="icon" href="../favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="../assets/img/lpone-logo-dark.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="../assets/video/pages/${p.slug}.jpg">
<link rel="stylesheet" href="../assets/css/style.css">
${noscript}

<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body class="has-hero page-inner">
`;
}

function hero(p) {
  const [, sub] = p.title.split(" – ");
  return `<!-- ============ PAGE HERO ============ -->
<section class="hero page-hero" aria-label="${esc(p.name)} at LP One, Calicut">
  <div class="hero__media" aria-hidden="true">
    <div class="hero__slide is-active" style="background-image:url('../assets/video/pages/${p.slug}.jpg')"></div>
    <div class="hero__video" id="heroVideo" data-clips='[{"src":"../assets/video/pages/${p.slug}.mp4"}]'>
      <video muted playsinline preload="none" disablepictureinpicture tabindex="-1"></video>
      <video muted playsinline preload="none" disablepictureinpicture tabindex="-1"></video>
    </div>
  </div>
  <div class="hero__overlay" aria-hidden="true"></div>

  <div class="container hero__inner">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><a href="../">Home</a></li>
        <li><a href="../#workspaces">Workspaces</a></li>
        <li><span aria-current="page">${esc(p.name)}</span></li>
      </ol>
    </nav>
    <h1 class="page-hero__title">
      <span class="page-hero__name">${esc(p.name)}</span>
      <span class="page-hero__sub">${esc(sub || "")}</span>
    </h1>
    <p class="hero__lead">${esc(p.short)}</p>
    <div class="hero__actions">
      ${BOOKABLE.has(p.slug)
        ? `<a class="btn btn--yellow" href="../booking/?type=${p.slug}">${p.slug === "conference-rooms" ? "Book for 1 day" : "Book now"} ${arrow()}</a>`
        : `<a class="btn btn--yellow" href="../booking/?type=tour&amp;space=${p.slug}">Book a free tour ${arrow()}</a>`}
      <a class="btn btn--ghost" href="#enquire">Enquire now</a>
    </div>
  </div>
  <button class="hero__toggle" type="button" id="heroToggle" aria-label="Pause background video" aria-pressed="false" hidden></button>
</section>
`;
}

/* conference room: a highlighted quote right under the banner — it is booked by the day */
function dayQuote(p) {
  if (p.slug !== "conference-rooms") return "";
  return `
<section class="section day-quote">
  <div class="container">
    <figure class="day-quote__box" data-reveal>
      <svg class="day-quote__mark" aria-hidden="true"><use href="#ic-quote"/></svg>
      <blockquote>Book the whole conference room for <strong>1 day</strong> — 9 am to 6 pm, ready for your meeting, workshop or interviews.</blockquote>
      <figcaption>
        <a class="btn btn--yellow" href="../booking/?type=conference-rooms">Book for 1 day ${arrow()}</a>
        <span>Pick a date and number of attendees — we confirm availability and pricing.</span>
      </figcaption>
    </figure>
  </div>
</section>
`;
}

function overview(p) {
  const benefits = (p.lists[2] || p.lists[0]).items.slice(0, 3);
  return `
<!-- ============ OVERVIEW ============ -->
<section class="section welcome" id="overview">
  <div class="container">
    <div class="welcome__grid">
      <div class="welcome__text" data-reveal="left">
        <span class="eyebrow">${esc(p.name)} · Calicut</span>
        <h2 class="welcome__title">${esc(p.why.h)}</h2>
        <p>${esc(p.why.p)}</p>
        <div class="info-card info-card--block">
          <i>${svg(p.icon)}</i>
          <span><strong>${esc(p.what.h)}</strong><span>${esc(p.what.p)}</span></span>
        </div>
        <a class="btn" href="#enquire">Check availability ${arrow()}</a>
      </div>

      <div class="welcome__media" data-reveal="right">
        <div class="welcome__frame">
          <img src="../assets/video/cards/${p.slug}.jpg" alt="${esc(p.name)} at LP One coworking space, Calicut" width="640" height="480" loading="lazy" decoding="async">
          <video data-ambient data-src="../assets/video/cards/${p.slug}.mp4" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
        </div>
        <div class="welcome__badge">
          <i>${svg(p.icon)}</i>
          <ul>
${benefits.map(([t]) => `            <li>${svg("ic-check")} ${esc(t)}</li>`).join("\n")}
          </ul>
        </div>
        <span class="welcome__word" aria-hidden="true">LP ONE</span>
      </div>
    </div>
  </div>
</section>
`;
}

function features(p) {
  const list = p.lists[0];
  return `
<!-- ============ FEATURES & AMENITIES ============ -->
<section class="section features-band" id="features">
  <div class="features-band__media" aria-hidden="true">
    <video data-ambient data-src="../assets/video/features-bg.mp4" poster="../assets/video/features-bg.jpg" muted loop playsinline preload="none" disablepictureinpicture tabindex="-1"></video>
  </div>
  <div class="container">
    <div class="section-head section-head--center" data-reveal>
      <span class="eyebrow eyebrow--light">${esc(list.h)}</span>
      <h2>Everything in your <span class="accent">${esc(p.name)}</span></h2>
    </div>
    <div class="features">
${list.items.map(([t, d], i) => `      <div class="feature" data-reveal style="--d:${(i % 4) * 60}ms">
        <div class="feature__icon">${svg(iconFor(t, d))}</div>
        <h3>${esc(t)}</h3>${d ? `<p>${esc(d)}</p>` : ""}
      </div>`).join("\n")}
    </div>
  </div>
</section>
`;
}

function idealAndBenefits(p) {
  const [, ideal, benefits] = p.lists;
  const row = ([t, d]) => `<li class="info-card">
            <i>${svg(iconFor(t, d))}</i>
            <span><strong>${esc(t)}</strong>${d ? `<span>${esc(d)}</span>` : ""}</span>
          </li>`;
  return `
<!-- ============ IDEAL FOR + BENEFITS ============ -->
<section class="section section--alt" id="ideal">
  <div class="container">
    <div class="split">
      <div data-reveal="left">
        <span class="eyebrow">Who it's for</span>
        <h2 class="split__title">${esc(ideal.h)}</h2>
        <ul class="info-cards">
          ${ideal.items.map(row).join("\n          ")}
        </ul>
      </div>
      <div data-reveal="right">
        <span class="eyebrow">Why members stay</span>
        <h2 class="split__title">${esc(benefits.h)}</h2>
        <ol class="benefit-list">
${benefits.items.map(([t, d]) => `          <li><strong>${esc(t)}</strong>${d ? `<span>${esc(d)}</span>` : ""}</li>`).join("\n")}
        </ol>
      </div>
    </div>
  </div>
</section>
`;
}

function others(p) {
  const rest = order.filter((s) => s !== p.slug).map((s) => pages[s]);
  return `
<!-- ============ OTHER WORKSPACES ============ -->
<section class="section workspaces" id="workspaces">
  <div class="container">
    <div class="section-head section-head--center" data-reveal>
      <span class="eyebrow">Explore more</span>
      <h2>Other workspaces at <span class="accent">LP One</span></h2>
    </div>
    <div class="cards cards--tiles cards--mini">
${rest.map((o, i) => `      <article class="card" data-reveal style="--d:${i * 60}ms">
        <div class="card__media">
          <img src="../assets/img/cards/${o.slug}.jpg" alt="${esc(o.name)} at LP One Calicut" width="800" height="600" loading="lazy" decoding="async">
          <video class="card__video" data-ambient data-src="../assets/video/cards/${o.slug}.mp4" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
          <span class="card__tag">${esc(o.tag)}</span>
        </div>
        <div class="card__body">
          <h3>${esc(o.name)}</h3>
          <div class="card__foot"><a class="link-more" href="../${o.slug}/">Learn more ${svg("ic-arrow", 16)}</a></div>
        </div>
      </article>`).join("\n")}
    </div>
    <p class="swipe-hint" aria-hidden="true">Swipe to see more <svg><use href="#ic-arrow"/></svg></p>
  </div>
</section>
`;
}

/* ---------- assemble ---------- */
for (const slug of order) {
  const p = pages[slug];
  const html =
    head(p) +
    rel(skipAndSprite) +
    headerFor(p) +
    '<main id="main">\n\n' +
    hero(p) +
    dayQuote(p) +
    overview(p) +
    features(p) +
    idealAndBenefits(p) +
    others(p) +
    "\n" + rel(conferenceBand) +
    connectFor(p) +
    rel(join) +
    "</main>\n\n" +
    rel(footer);
  const dir = path.join(ROOT, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log(`${slug}/index.html  ${(html.length / 1024).toFixed(1)} KB`);
}

/* ---------- booking page (mock booking flow, logic in assets/js/booking.js) ---------- */
function bookingPage() {
  const p = {
    slug: "booking",
    name: "Book your space",
    title: "Book a Day Pass, Conference Room or Free Tour – LP One, Calicut",
    desc: "Book a coworking Day Pass, the Conference Room for a day or a free tour of LP One coworking space in Calicut. Pick a date, add your details and send your request.",
  };
  const tourSpaces = order.filter((s) => !BOOKABLE.has(s)).map((s) => pages[s]);
  const typeCard = (id, icon, title, line, img) => `
          <label class="bk-type">
            <input type="radio" name="type" value="${id}">
            <span class="bk-type__img" style="background-image:url('../assets/img/cards/${img}.jpg')"></span>
            <span class="bk-type__body">
              <i>${svg(icon)}</i>
              <strong>${title}</strong>
              <small>${line}</small>
            </span>
          </label>`;

  let h = head(p)
    .replace(`<link rel="canonical" href="${SITE}/booking/">`, `<link rel="canonical" href="${SITE}/booking/">\n<meta name="robots" content="noindex">`)
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${SITE}/assets/img/cards/conference-rooms.jpg">`)
    .replace(/<link rel="preload" as="image"[^>]*>/, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
    .replace('<body class="has-hero page-inner">', '<body class="has-hero page-inner page-booking">');

  // no menu item is "current" on the booking page; the Book Now button is
  let header = rel(chrome)
    .replace('<a class="nav__link is-active" href="../">Home</a>', '<a class="nav__link" href="../">Home</a>')
    .replace('<a class="btn btn--sm" href="../booking/">', '<a class="btn btn--sm" href="../booking/" aria-current="page">');

  const main = `<!-- ============ BOOKING HERO ============ -->
<section class="hero page-hero page-hero--compact" aria-label="Book your space at LP One">
  <div class="hero__media" aria-hidden="true">
    <div class="hero__slide is-active" style="background-image:url('../assets/video/pages/conference-rooms.jpg')"></div>
  </div>
  <div class="hero__overlay" aria-hidden="true"></div>
  <div class="container hero__inner">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><a href="../">Home</a></li>
        <li><span aria-current="page">Book</span></li>
      </ol>
    </nav>
    <h1 class="page-hero__title">
      <span class="page-hero__name">Book your space</span>
      <span class="page-hero__sub">Day passes, conference rooms and free tours</span>
    </h1>
  </div>
</section>

<!-- ============ BOOKING FLOW ============ -->
<section class="section booking" id="booking">
  <div class="container">
    <p class="bk-demo" role="note">${svg("ic-sparkle")} Demo booking flow — no payment is taken. Your request goes to the LP One team, who confirm availability and pricing.</p>

    <div class="bk-grid">
      <form class="bk-card" id="bookingForm" novalidate>
        <ol class="bk-steps" aria-label="Booking steps">
          <li class="is-current" data-step-dot="1"><span>1</span> Space</li>
          <li data-step-dot="2"><span>2</span> Date &amp; time</li>
          <li data-step-dot="3"><span>3</span> Your details</li>
          <li data-step-dot="4"><span>4</span> Review</li>
        </ol>

        <!-- step 1 -->
        <fieldset class="bk-step is-active" data-step="1">
          <legend class="bk-step__title" tabindex="-1">What would you like to book?</legend>
          <div class="bk-types">${typeCard("day-pass", "ic-clock", "Day Pass", "Any open desk, 9 am – 6 pm", "day-pass")}${typeCard("conference-rooms", "ic-meeting", "Conference Room", "The whole room for 1 day, 9 am – 6 pm", "conference-rooms")}${typeCard("tour", "ic-pin", "Free tour", "See a workspace before you decide", "private-offices")}
          </div>
          <div class="field bk-tour-space" hidden>
            <label for="bk-space">Which workspace are you interested in?</label>
            <select id="bk-space" name="space">
${tourSpaces.map((s) => `              <option value="${s.slug}">${esc(s.name)}</option>`).join("\n")}
              <option value="not-sure">Not sure yet — show me around</option>
            </select>
          </div>
          <p class="bk-error" data-error="1" role="alert"></p>
        </fieldset>

        <!-- step 2 -->
        <fieldset class="bk-step" data-step="2" hidden>
          <legend class="bk-step__title" tabindex="-1">Pick a date</legend>
          <div class="bk-cal" id="bkCal">
            <div class="bk-cal__head">
              <button type="button" class="bk-cal__nav" data-cal="-1" aria-label="Previous month">${svg("ic-arrow-left")}</button>
              <strong class="bk-cal__month" id="bkCalMonth" aria-live="polite"></strong>
              <button type="button" class="bk-cal__nav" data-cal="1" aria-label="Next month">${svg("ic-arrow")}</button>
            </div>
            <div class="bk-cal__dow" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
            <div class="bk-cal__grid" id="bkCalGrid" role="grid" aria-label="Choose a date"></div>
            <p class="bk-cal__legend"><span class="dot dot--free"></span> Available <span class="dot dot--few"></span> Filling up <span class="dot dot--off"></span> Unavailable / closed (Sundays)</p>
          </div>
          <div class="bk-time" id="bkTime"></div>
          <p class="bk-error" data-error="2" role="alert"></p>
        </fieldset>

        <!-- step 3 -->
        <fieldset class="bk-step" data-step="3" hidden>
          <legend class="bk-step__title" tabindex="-1">Your details</legend>
          <div class="bk-people">
            <span id="bkPeopleLabel">People</span>
            <div class="bk-counter" role="group" aria-labelledby="bkPeopleLabel">
              <button type="button" data-people="-1" aria-label="Fewer people">−</button>
              <output id="bkPeople" aria-live="polite">1</output>
              <button type="button" data-people="1" aria-label="More people">+</button>
            </div>
            <small id="bkPeopleHint"></small>
          </div>
          <div class="form-grid">
            <div class="field">
              <label for="bk-name">Full name <span>*</span></label>
              <input type="text" id="bk-name" name="name" autocomplete="name" required>
              <span class="field__error">Please enter your name.</span>
            </div>
            <div class="field">
              <label for="bk-phone">Phone <span>*</span></label>
              <input type="tel" id="bk-phone" name="phone" autocomplete="tel" inputmode="tel" placeholder="+91 98765 43210" required>
              <span class="field__error">Enter a valid 10-digit phone number.</span>
            </div>
            <div class="field">
              <label for="bk-email">Email <span>*</span></label>
              <input type="email" id="bk-email" name="email" autocomplete="email" required>
              <span class="field__error">Enter a valid email address.</span>
            </div>
            <div class="field">
              <label for="bk-company">Company <small>(optional)</small></label>
              <input type="text" id="bk-company" name="company" autocomplete="organization">
            </div>
            <div class="field field--full">
              <label for="bk-notes">Anything we should know? <small>(optional)</small></label>
              <textarea id="bk-notes" name="notes" rows="3" placeholder="Arrival time, equipment needed, purpose of the meeting…"></textarea>
            </div>
          </div>
        </fieldset>

        <!-- step 4 -->
        <fieldset class="bk-step" data-step="4" hidden>
          <legend class="bk-step__title" tabindex="-1">Review your booking</legend>
          <dl class="bk-review" id="bkReview"></dl>
          <label class="bk-check">
            <input type="checkbox" id="bkAgree">
            <span>I understand this is a booking request. LP One will confirm availability and pricing by phone, email or WhatsApp.</span>
          </label>
          <p class="bk-error" data-error="4" role="alert"></p>
        </fieldset>

        <div class="bk-actions">
          <button type="button" class="btn btn--outline" id="bkBack" hidden>Back</button>
          <button type="button" class="btn" id="bkNext">Continue ${arrow()}</button>
        </div>

        <!-- confirmation -->
        <div class="bk-done" id="bkDone" hidden tabindex="-1">
          <i>${svg("ic-check", 30)}</i>
          <h2>Booking request received</h2>
          <p>Reference <strong id="bkRef"></strong></p>
          <dl class="bk-review" id="bkDoneReview"></dl>
          <p class="bk-done__note">Send it to the LP One team on WhatsApp to get the fastest confirmation.</p>
          <div class="bk-done__actions">
            <a class="btn btn--yellow" id="bkWhatsApp" target="_blank" rel="noopener">${svg("ic-wa", 18)} Send on WhatsApp</a>
            <button type="button" class="btn btn--outline" id="bkIcs">${svg("ic-clock", 18)} Add to calendar</button>
            <button type="button" class="btn btn--outline" id="bkAgain">New booking</button>
          </div>
        </div>
      </form>

      <aside class="bk-summary" aria-label="Booking summary">
        <div class="bk-summary__img" id="bkSumImg"></div>
        <div class="bk-summary__body">
          <span class="eyebrow">Your booking</span>
          <h3 id="bkSumTitle">Choose a space</h3>
          <ul>
            <li>${svg("ic-clock")} <span id="bkSumDate">Date not chosen yet</span></li>
            <li>${svg("ic-users")} <span id="bkSumPeople">1 person</span></li>
            <li>${svg("ic-pin")} <span>Level 2, Venture Arcade, Mavoor Rd, Kozhikode</span></li>
          </ul>
          <div class="bk-summary__price"><span>Price</span><strong id="bkSumPrice">Shared on confirmation</strong></div>
          <p class="bk-summary__help">Questions? Call <a href="tel:+919567044401">+91 9567 0444 01</a></p>
        </div>
      </aside>
    </div>
  </div>
</section>
`;

  const html = h + rel(skipAndSprite) + header + '<main id="main">\n\n' + main + "\n" + rel(conferenceBand) + "</main>\n\n" +
    rel(footer).replace("</body>", '<script src="../assets/js/booking.js" defer></script>\n</body>');
  const dir = path.join(ROOT, "booking");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log(`booking/index.html  ${(html.length / 1024).toFixed(1)} KB`);
}
bookingPage();

/* ---------- retired URLs: send old links to the page that replaced them ---------- */
const REDIRECTS = { "conference-day-pass": "conference-rooms" };
for (const [from, to] of Object.entries(REDIRECTS)) {
  const dir = path.join(ROOT, from);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"),
    `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">\n` +
    `<title>Moved</title><link rel="canonical" href="../${to}/"><meta http-equiv="refresh" content="0; url=../${to}/">\n` +
    `<script>location.replace("../${to}/" + location.hash)</script></head>\n<body><p><a href="../${to}/">This page has moved.</a></p></body></html>\n`);
  console.log(`${from}/index.html  -> ${to}/`);
}
