// Shared helper: a private Vite server plus a headless Chrome with the GPU on.
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function launch(extra = []) {
  return puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    protocolTimeout: 900000,
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required', ...extra],
  });
}

export async function serve(port, dir = root) {
  const server = await createServer({
    root: dir, configFile: false, logLevel: 'error', publicDir: 'public',
    cacheDir: `node_modules/.vite-tools-${port}`,
    server: { port, strictPort: true, hmr: false },
  });
  await server.listen();
  return server;
}

// Fail as soon as the page throws instead of waiting for a timeout.
export async function open(browser, url, timeout = 20000) {
  const page = await browser.newPage();
  const crash = new Promise((_, no) => page.once('pageerror', (e) => no(new Error('page: ' + e.message))));
  crash.catch(() => {});
  page.on('console', (m) => ['error', 'info'].includes(m.type()) && console.log(m.type(), m.text()));
  await page.goto(url);
  await Promise.race([page.waitForFunction('window.ready', { timeout }), crash]);
  return page;
}
