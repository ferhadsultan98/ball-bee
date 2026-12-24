export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
export const html = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const gl = html.classList.contains('has-gl');
export const narrow = () => matchMedia('(max-width: 48rem)').matches;
export const saving = !!navigator.connection?.saveData;

/** Calls back with true while the element is on screen and the tab is in front. */
export function whileSeen(el, fn, margin = '0px') {
  let seen = false;
  let last = null;
  const tell = () => {
    const now = seen && !document.hidden;
    if (now !== last) fn((last = now));
  };
  new IntersectionObserver((es) => { seen = es.at(-1).isIntersecting; tell(); }, { rootMargin: margin }).observe(el);
  document.addEventListener('visibilitychange', tell);
}

/** Runs once, shortly before the element is reached. */
export function ahead(el, fn, margin = '60% 0px') {
  if (!el) return;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin });
  io.observe(el);
}

/** A film picks the file made for the screen it is on. */
export function film(video) {
  const name = video.dataset.film;
  const set = (on) => {
    if (on && !video.src) video.src = `/media/film/${name}-${narrow() || 'small' in video.dataset ? 't' : 'w'}.mp4`;
    if (on) video.play().catch(() => {}); else video.pause();
  };
  return set;
}

/** A pause button: swaps its picture and its name, and tells the caller. */
export function stopper(button, fn) {
  let stopped = false;
  const paint = () => {
    button.classList.toggle('is-stopped', stopped);
    button.setAttribute('aria-label', stopped ? button.dataset.play : button.dataset.pause);
  };
  button.addEventListener('click', () => { stopped = !stopped; paint(); fn(stopped); });
  paint();
}
