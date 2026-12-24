// The pictures shown when a page is shared, 1200x630, without words so that one serves all three languages:
// node tools/og.mjs   (home.jpg is kept as it is)
import { readFileSync } from 'node:fs';
import { launch, root } from './browser.mjs';
import { POSTS, PRODUCTS } from '../src/content/index.js';
const data = (p) => `data:image/webp;base64,${readFileSync(`${root}/public${p}`).toString('base64')}`;
const logo = `<img class="logo" src="data:image/png;base64,${readFileSync(`${root}/public/icon-512.png`).toString('base64')}">`;
const back = { 'mese-cemen': '/media/photo/bg-forest.webp', dag: '/media/photo/bg-hills.webp' };
const full = ['zabrus', 'perqa'];
const jobs = [
  ...PRODUCTS.map((p) => [p.key, full.includes(p.key) ? `<img class="all" style="object-position:50% 40%" src="${data(`/media/photo/${p.photo}.webp`)}">` : `${back[p.key] ? `<img class="all" src="${data(back[p.key])}">` : ''}<img class="cut ${p.key}" src="${data(`/media/photo/${p.photo}.webp`)}">`]),
  ...POSTS.map((p) => [p.key, `<img class="all" src="${data(p.pic)}">`]),
  ...[['healthbenefits', '/media/film/gold-w.webp'], ['honeyhistory', '/media/film/forest-w.webp'], ['naturehoney', '/media/film/hive-w.webp'], ['honeyfood', '/media/film/plate-w.webp'], ['about', '/media/photo/g2.webp'], ['gallery', '/media/photo/g2.webp'], ['products', '/media/photo/g1.webp']].map(([k, f]) => [k, `<img class="all" src="${data(f)}">`]),
];
const css = `*{margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:radial-gradient(70% 60% at 50% 45%,#fff 0%,#fff6dc 55%,#fbe9c6 100%)}
.all{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.cut{position:absolute;left:50%;bottom:24px;height:570px;translate:-50% 0;filter:drop-shadow(0 20px 20px rgb(40 24 4/.4))}
.cut.tozcuq,.cut.petek{height:auto;width:820px;bottom:60px}.logo{position:absolute;left:44px;top:44px;width:150px;height:150px;border-radius:50%;background:#fff8e6}`;
const b = await launch();
try {
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 630 });
  for (const [name, inner] of jobs) {
    await p.setContent(`<style>${css}</style>${inner}${logo}`, { waitUntil: 'load' });
    await p.screenshot({ path: `${root}/public/og/${name}.jpg`, type: 'jpeg', quality: 80 });
  }
  console.log(jobs.length, 'pictures');
} finally { await b.close(); }
