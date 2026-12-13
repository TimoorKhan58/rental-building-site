import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const config = JSON.parse(readFileSync(new URL('site-config.json', root), 'utf8'));
const { origin, brandName, streetAddress, locality, categories, phones, ogImagePath } = config;
const [leasing, alternate] = phones;
const address = `${streetAddress}, ${locality}`;
const locationPath = '/location/c1-markaz-b17-islamabad/';
const guidePath = '/c1-markaz-b17-renting-guide/';
const mapUrl = 'https://www.google.com/maps/search/?api=1&query=City%20Center%20C1%20Markaz&query_place_id=ChIJa9ZyDrCj3zgRFLOuObRFeLo';
const number = new Intl.NumberFormat('en-PK');
const units = categories.flatMap(c => c.units);
function priceRange(items) {
  const values = items.flatMap(unit => unit.rent);
  return 'PKR ' + rent([Math.min(...values), Math.max(...values)]);
}
function overview(category) {
  const sizes = category.units.map(unit => unit.size.replace(' sq ft', ''));
  const space = {flat:'1–3 bedroom flats', shop:'shops', office:'offices'}[category.id];
  return `Indicative rent for ${space} at City Center, B-17 Islamabad is ${priceRange(category.units)} per month. Approximate area: ${[...new Set([sizes[0], sizes.at(-1)])].join('–')} sq ft.`;
}
const homeTitle = 'City Center B-17 | Shops, Flats & Offices for Rent';
const homeDescription = `Compare shops, flats and offices at City Center, C1 Markaz, B-17 Islamabad. Indicative rents of ${priceRange(units)} per month. Request photos or a viewing.`;
const directionsMessage = 'Hi City Center, could you share the exact building entrance pin for City Center C1 Markaz, B-17?';

function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function enquiry(message = 'Hi City Center, I’d like to ask about a viewing at C1 Markaz, B-17.') {
  return `https://wa.me/${leasing.whatsappE164}?text=${encodeURIComponent(message)}`;
}

function enquiryLink(label, message, placement, className = 'button button-primary', unit = '') {
  return `<a class="${className}" href="${escape(enquiry(message))}" target="_blank" rel="noopener noreferrer" data-enquiry="${placement}"${unit ? ` data-unit="${unit}"` : ''}>${escape(label)}</a>`;
}

function rent([low, high]) {
  return `${number.format(low)}–${number.format(high)}`;
}

