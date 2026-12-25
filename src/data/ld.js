// What the site tells search engines and AI assistants. Only facts that stand on the pages themselves.
import { FACEBOOK, INSTAGRAM, MAP, PHONE, POSTS, PRODUCTS, TOPICS, UPDATED, copy, plain, post, product, url } from '../content/index.js';

export const SITE = 'https://balbee.az';
const at = (p) => (p.startsWith('https:') ? p : SITE + p);
const ORG_ID = `${SITE}/#organization`;
const SITE_ID = `${SITE}/#website`;
const me = { '@id': ORG_ID };

export const org = (lang) => {
  const all = PRODUCTS.map((p) => p.price);
  return {
    '@type': ['Organization', 'LocalBusiness'], '@id': ORG_ID, name: 'BalBee', legalName: 'BalBee Arıçılıq', alternateName: ['BalBee Arıçılıq', 'balbee.az'],
    description: copy[lang].about.description, url: SITE, logo: { '@type': 'ImageObject', url: at('/icon-512.png'), width: 512, height: 512 }, image: [at('/og/home.jpg'), at('/media/photo/g1.webp'), at('/media/photo/g2.webp')],
    telephone: PHONE, priceRange: `${Math.min(...all)}–${Math.max(...all)} ₼`, currenciesAccepted: 'AZN',
    address: { '@type': 'PostalAddress', streetAddress: 'Qarayazı meşəsi', addressLocality: 'Ağstafa', addressRegion: 'Ağstafa rayonu', addressCountry: 'AZ' },
    geo: { '@type': 'GeoCoordinates', latitude: 41.30925, longitude: 45.24091 }, hasMap: MAP, sameAs: [INSTAGRAM, FACEBOOK],
    knowsAbout: [...PRODUCTS.map((p) => product(lang, p).name), ...TOPICS.map((k) => copy[lang].learn[k].t)], knowsLanguage: ['az', 'en', 'ru'],
    contactPoint: { '@type': 'ContactPoint', telephone: PHONE, contactType: 'sales', availableLanguage: ['az', 'en', 'ru'] },
  };
};
export const website = (lang) => ({ '@type': 'WebSite', '@id': SITE_ID, url: SITE, name: 'BalBee', description: copy[lang].foot.line, inLanguage: ['az', 'en', 'ru'], publisher: me });

/** The page itself. type: AboutPage, ContactPage, CollectionPage …; trail: [[name, address], …] from the home page down. */
export const pageLd = ({ lang, type = 'WebPage', path, title, description, image, trail = [], about }) => [
  { '@type': type, '@id': `${at(path)}#page`, url: at(path), name: title, description, inLanguage: lang, isPartOf: { '@id': SITE_ID }, publisher: me, dateModified: UPDATED, primaryImageOfPage: { '@type': 'ImageObject', url: at(image) }, ...(about && { about }), ...(trail.length && { breadcrumb: { '@id': `${at(path)}#trail` } }) },
  ...(trail.length ? [{ '@type': 'BreadcrumbList', '@id': `${at(path)}#trail`, itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: at(p) })) }] : []),
];

export const productLd = (lang, item) => {
  const p = product(lang, item);
  const page = at(url(lang, 'products', p.slug));
  return {
    '@type': 'Product', '@id': `${page}#product`, name: p.full ?? p.name, description: p.about.join(' '), url: page, image: p.pic ? [p.pic.og, p.pic.src] : [at(`/og/${p.key}.jpg`), at(`/media/photo/${p.photo}.webp`)], category: copy[lang].nav.products, inLanguage: lang,
    brand: { '@type': 'Brand', name: 'BalBee' }, manufacturer: me, countryOfOrigin: { '@type': 'Country', name: 'AZ' }, weight: { '@type': 'QuantitativeValue', value: p.grams, unitCode: 'GRM' },
    additionalProperty: [...(p.inside ?? []), ...(p.from ? [[copy[lang].products.from, p.from.join(', ')]] : [])].map(([name, value]) => ({ '@type': 'PropertyValue', name, value })),
    offers: { '@type': 'Offer', price: String(p.price), priceCurrency: 'AZN', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', url: page, seller: me },
  };
};
export const shelfLd = (lang) => ({ '@type': 'ItemList', name: copy[lang].products.h1, numberOfItems: PRODUCTS.length, itemListElement: PRODUCTS.map((x, i) => { const p = product(lang, x); return { '@type': 'ListItem', position: i + 1, name: p.full ?? p.name, url: at(url(lang, 'products', p.slug)) }; }) });

// What a text is about, said in a way that machines cannot mistake.
const wiki = (name, page) => ({ '@type': 'Thing', name, sameAs: `https://en.wikipedia.org/wiki/${page}` });
const ABOUT = { real: [wiki('Honey', 'Honey')], trio: [wiki('Bee pollen', 'Bee_pollen'), wiki('Beeswax', 'Beeswax')], honey: [wiki('Honey', 'Honey')], topic: [wiki('Honey', 'Honey')] };

export const postLd = (lang, item) => {
  const p = post(lang, item);
  const text = p.html ? [p.html.replace(/<\/(p|h2|h3|li|blockquote)>/g, '\n').replace(/<[^>]+>/g, '').trim()] : p.body ?? [p.lead, ...p.parts.flatMap((x) => [x.h, ...(x.p ?? []), ...(x.list ?? [])])];
  return {
    '@type': 'BlogPosting', '@id': `${at(p.href)}#post`, headline: p.t, description: p.excerpt, inLanguage: lang, image: [at(p.og ?? `/og/${p.key}.jpg`), at(p.pic)], datePublished: p.date, dateModified: p.changed ?? p.date,
    author: p.author ? { '@type': 'Person', name: p.author, worksFor: me } : { ...me, '@type': 'Organization', name: 'BalBee', url: at(url(lang, 'about')) }, publisher: me, mainEntityOfPage: { '@id': `${at(p.href)}#page` }, ...(ABOUT[p.key] && { about: ABOUT[p.key] }),
    ...(p.sources && { citation: p.sources.map(([name, u]) => ({ '@type': 'CreativeWork', name, url: u })) }), articleBody: text.map(plain).join('\n\n'),
  };
};
export const blogLd = (lang) => ({ '@type': 'Blog', name: copy[lang].blog.title, inLanguage: lang, publisher: me, blogPost: POSTS.map((x) => { const p = post(lang, x); return { '@type': 'BlogPosting', headline: p.t, url: at(p.href), datePublished: p.date }; }) });
export const topicLd = (lang, key) => {
  const b = copy[lang].learn[key];
  const page = at(url(lang, 'learn', key));
  return { '@type': 'Article', '@id': `${page}#text`, headline: b.t, description: b.description, inLanguage: lang, image: at(`/og/${key}.jpg`), dateModified: UPDATED, author: { ...me, '@type': 'Organization', name: 'BalBee', url: at(url(lang, 'about')) }, publisher: me, mainEntityOfPage: { '@id': `${page}#page` }, about: ABOUT.topic, articleBody: [b.lead, ...b.points].join('\n\n') };
};
/** The same questions and answers that stand on the page. */
export const faqLd = (path, faq) => ({ '@type': 'FAQPage', '@id': `${at(path)}#faq`, mainEntity: faq.list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
export const albumLd = (lang, photos) => ({ '@type': 'ImageGallery', name: copy[lang].gallery.h1, inLanguage: lang, image: photos.map(([src, caption]) => ({ '@type': 'ImageObject', contentUrl: at(src), caption, creator: me })) });
