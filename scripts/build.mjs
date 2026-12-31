import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { renderPage } from './site-template.mjs';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'dist');
const serviceParent = { name: 'Paslaugos', route: '/paslaugos/' };
const marketingParent = { name: 'Marketingo paslaugos', route: '/marketingo-paslaugos/' };
const workParent = { name: 'Portfolio', route: '/darbai/' };
const knowledgeParent = { name: 'Naudingi patarimai', route: '/naudingi-patarimai/' };
const reviews = {
  agnesa: { author: 'Agnesa Seriogina', company: 'buklaukine.lt', quote: 'Augustė ne tik klausėsi, bet ir išgirdo. Suprato visus mano norus ir sukūrė nuostabų, elegantišką puslapį.' },
  vaida: { author: 'Vaida', company: 'gerasodontologas.lt', quote: 'Augustė įvertina visas aplinkybes, nepalieka sudėtingų klausimų be atsakymų ir įsijaučia į analizuojamo verslo scenarijus.' },
  packus: { author: 'Monika Laukytė', company: 'UAB Packus', quote: 'Augustė skyrė laiko suprasti mūsų poreikius ir tikslus, buvo labai atsakinga, atvira pastaboms ir greitai atliko būtinus pakeitimus.' },
  mytravis: { author: 'Kazimieras Daukšys', company: 'mytravis.com', quote: 'Darbas buvo atliktas geriau, nei tikėjomės, ir viršijo mūsų lūkesčius. Bendravimas buvo profesionalus ir draugiškas.' }
};
const pages = [
  { source: 'index.html', target: 'index.html', route: '/', label: 'Pradžia' },
  { source: 'apie.html', target: 'apie/index.html', route: '/apie/', label: 'Apie' },
  { source: 'kontaktai.html', target: 'kontaktai/index.html', route: '/kontaktai/', label: 'Kontaktai' },
  { source: 'paslaugos.html', target: 'paslaugos/index.html', route: '/paslaugos/', label: 'Paslaugos' },
  { source: 'svetainiu-kurimas.html', target: 'svetainiu-kurimas/index.html', route: '/svetainiu-kurimas/', label: 'Svetainių kūrimas', parent: serviceParent, proof: { ...reviews.agnesa, related: { href: '/darbai/vejos-robotai/', label: 'Susijęs projektas: Vejos Robotai' } } },
  { source: 'web-dizainas.html', target: 'web-dizainas/index.html', route: '/web-dizainas/', label: 'Web dizainas', parent: serviceParent, proof: { ...reviews.vaida, related: { href: '/darbai/geras-odontologas/', label: 'Susijęs projektas: Geras odontologas' } } },
  { source: 'seo-paslaugos.html', target: 'seo-paslaugos/index.html', route: '/seo-paslaugos/', label: 'SEO paslaugos', parent: serviceParent, proof: reviews.packus },
  { source: 'brandingo-kurimas.html', target: 'brandingo-kurimas/index.html', route: '/brandingo-kurimas/', label: 'Brandingo kūrimas', parent: serviceParent, proof: { ...reviews.packus, related: { href: '/darbai/vejos-robotai/', label: 'Susijęs projektas: TESORA identitetas' } } },
  { source: 'svetaines-auditas.html', target: 'svetaines-auditas/index.html', route: '/svetaines-auditas/', label: 'Svetainės auditas', parent: serviceParent, proof: { ...reviews.vaida, related: { href: '/darbai/geras-odontologas/', label: 'Susijęs projektas: Geras odontologas' } } },
  { source: 'verslo-procesu-automatizavimas.html', target: 'verslo-procesu-automatizavimas/index.html', route: '/verslo-procesu-automatizavimas/', label: 'Procesų automatizavimas', parent: serviceParent, proof: reviews.mytravis },
  { source: 'marketingo-paslaugos.html', target: 'marketingo-paslaugos/index.html', route: '/marketingo-paslaugos/', label: 'Marketingo paslaugos', proof: reviews.mytravis },
  { source: 'marketingo-strategija.html', target: 'marketingo-strategija/index.html', route: '/marketingo-strategija/', label: 'Marketingo strategija', parent: marketingParent, proof: reviews.packus },
  { source: 'google-ads.html', target: 'google-ads/index.html', route: '/google-ads/', label: 'Google Ads', parent: marketingParent, proof: reviews.mytravis },
  { source: 'meta-reklama.html', target: 'meta-reklama/index.html', route: '/meta-reklama/', label: 'Facebook ir Instagram reklama', parent: marketingParent, proof: reviews.mytravis },
  { source: 'reels-kurimas.html', target: 'reels-kurimas/index.html', route: '/reels-kurimas/', label: 'Reels kūrimas', parent: marketingParent, proof: reviews.mytravis },
  { source: 'lead-generation.html', target: 'lead-generation/index.html', route: '/lead-generation/', label: 'Lead generation', parent: marketingParent, proof: reviews.mytravis },
  { source: 'darbai.html', target: 'darbai/index.html', route: '/darbai/', label: 'Portfolio' },
  { source: 'super-tyro-la-plagne.html', target: 'darbai/super-tyro-la-plagne/index.html', route: '/darbai/super-tyro-la-plagne/', label: 'Super Tyro La Plagne', parent: workParent, shareImage: '/assets/projects/super-tyro-la-plagne/homepage-scroll-poster.webp' },
  { source: 'neta.html', target: 'darbai/neta/index.html', route: '/darbai/neta/', label: 'NETA', parent: workParent, shareImage: '/assets/projects/neta/homepage-scroll-poster.webp' },
  { source: 'numerus-finans.html', target: 'darbai/numerus-finans/index.html', route: '/darbai/numerus-finans/', label: 'Numerus Finans', parent: workParent, shareImage: '/assets/projects/numerus-finans/homepage-scroll-poster.webp' },
  { source: 'skaitmeninis-srautas.html', target: 'darbai/skaitmeninis-srautas/index.html', route: '/darbai/skaitmeninis-srautas/', label: 'Skaitmeninis srautas', parent: workParent, shareImage: '/assets/projects/skaitmeninis-srautas/homepage-scroll-poster.webp' },
  { source: 'seiniaus-klinika.html', target: 'darbai/seiniaus-klinika/index.html', route: '/darbai/seiniaus-klinika/', label: 'Šeiniaus klinika', parent: workParent, shareImage: '/assets/projects/seiniaus-klinika/homepage-scroll-poster.webp' },
  { source: 'samoninga-dovana.html', target: 'darbai/samoninga-dovana/index.html', route: '/darbai/samoninga-dovana/', label: 'Sąmoninga dovana', parent: workParent, shareImage: '/assets/projects/samoninga-dovana/homepage-scroll-poster.webp' },
  { source: 'laivai-trakuose.html', target: 'darbai/laivai-trakuose/index.html', route: '/darbai/laivai-trakuose/', label: 'Laivai Trakuose', parent: workParent, shareImage: '/assets/projects/laivai-trakuose/homepage-scroll-poster.webp' },
  { source: 'agne-runa.html', target: 'darbai/agne-runa/index.html', route: '/darbai/agne-runa/', label: 'Agnė Runa', parent: workParent, shareImage: '/assets/projects/agne-runa/homepage-scroll-poster.webp' },
  { source: 'pazvelk-giliau.html', target: 'darbai/pazvelk-giliau/index.html', route: '/darbai/pazvelk-giliau/', label: 'Pažvelk giliau', parent: workParent, shareImage: '/assets/projects/pazvelk-giliau/homepage-scroll-poster.webp' },
  { source: 'cellia.html', target: 'darbai/cellia/index.html', route: '/darbai/cellia/', label: 'Cellia', parent: workParent, shareImage: '/assets/projects/cellia/homepage-scroll-poster.webp' },
  { source: 'heritage-sight.html', target: 'darbai/heritage-sight/index.html', route: '/darbai/heritage-sight/', label: 'Heritage Sight', parent: workParent, shareImage: '/assets/projects/heritage-sight/homepage-scroll-poster.webp' },
  { source: 'apsvietimo-projektavimas.html', target: 'darbai/apsvietimo-projektavimas/index.html', route: '/darbai/apsvietimo-projektavimas/', label: 'Apšvietimo projektavimas', parent: workParent, shareImage: '/assets/projects/apsvietimo-projektavimas/homepage-scroll-poster.webp' },
  { source: 'pocomas.html', target: 'darbai/pocomas/index.html', route: '/darbai/pocomas/', label: 'Pocomás', parent: workParent, shareImage: '/assets/projects/pocomas/homepage-scroll-poster.webp' },
  { source: 'lavender-resort.html', target: 'darbai/lavender-resort/index.html', route: '/darbai/lavender-resort/', label: 'Lavender Resort', parent: workParent, shareImage: '/assets/projects/lavender-resort/homepage-scroll-poster.webp' },
  { source: 'swimltu.html', target: 'darbai/swimltu/index.html', route: '/darbai/swimltu/', label: 'SWIM LTU', parent: workParent, shareImage: '/assets/projects/swimltu/homepage-scroll-poster.webp' },
  { source: 'mateo-hipnoze.html', target: 'darbai/mateo-hipnoze/index.html', route: '/darbai/mateo-hipnoze/', label: 'Mateo hipnoterapija', parent: workParent, shareImage: '/assets/projects/mateo-hipnoze/homepage-scroll-poster.webp' },
  { source: 'sapnas.html', target: 'darbai/sapnas/index.html', route: '/darbai/sapnas/', label: 'Sapnas.eu', parent: workParent, shareImage: '/assets/projects/sapnas/homepage-scroll-poster.webp' },
  { source: 'moters-akademija.html', target: 'darbai/moters-akademija/index.html', route: '/darbai/moters-akademija/', label: 'Moters akademija', parent: workParent, shareImage: '/assets/projects/moters-akademija/homepage-scroll-poster.webp' },
  { source: '1111-resort-spa.html', target: 'darbai/1111-resort-spa/index.html', route: '/darbai/1111-resort-spa/', label: '11:11 Resort & SPA', parent: workParent, shareImage: '/assets/projects/1111-resort-spa/homepage-scroll-poster.webp' },
  { source: 'satavi.html', target: 'darbai/satavi/index.html', route: '/darbai/satavi/', label: 'Satavi', parent: workParent, shareImage: '/assets/projects/satavi/homepage.webp' },
  { source: 'ldc-jh.html', target: 'darbai/ldc-jh/index.html', route: '/darbai/ldc-jh/', label: 'Teisės ir demokratijos centras', parent: workParent, shareImage: '/assets/projects/ldc-jh/homepage.jpg' },
  { source: 'voverytes-butikelis.html', target: 'darbai/voverytes-butikelis/index.html', route: '/darbai/voverytes-butikelis/', label: 'Voverytės butikėlis', parent: workParent, shareImage: '/assets/projects/voverytes-butikelis/storefront.jpg' },
  { source: 'vikglow.html', target: 'darbai/vikglow/index.html', route: '/darbai/vikglow/', label: 'Vikglow', parent: workParent, shareImage: '/assets/projects/vikglow/storefront.jpg' },
  { source: 'kerut-homes.html', target: 'darbai/kerut-homes/index.html', route: '/darbai/kerut-homes/', label: 'Kerut Homes', parent: workParent, shareImage: '/assets/projects/kerut-homes/homepage-scroll-poster.webp' },
  { source: 'forest-oasis.html', target: 'darbai/forest-oasis/index.html', route: '/darbai/forest-oasis/', label: 'Forest Oasis', parent: workParent, shareImage: '/assets/projects/forest-oasis/website-desktop.webp' },
  { source: 'mytravis.html', target: 'darbai/mytravis/index.html', route: '/darbai/mytravis/', label: 'MyTravis', parent: workParent, shareImage: '/assets/projects/mytravis/homepage.webp' },
  { source: 'kalbu-judesiu.html', target: 'darbai/kalbu-judesiu/index.html', route: '/darbai/kalbu-judesiu/', label: 'Kalbu judesiu', parent: workParent, shareImage: '/assets/projects/kalbu-judesiu/website-desktop.webp' },
  { source: 'raskevicius.html', target: 'darbai/raskevicius/index.html', route: '/darbai/raskevicius/', label: 'Tomas Vytautas Raskevičius', parent: workParent, shareImage: '/assets/projects/raskevicius/desktop.webp' },
  { source: 'paltaja.html', target: 'darbai/paltaja/index.html', route: '/darbai/paltaja/', label: 'Paltaja', parent: workParent, shareImage: '/assets/projects/paltaja/website-desktop.webp' },
  { source: 'vejos-robotai.html', target: 'darbai/vejos-robotai/index.html', route: '/darbai/vejos-robotai/', label: 'Vejos Robotai', parent: workParent, shareImage: '/assets/projects/vejos-robotai/website-desktop.jpg' },
  { source: 'innohub-lithuania.html', target: 'darbai/innohub-lithuania/index.html', route: '/darbai/innohub-lithuania/', label: 'InnoHub Lithuania', parent: workParent, shareImage: '/assets/projects/innohub-lithuania/website-desktop.jpg' },
  { source: 'dainius-zalimas.html', target: 'darbai/dainius-zalimas/index.html', route: '/darbai/dainius-zalimas/', label: 'Dainius Žalimas', parent: workParent, shareImage: '/assets/projects/dainius-zalimas/website-desktop.jpg' },
  { source: 'fanu.html', target: 'darbai/fanu/index.html', route: '/darbai/fanu/', label: 'Fanų sporto projektai', parent: workParent, shareImage: '/assets/projects/fanu/brand-system.jpg' },
  { source: 'misko-paslaptis.html', target: 'darbai/misko-paslaptis/index.html', route: '/darbai/misko-paslaptis/', label: 'Miško paslaptis', parent: workParent, shareImage: '/assets/projects/misko-paslaptis/share.jpg' },
  { source: 'beauty13shop.html', target: 'darbai/beauty13shop/index.html', route: '/darbai/beauty13shop/', label: 'Beauty13shop', parent: workParent, shareImage: '/assets/projects/beauty13shop/share.jpg' },
  { source: 'skausmo-centras.html', target: 'darbai/skausmo-centras/index.html', route: '/darbai/skausmo-centras/', label: 'Skausmo centras', parent: workParent, shareImage: '/assets/projects/skausmo-centras/homepage-scroll-poster.webp' },
  { source: 'geras-odontologas.html', target: 'darbai/geras-odontologas/index.html', route: '/darbai/geras-odontologas/', label: 'Geras odontologas', parent: workParent, shareImage: '/assets/projects/geras-odontologas/clinic.jpg' },
  { source: 'luminary-well.html', target: 'darbai/luminary-well/index.html', route: '/darbai/luminary-well/', label: 'Luminary Well', parent: workParent, shareImage: '/assets/projects/luminary-well/website-desktop.jpg' },
  { source: 'naudingi-patarimai.html', target: 'naudingi-patarimai/index.html', route: '/naudingi-patarimai/', label: 'Naudingi patarimai' },
  { source: 'automatizavimas-mazam-verslui.html', target: 'naudingi-patarimai/automatizavimas-mazam-verslui/index.html', route: '/naudingi-patarimai/automatizavimas-mazam-verslui/', label: 'Automatizavimas mažam verslui', parent: knowledgeParent, article: { datePublished: '2026-10-27', dateModified: '2026-10-28' } },
  { source: 'svetaines-integracija-su-crm.html', target: 'naudingi-patarimai/svetaines-integracija-su-crm/index.html', route: '/naudingi-patarimai/svetaines-integracija-su-crm/', label: 'Svetainės ir CRM integracija', parent: knowledgeParent, article: { datePublished: '2026-10-27', dateModified: '2026-10-28' } },
  { source: 'verslo-procesu-automatizavimo-kaina.html', target: 'naudingi-patarimai/verslo-procesu-automatizavimo-kaina/index.html', route: '/naudingi-patarimai/verslo-procesu-automatizavimo-kaina/', label: 'Automatizavimo kaina ir atsiperkamumas', parent: knowledgeParent, article: { datePublished: '2026-10-27', dateModified: '2026-10-28' } },
  { source: 'kiek-kainuoja-svetaines-kurimas.html', target: 'naudingi-patarimai/kiek-kainuoja-svetaines-kurimas/index.html', route: '/naudingi-patarimai/kiek-kainuoja-svetaines-kurimas/', label: 'Kiek kainuoja svetainės kūrimas?', parent: knowledgeParent, article: { datePublished: '2026-09-25', dateModified: '2026-12-15' } },
  { source: 'wordpress-individualus-programavimas-ar-konstruktorius.html', target: 'naudingi-patarimai/wordpress-individualus-programavimas-ar-konstruktorius/index.html', route: '/naudingi-patarimai/wordpress-individualus-programavimas-ar-konstruktorius/', label: 'Svetainės platformos pasirinkimas', parent: knowledgeParent, article: { datePublished: '2026-09-25', dateModified: '2026-10-28' } },
  { source: 'kodel-svetaine-neatnesa-klientu.html', target: 'naudingi-patarimai/kodel-svetaine-neatnesa-klientu/index.html', route: '/naudingi-patarimai/kodel-svetaine-neatnesa-klientu/', label: 'Kodėl svetainė neatneša klientų?', parent: knowledgeParent, article: { datePublished: '2026-09-05', dateModified: '2026-10-28' }, toc: [{ heading: 'Ar problema tikrai svetainėje?', id: 'problema' }, { heading: '15 priežasčių, kurios stabdo užklausas', id: 'priezastys' }, { heading: 'Ką taisyti pirmiausia?', id: 'prioritetai' }, { heading: 'Mini patikra tavo svetainei', id: 'patikra' }] },
  { source: 'seo-pries-svetaines-dizaina.html', target: 'naudingi-patarimai/seo-pries-svetaines-dizaina/index.html', route: '/naudingi-patarimai/seo-pries-svetaines-dizaina/', label: 'SEO prieš svetainės dizainą', parent: knowledgeParent, article: { datePublished: '2026-09-05', dateModified: '2026-10-28' }, toc: [{ heading: 'Kas nutinka, kai SEO paliekamas pabaigai?', id: 'seo-pabaigoje' }, { heading: 'Teisinga darbų seka', id: 'darbu-seka' }, { heading: 'Kaip SEO ir dizainas padeda vienas kitam?', id: 'seo-ir-dizainas' }, { heading: 'Ką pasitikrinti prieš kuriant svetainės dizainą?' , id: 'seo-checklist' }] },
  { source: 'pirma-brandingas-ar-svetaine.html', target: 'naudingi-patarimai/pirma-brandingas-ar-svetaine/index.html', route: '/naudingi-patarimai/pirma-brandingas-ar-svetaine/', label: 'Pirma brandingas ar svetainė?', parent: knowledgeParent, article: { datePublished: '2026-09-05', dateModified: '2026-10-28' }, toc: [{ heading: 'Ką iš tiesų reiškia „brandingas“?', id: 'kas-yra-brandingas' }, { heading: 'Kada pirmiausia rinktis brandingą?', id: 'brandingas-pirmas' }, { heading: 'Kada galima pradėti nuo svetainės?', id: 'svetaine-pirma' }, { heading: 'Keturi dažniausi scenarijai', id: 'scenarijai' }] },
  { source: 'privatumo-politika.html', target: 'privatumo-politika/index.html', route: '/privatumo-politika/', label: 'Privatumo politika', description: 'Kaip empat.studio renka, naudoja ir saugo asmens duomenis, kai lankotės svetainėje arba pateikiate užklausą.' },
  { source: 'aciu.html', target: 'aciu/index.html', route: '/aciu/', label: 'Ačiū' }
];

// Use one preview per project everywhere its card appears. New projects can
// use the full recording until a compact version is available.
const previews = new Map();
for (const { route, parent } of pages) {
  if (parent !== workParent) continue;
  const folder = route.replace('/darbai/', '/assets/projects/');
  const compact = folder + 'card-preview.mp4';
  previews.set(route, existsSync(resolve(root, 'public' + compact)) ? compact : folder + 'homepage-scroll.mp4');
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const page of pages) {
  const destination = resolve(out, page.target);
  await mkdir(resolve(destination, '..'), { recursive: true });
  const source = await readFile(resolve(root, page.source), 'utf8');
  const html = renderPage(source, page).replace(
    /class="portfolio-card-link" href="([^"]+)"/g,
    (link, route) => `${link} data-card-preview="${previews.get(route)}"`
  );
  await writeFile(destination, html);
}
await cp(resolve(root, 'src'), resolve(out, 'src'), { recursive: true });
await cp(resolve(root, 'public'), out, { recursive: true });
console.log(`Built ${pages.length} pages into ${out}`);
