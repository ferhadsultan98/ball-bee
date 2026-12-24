// The language button: looks and behaviour. node tools/lang.mjs   needs `npm run preview`
import { launch, root } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4395';
const b = await launch(['--mute-audio']);
const wait = (n) => new Promise((k) => setTimeout(k, n));
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('page:', e.message));
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(`${BASE}/az/about`, { waitUntil: 'load' }); await wait(1500);
  const open = (s) => p.evaluate((q) => document.querySelector(q).open, s);
  await p.click('.head .lang summary'); await wait(600);
  await p.screenshot({ path: `${root}/tools/out/l1.png`, clip: { x: 0, y: 0, width: 960, height: 420 } });
  await p.mouse.click(900, 700); await wait(400); console.log('outside click closes:', !(await open('.head .lang')));
  await p.focus('.head .lang summary'); await p.keyboard.press('Enter'); await wait(400); console.log('Enter opens:', await open('.head .lang'));
  await p.keyboard.press('Escape'); await wait(400); console.log('Escape closes, focus back:', !(await open('.head .lang')), await p.evaluate(() => document.activeElement.matches('.head .lang summary')));
  await p.click('.head .lang summary'); await wait(400); await p.click('.head .lang summary'); await wait(400); console.log('second click closes:', !(await open('.head .lang')));
  await p.evaluate(() => scrollTo(0, 1e6)); await wait(900); // at the very end of a page the header still has it
  await p.click('.head .lang summary'); await wait(600);
  await p.screenshot({ path: `${root}/tools/out/l2.png`, clip: await p.evaluate(() => ({ x: 480, y: scrollY, width: 960, height: 420 })) });
  await p.click('.head .lang a[lang=ru]'); await wait(1200); console.log('Russian goes to:', new URL(p.url()).pathname);
  const m = await b.newPage(); m.on('pageerror', (e) => console.log('page:', e.message));
  await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await m.goto(`${BASE}/ru/products/1-dag-bali`, { waitUntil: 'load' }).catch(() => {}); await wait(500);
  await m.click('[data-menu-open]'); await wait(1100); await m.click('.menu .lang summary'); await wait(600);
  await m.screenshot({ path: `${root}/tools/out/l3.png` });
  await m.keyboard.press('Escape'); await wait(500);
  console.log('in the menu Escape closes only the list:', await m.evaluate(() => [document.querySelector('.menu .lang').open, document.querySelector('[data-menu]').open].join()));
  await m.click('.menu .lang summary'); await wait(500); await m.click('.menu .lang a[lang=en]'); await wait(1500); console.log('from the phone menu English goes to:', new URL(m.url()).pathname);
} finally { await b.close(); }