function image(key, alt, { eager = false, sizes = '(min-width: 1050px) 360px, (min-width: 700px) 46vw, 92vw' } = {}) {
  const widths = key === 'exterior' ? [600, 1080, 1536] : [480, 800];
  const srcset = widths.map((width) => `/assets/media/${key}-${width}.webp ${width}w`).join(', ');
  const height = key === 'exterior' ? 400 : 320;
  return `<img src="/assets/media/${key}-${widths[0]}.webp" srcset="${srcset}" sizes="${sizes}" width="${widths[0]}" height="${height}" alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function brand() {
  return `<a class="brand" href="/"><span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></span><span><strong>City Center</strong><small>B-17 · Islamabad</small></span></a>`;
}

function header(path) {
  const home = path === '/';
  return `<header class="site-header${home ? ' home-header' : ''}"><div class="utility"><div class="shell"><a href="https://wa.me/${leasing.whatsappE164}">WhatsApp · ${leasing.phoneDisplay}</a><a href="tel:${leasing.phoneTel}">Call leasing</a><a class="address-link" href="${locationPath}">C1 Markaz · B-17, Islamabad</a></div></div>
  <div class="shell header-row">
    ${brand()}
    <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-navigation" hidden>Menu</button>
    <nav id="site-navigation" class="site-nav" aria-label="Main navigation">
      <a href="/"${home ? ' aria-current="page"' : ''}>Home</a>
      <a href="${home ? '#units' : '/#units'}">Spaces</a>
      <a href="${guidePath}"${path === guidePath ? ' aria-current="page"' : ''}>Renting guide</a>
      <a href="${home ? '#location' : locationPath}"${path === locationPath ? ' aria-current="page"' : ''}>Location</a>
      <a href="${home ? '#faq' : '/#faq'}">FAQ</a>
    </nav>
    <a class="button button-primary header-cta header-cta-desktop" href="#contact">Request a viewing</a>
  </div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="shell footer-row">
    <div>${brand()}<p>${escape(address)}</p></div>
    <nav aria-label="Rental pages">${categories.map(({ label, route }) => `<a href="${route}">${label}</a>`).join('')}<a href="${guidePath}">Renting guide</a></nav>
    <a href="tel:${leasing.phoneTel}">${escape(leasing.phoneDisplay)}</a>
  </div></footer>`;
}

function schema(path, title, description) {
  const place = {
    '@type': 'Place', '@id': origin + '/#city-center', name: brandName,
    address: {
      '@type': 'PostalAddress', streetAddress,
      addressLocality: 'Islamabad', addressRegion: 'Islamabad Capital Territory', addressCountry: 'PK'
    },
    telephone: leasing.phoneTel, hasMap: mapUrl, geo: { '@type': 'GeoCoordinates', latitude: 33.6839993, longitude: 72.8131336 }
  };
  const page = {
    '@type': 'WebPage', '@id': origin + path + '#page', url: origin + path,
    name: title, description, about: { '@id': place['@id'] }
  };
  const site = {
    '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: brandName + ' B-17'
  };
  page.isPartOf = { '@id': site['@id'] };
  page.inLanguage = 'en-PK';
  place.alternateName = 'City Center C1 Markaz';
  const graph = [site, place, page];
  const listed = path === '/' ? categories : categories.filter(c => c.route === path);
  if (listed.length) {
    const entries = listed.flatMap(c => c.units.map(unit => ({
      '@type': 'ListItem', name: unit.name,
      url: origin + c.route + '#unit-' + unit.id,
      description: `Approx. ${unit.size}. Indicative monthly rent: PKR ${rent(unit.rent)}.`
    })));
    page.mainEntity = {
      '@type': 'ItemList', name: 'City Center rental types',
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, i) => ({ ...entry, position: i + 1 }))
    };
  }
  if (path !== '/') {
    page.breadcrumb = { '@id': origin + path + '#breadcrumbs' };
    graph.push({ '@type': 'BreadcrumbList', '@id': page.breadcrumb['@id'], itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
      { '@type': 'ListItem', position: 2, name: title, item: origin + path }
    ] });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}

function page({ path, title, description, body }) {
  const pageTitle = path === '/' ? title : title + ' | City Center';
  return `<!DOCTYPE html>
<!-- Generated by npm run build. Edit site-config.json or scripts/build-site.mjs. -->
<html lang="en-PK">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#081837">
  <title>${escape(pageTitle)}</title>
  <link rel="canonical" href="${origin + path}">
  <meta name="robots" content="max-image-preview:large">
  <meta property="og:locale" content="en_PK">
  <meta property="og:site_name" content="City Center B-17">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(pageTitle)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${origin + path}">
  <meta property="og:image" content="${origin + ogImagePath}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Architectural concept illustration for City Center leasing">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/site-icon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
  ${path === '/' ? '<link rel="preload" as="image" href="/assets/media/exterior-600.webp" imagesrcset="/assets/media/exterior-600.webp 600w, /assets/media/exterior-1080.webp 1080w, /assets/media/exterior-1536.webp 1536w" imagesizes="100vw" fetchpriority="high">\n  ' : ''}<link rel="stylesheet" href="/styles.css">
  <script type="application/ld+json">${schema(path, title, description)}</script>
  <script src="/main.js" defer></script>
  <script src="/vendor/vercel-analytics.js" defer></script>
</head>
<body${path === '/' ? ' class="home-page"' : ''}>
  <a class="skip-link" href="#main">Skip to content</a>
  ${header(path)}
  <main id="main" tabindex="-1">
    ${body}
  </main>
  ${footer()}
</body>
</html>\n`;
}

function unitCard(unit, category) {
  const message = `Hi City Center, I’m interested in viewing a ${unit.name.toLowerCase()} at C1 Markaz, B-17. Could you share current availability, exact rent, deposit, photos and viewing times?`;
  return `<article id="unit-${unit.id}" class="unit-card" data-category="${category.id}" data-min="${unit.rent[0]}">
    <div class="unit-title"><h3>${escape(unit.name)}</h3><a class="cost-link" href="${guidePath}?space=${unit.id}#costs" aria-label="Estimate costs for ${escape(unit.name)}">Estimate costs →</a></div>
    <p class="unit-facts"><span>Approx. ${escape(unit.size)}</span><span>${escape(unit.detail)}</span></p>
    <div class="unit-bottom">
      <p><strong>PKR ${rent(unit.rent)}</strong> <span>/ month</span></p>
      ${enquiryLink('Request photos', message, 'unit_card', 'unit-enquiry', unit.id)}
    </div>
  </article>`;
}

function categoryCards() {
  return categories.map((category) => {
    const rents = category.units.flatMap((unit) => unit.rent);
    const detail = { shop: 'Street-front retail', flat: '1–3 bedroom homes', office: 'Professional workspace' }[category.id];
    return `<article class="category-card">
      <a class="category-link" href="${category.route}">
        <div class="category-media">${image(category.image, category.alt)}</div>
        <div class="category-content"><p class="category-type">${detail}</p><h3>${category.label}</h3><span class="category-icon" aria-hidden="true"></span><p class="category-rent">PKR <strong>${rent([Math.min(...rents), Math.max(...rents)])}</strong> / month</p></div>
      </a>
    </article>`;
  }).join('');
}

const rentQuestion = ['How much is rent at City Center in B-17?',
  'Indicative monthly rents at City Center, C1 Markaz are ' + categories.map(c => priceRange(c.units) + ' for ' + c.label.toLowerCase()).join(', ') + '. Confirm the exact rent and any extra charges with leasing.'];
const commonQuestions = [
  ['How do I arrange a viewing?', 'Choose a space and open WhatsApp with your enquiry. Ask the leasing team to confirm a time and send the building entrance pin.'],
  ['Are the rents and availability on this site current?', 'The displayed rents and sizes are indicative. Ask the leasing team to confirm the available unit, its rent, deposit and any separate charges.'],
  ['What should I ask about parking and utilities?', 'Confirm parking allocation, utility billing, backup power and any shared maintenance charges for the specific unit before signing.']
];

function faq(questions = commonQuestions, showGuideLink = true) {
  return `<section class="section shell faq" id="faq" aria-labelledby="faq-title">
    <div><h2 id="faq-title">Before you visit</h2>${showGuideLink ? `<a class="text-link" href="${guidePath}">Read the renting guide</a>` : ''}</div>
    <div>${questions.map(([q, a]) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}</div>
  </section>`;
}

function contact(message, chooseType = false) {
  const choices = [
    { id: 'general', label: 'Any space', message },
    ...categories.map(({ id, label }) => ({
      id, label,
      message: `Hi City Center, I’d like to view ${label.toLowerCase()} at C1 Markaz, B-17. Could you share current availability, exact rent and viewing times?`
    }))
  ];
  const picker = chooseType ? `<div class="viewing-options" role="group" aria-label="Choose space for your viewing enquiry" hidden>
    ${choices.map(({ id, label, message: draft }) => `<button type="button" aria-pressed="${id === 'general'}" data-viewing-unit="${id}" data-viewing-href="${escape(enquiry(draft))}">${label}</button>`).join('')}
  </div>` : '';
  return `<section id="contact" class="contact" aria-labelledby="contact-title"><div id="viewing" class="shell contact-layout">
    <div><p class="eyebrow">City Center leasing</p><h2 id="contact-title" tabindex="-1">See it in person.</h2><p>Ask about current availability, exact rent and a time to see the space.</p></div>
    <div class="viewing-panel">
      <h3>Request a viewing</h3>
      ${picker ? picker + '\n      ' : ''}<label class="preference" hidden>Preferred day or time (optional)<input type="text" maxlength="80" placeholder="e.g. Saturday after 2 pm"></label>
      <div class="contact-actions">${enquiryLink('Open WhatsApp', message, 'viewing_section', 'button button-light')}
      <a href="tel:${leasing.phoneTel}">Call ${escape(leasing.phoneDisplay)}</a>
      <a class="contact-secondary" href="tel:${alternate.phoneTel}">Alternate call number ${escape(alternate.phoneDisplay)}</a></div><p class="handoff">Review your message in WhatsApp. Leasing will confirm the time.</p>
    </div>
  </div></section>`;
}

function locationCard() {
  return `<section id="location" class="location-block" aria-labelledby="location-title"><div class="shell location-layout">
    <div><p class="eyebrow">Location</p><h2 id="location-title" tabindex="-1">Find us in <span>C1 Markaz</span></h2><p>Search for City Center C1 Markaz in B-17, Islamabad, or enter the plus code MRM7+H7R in Google Maps.</p><a class="text-link" href="${locationPath}">Read the location guide</a></div>
    <div class="address-card"><span class="location-mark" aria-hidden="true"></span><h3>City Center C1 Markaz</h3><p>${escape(address)}</p><a class="button button-secondary" href="${escape(mapUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a></div>
  </div></section>`;
}

function home() {
  return `<section id="pathways" class="hero" aria-labelledby="home-title">
    <figure class="hero-media" id="gallery">${image('exterior', 'Architectural concept of a mid-rise building at dusk', { eager: true, sizes: '100vw' })}<figcaption>Illustration · Request current photos</figcaption></figure>
    <div class="shell hero-content" aria-live="polite">
      <p class="eyebrow"><span class="location-mark" aria-hidden="true"></span>City Center · C1 Markaz</p>
      <h1 id="home-title">Shops, flats &amp; offices <span>in B-17 Islamabad</span></h1>
      <p class="hero-lead">Indicative monthly rent: ${priceRange(units)}. Compare sizes and request photos of the space you want to see.</p>
      <div class="hero-actions"><a class="button button-light" href="#units">Explore spaces</a><a class="hero-viewing" href="#comparison">Compare rents</a></div>
    </div>
    <div class="slides" hidden>
      <button type="button" aria-label="Previous slide">‹</button>
      <button type="button" aria-label="01 Overview" aria-pressed="true">01</button>
      ${categories.map((c,i)=>`<button type="button" aria-label="0${i+2} ${c.label}" data-label="${c.label}" aria-pressed="false" data-image="${c.image}" data-alt="${escape(c.alt)}" data-link="${c.route}" data-copy="${escape(overview(c))}">0${i+2}</button>`).join('')}
      <button type="button" aria-label="Next slide">›</button>
    </div>
  </section>
  <form class="finder shell" method="get" action="#comparison">
    <label>Space type<select name="unit"><option value="all">All spaces</option>${categories.map(c=>`<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
    <label>Monthly budget<select name="budget"><option value="">Any budget</option>${[25000,30000,35000,40000,45000,50000].map(n=>`<option value="${n}">PKR ${number.format(n)}</option>`).join('')}</select></label>
    <button class="button button-primary" type="submit"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"></circle><path d="m15 15 7 7"></path></svg> Find spaces</button>
  </form>
  <section id="units" class="section shell listings" aria-labelledby="units-title">
    <div class="section-heading"><h2 id="units-title" tabindex="-1">Explore <span>City Center</span></h2><p>In C1 Markaz, City Center offers retail shops, one- to three-bedroom flats and office suites.</p></div>
    <div class="category-grid">${categoryCards()}</div>
    <p class="gallery-note">These images are illustrations. Use “Request photos” below to ask about a specific unit.</p>
    <div class="unit-comparison" id="comparison" tabindex="-1">
      <div class="comparison-heading"><h3>Compare monthly rents</h3><div class="filters" role="group" aria-label="Filter rental types" hidden><button type="button" data-filter="all" aria-pressed="true">All</button>${categories.map(({ id, label }) => `<button type="button" data-filter="${id}" aria-pressed="false">${label}</button>`).join('')}</div></div>
      <div class="results"><p role="status" id="filter-status"></p><button type="button" id="reset-search" hidden>Clear filters</button></div>
      <div class="unit-grid">${categories.map((category) => category.units.map((unit) => unitCard(unit, category)).join('')).join('')}</div>
    </div>
  </section>
  <section class="visit shell" aria-labelledby="visit-title">
    <div><p class="eyebrow">Viewing guide</p><h2 id="visit-title">Plan your visit</h2><a class="text-link" href="${guidePath}">Read the full renting guide →</a></div>
    <ol><li><h3>Shortlist a space</h3><p>Compare floor area and monthly rent. Ask for current photos of the exact unit.</p></li>
    <li><h3>Confirm the full cost</h3><p>Check the deposit, maintenance fees and utility charges with leasing.</p></li>
    <li><h3>Arrange a walkthrough</h3><p>Agree on a time and request the entrance pin before leaving for C1 Markaz.</p></li></ol>
  </section>
  ${locationCard()}
  ${contact(undefined, true)}
  ${faq([rentQuestion, ...commonQuestions])}`;
}

function breadcrumb(label) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">${escape(label)}</span></nav>`;
}

function relatedLinks(category) {
  return `<nav class="related-links" aria-label="Related rental pages">
    ${categories.filter(({ id }) => id !== category.id).map(({ route, label }) =>
      `<a href="${route}">${label} for rent in B-17</a>`).join('')}
    <a href="${locationPath}">Directions to City Center</a>
  </nav>`;
}

function categoryPage(category) {
  return `<section class="shell inner-hero" aria-labelledby="page-title">
    <div>${breadcrumb(category.label)}<h1 id="page-title">${escape(category.headline)}</h1><p class="hero-lead">${escape(overview(category))}</p><a class="button button-primary" href="#types">View sizes and rents</a></div>
    <figure class="hero-media">${image(category.image, category.alt, { eager: true })}<figcaption>Interior illustration · actual unit differs</figcaption></figure>
  </section>
  <section id="types" class="section shell" aria-labelledby="type-title">
    <div class="section-heading"><h2 id="type-title" tabindex="-1">${category.label} at City Center</h2><p>Rents and sizes are indicative. Ask which spaces are currently available.</p></div>
    <div class="unit-grid">${category.units.map((unit) => unitCard(unit, category)).join('')}</div>
    <aside class="inspect"><h3>What should I check before renting?</h3><p>${{
      shop:'Measure the usable frontage and doorway. Ask whether signs, deliveries and your particular business activity are permitted on that floor.',
      office:'Check the route a client would take to the office. Test mobile reception in the room and confirm internet providers, backup power and after-hours access.',
      flat:'Visit the actual flat at a time you would normally be home. Check street noise, water pressure, natural light and what furniture stays.'
    }[category.id]}</p></aside>
    ${relatedLinks(category)}
  </section>
  ${contact(`Hi City Center, I’d like to view ${category.label.toLowerCase()} at C1 Markaz, B-17. Could you share current availability and viewing times?`)}
  ${faq([...category.questions, ...commonQuestions.slice(0, 2)])}`;
}

function locationPage() {
  return `<section class="shell inner-hero" aria-labelledby="page-title">
    <div>${breadcrumb('Location')}<h1 id="page-title">City Center location in C1 Markaz</h1><p class="hero-lead">${escape(address)}</p><a class="button button-primary" href="${escape(mapUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a></div>
    <figure class="hero-media">${image('exterior', 'Architectural concept of a mid-rise building at dusk', { eager: true, sizes: '(min-width: 52rem) 45vw, 92vw' })}<figcaption>Illustration · Request current photos</figcaption></figure>
  </section>
  <section id="map" class="section shell guide" aria-labelledby="directions-title"><h2 id="directions-title" tabindex="-1">Getting here</h2>
    <div><p>From GT Road, take the B-17 / Multi Gardens entrance and follow the sector roads toward C1 Markaz.</p><p>Use the plus code MRM7+H7R in Islamabad to find the building. Ask the leasing team for the exact entrance pin and where to park.</p><div class="action-row"><a class="button button-primary" href="${escape(mapUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>${enquiryLink('Ask for the entrance pin', directionsMessage, 'location_pin', 'button button-secondary')}</div></div>
  </section>
  ${contact()}
  ${faq()}`;
}

function guidePage() {
  return `<section class="shell article-hero">${breadcrumb('Renting guide')}<h1>Renting in C1 Markaz, B-17</h1><p class="hero-lead">What to check when choosing a shop, flat or office in B-17.</p></section>
  <section id="costs" class="shell costs" aria-labelledby="cost-title">
    <div><p class="eyebrow">Budget planner</p><h2 id="cost-title">How much will I need to move in?</h2>
    <p>Add the first month’s rent, the security deposit and any other amounts due at signing. Ask leasing for a written breakdown before paying.</p>
    <p>These are estimates. Blank fields add nothing to the total. They do not mean a charge is waived.</p></div>
    <div class="planner" hidden>
      <label>Space<select id="space-choice">${units.map(u=>`<option value="${u.id}" data-low="${u.rent[0]}" data-high="${u.rent[1]}">${escape(u.name)}</option>`).join('')}</select></label>
      <p id="monthly"></p>
      <label>Security deposit (PKR)<input type="number" min="0" max="999999999" step="1" inputmode="numeric" placeholder="Enter amount if known"></label>
      <label>Other upfront costs (PKR)<input type="number" min="0" max="999999999" step="1" inputmode="numeric" placeholder="Fees or additional advance rent"></label>
      <div class="estimate">Estimated move-in total<output id="cost-total" aria-live="polite"></output></div>
      ${enquiryLink('Ask for a cost breakdown', undefined, 'budget_planner', 'button button-light')}
    </div>
  </section>
  <section class="section shell guide" aria-labelledby="guide-title"><h2 id="guide-title">At the viewing</h2>
    <div class="guide-content">
      <h3>Shops</h3><p>Visit during your usual business hours. Check the frontage, permitted use, signage, deliveries and utility needs. <a href="${categories[0].route}">Explore shops</a>.</p>
      <h3>Flats</h3><p>Check noise and natural light on the actual floor, and ask what is included with furnishings and parking. <a href="${categories[1].route}">Explore flats</a>.</p>
      <h3>Offices</h3><p>Ask about internet options, visitor access and backup power for the space you’ll use. <a href="${categories[2].route}">Explore offices</a>.</p>
      <h3>Costs to confirm</h3><p>Ask for the monthly rent, security deposit, maintenance, utility billing and any other upfront charges in writing. Confirm the start date and when keys will be handed over.</p>
    </div>
  </section>
  ${contact()}
  ${faq(commonQuestions, false)}`;
}

const pages = [
  { path: '/', title: homeTitle, description: homeDescription, body: home() },
  ...categories.map((category) => ({
    path: category.route, title: category.title, description: overview(category), body: categoryPage(category)
  })),
  { path: locationPath, title: 'City Center Location in C1 Markaz, B-17 Islamabad', description: 'Find City Center at MRM7+H7R, Unnamed Road, Islamabad, Pakistan. Open City Center C1 Markaz on Google Maps or ask for the exact entrance pin.', body: locationPage() },
  { path: guidePath, title: 'B-17 Rent Calculator & Viewing Guide', description: 'Estimate move-in costs for a shop, flat or office at City Center in C1 Markaz, B-17 Islamabad. Compare rent, add a deposit and prepare for your viewing.', body: guidePage() }
];

const outputs = new Map(pages.map((entry) => [entry.path.slice(1) + 'index.html', page(entry)]));
outputs.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
outputs.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ path }) => `  <url><loc>${origin + path}</loc></url>`).join('\n')}
</urlset>\n`);

let hasDrift = false;
for (const [file, contents] of outputs) {
  const output = new URL(file, root);
  if (process.argv.includes('--check')) {
    if (readFileSync(output, 'utf8') !== contents) {
      console.error(file + ' is out of date. Run npm run build.');
      hasDrift = true;
    }
  } else {
    mkdirSync(new URL('./', output), { recursive: true });
    writeFileSync(output, contents);
  }
}
if (hasDrift) process.exitCode = 1;

if (process.argv.includes('--publish')) {
  const publicDir = new URL('dist/', root);
  const { transformSync } = await import('esbuild');
  const assets = [
    'styles.css', 'main.js', 'vendor/vercel-analytics.js',
    'assets/site-icon.svg', ogImagePath.slice(1),
    'assets/fonts/manrope.woff2', 'assets/fonts/instrument-serif.woff2',
    'assets/fonts/manrope-LICENSE.txt', 'assets/fonts/instrument-serif-LICENSE.txt',
    ...[600, 1080, 1536].map((width) => `assets/media/exterior-${width}.webp`),
    ...categories.flatMap(({ image }) => [480, 800].map((width) => `assets/media/${image}-${width}.webp`))
  ];
  for (const file of [...outputs.keys(), ...new Set(assets)]) {
    const to = new URL(file, publicDir);
    mkdirSync(new URL('./', to), { recursive: true });
    if (file === 'styles.css' || file === 'main.js') {
      const loader = file === 'styles.css' ? 'css' : 'js';
      const result = transformSync(readFileSync(new URL(file, root), 'utf8'), {
        minify: true, loader, target: ['chrome100', 'safari15', 'firefox100'],
        ...(loader === 'js' ? { format: 'iife' } : {})
      });
      writeFileSync(to, result.code);
    } else {
      copyFileSync(new URL(file, root), to);
    }
  }
}
