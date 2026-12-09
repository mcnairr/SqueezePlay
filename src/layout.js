const titles = {
  index: 'Squeeze Play | The one-handed 45 RPM adapter',
  'how-it-works': 'How the adapter works | Squeeze Play',
  faq: 'First-run FAQ | Squeeze Play',
  waitlist: 'Join the first-run waitlist | Squeeze Play',
  privacy: 'Privacy & analytics | Squeeze Play',
};

const descriptions = {
  index: 'A one-handed adapter for large-hole 45s. Reserve a single or pair on the Squeeze Play first-run waitlist. Production starts at 100 pre-orders.',
  'how-it-works': 'See how the three fingertip flats flex to release your 45 and explore the Squeeze Play design.',
  faq: 'Find answers about record fit, first-run pricing, reservations and production.',
  waitlist: 'Choose your Squeeze Play adapter and register your interest in the first production run.',
  privacy: 'How Squeeze Play handles waitlist details and measures interest in the first run.',
};

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="./icons.svg#${name}"></use></svg>`;
}

function brand() {
  return '<a class="brand" href="./index.html" aria-label="Squeeze Play home"><img src="./record.svg" width="42" height="42" alt="">Squeeze Play</a>';
}

function navigation(page) {
  const pages = {index: 'The adapter', 'how-it-works': 'How it works', faq: 'FAQ'};
  return Object.entries(pages).map(([name, label]) =>
    `<a href="./${name}.html" ${page === name ? 'aria-current="page"' : ''}>${label}</a>`).join('');
}

function header(page) {
  return `<a class="skip" href="#main">Skip to content</a>
    <header class="masthead"><div class="wrap mast-inner">${brand()}
      <nav id="site-nav" class="site-nav" aria-label="Primary">${navigation(page)}</nav>
      <a class="button header-cta" data-cta="header" href="./waitlist.html" ${page === 'waitlist' ? 'aria-current="page"' : ''}>${icon('ticket')} Join waitlist</a>
      <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="site-nav">${icon('menu')}</button>
    </div></header>`;
}

function footer() {
  return `<footer><div class="wrap footer-inner">${brand()}<div class="footer-links"><a href="./how-it-works.html">How it works</a>
    <a href="./faq.html">FAQ</a><a href="./privacy.html">Privacy</a><a href="./waitlist.html" data-cta="footer">Join waitlist</a></div></div></footer>`;
}

function tracker({confirmedOrders, productionGoal}) {
  const percentage = Math.min(100, Math.round(100 * confirmedOrders / productionGoal));
  const reached = confirmedOrders >= productionGoal;
  return `<section class="tracker" aria-labelledby="run-title" data-section="production">
    <div class="tracker-inner"><div class="tracker-title"><span class="micro">${icon('bars')} First production run</span><h2 id="run-title">Road to ${productionGoal}.</h2></div>
    <div class="meter"><div class="meter-heading"><span><b>${confirmedOrders}</b><span class="muted"> / ${productionGoal} pre-orders</span></span><span class="micro percent">${percentage}%</span></div>
    <progress value="${Math.min(confirmedOrders, productionGoal)}" max="${productionGoal}" aria-label="Pre-orders toward production">${percentage}%</progress>
    <p>${reached ? 'The first run has reached its production goal.' : 'Manufacturing begins when we reach ' + productionGoal + ' pre-orders.'}</p></div>
    <div class="next-order"><span class="micro">${reached ? 'First run' : 'Next up'}</span><strong>${reached ? 'Goal met' : '#' + String(confirmedOrders + 1).padStart(3, '0')}</strong></div></div></section>`;
}

function head(page) {
  const url = 'https://www.squeezeplayvinyl.com/' + (page === 'index' ? '' : page + '.html');
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${titles[page]}</title><meta name="description" content="${descriptions[page]}"><meta name="theme-color" content="#f8f5ec">
    <link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Squeeze Play">
    <meta property="og:title" content="${titles[page]}"><meta property="og:description" content="${descriptions[page]}"><meta property="og:url" content="${url}">
    <meta property="og:image" content="https://www.squeezeplayvinyl.com/images/prototype-and-jacket.jpg"><meta property="og:image:width" content="960"><meta property="og:image:height" content="504">
    <meta property="og:image:alt" content="The Squeeze Play prototype beside the original yellow adapter and record-jacket concept."><meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="./record.svg" type="image/svg+xml"><link rel="stylesheet" href="./src/style.css">
    <script type="module" src="./src/main.js"></script>`;
}

export function renderPage(html, page, config) {
  if (!Object.hasOwn(titles, page)) return html;
  return html.replace('<!--head-->', head(page)).replace('<!--header-->', header(page))
    .replace('<!--footer-->', footer()).replace('<!--tracker-->', tracker(config))
    .replaceAll('{{single}}', String(config.singlePrice)).replaceAll('{{pair}}', String(config.pairPrice))
    .replaceAll('{{goal}}', String(config.productionGoal))
    .replace(/\{\{icon:([a-z]+)\}\}/g, (_, name) => icon(name));
}
