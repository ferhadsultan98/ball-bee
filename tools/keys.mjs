// Keyboard, calm and scroll checks against the built site (npm run preview).
import { launch } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4395';
const b = await launch(['--mute-audio']);
const wait = (n) => new Promise((k) => setTimeout(k, n));
try {
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(`${BASE}/az`, { waitUntil: 'load' }); await p.keyboard.press('Shift'); await wait(1500);
  const seen = [];
  for (let i = 0; i < 40; i++) {
    await p.keyboard.press('Tab');
    seen.push(await p.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { n: (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 26), ring: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, on: r.bottom > 0 && r.top < innerHeight && r.width > 0, hid: r.top < 70 && !e.closest('.head, .skip') && scrollY > 0 }; }));
  }
  console.log('tab order:', seen.map((s) => s.n + (s.ring ? '' : ' [NO RING]') + (s.on ? '' : ' [OFF SCREEN]') + (s.hid ? ' [UNDER HEADER]' : '')).join(' > '));
  // one wheel step must move the page by its own size, everywhere
  const h = await p.evaluate(() => { scrollTo(0, 0); return document.documentElement.scrollHeight - innerHeight; });
  await p.mouse.move(700, 500); let odd = 0; let y = 0;
  while (y < h - 700) { await p.mouse.wheel({ deltaY: 600 }); await wait(260); const n = await p.evaluate(() => scrollY); if (Math.abs(n - y - 600) > 2) { odd++; console.log('wheel 600 at', y, 'moved', n - y); } if (n === y) break; y = n; }
  console.log('wheel steps that moved a different distance:', odd);
  // menu
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await p.goto(`${BASE}/az/about`, { waitUntil: 'load' }); await wait(500);
  await p.focus('[data-menu-open]'); await p.keyboard.press('Enter'); await wait(900);
  const inside = []; for (let i = 0; i < 18; i++) { await p.keyboard.press('Tab'); inside.push(await p.evaluate(() => !!document.activeElement.closest('dialog, [data-menu]') || document.activeElement === document.body)); }
  await p.keyboard.press('Escape'); await wait(700);
  console.log('menu keeps focus:', inside.every(Boolean), '| Escape closes and returns focus:', await p.evaluate(() => document.activeElement.matches('[data-menu-open]')));
  // calm
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(`${BASE}/az`, { waitUntil: 'load' }); await wait(1500);
  console.log('calm: playing films', await p.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused).length), '| hidden text', await p.evaluate(() => [...document.querySelectorAll('h1, h2, p')].filter((e) => getComputedStyle(e).opacity < 0.9).length));
  // order links
  await p.goto(`${BASE}/ru/products`, { waitUntil: 'load' });
  console.log(await p.evaluate(() => [...document.querySelectorAll('.wares a[href*="wa.me"]')].slice(0, 2).map((a) => decodeURIComponent(a.href))));
} finally { await b.close(); }
