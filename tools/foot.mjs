// The end of the footer at four widths.   node tools/foot.mjs
import { launch } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4395';
const b = await launch(['--mute-audio']);
try {
  const p = await b.newPage();
  for (const [w, h, u] of [[1440, 900, 'az/about'], [1024, 768, 'ru/about'], [390, 844, 'az/about'], [320, 640, 'ru/contact']]) {
    await p.setViewport({ width: w, height: h });
    await p.goto(`${BASE}/${u}`, { waitUntil: 'load' });
    await p.evaluate(() => scrollTo(0, 1e6)); await new Promise((k) => setTimeout(k, 1800));
    await p.evaluate(() => scrollTo(0, 1e6)); await new Promise((k) => setTimeout(k, 300));
    console.log(w, u, JSON.stringify(await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, languages: { footer: document.querySelectorAll('.foot .lang').length, header: document.querySelectorAll('header .lang, .menu .lang').length }, boxes: [...document.querySelectorAll('.foot__more > *')].map((e) => { const c = e.getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom].map(Math.round).join(' '); }) }))));
    await p.screenshot({ path: `tools/out/ft${w}.png` });
  }
} finally { await b.close(); }
