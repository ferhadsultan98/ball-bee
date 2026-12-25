// Everything a search engine reads, checked in the built site: node tools/snap.mjs, then node tools/seo.mjs
import { existsSync, readFileSync } from 'node:fs';
const SITE = 'https://balbee.az';
const map = readFileSync('tools/out/pages/sitemap.xml', 'utf8');
const urls = [...map.matchAll(/<loc>https:\/\/balbee\.az(.*?)<\/loc>/g)].map((m) => m[1]);
const file = (u) => `tools/out/pages${u}.html`;
const un = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
const text = (h) => un(h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([.,?!»”:])/g, '$1');
let bad = 0; const say = (...a) => { bad++; console.log(...a); };
const seen = { title: new Map(), description: new Map() }; const types = {}; const into = {}; let asked = 0;
for (const u of urls) {
  if (!existsSync(file(u))) { say('in the sitemap, not built:', u); continue; }
  const h = readFileSync(file(u), 'utf8'); const lang = u.split('/')[1];
  const one = (re) => un(h.match(re)?.[1] ?? '');
  const title = one(/<title>([\s\S]*?)<\/title>/); const description = one(/<meta name="description" content="([^"]*)"/);
  if (title.length < 25 || title.length > 62) say(u, 'title length', title.length, title);
  if (description.length < 80 || description.length > 165) say(u, 'description length', description.length);
  for (const [k, v] of [['title', title], ['description', description]]) { if (seen[k].has(v)) say(u, `same ${k} as`, seen[k].get(v)); seen[k].set(v, u); }
  if (one(/<html lang="([^"]+)"/) !== lang) say(u, 'html lang');
  if (one(/<link rel="canonical" href="([^"]+)"/) !== SITE + u) say(u, 'canonical');
  const alt = Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  if (alt[lang] !== SITE + u || Object.keys(alt).length !== 4) say(u, 'hreflang');
  for (const a of Object.values(alt)) { const o = a.replace(SITE, ''); if (!existsSync(file(o)) || !readFileSync(file(o), 'utf8').includes(`hreflang="${lang}" href="${SITE + u}"`)) say(u, 'hreflang without an answer from', o); }
  const og = one(/<meta property="og:image" content="([^"]+)"/).replace(SITE, ''); if (!existsSync(`dist/client${og}`)) say(u, 'share picture missing', og);
  if ((h.match(/<h1/g) || []).length !== 1) say(u, 'h1 count');
  const heads = [...h.slice(h.indexOf('<main')).matchAll(/<h([1-6])/g)].map((m) => +m[1]);
  heads.forEach((n, i) => { if (i && n > heads[i - 1] + 1) say(u, `heading jumps from h${heads[i - 1]} to h${n}`); });
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/ alt(=|\s|>)/.test(m[0])) say(u, 'picture without alt', m[0].slice(0, 90));
  const body = text(h.slice(h.indexOf('<main'), h.indexOf('</main>')));
  for (const m of h.matchAll(/href="(\/[^"#]*)"/g)) { const p = m[1]; if (/^\/(fonts|media|og|_astro)|\.\w+$/.test(p)) { if (!existsSync(`dist/client${p}`)) say(u, 'file missing', p); } else { if (!existsSync(file(p))) say(u, 'dead link', p); if (p !== u) (into[p] ??= new Set()).add(u); } }
  const graph = JSON.parse(one(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) && h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const ids = new Set(graph.map((n) => n['@id']).filter(Boolean));
  for (const n of graph) { for (const t of [n['@type']].flat()) types[t] = (types[t] || 0) + 1; if (/undefined|null/.test(JSON.stringify(n))) say(u, 'empty value in', n['@type']); }
  const refs = (o) => Array.isArray(o) ? o.flatMap(refs) : o && typeof o === 'object' ? (Object.keys(o).length === 1 && o['@id'] ? [o['@id']] : Object.values(o).flatMap(refs)) : [];
  for (const r of refs(graph)) if (!ids.has(r)) say(u, 'points to nothing:', r);
  for (const f of graph.filter((n) => n['@type'] === 'FAQPage')) for (const q of f.mainEntity) { asked++; const flat = (s) => s.replace(/\s+/g, ' ').replace(/ ([.,?!»”:])/g, '$1'); if (!body.includes(flat(q.name)) || !body.includes(flat(q.acceptedAnswer.text))) say(u, 'answer not on the page:', q.name); }
  if (/09:00|18:00|openingHours/.test(h)) say(u, 'opening hours');
}
for (const u of urls) { const n = into[u]?.size ?? 0; if (n < 3) say(u, 'few links lead here:', n); }
console.log(`${urls.length} pages, ${asked} questions, structured data:`, Object.entries(types).map(([k, v]) => `${k} ${v}`).join(', '));
console.log(bad ? `${bad} findings` : 'clean');
