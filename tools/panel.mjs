// Uses the panel like its owner, against stand-ins for the database: node tools/panel.mjs <products|rest> [folder for pictures]
import { launch } from './browser.mjs';
import { writeFileSync } from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:4398'; const DB = process.env.DB || 'http://localhost:4397'; const [part, out] = process.argv.slice(2);
const b = await launch(['--mute-audio']); let bad = 0;
const ok = (what, v) => { console.log(v ? 'ok ' : 'BAD', what); if (!v) bad++; };
const text = async (u) => (await fetch(BASE + u)).text(); const nap = (ms) => new Promise((r) => setTimeout(r, ms));
writeFileSync('tools/out/t.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
try {
  await fetch(`${DB}/_reset`);
  // A private window: Chrome's own save-password window would swallow the clicks.
  const p = await (await b.createBrowserContext()).newPage(); await p.setViewport({ width: 1440, height: 900 });
  p.on('pageerror', (e) => ok(`script: ${e.message}`, false)); p.on('console', (m) => m.type() === 'error' && !/favicon|status of 400/.test(m.text()) && ok(`console: ${m.text()}`, false));
  const shot = (n) => out && p.screenshot({ path: `${out}/${n}.png` });
  const set = (sel, v) => p.$eval(sel, (e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const hit = (sel) => p.$eval(sel, (e) => e.click()); const toast = async (w) => { await p.waitForFunction((x) => document.querySelector('.toast.is-on')?.textContent.includes(x), { timeout: 9000 }, w); await nap(700); };
  await p.goto(`${BASE}/bee`); await p.waitForSelector('[data-gate]'); ok('without signing in, /bee leads to /login', p.url().endsWith('/login')); await shot('login');
  await set('[name=email]', 'sinaq@example.com'); await set('[name=pass]', 'x'); await hit('[type=submit]'); await p.waitForFunction(() => document.querySelector('[data-no]').textContent); ok('a wrong password is refused', p.url().endsWith('/login'));
  await set('[name=pass]', 'sinaq'); await hit('[type=submit]'); await p.waitForSelector('.goods li'); ok('six products', (await p.$$('.goods li')).length === 6); await nap(600); await shot('products');
  let t;
  if (part === 'products') {
  // price
  await set('[data-cost="0"] input', '37,5'); await nap(200); await shot('price'); await hit('[data-cost="0"] button'); await toast('37.5'); ok('new price on the site', (await text('/az/products/0-mese-cemen-bali')).includes('37.5 ₼') && (await text('/ru')).includes('37.5 ₼') && (await text('/az/products/0-mese-cemen-bali')).includes('"price":"37.50"') | (await text('/az/products/0-mese-cemen-bali')).includes('37.5'));
  await hit('.toast button'); await toast('Geri'); ok('undo', (await text('/az/products/0-mese-cemen-bali')).includes('35 ₼'));
  // words of a product
  await hit('.goods .btn[data-open="1"]'); await nap(700); await shot('product'); await set('[name=short-en]', 'Test <b>short</b>'); await set('[name=grams]', '500'); await hit('.sheet [type=submit]'); await toast('Yadda'); t = await text('/en/products/1-dag-bali');
  ok('changed text and weight, escaped', t.includes('Test &lt;b&gt;short') && t.includes('500 g') && !t.includes('Test <b>')); ok('untouched text stays', (await text('/az/products/1-dag-bali')).includes('Cökə'));
  await hit('.goods .btn[data-open="1"]'); await nap(600); await set('[name=short-en]', ''); await set('[name=grams]', '1000'); await hit('.sheet [type=submit]'); await toast('Yadda'); ok('an emptied field gives the old text back', (await text('/en/products/1-dag-bali')).includes('Linden'));
  // new product
  await hit('[data-add]'); await nap(500); await hit('.sheet [type=submit]'); await nap(200); ok('asks for what is missing', (await p.$eval('.sheet__no', (e) => e.textContent)).length > 5);
  await set('[name=name-az]', 'Akasiya balı'); await set('[name=short-az]', 'Açıq rəngli bal.'); await set('[name=about-az]', 'Birinci abzas.\n\nİkinci abzas.'); await set('[name=price]', '45'); await set('[name=grams]', '250'); await (await p.$('[data-file]')).uploadFile('tools/out/t.png'); await p.waitForSelector('.pic__box img'); await shot('new-product'); await hit('.sheet [type=submit]'); await toast('Yadda');
  t = await text('/az/products'); const slug = t.match(/\/az\/products\/(\d+-akasiya-bali)/)?.[1]; ok('new product in the list', !!slug); const page = await fetch(`${BASE}/az/products/${slug}`); t = await page.text(); ok('its own page', page.status === 200 && t.includes('İkinci abzas') && t.includes('250 qram') && !t.includes('undefined')); ok('in the sitemap', (await text('/sitemap.xml')).includes(slug)); ok('ru page', (await fetch(`${BASE}/ru/products/${slug}`)).status === 200); ok('home', (await text('/az')).includes(slug));
  if (out) { const q = await b.newPage(); await q.setViewport({ width: 1440, height: 900 }); await q.goto(`${BASE}/az/products/${slug}`); await nap(1500); await q.screenshot({ path: `${out}/site-new-product.png`, fullPage: true }); await q.goto(`${BASE}/az/products`); await nap(1000); await q.screenshot({ path: `${out}/site-products.png` }); await q.close(); }
  await hit('.goods .btn[data-open="6"]'); await nap(500); await hit('[data-drop]'); await nap(400); await shot('delete'); await hit('[data-yes]'); await toast('Silindi'); ok('deleted', !(await text('/az/products')).includes(slug));
  // a product the site's own sections speak of
  await hit('.goods .btn[data-open="1"]'); await nap(500); await hit('[data-drop]'); await nap(200); await hit('[data-yes]'); await toast('Silindi'); for (const u of ['/az', '/az/products', '/az/blog', '/az/contact', '/az/learn', '/az/about', '/az/products/0-mese-cemen-bali', '/sitemap.xml', '/llms.txt', '/az/learn/healthbenefits', '/az/gallery']) { const r = await fetch(BASE + u); const x = await r.text(); if (r.status !== 200 || x.includes('undefined') || x.includes('1-dag-bali')) ok(`without mountain honey: ${u} ${r.status}`, false); } ok('gone page', (await fetch(`${BASE}/az/products/1-dag-bali`)).status === 404); await hit('.toast button'); await toast('Geri'); ok('back again', (await fetch(`${BASE}/az/products/1-dag-bali`)).status === 200);
  } else {
  // gallery
  await p.goto(`${BASE}/bee#gallery`); await p.waitForSelector('.shots li'); await nap(900); ok('nine photos', (await p.$$('.shots li')).length === 9); await shot('gallery');
  await hit('[data-add]'); await nap(400); await set('[name=t-az]', 'Sınaq şəkli'); await (await p.$('[data-file]')).uploadFile('tools/out/t.png'); await p.waitForSelector('.pic__box img'); await hit('.sheet [type=submit]'); await toast('Yadda'); 
  // blog
  await p.goto(`${BASE}/bee?b#blog`); await p.waitForSelector('.leaves li'); await nap(700); ok('three posts', (await p.$$('.leaves li')).length === 3); await shot('blog');
  await hit('[data-add]'); await nap(1100); await set('[name=t-az]', 'Sınaq yazısı'); await set('[name=e-az]', 'Qısa.'); await p.$eval('.sheet__body', (e) => e.scrollTo(0, 9999)); await nap(200); await p.click('[data-html=az]'); await p.keyboard.type('Baslıq'); await p.click('[data-page=az] [data-arg=h2]'); await p.keyboard.press('Enter'); await p.click('[data-page=az] [data-do=insertUnorderedList]'); await p.keyboard.type('bir'); await p.$eval('[data-html=az]', (e) => { e.innerHTML += '<p>Mətn <img src="/favicon.svg" onerror=alert(1)><script>1</script><a href="javascript:1">x</a></p>'; }); await (await p.$('[data-file]')).uploadFile('tools/out/t.png'); await p.waitForSelector('.pic__box img'); await nap(300); await shot('post'); await hit('.sheet [type=submit]'); await toast('Yadda');
  t = await text('/az/blog'); const s2 = t.match(/\/az\/blog\/(\d+-sinaq-yazisi)/)?.[1]; ok('new post in the list', !!s2); t = await text(`/az/blog/${s2}`); const art = t.slice(t.indexOf('read--own'), t.indexOf('</article>')); ok('its page: heading, list, no scripts', /<h2>/.test(art) && /<li>/.test(art) && !/onerror|javascript:|<script/.test(art)); if (!/<h2>/.test(art)) console.log(art.slice(0, 400)); ok('structured data holds', t.match(/ld\+json">([\s\S]*?)<\/script>/) && JSON.parse(t.match(/ld\+json">([\s\S]*?)<\/script>/)[1]));
  await hit('[data-open="1"]'); await nap(500); await set('[name=t-ru]', 'Новый заголовок'); await hit('.sheet [type=submit]'); await toast('Yadda'); ok('own post: title changed, the rest stays', (await text('/ru/blog')).includes('Новый заголовок'));
  await hit('[data-open="0"]'); await nap(500); await set('[name=e-az]', 'dəyişdi'); await hit('[data-close]'); await nap(400); ok('asks before throwing changes away', await p.$eval('.sheet__ask', (e) => !e.hidden)); await hit('[data-leave]');
  // visits
  await p.goto(`${BASE}/bee#visitors`); await p.waitForSelector('.guests__list li'); ok('ten visits on a page', (await p.$$('.guests__list li')).length === 10); await nap(400); await shot('visitors'); await set('[type=search]', 'gəncə'); await set('[type=search]', 'ganja'); ok('search', (await p.$eval('.guests__list', (e) => e.textContent)).includes('Ganja'));
  // phone
  if (out) { await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); for (const n of ['products', 'gallery', 'blog', 'visitors']) { await p.goto(`${BASE}/bee?m#${n}`); await p.reload(); await p.waitForSelector('.room li'); await nap(900); await shot(`m-${n}`); ok(`phone ${n}: nothing sticks out`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); } await p.goto(`${BASE}/bee?p#products`); await p.waitForSelector('.goods li'); await hit('.goods .btn'); await nap(800); await shot('m-product'); await p.goto(`${BASE}/bee?q#blog`); await p.waitForSelector('.leaves li'); await hit('[data-add]'); await nap(800); await p.$eval('.sheet__body', (e) => e.scrollTo(0, 600)); await nap(300); await shot('m-post'); }
  }
  await hit('[data-out]').catch(() => {}); await nap(700); await p.goto(`${BASE}/login`); await nap(500); await shot('m-login'); ok('signed out', !(await p.evaluate(() => localStorage.getItem('balbee.key'))));
} catch (e) { ok(e.stack.slice(0, 400), false); } finally { await fetch(`${DB}/_reset`); await b.close(); console.log(bad ? `${bad} problems` : 'all fine'); }
