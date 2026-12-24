// When does each photo of a page arrive, counted from the start of the page?   node tools/pics.mjs az/gallery
import { launch } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4396';
const b = await launch();
try {
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  p.on('requestfailed', (r) => console.log('failed', r.url().split('/').pop(), r.failure()?.errorText));
  for (const u of process.argv.slice(2)) {
    await p.goto(`${BASE}/${u}`, { waitUntil: 'load' });
    for (const wait of [300, 1500, 3000]) {
      await new Promise((k) => setTimeout(k, wait));
      const r = await p.evaluate(() => ({ now: Math.round(performance.now()), missing: [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.split('/').pop()), slow: performance.getEntriesByType('resource').filter((e) => e.duration > 400).map((e) => `${e.name.split('/').pop()} ${Math.round(e.startTime)}+${Math.round(e.duration)}`) }));
      console.log(u, r.now, 'ms, missing:', r.missing.join(' ') || 'none', '| slow:', r.slow.join(', ') || 'none');
    }
  }
} finally { await b.close(); }
