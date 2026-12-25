import azText from './az.js';
import enText from './en.js';
import ruText from './ru.js';

export const LANGS = ['az', 'en', 'ru'];

export const PHONE = '+994503007430';
export const PHONE_LABEL = '+994 50 300 74 30';
export const INSTAGRAM = 'https://www.instagram.com/balbee_ariciliq';
export const FACEBOOK = 'https://www.facebook.com/balbee2020';
export const MAP = 'https://maps.app.goo.gl/xrmHfxnG1wTuyCmz6';
export const wa = (text) => `https://wa.me/994503007430?text=${encodeURIComponent(text)}`;

// The day the prices and texts were last gone through. It stands on the products page, in the sitemap and in the
// structured data, so change it only together with a real change.
const DAY = '2026-12-25';
export let UPDATED = DAY;

// The same addresses as on the old site, so that links and search results keep working.
// film/still: what the product stands in front of; icons: one for each line of its "good" list.
// A price is written here only: the texts say {mese-cemen}, {dag} … and get it from this list.
const SHOP = [
  { key: 'mese-cemen', slug: '0-mese-cemen-bali', price: 35, grams: 1000, photo: 'jar-forest', forest: true, film: 'forest', icons: ['shield', 'cold', 'heart', 'moon', 'belly', 'smiley'] },
  { key: 'dag', slug: '1-dag-bali', price: 35, grams: 1000, photo: 'jar-mountain', forest: false, still: '/media/photo/bg-hills.webp', icons: ['shield', 'cold', 'brain', 'heart', 'belly', 'smiley'] },
  { key: 'tozcuq', slug: '2-cicek-tozu', price: 10, grams: 100, photo: 'pollen', forest: true, film: 'bee', icons: ['shield', 'energy', 'belly', 'skin', 'moon', 'smiley'] },
  { key: 'petek', slug: '3-petek-bali', price: 40, grams: 1000, photo: 'comb', forest: true, film: 'hive', icons: ['shield', 'cold', 'tooth', 'belly', 'energy', 'flower'] },
  { key: 'zabrus', slug: '4-balin-mohuru-zabrus', price: 10, grams: 250, photo: 'zabrus', forest: true, film: 'uncap', icons: ['shield', 'wind', 'tooth', 'belly', 'flower', 'energy'] },
  { key: 'perqa', slug: '5-perqa-ari-coreyi', price: 20, grams: 100, photo: 'perqa', forest: true, film: 'bees', icons: ['shield', 'brain', 'heart', 'change', 'bone', 'smiley', 'scales', 'moon'] },
];
/** What is on sale now: the list above with the changes made in the panel (/bee). */
export const PRODUCTS = [...SHOP];
export const TOPICS = ['healthbenefits', 'honeyhistory', 'naturehoney', 'honeyfood'];
export const FILM = { healthbenefits: 'gold', honeyhistory: 'forest', naturehoney: 'hive', honeyfood: 'plate' };

// Blog posts, the newest first. The texts are in the language files under blog.posts.<key>.
// The first post keeps its address from the old site; w/h: the size of its picture.
const first = '1752910921828-the-wonderful-world-of-honey-benefits-and-uses-of-natural-honey';
const OWN = [
  { key: 'real', date: '2026-12-25', pic: '/media/film/sieve-w.webp', w: 1280, h: 720, slug: { az: 'esl-bali-nece-tanimaq-olar', en: 'how-to-tell-real-honey', ru: 'kak-otlichit-nastoyashchiy-med' } },
  { key: 'trio', date: '2026-12-25', pic: '/media/photo/g1.webp', w: 1600, h: 1200, slug: { az: 'perqa-cicek-tozu-zabrus-ferqi', en: 'perga-bee-pollen-zabrus-difference', ru: 'perga-pyltsa-zabrus-raznitsa' } },
  { key: 'honey', date: '2025-07-19', changed: '2026-12-25', pic: '/media/photo/post.webp', w: 799, h: 533, slug: { az: first, en: first, ru: first } },
];

