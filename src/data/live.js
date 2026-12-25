// The old site's backend, kept: products, blog and gallery live in Firebase, pictures in Cloudinary.
// The panel (/bee) writes there; the pages read it here and lay it over the texts in src/content.
import sanitizeHtml from 'sanitize-html';
import { LANGS, base, renew } from '../content/index.js';
import { DB } from './db.js';

// Our own photos by the name they have in Cloudinary: these the site keeps in its own files.
const G = ['dab0zcgbuucmqqp3tuuj', 'g8bpzrfxikafbdpq4nfx', 'ltyj0ahqhq3ivlrwmput', 'nyylzc5qnowactbzwtpl', 'fwp3xgf0rnllqskfgqly', 'w6qlxnt8q61bmnjzsexi', 'ssczbdj3ycpuq0o55msg', 'eoqkehporwsmnphtufhs', 'sxjy9geamyfutbfoivuz'];
// Stock pictures of the old gallery which the new site does not show.
const STOCK = ['cd139dlmxidmbifrhxsc', 'o5j4zzo9hgyvqpz274mn', 'l8baflp9s23cubqmmpzi', 'wsdtfl1jdnbxoktejqw2', 'b1o529pylinj47gnlc84'];
const KNOWN = { 'mese-cemen': 'n14bwnvydysziuepbgx7', dag: 'hfqbragq0nw2zwabbgau', tozcuq: 'kudrtbjkf06kfaxzmbph', petek: 'eauh1khv6rd6cm52bskp', zabrus: 'sznfat5qyz3hxegyhzyw', perqa: 'sv4sgcdmckaswarhxl6f', honey: 'paywznq0ui8eegatnoxh' };
const HONEY_ID = '1752910921828';

const id = (src) => String(src ?? '').split('/').pop().replace(/\.\w+$/, '');
const CLOUD = 'https://res.cloudinary.com/dbiltdpxh/image/upload/';
const ours = (src) => typeof src === 'string' && src.startsWith(CLOUD) && /^[\w:/.%-]+$/.test(src);
/** A picture from Cloudinary in the size asked for. */
export const sized = (src, how) => (ours(src) ? src.replace(CLOUD, `${CLOUD}${how},f_auto,q_auto/`) : src);
const word = (v, max = 4000) => (typeof v === 'string' ? v.replace(/[^\S\n]+\n/g, '\n').trim().slice(0, max) : '');
const rows = (v) => (v && typeof v === 'object' ? Object.entries(v).filter(([, x]) => x && typeof x === 'object') : []);
const pick = (o, l) => word(o?.[l]) || word(o?.az) || word(o?.en) || word(o?.ru);
const slug = (s) => s.toLowerCase().replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
const clean = (html) => sanitizeHtml(String(html ?? ''), {
  allowedTags: ['p', 'h2', 'h3', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'a', 'blockquote', 'br', 'img'], allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt'] }, allowedSchemes: ['https', 'mailto', 'tel'],
  transformTags: { a: (tag, at) => ({ tagName: 'a', attribs: { href: at.href ?? '', ...(/^https:/.test(at.href ?? '') && { target: '_blank', rel: 'noopener' }) } }), h1: 'h2', div: 'p' }, exclusiveFilter: (f) => f.tag === 'img' && !ours(f.attribs.src),
}).replace(/<p>(\s|&nbsp;|<br \/>)*<\/p>/g, '');

const UNIT = { az: ['kq', 'qram'], en: ['kg', 'g'], ru: ['кг', 'г'] };
export const weight = (l, g) => (g >= 1000 ? `${String(g / 1000).replace('.', l === 'en' ? '.' : ',')} ${UNIT[l][0]}` : `${g} ${UNIT[l][1]}`);
const grams = (s) => { const m = String(s ?? '').replace(',', '.').match(/([\d.]+)\s*(k)?/i); return m ? Math.round(Number(m[1]) * (m[2] ? 1000 : 1)) : 0; };

