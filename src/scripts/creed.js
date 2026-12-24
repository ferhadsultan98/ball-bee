// The promise is read along with the scroll: each word takes its ink as it passes the middle of the window.
import { $$, clamp } from './dom.js';

export function initCreed(root) {
  const words = $$('[data-w]', root);
  root.classList.add('is-live');
  let on = -1;
  const paint = () => {
    const r = root.getBoundingClientRect();
    const n = Math.round(clamp((innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.16)) * words.length);
    if (n === on) return;
    on = n;
    words.forEach((w, i) => w.classList.toggle('is-read', i < n));
  };
  addEventListener('scroll', paint, { passive: true });
  addEventListener('resize', paint);
  paint();
}
