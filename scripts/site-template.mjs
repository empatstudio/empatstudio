const siteUrl = 'https://empat.studio';
const defaultShareImage = `${siteUrl}/assets/social-share-auguste.jpg`;
// A GA4 measurement ID is public; the env override is useful for temporary previews.
const ga4Id = process.env.GA4_MEASUREMENT_ID?.trim() ?? 'G-5NH732S938';

if (ga4Id && !/^G-[A-Z0-9]+$/.test(ga4Id)) {
  throw new Error('GA4_MEASUREMENT_ID must be a valid G- measurement ID.');
}

const escapeJson = (value) => value.replace(/</g, '\\u003c');
const stripTags = (value) => value.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const readTag = (html, pattern) => html.match(pattern)?.[1]?.trim() || '';

const activeSection = (route) => {
  if (route === '/verslo-procesu-automatizavimas/') return 'automation';
  if (route === '/paslaugos/' || [
    '/svetainiu-kurimas/', '/web-dizainas/', '/seo-paslaugos/', '/brandingo-kurimas/',
    '/svetaines-auditas/', '/verslo-procesu-automatizavimas/'
  ].includes(route)) return 'services';
  if (route === '/marketingo-paslaugos/' || ['/marketingo-strategija/', '/google-ads/', '/meta-reklama/', '/reels-kurimas/', '/lead-generation/'].includes(route)) return 'marketing';
  if (route.startsWith('/darbai/')) return 'work';
  if (route === '/apie/') return 'about';
  if (route === '/kontaktai/') return 'contact';
  if (route.startsWith('/naudingi-patarimai/')) return 'knowledge';
  return '';
};

const navLink = (href, label, key, active) => `<a href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a>`;

const services = [
  ['/svetainiu-kurimas/', 'Svetainių kūrimas'],
  ['/verslo-procesu-automatizavimas/', 'Procesų automatizavimas'],
  ['/web-dizainas/', 'Web dizainas'],
  ['/svetaines-auditas/', 'Svetainės auditas'],
  ['/seo-paslaugos/', 'SEO paslaugos'],
  ['/brandingo-kurimas/', 'Brandingo kūrimas'],
  ['/marketingo-paslaugos/', 'Marketingo paslaugos'],
  ['/paslaugos/', 'Visos paslaugos <span aria-hidden="true">→</span>']
];

const header = (route) => {
  const active = activeSection(route);
  const contactHref = route === '/kontaktai/' ? '#kontaktine-forma' : '/kontaktai/';
  const links = [
    ['/verslo-procesu-automatizavimas/', 'Automatizacijos', 'automation'],
    ['/darbai/', 'Portfolio', 'work'],
    ['/apie/', 'Apie', 'about'],
    ['/#atsiliepimai', 'Atsiliepimai', 'reviews']
  ];
  const mobileLinks = [...links, ['/naudingi-patarimai/', 'Naudingi patarimai', 'knowledge'], [contactHref, 'Kontaktai', 'contact']];
  const serviceMenu = (mobile = false) => `<details class="service-menu${['services', 'marketing'].includes(active) ? ' is-current' : ''}">
        <summary>${mobile ? '<span aria-hidden="true">01</span>' : ''}<span>Paslaugos</span></summary>
        <div class="service-links">
          ${services.map(([href, label]) => navLink(href, label, href, route)).join('\n          ')}
        </div>
      </details>`;
  return `<header class="site-header" id="top" data-header>
    <a class="brand" href="/" aria-label="empat.studio pradžia"><img src="/assets/logo-dark.svg" alt="empat.studio" width="150" height="50"></a>
    <nav class="desktop-nav" id="primary-navigation" aria-label="Pagrindinė navigacija">
      ${serviceMenu()}
      ${links.map(args => navLink(...args, active)).join('\n      ')}
    </nav>
    <a class="button button-small header-cta" href="${contactHref}">Nemokamas pokalbis</a>
    <button class="menu-toggle" type="button" aria-label="Atverti meniu" aria-expanded="false" aria-haspopup="dialog" aria-controls="mobile-menu" data-menu-toggle><span></span><span></span></button>
    <dialog class="mobile-menu" id="mobile-menu" aria-label="Svetainės meniu">
      <div class="mobile-menu-inner">
        <div class="mobile-menu-top">
          <a class="mobile-menu-contact" href="${contactHref}">Pasikalbėkime<br>apie tavo idėją</a>
          <a href="/" aria-label="empat.studio pradžia"><img src="/assets/empat-studio-light.png" alt="empat.studio" width="95" height="34"></a>
          <button type="button" aria-label="Uždaryti meniu" data-menu-close autofocus></button>
        </div>
        <nav aria-label="Pagrindinė navigacija">
          ${serviceMenu(true)}
          ${mobileLinks.map(([href, label, key], i) => navLink(href, `<span aria-hidden="true">0${i + 2}</span><span>${label}</span>`, key, active)).join('\n          ')}
        </nav>
        <div class="mobile-menu-bottom">
          <div>
            <a href="mailto:info.empatstudio@gmail.com">info.empatstudio@gmail.com</a>
            <a href="tel:+37060824275">+370 608 24275</a>
          </div>
          <div>
            <a href="https://www.instagram.com/auguste.buineviciute/" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
            <a href="https://lt.linkedin.com/in/auguste-buineviciute" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a href="https://www.facebook.com/empatstudio/" target="_blank" rel="noopener noreferrer">Facebook ↗</a>
          </div>
        </div>
      </div>
    </dialog>
  </header>`;
};

