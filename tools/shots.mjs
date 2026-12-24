// Stills of the running site:  node tools/shots.mjs <WxH> <out> <path> [wait ms] [scroll y or selector] [extra: calm|nogl|full|open]
// Needs `npm run dev` or `npm run preview`; BASE=http://localhost:4396 changes the server.
import { launch, root } from './browser.mjs';
const [size, out, p, wait = '4000', to = '0', ...extra] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const BASE = process.env.BASE || 'http://localhost:4395';
const b = await launch(['--force-device-scale-factor=1']);
try {
  const page = await b.newPage();
  await page.setViewport({ width, height, isMobile: width < 700, hasTouch: width < 700 });
  if (extra.includes('calm')) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  page.on('console', (m) => ['error', 'warn', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(m.type(), m.text()));
  page.on('pageerror', (e) => console.log('page:', e.message));
  page.on('response', (r) => r.status() > 399 && console.log(r.status(), r.url()));
  await page.goto(`${BASE}/${p}${extra.includes('nogl') ? '?nogl' : ''}`, { waitUntil: 'load' });
  await new Promise((k) => setTimeout(k, +wait));
  if (to !== '0') {
    await page.evaluate((v) => { const y = Number.isNaN(+v) ? document.querySelector(v).getBoundingClientRect().top + scrollY : +v; scrollTo({ top: y, behavior: 'instant' }); }, to);
    await new Promise((k) => setTimeout(k, 1600));
  }
  if (extra.includes('open')) { await page.click('[data-menu-open]'); await new Promise((k) => setTimeout(k, 1300)); }
  await page.screenshot({ path: `${root}/tools/out/${out}.png`, fullPage: extra.includes('full') });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (over > 0) console.log('overflow', over);
} finally { await b.close(); }
