// When is a page first seen, and is its honey there?   node tools/late.mjs
// Every line starts in a fresh browser (nothing cached), then goes on to a second page as a visitor would.
import { launch } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4395';
for (const [a, z] of [['az', 'az/gallery'], ['az/gallery', 'az/blog'], ['az/products/1-dag-bali', 'az/products']]) {
  const b = await launch();
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
    await p.evaluateOnNewDocument(() => {
      const see = () => { for (const e of document.querySelectorAll('[data-hero], [data-band]')) if (e.classList.contains('is-ready') && !window.honey) window.honey = performance.now(); if (!window.honey) requestAnimationFrame(see); }; requestAnimationFrame(see);
    });
    for (const [i, u] of [a, z].entries()) {
      await p.goto(`${BASE}/${u}`, { waitUntil: 'load' }); await p.waitForFunction('window.honey', { timeout: 9000 }).catch(() => {});
      const r = await p.evaluate(() => ({ paint: performance.getEntriesByName('first-paint')[0]?.startTime, honey: window.honey }));
      console.log(i ? '  then ' : 'first ', u.padEnd(24), 'seen after', Math.round(r.paint), 'ms, running honey after', Math.round(r.honey), 'ms');
    }
  } finally { await b.close(); }
}