const footerArrow = '<svg aria-hidden="true" viewBox="0 0 32 32" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 27 27 5M6 5h21v21"/></svg>';

const footer = (route) => {
  const active = activeSection(route);
  const contactHref = route === '/' || route === '/kontaktai/' ? '#kontaktine-forma' : '/kontaktai/';
  return `<footer class="site-footer" id="poraste">
    <div class="footer-top">
      <a href="/" aria-label="empat.studio pradžia"><img src="/assets/empat-studio-light.png" alt="empat.studio" width="119" height="43"></a>
      <a class="footer-up" href="#top">Į viršų ${footerArrow}</a>
    </div>
    <a class="footer-invite" href="${contactHref}">
      Pasikalbam?
      <span class="footer-flower" aria-hidden="true">${footerArrow}</span>
    </a>
    <div class="footer-columns">
      <div class="footer-contact">
        <h2>Kontaktai</h2>
        <address>
          <a href="mailto:info.empatstudio@gmail.com">info.empatstudio@gmail.com</a>
          <a href="tel:+37060824275">+370 608 24275</a>
        </address>
      </div>
      <nav class="footer-studio" aria-label="Apatinė navigacija">
        <h2>Studija</h2>
        <div>
          ${navLink('/apie/', 'Apie mus', 'about', active)}
          ${navLink('/darbai/', 'Portfolio', 'work', active)}
          ${navLink('/paslaugos/', 'Paslaugos', 'services', active)}
          ${navLink('/naudingi-patarimai/', 'Naudingi patarimai', 'knowledge', active)}
          ${navLink('/marketingo-paslaugos/', 'Marketingas', 'marketing', active)}
          ${navLink('/verslo-procesu-automatizavimas/', 'Automatizacijos', 'automation', active)}
        </div>
      </nav>
      <div class="footer-social">
        <h2>Susitikime ir čia</h2>
        <div>
          <a href="https://www.instagram.com/auguste.buineviciute/" target="_blank" rel="noopener noreferrer">Instagram ${footerArrow}</a>
          <a href="https://lt.linkedin.com/in/auguste-buineviciute" target="_blank" rel="noopener noreferrer">LinkedIn ${footerArrow}</a>
          <a href="https://www.facebook.com/empatstudio/" target="_blank" rel="noopener noreferrer">Facebook ${footerArrow}</a>
        </div>
      </div>
    </div>
    <div class="footer-legal">
      <small>© 2026 empat.studio</small>
      <a href="/privatumo-politika/">Privatumo politika</a>
      ${ga4Id ? '<button class="analytics-settings" type="button" data-analytics-settings>Slapukų nustatymai</button>' : ''}
    </div>
  </footer>`;
};

const serviceProof = (proof) => `<section class="service-testimonial section" aria-labelledby="service-review-title">
  <div class="testimonial-copy"><span class="eyebrow">Bendradarbiavimo patirtis</span><h2 id="service-review-title">Svarbu ne tik rezultatas, bet ir <em>kaip iki jo ateiname.</em></h2>${proof.related ? `<a class="text-link service-related-link" href="${proof.related.href}">${proof.related.label} →</a>` : ''}</div>
  <blockquote><div class="review-stars" aria-label="5 iš 5 žvaigždučių">★★★★★</div><p>„${proof.quote}“</p><footer>${proof.author} – ${proof.company}</footer><a class="button button-outline" href="https://www.facebook.com/empatstudio/reviews/" target="_blank" rel="noopener noreferrer">Daugiau atsiliepimų ↗</a></blockquote>
</section>`;

const breadcrumbSchema = (page) => {
  if (!page.article && page.parent?.route !== '/darbai/') return null;
  const items = [{ name: 'Pradžia', url: `${siteUrl}/` }];
  if (page.parent) items.push({ name: page.parent.name, url: `${siteUrl}${page.parent.route}` });
  items.push({ name: page.label, url: `${siteUrl}${page.route}` });
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.name, item: item.url
    }))
  };
};

const articleSchema = (page, title, description) => page.article ? {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title.replace(/ \| empat\.studio$/, ''),
  description,
  dateModified: page.article.dateModified,
  datePublished: page.article.datePublished,
  inLanguage: 'lt-LT',
  mainEntityOfPage: `${siteUrl}${page.route}`,
  author: { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'empat.studio' },
  publisher: { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'empat.studio', logo: { '@type': 'ImageObject', url: `${siteUrl}/assets/logo-dark.svg` } }
} : null;

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: 'empat.studio',
  url: `${siteUrl}/`,
  logo: `${siteUrl}/assets/logo-dark.svg`,
  email: 'info.empatstudio@gmail.com',
  telephone: '+37060824275',
  description: 'Svetainių kūrimo, UX/UI dizaino ir verslo procesų automatizavimo studija. Papildomos paslaugos: brandingas, SEO ir marketingas.'
};