export const POSTS = [...OWN];
/** The gallery: which of our own photos g1…g9 are shown, and the photos added in the panel. */
export const GALLERY = { shown: [1, 2, 3, 4, 5, 6, 7, 8, 9], more: [] };

const RAW = { az: azText, en: enText, ru: ruText };
const pricesOf = (list) => ({ ...Object.fromEntries(SHOP.map((p) => [p.key, `${p.price} ₼`])), ...Object.fromEntries(list.map((p) => [p.key, `${p.price} ₼`])) });
const fill = (v, price) => (typeof v === 'string' ? v.replace(/\{([a-z-]+)\}/g, (m, k) => { if (!price[k]) throw new Error(`No price for ${m}`); return price[k]; })
  : Array.isArray(v) ? v.map((x) => fill(x, price))
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x, price)])) : v);
export const copy = Object.fromEntries(LANGS.map((l) => [l, fill(RAW[l], pricesOf(SHOP))]));

/** Puts what the panel saved over the texts of the site. rows: the result of data/live.js. */
export const renew = ({ products, posts, gallery, updated }) => {
  const list = products ? products.map(({ texts, ...p }) => p) : SHOP;
  const price = pricesOf(list);
  for (const l of LANGS) {
    const c = fill(RAW[l], price);
    for (const p of products ?? []) c.items[p.key] = p.texts(l, c.items[p.key]);
    for (const p of posts ?? []) if (p.texts) c.blog.posts[p.key] = p.texts(l, c.blog.posts[p.key]);
    for (const [n, words] of Object.entries(gallery?.words ?? {})) if (words[l]) c.gallery.alts[n - 1] = words[l];
    copy[l] = c;
  }
  PRODUCTS.splice(0, Infinity, ...list);
  POSTS.splice(0, Infinity, ...(posts ? posts.map(({ texts, ...p }) => p) : OWN).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)));
  GALLERY.shown = gallery?.shown ?? [1, 2, 3, 4, 5, 6, 7, 8, 9]; GALLERY.more = gallery?.more ?? [];
  UPDATED = updated && updated > DAY ? updated : DAY;
};
export const base = { SHOP, OWN, text: (l) => fill(RAW[l], pricesOf(SHOP)) };

/** Address of a page: url('az'), url('az', 'products'), url('az', 'products', slug). */
export const url = (lang, ...rest) => `/${[lang, ...rest].join('/')}`;
export const product = (lang, p) => ({ ...p, ...copy[lang].items[p.key] });
export const everywhere = (...rest) => Object.fromEntries(LANGS.map((l) => [l, url(l, ...rest)]));
/** A blog post has its own address in every language. */
export const postPath = (p) => Object.fromEntries(LANGS.map((l) => [l, url(l, 'blog', p.slug[l])]));
export const post = (lang, p) => ({ ...p, ...copy[lang].blog.posts[p.key], href: url(lang, 'blog', p.slug[lang]) });

/** A date in the page's language: 24 dekabr 2026. */
export const day = (lang, iso) => new Intl.DateTimeFormat({ az: 'az', en: 'en-GB', ru: 'ru' }[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)).replace(/ г\.$/, '');

// Links inside a text are written [words](product:dag), (post:trio), (learn:honeyfood) or (products).
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
const target = (lang, ref) => {
  const [kind, key] = ref.split(':');
  if (kind === 'product') { const p = PRODUCTS.find((x) => x.key === key); return p && url(lang, 'products', p.slug); }
  if (kind === 'post') { const p = POSTS.find((x) => x.key === key); return p && url(lang, 'blog', p.slug[lang]); }
  if (kind === 'learn') return url(lang, 'learn', ...(key ? [key] : []));
  if (['products', 'about', 'gallery', 'blog', 'contact'].includes(kind)) return url(lang, kind);
  throw new Error(`No page for ${ref}`);
};
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const rich = (lang, s) => safe(s).replace(LINK, (_, words, ref) => { const to = target(lang, ref); return to ? `<a href="${to}">${words}</a>` : words; });
export const plain = (s) => s.replace(LINK, '$1');