const productsOf = (data) => rows(data).map(([i, r]) => {
  const own = base.SHOP.find((p) => p.key === (r.key ?? base.SHOP[i]?.key));
  if (r.removed || !(own || word(r.name))) return null;
  const g = grams(r.description) || own?.grams || 0;
  const pic = ours(r.image) && id(r.image) !== KNOWN[own?.key] ? { src: sized(r.image, 'c_limit,w_1000'), og: sized(r.image, 'c_fill,w_1200,h_630'), w: Number(r.imageW) || 1000, h: Number(r.imageH) || 1000 } : undefined;
  return {
    ...(own ?? { key: `n${i}`, slug: `${i}-${slug(word(r.name)) || 'mehsul'}`, film: 'sieve', forest: false, icons: [] }),
    price: Number.parseFloat(String(r.price ?? '').replace(',', '.')) || own?.price || 0, grams: g, ...(pic && { pic }),
    texts: (l, was) => {
      const mine = r.site?.[l] ?? {};
      const size = own && g === own.grams ? was.size : weight(l, g);
      const swap = (s) => (own && size !== was.size ? s.replaceAll(was.size, size) : s);
      const name = word(mine.name, 90) || was?.name || pick({ az: r.site?.az?.name, en: r.site?.en?.name, ru: r.site?.ru?.name }, l) || word(r.name, 90);
      const short = word(mine.short, 300) || was?.short || word(r.site?.az?.short, 300);
      const about = word(mine.about) || (was ? '' : word(r.site?.az?.about) || word(r.details));
      const renamed = Boolean(was && word(mine.name) && word(mine.name) !== was.name);
      return { ...(was ?? {}), name, full: renamed ? undefined : was?.full, size, short, title: was && !renamed ? swap(was.title) : `${name}, ${size}`, description: was && !renamed ? swap(was.description) : `${name}, ${size}. ${short}`.slice(0, 160), about: about ? about.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean) : was?.about ?? [short] };
    },
  };
}).filter(Boolean);

const minutes = (html) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 180));
const postsOf = (data) => {
  const saved = Object.fromEntries(rows(data));
  const own = base.OWN.map((p) => {
    const r = saved[p.key === 'honey' ? HONEY_ID : p.key];
    if (r?.removed) return null;
    if (!r) return p;
    const pic = ours(r.image) && id(r.image) !== KNOWN[p.key] ? { pic: sized(r.image, 'c_limit,w_1600'), og: sized(r.image, 'c_fill,w_1200,h_630'), w: Number(r.imageW) || 1600, h: Number(r.imageH) || 1000 } : {};
    return { ...p, ...pic, ...(r.updated && { changed: r.updated }), texts: (l, was) => { const m = r.site?.[l] ?? {}; const html = was.body && m.html ? clean(m.html) : ''; return { ...was, ...(word(m.t) && { t: word(m.t, 160), title: word(m.t, 160) }), ...(word(m.excerpt) && { excerpt: word(m.excerpt, 400) }), ...(html && { html, min: minutes(html) }) }; } };
  }).filter(Boolean);
  const added = Object.entries(saved).filter(([k, r]) => k !== HONEY_ID && !base.OWN.some((p) => p.key === k) && !r.removed && pick(r.title, 'az') && ours(r.image)).map(([k, r]) => {
    const s = `${k}-${slug(word(r.title?.en) || pick(r.title, 'az')) || 'post'}`;
    return {
      key: k, date: /^\d{4}-\d\d-\d\d$/.test(r.date) ? r.date : base.OWN[0].date, ...(r.updated && { changed: r.updated }), pic: sized(r.image, 'c_limit,w_1600'), og: sized(r.image, 'c_fill,w_1200,h_630'), w: Number(r.imageW) || 1600, h: Number(r.imageH) || 1000, slug: Object.fromEntries(LANGS.map((l) => [l, s])),
      texts: (l) => { const html = clean(pick({ az: r.content?.az, en: r.content?.en, ru: r.content?.ru, [l]: r.content?.[l] }, l)); const text = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); return { t: pick(r.title, l), excerpt: pick(r.excerpt, l) || `${text.slice(0, 170)}…`, html, min: minutes(html), author: word(r.author, 80) || undefined }; },
    };
  });
  return [...own, ...added];
};

