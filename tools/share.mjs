// How much of the first screen the picture keeps, and whether the buttons are still in view: node tools/share.mjs
import { launch } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4395';
const b = await launch(); const p = await b.newPage();
for (const [w, h] of [[375, 667], [390, 844], [646, 674], [820, 1180], [1024, 700], [1366, 650], [1440, 900], [1920, 950]]) {
  await p.setViewport({ width: w, height: h }); const out = [];
  for (const u of ['az', 'ru', 'en', 'az/products', 'ru/products/0-mese-cemen-bali', 'az/products/4-balin-mohuru-zabrus']) {
    await p.goto(`${BASE}/${u}`, { waitUntil: 'domcontentloaded' }); await p.evaluate(() => document.fonts.ready);
    out.push(await p.evaluate(() => { const f = document.querySelector('.hero__film').getBoundingClientRect(); const l = document.querySelector('.hero__pool').getBoundingClientRect(); const btn = [...document.querySelectorAll('.hero__go .btn')].map((e) => e.getBoundingClientRect().bottom); return `${Math.round((l.top - f.top) / (innerHeight - f.top) * 100)}%${btn.length && Math.max(...btn) > innerHeight ? '!' : ''}`; }));
  }
  console.log(`${w}x${h}`, out.join('  '));
}
await b.close();
