// The page's own scrollbar: a thread of honey that grows as you read, with a drop at its end to hold.
// Scrolling itself stays native, so wheel, keys and touch work as everywhere else.
import { clamp, html } from './dom.js';

export function initScrollbar() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const rail = document.createElement('div');
  rail.className = 'rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = '<div class="rail__thread"></div><div class="rail__drop"></div>';
  const [thread, drop] = rail.children;
  document.body.append(rail);
  html.classList.add('has-rail');
  const size = 56;
  let room = 1;
  let max = 0;
  let held = null;
  const paint = () => {
    const y = (max ? scrollY / max : 0) * room;
    drop.style.transform = `translateY(${y}px)`;
    thread.style.transform = `scaleY(${(y + 14) / innerHeight})`;
  };
  const measure = () => {
    max = Math.max(0, html.scrollHeight - innerHeight);
    room = innerHeight - size - 6;
    rail.hidden = max < 2;
    paint();
  };
  const go = (y) => scrollTo({ top: clamp(y / room) * max, behavior: 'instant' });
  rail.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    const top = drop.getBoundingClientRect().top;
    const inside = e.clientY >= top && e.clientY <= top + size;
    held = inside ? e.clientY - top : size / 2;
    rail.setPointerCapture(e.pointerId);
    rail.classList.add('is-held');
    if (!inside) go(e.clientY - held);
  });
  rail.addEventListener('pointermove', (e) => held !== null && go(e.clientY - held));
  const let_go = () => { held = null; rail.classList.remove('is-held'); };
  rail.addEventListener('pointerup', let_go);
  rail.addEventListener('pointercancel', let_go);
  addEventListener('scroll', paint, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  measure();
}
