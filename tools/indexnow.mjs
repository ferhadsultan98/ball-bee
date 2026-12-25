// Tells Bing (also Copilot) and Yandex that the pages are new or changed. Only for after the site is live:
//   node tools/indexnow.mjs          shows what would be sent
//   node tools/indexnow.mjs --send   sends it, once the live site serves the key file
// Google does not take part in IndexNow; it reads the sitemap through Search Console.
import { readFileSync, readdirSync } from 'node:fs';
const HOST = 'balbee.az';
const key = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4);
const urlList = [...await (await fetch('https://balbee.az/sitemap.xml')).text().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
console.log(`${urlList.length} addresses, first: ${urlList[0]}`);
if (process.argv.includes('--send')) {
  const live = await fetch(`https://${HOST}/${key}.txt`).then((r) => r.ok && r.text()).catch(() => false);
  if (live !== key) { console.log('The live site does not serve the key file yet, so nothing was sent.'); process.exit(1); }
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList }) });
  console.log('answer:', r.status, r.status < 300 ? 'taken' : await r.text());
} else console.log('Nothing sent. Add --send once the site is live.');
