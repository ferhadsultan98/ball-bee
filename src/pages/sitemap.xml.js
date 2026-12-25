import { GALLERY, LANGS, POSTS, PRODUCTS, TOPICS, UPDATED, everywhere, postPath } from '../content/index.js';
const at = (p) => (p.startsWith('https:') ? p : `https://balbee.az${p}`);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Each entry: the page in every language, the day it last changed, and its own pictures.
const pages = () => [
  ...[[], ['products'], ['about'], ['learn'], ...TOPICS.map((k) => ['learn', k]), ['blog'], ['contact']].map((p) => [everywhere(...p), UPDATED, () => []]),
  [everywhere('gallery'), UPDATED, () => [...GALLERY.shown.map((n) => `/media/photo/g${n}.webp`), ...GALLERY.more.map((x) => x.src)]],
  ...PRODUCTS.map((p) => [everywhere('products', p.slug), UPDATED, () => [p.pic?.src ?? `/media/photo/${p.photo}.webp`]]),
  ...POSTS.map((p) => [postPath(p), p.changed ?? p.date, () => [p.pic]]),
];
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages().flatMap(([p, day, pics]) => LANGS.map((l) => `<url><loc>${at(p[l])}</loc><lastmod>${day}</lastmod>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${at(p[x])}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${at(p.az)}"/>${pics(l).map((s) => `<image:image><image:loc>${esc(at(s))}</image:loc></image:image>`).join('')}</url>`)).join('\n')}
</urlset>`, { headers: { 'content-type': 'application/xml' } });
