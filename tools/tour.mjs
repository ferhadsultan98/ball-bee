// Several stills in one browser: node tools/tour.mjs "<WxH> <out> <path> <y|selector|full|menu> <wait ms> [calm] [nogl]" ...
import { launch, root } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4395';
const b = await launch();
try {
  // Three tabs work side by side in the one browser.
  const jobs = process.argv.slice(2);
  let turn = Promise.resolve();
  const work = async () => { for (let job; (job = jobs.shift());) await still(job); };
  const still = async (job) => {
    const [size, out, p, to = '0', wait = '1200', ...x] = job.split(/\s+/);
    const [width, height] = size.split('x').map(Number);
    const page = await b.newPage();
    await page.setViewport({ width, height, isMobile: width < 800, hasTouch: width < 800 });
    if (x.includes('calm')) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    page.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(out, m.type(), m.text()));
    page.on('pageerror', (e) => console.log(out, 'page:', e.message));
    page.on('response', (r) => r.status() > 399 && console.log(out, r.status(), r.url()));
    await page.goto(`${BASE}/${p}${x.includes('nogl') ? '?nogl' : ''}`, { waitUntil: 'load' });
    if (!x.includes('film')) await page.keyboard.press('Shift');
    if (to === 'full') { const h = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += height * 0.8) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await new Promise((k) => setTimeout(k, 90)); } await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); }
    else if (to === 'menu') { await new Promise((k) => setTimeout(k, 900)); await page.click('[data-menu-open]'); }
    else if (to !== '0') await page.evaluate((v) => { const y = Number.isNaN(+v) ? document.querySelector(v).getBoundingClientRect().top + scrollY - 80 : +v; scrollTo({ top: y, behavior: 'instant' }); }, to);
    await new Promise((k) => setTimeout(k, +wait));
    turn = turn.then(async () => { await page.bringToFront(); await new Promise((k) => setTimeout(k, x.includes('film') ? 100 : 1300)); await page.screenshot({ path: `${root}/tools/out/${out}.png`, fullPage: to === 'full' }); });
    await turn;
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) console.log(out, 'overflow', over);
    await page.close();
  };
  await Promise.all([work(), work(), work()]);
} finally { await b.close(); }
