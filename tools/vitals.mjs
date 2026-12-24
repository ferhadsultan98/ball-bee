// Core Web Vitals on a middling phone (4x slower processor, 1.6 Mbit/s, 150 ms) against the built site.
// node tools/vitals.mjs az az/products ...   Google's limits: LCP 2500 ms, CLS 0.1, INP 200 ms (75% of real visits).
import { launch } from './browser.mjs';
const BASE = process.env.BASE || 'http://localhost:4395';
const list = process.argv.slice(2);
const b = await launch(['--mute-audio']);
try {
  // The very first page also pays for starting the browser itself, so one is opened and thrown away.
  { const p = await b.newPage(); await p.goto(`${BASE}/${list[0]}`, { waitUntil: 'load' }).catch(() => {}); await p.close(); }
  for (const u of list) {
    const p = await b.newPage();
    await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const c = await p.createCDPSession();
    await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let bytes = 0; c.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
    await p.evaluateOnNewDocument(() => {
      window.v = { lcp: 0, el: '', cls: 0 };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { v.lcp = e.startTime; v.el = e.element ? e.element.tagName + '.' + e.element.className : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) v.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    const t = Date.now();
    await p.goto(`${BASE}/${u}`, { waitUntil: 'load', timeout: 25000 }).catch(() => {});
    const load = Date.now() - t; const first = bytes;
    await new Promise((k) => setTimeout(k, 3500));
    const r = await p.evaluate(() => ({ ...v, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime }));
    console.log(u.padEnd(26), `FCP ${Math.round(r.fcp)}`, `LCP ${Math.round(r.lcp)} ${String(r.el).slice(0, 40)}`, `CLS ${r.cls.toFixed(3)}`, `load ${load}`, `${Math.round(first / 1024)} KB`);
    await p.close();
  }
} finally { await b.close(); }
