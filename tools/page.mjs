// node tools/page.mjs <path> <WxH> <out.png>    one still of a page from the private server; needs window.ready
import { launch, serve, root } from './browser.mjs';
const [p, size, out, full] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const s = await serve(4977); const b = await launch();
try {
  const page = await b.newPage(); await page.setViewport({ width, height });
  page.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/GPU stall/.test(m.text()) && console.log(m.type(), m.text()));
  page.on('pageerror', (e) => console.log('page:', e.message));
  await page.goto(`http://localhost:4977/${p}`); await page.waitForFunction('window.ready', { timeout: 25000 });
  await page.screenshot({ path: `${root}/tools/out/${out}`, fullPage: !!full });
} finally { await b.close(); await s.close(); }
