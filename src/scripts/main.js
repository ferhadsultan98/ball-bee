import { $, $$, ahead, gl, film, saving, calm, whileSeen, stopper, html, narrow } from './dom.js';
import { initLang, initMenu, reveal, splitWords } from './shell.js';
import { initScrollbar } from './scrollbar.js';
import { opening } from './opening.js';
import { initLiquid } from './liquid.js';

clearTimeout(window.openGuard);
splitWords();

initMenu();
initLang();
initScrollbar();

const hero = $('[data-hero]');
const pour = (el, options) => {
  try { return initLiquid(el, options); } catch (e) { console.warn('Honey layer unavailable:', e); html.classList.replace('has-gl', 'no-gl'); return () => {}; }
};
// From the second page of a visit on, the honey is drawn before the page is first seen. On the very first page the
// graphics card has to learn it: there the plain honey stands in, so that nobody waits before an empty window.
let now = false;
try { now = !!sessionStorage.honey; } catch {}
const first = html.classList.contains('is-opening');
const flow = gl && hero ? pour(hero, { first, wait: first, now }) : () => {};
if (gl && $('[data-band]')) pour($('[data-band]'), { now });
if (gl) ahead($('[data-foot]'), () => pour($('[data-foot]'), { now: false }), '60% 0px');
if (first) opening().then(() => { flow(); reveal(); }); else reveal();

if ($('[data-creed]') && !calm) import('./creed.js').then((m) => m.initCreed($('[data-creed]')));
if ($('[data-five]')) import('./five.js').then((m) => m.initFive($('[data-five]')));
if ($('[data-say]')) import('./say.js').then((m) => m.initSay($('[data-say]')));
if ($('[data-strip]')) import('./strip.js').then((m) => m.initStrip($('[data-strip]')));

// The film an inner page opens with, and its pause button.
const top = $(gl ? '[data-top]:not([data-band]) video' : '[data-top] video');
if (top) {
  const roll = calm || saving ? () => {} : film(top);
  let seen = false; let stopped = false;
  stopper($('[data-stopper]', top.closest('[data-top]')), (v) => { stopped = v; roll(seen && !v); });
  whileSeen(top, (on) => { seen = on; roll(on && !stopped); });
}

// Doors to other pages: their film plays under the pointer or the focus.
if (!calm && !saving) for (const d of $$('[data-door]')) {
  const roll = film($('video', d));
  for (const e of ['pointerenter', 'focus']) d.addEventListener(e, () => roll(true));
  for (const e of ['pointerleave', 'blur']) d.addEventListener(e, () => roll(false));
}

// Films that only play while they are on screen, and stay still pictures when the visitor asks for less.
if (!calm && !saving) for (const v of $$('video[data-film][data-auto]')) whileSeen(v, film(v), '10% 0px');

// The first picture of a film further down is fetched shortly before it is reached, in the size the film will play in.
const waiting = $$('video[data-poster]');
const picture = (v) => { const p = v.dataset.poster; if (!p) return; v.poster = narrow() || 'small' in v.dataset ? p.replace('-w.webp', '-t.webp') : p; delete v.dataset.poster; };
for (const v of waiting) ahead(v, () => picture(v), '100% 0px');
// Once the first screen is there, all the pictures further down are fetched too, so none of them arrives under the reader's eyes.
if (!saving) {
  const rest = () => { $$('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }); waiting.forEach(picture); };
  if (document.readyState === 'complete') rest(); else addEventListener('load', rest, { once: true });
}

// One visit, one line in the panel (pages/bee/hit.js); whoever works in the panel is not counted.
try { if (!sessionStorage.seen && !localStorage.getItem('balbee.key')) { sessionStorage.seen = 1; setTimeout(() => navigator.sendBeacon('/bee/hit'), 2500); } } catch {}
