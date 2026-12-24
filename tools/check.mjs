// Goes through the built site: node tools/check.mjs <widths,comma> <all|main|az|en|ru>   needs `npm run preview`
import { launch } from './browser.mjs';
const [ws = '375,1440', set = 'main'] = process.argv.slice(2);
const BASE = process.env.BASE || 'http://localhost:4395';
const map = await (await fetch(`${BASE}/sitemap.xml`)).text();
let urls = [...map.matchAll(/<loc>https:\/\/balbee\.az(.*?)<\/loc>/g)].map((m) => m[1]);
if (set === 'main') urls = urls.filter((u) => u.startsWith('/ru') && !/products\/[1-5]|honeyfood|honeyhistory/.test(u));
if (/^(az|en|ru)$/.test(set)) urls = urls.filter((u) => u.startsWith(`/${set}`));
const b = await launch(['--mute-audio']);
let bad = 0; const say = (...a) => { bad++; console.log(...a); };
try {
  const jobs = ws.split(',').map(Number).flatMap((w) => urls.map((u) => [w, u]));
  const work = async () => {
  const page = await b.newPage();
  let at = '';
  await page.setRequestInterception(true);
  page.on('request', (r) => (r.url().endsWith('.mp4') ? r.respond({ status: 200, contentType: 'video/mp4', body: '' }) : r.continue()));
  page.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && say(at, m.text()));
  page.on('pageerror', (e) => say(at, e.message));
  page.on('response', (r) => r.status() > 399 && say(at, r.status(), r.url()));
  let last = 0;
  for (let job; (job = jobs.shift());) {
      const [w, u] = job;
      if (w !== last) await page.setViewport({ width: w, height: w < 700 ? 760 : 900, isMobile: w < 800, hasTouch: w < 800 });
      last = w;
      at = `${w} ${u}`;
      await page.goto(BASE + u, { waitUntil: 'domcontentloaded' });
      const r = await page.evaluate(async () => {
        await document.fonts.ready;
        const W = document.documentElement.clientWidth; const out = [];
        for (const e of document.querySelectorAll('main *, .foot *, .head *')) {
          if (e.closest('.strip ul, .shelf__short, svg, dialog, .sr, .art, .foot__logo') || e.matches('video, canvas')) continue;
          const c = e.getBoundingClientRect();
          if (c.width && (c.right > W + 1 || c.left < -1) && getComputedStyle(e).visibility !== 'hidden') out.push(`${e.tagName}.${e.className} ${Math.round(c.left)}..${Math.round(c.right)}`);
        }
        const small = [...document.querySelectorAll('a, button')].filter((e) => { const c = e.getBoundingClientRect(); return c.width && !e.closest('dialog, .skip') && !e.classList.contains('skip') && (c.height < 24 || c.width < 24); }).map((e) => e.className || e.textContent.trim().slice(0, 20));
        const ids = document.querySelectorAll('h1').length;
        return { over: document.documentElement.scrollWidth - W, out: out.slice(0, 4), small: small.slice(0, 3), h1: ids };
      });
      if (r.over > 0 || r.out.length) say(at, 'overflow', r.over, r.out.join(' | '));
      if (r.small.length) say(at, 'small targets', r.small.join(' | '));
      if (r.h1 !== 1) say(at, 'h1 count', r.h1);
  }
  };
  await Promise.all([work(), work(), work()]);
  console.log(`${urls.length} pages at ${ws}: ${bad ? `${bad} findings` : 'clean'}`);
} finally { await b.close(); }
