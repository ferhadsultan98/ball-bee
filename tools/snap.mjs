// Saves every page of the running site for tools/seo.mjs and tools/content.mjs.
// TRY=1 npx astro build && PORT=4398 node dist/server/entry.mjs, then node tools/snap.mjs
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const BASE = process.env.BASE || 'http://localhost:4398'; const out = 'tools/out/pages';
rmSync(out, { recursive: true, force: true });
const save = async (u, f) => { const r = await fetch(BASE + u); if (r.status !== 200) console.log(r.status, u); mkdirSync(dirname(out + f), { recursive: true }); const t = await r.text(); writeFileSync(out + f, t); return t; };
const map = await save('/sitemap.xml', '/sitemap.xml');
const urls = [...map.matchAll(/<loc>https:\/\/balbee\.az(.*?)<\/loc>/g)].map((m) => m[1]);
for (const u of urls) await save(u, `${u}.html`);
console.log(urls.length, 'pages');
