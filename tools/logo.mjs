// Redraws the brand's own logo (tools/src-img/logo.png, 500 × 500) as vectors, part by part, so that it can move.
//   node tools/logo.mjs      needs the masks from tools/logo-masks.py
import potrace from 'potrace';
import { readdirSync, writeFileSync } from 'node:fs';

const dir = 'tools/out/logo';
const trace = (f, o) => new Promise((ok, no) => {
  const t = new potrace.Potrace({ turdSize: 40, optTolerance: 0.6, alphaMax: 1.1, ...o });
  t.loadImage(`${dir}/${f}`, (e) => (e ? no(e) : ok(t.getPathTag())));
});
const parts = {};
for (const f of readdirSync(dir).filter((n) => n.endsWith('.png')).sort()) {
  const tag = await trace(f, f.startsWith('badge') ? { optTolerance: 1.2, alphaMax: 1.334 } : {});
  const d = tag.match(/ d="([^"]+)"/)[1].trim();
  // Back from the enlarged picture to the logo's own 500 units.
  parts[f.slice(0, -4)] = d.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round((+n / 8) * 100) / 100)).replace(/\s+/g, ' ').replace(/, /g, ' ');
}
writeFileSync('src/data/logo.json', JSON.stringify(parts, null, 1));
for (const [k, v] of Object.entries(parts)) console.log(k, v.length);
