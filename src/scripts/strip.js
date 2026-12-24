// A row of photos that moves sideways by swipe, drag, keys or its two buttons.
import { $, calm } from './dom.js';

export function initStrip(root) {
  const row = $('ul', root);
  const [back, on] = [$('[data-back]', root), $('[data-on]', root)];
  const go = (way) => row.scrollBy({ left: way * row.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' });
  back.addEventListener('click', () => go(-1));
  on.addEventListener('click', () => go(1));
  const paint = () => { back.disabled = row.scrollLeft < 4; on.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4; };
  row.addEventListener('scroll', paint, { passive: true });
  new ResizeObserver(paint).observe(row);
  paint();
}
