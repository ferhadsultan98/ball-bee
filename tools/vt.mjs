// Does moving between two pages run its transition without an error?
import { launch } from './browser.mjs';
const b = await launch(['--mute-audio']);
const wait = (n) => new Promise((k) => setTimeout(k, n));
try {
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  p.on('pageerror', (e) => console.log('page:', e.message));
  await p.evaluateOnNewDocument(() => addEventListener('pagereveal', (e) => { window.vt = e.viewTransition ? 'yes' : 'no'; e.viewTransition?.ready.then(() => { window.vt = 'ran'; }, (x) => { window.vt = x.message; }); }));
  await p.goto('http://localhost:4396/az/about', { waitUntil: 'load' }); await wait(1500);
  for (const s of ['.head__nav a[href="/az/products"]', '.head__nav a[href="/az/contact"]', '.head .lang a[lang=en]']) {
    if (s.includes('lang=')) { await p.click('.head .lang summary'); await wait(400); }
    await p.click(s); await wait(1800);
    console.log(new URL(p.url()).pathname, 'transition:', await p.evaluate(() => window.vt));
  }
} finally { await b.close(); }
