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
export const UPDATED = '2026-12-25';

// The same addresses as on the old site, so that links and search results keep working.
// film/still: what the product stands in front of; icons: one for each line of its "good" list.
// A price is written here only: the texts say {mese-cemen}, {dag} … and get it from this list.
export const PRODUCTS = [
  { key: 'mese-cemen', slug: '0-mese-cemen-bali', price: 35, grams: 1000, photo: 'jar-forest', forest: true, film: 'forest', icons: ['shield', 'cold', 'heart', 'moon', 'belly', 'smiley'] },
  { key: 'dag', slug: '1-dag-bali', price: 35, grams: 1000, photo: 'jar-mountain', forest: false, still: '/media/photo/bg-hills.webp', icons: ['shield', 'cold', 'brain', 'heart', 'belly', 'smiley'] },
  { key: 'tozcuq', slug: '2-cicek-tozu', price: 10, grams: 100, photo: 'pollen', forest: true, film: 'bee', icons: ['shield', 'energy', 'belly', 'skin', 'moon', 'smiley'] },
  { key: 'petek', slug: '3-petek-bali', price: 40, grams: 1000, photo: 'comb', forest: true, film: 'hive', icons: ['shield', 'cold', 'tooth', 'belly', 'energy', 'flower'] },
  { key: 'zabrus', slug: '4-balin-mohuru-zabrus', price: 10, grams: 250, photo: 'zabrus', forest: true, film: 'uncap', icons: ['shield', 'wind', 'tooth', 'belly', 'flower', 'energy'] },
  { key: 'perqa', slug: '5-perqa-ari-coreyi', price: 20, grams: 100, photo: 'perqa', forest: true, film: 'bees', icons: ['shield', 'brain', 'heart', 'change', 'bone', 'smiley', 'scales', 'moon'] },
];
export const TOPICS = ['healthbenefits', 'honeyhistory', 'naturehoney', 'honeyfood'];
export const FILM = { healthbenefits: 'gold', honeyhistory: 'forest', naturehoney: 'hive', honeyfood: 'plate' };

// Blog posts, the newest first. The texts are in the language files under blog.posts.<key>.
// The first post keeps its address from the old site; w/h: the size of its picture.
const first = '1752910921828-the-wonderful-world-of-honey-benefits-and-uses-of-natural-honey';
export const POSTS = [
  { key: 'real', date: '2026-12-25', pic: '/media/film/sieve-w.webp', w: 1280, h: 720, slug: { az: 'esl-bali-nece-tanimaq-olar', en: 'how-to-tell-real-honey', ru: 'kak-otlichit-nastoyashchiy-med' } },
  { key: 'trio', date: '2026-12-25', pic: '/media/photo/g1.webp', w: 1600, h: 1200, slug: { az: 'perqa-cicek-tozu-zabrus-ferqi', en: 'perga-bee-pollen-zabrus-difference', ru: 'perga-pyltsa-zabrus-raznitsa' } },
  { key: 'honey', date: '2025-07-19', changed: '2026-12-25', pic: '/media/photo/post.webp', w: 799, h: 533, slug: { az: first, en: first, ru: first } },
];

const price = Object.fromEntries(PRODUCTS.map((p) => [p.key, `${p.price} ₼`]));
const fill = (v) => (typeof v === 'string' ? v.replace(/\{([a-z-]+)\}/g, (m, k) => { if (!price[k]) throw new Error(`No price for ${m}`); return price[k]; })
  : Array.isArray(v) ? v.map(fill)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) : v);
export const copy = { az: fill(azText), en: fill(enText), ru: fill(ruText) };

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
  if (kind === 'product') return url(lang, 'products', PRODUCTS.find((p) => p.key === key).slug);
  if (kind === 'post') return url(lang, 'blog', POSTS.find((p) => p.key === key).slug[lang]);
  if (kind === 'learn') return url(lang, 'learn', ...(key ? [key] : []));
  if (['products', 'about', 'gallery', 'blog', 'contact'].includes(kind)) return url(lang, kind);
  throw new Error(`No page for ${ref}`);
};
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const rich = (lang, s) => safe(s).replace(LINK, (_, words, ref) => `<a href="${target(lang, ref)}">${words}</a>`);
export const plain = (s) => s.replace(LINK, '$1');