export function renderPage(source, page) {
  let html = source;
  const title = stripTags(readTag(html, /<title>([\s\S]*?)<\/title>/i)) || `${page.label} | empat.studio`;
  const description = readTag(html, /<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) || page.description || 'empat.studio – svetainių kūrimo ir skaitmeninio marketingo studija.';
  const canonical = `${siteUrl}${page.route}`;
  const shareImage = page.shareImage ? `${siteUrl}${page.shareImage}` : defaultShareImage;
  const shareImageType = shareImage.endsWith('.png') ? 'image/png' : shareImage.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  const shareImageDimensions = page.shareImage ? '' : `
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">`;
  const ogType = page.article ? 'article' : 'website';

  page.toc?.forEach(({ heading, id }) => {
    html = html.replace(`<h2>${heading}</h2>`, `<h2 id="${id}">${heading}</h2>`);
    html = html.replace('<a href="#">', `<a href="#${id}">`);
  });

  if (page.proof) {
    const proofSection = serviceProof(page.proof);
    if (/<section class="service-testimonial[\s\S]*?<\/section>/i.test(html)) html = html.replace(/<section class="service-testimonial[\s\S]*?<\/section>/i, proofSection);
    else html = html.replace('<section class="subcta">', `${proofSection}\n<section class="subcta">`);
  }

  html = html.replace(/<a class="skip-link"[\s\S]*?<\/a>\s*/i, '');
  html = html.replace(/<header class="site-header"[\s\S]*?<\/header>/i, header(page.route));
  html = html.replace(/<footer class="site-footer"[\s\S]*?<\/footer>/i, footer(page.route));
  html = html.replaceAll('href="/#kontaktai"', 'href="/kontaktai/"');
  html = html.replaceAll('href="#kontaktai"', 'href="/kontaktai/"');
  html = html.replace(/<main(?![^>]*\bid=)[^>]*>/i, (match) => match.replace('<main', '<main id="content"'));
  html = html.replace(/<body([^>]*)>/i, `<body$1>\n  <a class="skip-link" href="#content">Pereiti prie turinio</a>`);
  html = html.replace(/\s*<script type="module" src="\/src\/main\.js"><\/script>/gi, '');

  const removePatterns = [
    /\s*<meta property="og:title"[^>]*>/gi,
    /\s*<meta property="og:description"[^>]*>/gi,
    /\s*<meta property="og:type"[^>]*>/gi,
    /\s*<meta property="og:url"[^>]*>/gi,
    /\s*<meta property="og:image(?::[^"]+)?"[^>]*>/gi,
    /\s*<meta name="twitter:[^"]+"[^>]*>/gi,
    /\s*<link rel="canonical"[^>]*>/gi
  ];
  removePatterns.forEach((pattern) => { html = html.replace(pattern, ''); });

  if (!/<meta\s+name=["']description["']/i.test(html)) {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, (match) => `${match}\n  <meta name="description" content="${description}">`);
  }

  const jsonLd = [organizationSchema, breadcrumbSchema(page), articleSchema(page, title, description)]
    .filter(Boolean)
    .map((data) => `<script type="application/ld+json">${escapeJson(JSON.stringify(data))}</script>`)
    .join('\n  ');
  const socialMeta = `
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="empat.studio">
  <meta property="og:locale" content="lt_LT">
  <meta property="og:image" content="${shareImage}">
  <meta property="og:image:secure_url" content="${shareImage}">
  <meta property="og:image:type" content="${shareImageType}">${shareImageDimensions}
  <meta property="og:image:alt" content="empat.studio – ${page.label}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${shareImage}">
  <meta name="twitter:image:alt" content="empat.studio – ${page.label}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">
  ${ga4Id ? `<meta name="ga4-measurement-id" content="${ga4Id}">` : ''}
  ${jsonLd}`;
  html = html.replace('</head>', `${socialMeta}\n</head>`);
  const analyticsUi = ga4Id ? `
  <aside class="analytics-consent" data-analytics-consent aria-labelledby="analytics-consent-title" hidden>
    <div>
      <h2 id="analytics-consent-title">Ar galime matuoti svetainės lankomumą?</h2>
      <p>Naudojame „Google Analytics 4“, kad suprastume, kurie puslapiai tau naudingi. Analitika įsijungs tik tau sutikus. <a href="/privatumo-politika/">Daugiau apie privatumą</a>.</p>
    </div>
    <div class="analytics-consent-actions">
      <button class="button" type="button" data-analytics-accept>Leisti analitiką</button>
      <button class="button button-outline" type="button" data-analytics-decline>Neleisti</button>
    </div>
  </aside>
  <script type="module" src="/src/analytics.js"></script>` : '';
  html = html.replace('</body>', `  <script type="module" src="/src/main.js"></script>${analyticsUi}\n</body>`);
  return html;
}
