import { access, readFile, readdir } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const issues = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)]));
  return files.flat();
}

const files = (await walk(dist)).filter(file => ['.html', '.css', '.js', '.xml'].includes(extname(file)));
const htmlFiles = files.filter(file => extname(file) === '.html');
const count = (html, pattern) => [...html.matchAll(pattern)].length;

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const label = file.replace(`${dist}\\`, '');
  if (/[·•∙⋅‧●]|&(?:middot|bull|#183|#8226|#xb7|#x2022);/i.test(html)) issues.push(`${label}: use a dash instead of a dot separator`);
  if (/\/zinios(?:\/|["'?#])/.test(html)) issues.push(`${label}: outdated tips URL`);
  if (extname(file) !== '.html') continue;
  const isDetail = /[\\/](?:darbai|naudingi-patarimai)[\\/][^\\/]+[\\/]index\.html$/.test(file);
  const checks = [
    ['portfolio previews', /data-card-preview="\/assets\/projects\/[^"]+\.mp4"/g, count(html, /class="portfolio-card-link"/g)],
    ['breadcrumbs', /class="breadcrumb"/g, Number(isDetail)],
    ['breadcrumb schema', /"@type":\s*"BreadcrumbList"/g, Number(isDetail)],
    ['service menus', /<details class="service-menu\b/g, 2],
    ['H1', /<h1\b/gi, 1], ['main', /<main\b/gi, 1], ['footer', /<footer class="site-footer"/gi, 1],
    ['mobile menu', /data-menu-toggle/gi, 1], ['skip link', /class="skip-link"/gi, 1],
    ['menu close button', /data-menu-close/gi, 1],
    ['review links in desktop and mobile menus', /href="\/#atsiliepimai"/g, 2],
    ['canonical', /rel="canonical"/gi, 1], ['description', /name="description"/gi, 1],
    ['OG image', /property="og:image"/gi, 1], ['main script', /src="\/src\/main\.js"/gi, 1]
  ];
  for (const [name, pattern, expected] of checks) {
    const actual = count(html, pattern);
    if (actual !== expected) issues.push(`${label}: ${name} count ${actual}, expected ${expected}`);
  }
  if (/href="#"/i.test(html)) issues.push(`${label}: empty hash link`);
  const desktop = html.match(/<nav class="desktop-nav"[^]*?<\/nav>/)?.[0] || '';
  const mobile = html.match(/<dialog class="mobile-menu"[^]*?<\/dialog>/)?.[0] || '';
  for (const nav of [desktop, mobile]) {
    const services = nav.match(/<div class="service-links">[^]*?<\/div>/)?.[0] || '';
    if (count(services, /<a href=/g) !== 8 || !services.includes('href="/paslaugos/"')) {
      issues.push(`${label}: incomplete service menu`);
    }
  }
  const tipsLink = 'href="/naudingi-patarimai/"';
  if (desktop.includes(tipsLink) || !mobile.includes(tipsLink)) issues.push(`${label}: misplaced tips link`);
  if ([join(dist, 'index.html'), join(dist, 'kontaktai', 'index.html')].includes(file)) {
    const form = html.match(/<form class="contact-form"[^]*?<\/form>/)?.[0] || '';
    for (const field of ['name="_honey"', 'class="phone-label"', 'Dominanti paslauga', 'name="zinute"']) {
      if (!form.includes(field)) issues.push(`${label}: missing contact field ${field}`);
    }
  }
  if (file === join(dist, 'index.html')) {
    const slides = count(html, /data-review-slide/g);
    const controls = [...html.matchAll(/data-review-dot="(\d+)"/g)];
    const total = Number(html.match(/data-review-current>\d+<\/span>\s*\/\s*(\d+)/)?.[1]);
    if (!html.includes('id="atsiliepimai"') || !slides || slides !== total ||
        controls.length !== slides || controls.some((match, i) => Number(match[1]) !== i)) {
      issues.push('Homepage review section, controls and counter must match');
    }
  }

  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(match[1]); } catch (error) { issues.push(`${label}: invalid JSON-LD (${error.message})`); }
  }

  for (const match of html.matchAll(/(?:href|src|data-card-preview)="(\/[^"#?]*)/gi)) {
    const url = match[1];
    const target = url.endsWith('/') ? join(dist, url, 'index.html') : join(dist, url);
    try { await access(target); } catch { issues.push(`${label}: missing internal target ${url}`); }
  }
}

const tips = join(dist, 'naudingi-patarimai');
const listing = await readFile(join(tips, 'index.html'), 'utf8');
const filters = new Map([...listing.matchAll(/data-topic-filter="([^"]+)"[^>]*>([^<]+)<\/button>/g)].map(([, key, name]) => [key, name]));
const cards = [...listing.matchAll(/<article data-topic="([^"]+)"><span class="eyebrow">([^<]+)<\/span>[\s\S]*?href="(\/naudingi-patarimai\/[^"]+\/)"/g)];
for (const [topic, name] of filters) {
  if (topic !== 'visi' && !cards.some(card => card[1] === topic)) issues.push(`Empty topic: ${name}`);
}
for (const [, topic, name] of cards) {
  if (filters.get(topic) !== name) issues.push(`Invalid topic label: ${name}`);
}
for (const slug of await readdir(tips, { withFileTypes: true })) {
  if (!slug.isDirectory()) continue;
  const article = await readFile(join(tips, slug.name, 'index.html'), 'utf8');
  const matches = cards.filter(card => card[3] === `/naudingi-patarimai/${slug.name}/`);
  if (matches.length !== 1 || !article.includes(`<span class="eyebrow">${matches[0][2]}</span>`)) {
    issues.push(`${slug.name}: expected one card with a matching article topic`);
  }
}

if (issues.length) {
  console.error(issues.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Validated ${htmlFiles.length} HTML pages: structure, metadata, JSON-LD and internal targets passed.`);
}
