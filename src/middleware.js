// Before a page is written, the newest products, posts and photos are read from the backend (data/live.js).
import { LANGS } from './content/index.js';
import { live } from './data/live.js';

const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };

export const onRequest = async (context, next) => {
  if (context.isPrerendered) return next();
  const { pathname } = context.url;
  if (pathname.startsWith('/bee/')) return next();
  if (context.params.lang && !LANGS.includes(context.params.lang)) return new Response(null, { status: 404 });
  const whole = await live();
  const answer = await next();
  const type = answer.headers.get('content-type') ?? '';
  let body = answer.body;
  if (type.includes('text/html')) {
    // The page's own script draws the honey: it goes to the top and the browser waits for it (see astro.config.mjs).
    const html = await answer.text();
    const tag = html.match(/<script type="module" src="[^"]+"><\/script>/)?.[0];
    body = tag ? html.replace(tag, '').replace('</title>', `</title>${tag.replace('type="module"', 'type="module" blocking="render"')}`) : html;
  }
  const headers = new Headers(answer.headers);
  for (const [k, v] of Object.entries(SAFE)) headers.set(k, v);
  if (answer.status === 200) {
    // Netlify keeps the finished page and hands it out; the panel clears it after a change (pages/bee/fresh.js).
    headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
    headers.set('Netlify-CDN-Cache-Control', whole ? 'public, durable, s-maxage=300, stale-while-revalidate=86400' : 'public, s-maxage=20');
    headers.set('Netlify-Cache-Tag', 'site');
    headers.set('X-Made', new Date().toISOString());
  }
  return new Response(body, { status: answer.status, headers });
};