const galleryOf = (data) => {
  const list = rows(data).map(([, r]) => r); const shown = []; const words = {}; const more = [];
  for (const r of list) {
    if (r.removed || !ours(r.src) || STOCK.includes(id(r.src))) continue;
    const n = G.indexOf(id(r.src)) + 1;
    if (n) { shown.push(n); if (r.site) words[n] = Object.fromEntries(LANGS.map((l) => [l, word(r.site[l], 200)])); }
    else more.push({ src: sized(r.src, 'c_limit,w_1600'), w: Number(r.w) || 1600, h: Number(r.h) || 1200, words: Object.fromEntries(LANGS.map((l) => [l, pick(r.site ?? { az: r.title }, l)])) });
  }
  return { shown: [...new Set(shown)].sort(), words, more };
};

const read = async (path) => {
  try { const r = await fetch(`${DB}/${path}.json`, { signal: AbortSignal.timeout(4000) }); return r.ok ? await r.json() : null; } catch { return null; }
};
let seen = 0; let going = null; let whole = false;
/** Reads the backend at most every two seconds. If it does not answer, the pages keep what they had. */
export const live = async (now = false) => {
  if (!now && Date.now() - seen < 2000) return whole;
  going ??= (async () => {
    const [products, posts, gallery] = await Promise.all(['products', 'blogPosts', 'gallery'].map(read));
    whole = Boolean(products && posts && gallery);
    if (whole || !seen) {
      const days = rows(products).map(([, r]) => r.updated).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).sort();
      const list = productsOf(products);
      const texts = posts && postsOf(posts);
      renew({ products: list.length ? list : null, posts: texts?.length ? texts : null, gallery: gallery && galleryOf(gallery), updated: days.pop() });
    }
  })().catch((e) => { whole = false; console.error('Backend data not used:', e); }).finally(() => { seen = Date.now(); going = null; });
  await going; return whole;
};

/** Everything the panel shows, in the words the site uses now. */
export const forPanel = async () => {
  const [products, posts, gallery] = await Promise.all(['products', 'blogPosts', 'gallery'].map(read));
  if (!products || !gallery) return null;
  const words = Object.fromEntries(LANGS.map((l) => [l, base.text(l)]));
  const each = (f) => Object.fromEntries(LANGS.map((l) => [l, f(l)]));
  const three = (o) => ({ name: o.name ?? '', short: o.short ?? '', about: (o.about ?? []).join('\n\n') });
  const from = (p) => p.pic?.src ?? `/media/photo/${p.photo}.webp`;
  const saved = posts ?? {};
  return {
    products: rows(products).map(([i, r]) => { const p = productsOf({ [i]: r })[0]; if (!p) return null; const own = base.SHOP.some((x) => x.key === p.key); return { at: i, price: p.price, grams: p.grams, pic: from(p), whole: !p.pic && !['zabrus', 'perqa'].includes(p.key), words: each((l) => three(p.texts(l, words[l].items[p.key]))), was: own ? each((l) => three(words[l].items[p.key])) : null }; }).filter(Boolean),
    posts: postsOf(saved).map((p) => { const own = base.OWN.find((x) => x.key === p.key); const body = (t) => t.html ?? (t.body ? t.body.map((x) => `<p>${x}</p>`).join('') : ''); const now = (l) => (p.texts ? p.texts(l, words[l].blog.posts[p.key]) : words[l].blog.posts[p.key]); const as = (t) => ({ t: t.t, excerpt: t.excerpt, html: body(t) }); return { at: p.key === 'honey' ? HONEY_ID : p.key, date: p.date, pic: p.pic, author: now('az').author ?? '', fixed: Boolean(own && !words.az.blog.posts[p.key].body), words: each((l) => as(now(l))), was: own ? each((l) => as(words[l].blog.posts[p.key])) : null }; }).sort((a, b) => (a.date < b.date ? 1 : -1)),
    gallery: rows(gallery).filter(([, r]) => !r.removed && ours(r.src) && !STOCK.includes(id(r.src))).map(([i, r]) => { const n = G.indexOf(id(r.src)) + 1; return { at: i, pic: n ? `/media/photo/g${n}.webp` : sized(r.src, 'c_limit,w_900'), words: each((l) => word(r.site?.[l], 200) || (n ? words[l].gallery.alts[n - 1] : l === 'az' ? word(r.title, 200) : '')) }; }),
  };
};
