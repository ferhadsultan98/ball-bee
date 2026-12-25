// Which texts, pictures and films of the content are on no page any more: node tools/content.mjs   (after tools/snap.mjs)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { copy, plain as words } from '../src/content/index.js';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? walk(p) : [p]; });
const plain = (s) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const strings = (o, at = '') => typeof o === 'string' ? [[at, o]] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => strings(v, at ? `${at}.${k}` : k)) : [];
for (const l of ['az', 'en', 'ru']) {
  const raw = walk('tools/out/pages').filter((f) => f.startsWith(`tools/out/pages/${l}`) && f.endsWith('.html')).concat('dist/client/404.html').map((f) => readFileSync(f, 'utf8')).join(' ');
  const tight = (s) => s.replace(/\s+/g, ''); const text = tight(plain(raw)); const tags = raw.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const gone = strings(copy[l]).filter(([, s]) => !text.includes(tight(words(s))) && !tags.includes(s));
  console.log(`${l}: ${strings(copy[l]).length} texts, on no page: ${gone.map(([k, s]) => `${k} = ${s.slice(0, 60)}`).join(' | ') || 'none'}`);
}
const all = [...walk('tools/out/pages'), ...walk('dist')].filter((f) => /\.(html|css|m?js)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join(' ');
console.log('pictures on no page:', readdirSync('public/media/photo').filter((f) => !all.includes(f)).join(', ') || 'none');
console.log('films on no page:', [...new Set(readdirSync('public/media/film').filter((f) => f.endsWith('.mp4')).map((f) => f.split('-')[0]))].filter((f) => !all.includes(`data-film="${f}"`)).join(', ') || 'none');
for (const p of ['index', 'products', 'about', 'gallery', 'blog', 'contact', 'learn']) {
  const f = p === 'index' ? 'tools/out/pages/az.html' : `tools/out/pages/az/${p}.html`; let h = ''; try { h = readFileSync(f, 'utf8'); } catch { continue; }
  const m = h.slice(h.indexOf('<main'), h.indexOf('</main>'));
  console.log(`${p}: ${(m.match(/<section/g) || []).length} sections, ${(m.match(/<img/g) || []).length} pictures, ${(m.match(/data-film/g) || []).length} films, ${plain(m).split(' ').length} words`);
}
