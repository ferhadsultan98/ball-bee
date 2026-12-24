// The opening: the logo is drawn in the middle of the page and then flies to its place in the header.
import { $, html } from './dom.js';

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

export async function opening() {
  const cover = $('[data-opening]');
  if (!cover) return;
  let skip;
  const skipped = new Promise((ok) => { skip = ok; });
  const EV = ['pointerdown', 'wheel', 'keydown'];
  EV.forEach((e) => addEventListener(e, skip, { once: true, passive: true }));
  await Promise.race([wait(1950), skipped]);
  EV.forEach((e) => removeEventListener(e, skip));

  const logo = $('.opening__logo', cover);
  const place = $('.head__logo .logo');
  const a = logo.getBoundingClientRect();
  const b = place.getBoundingClientRect();
  const fly = logo.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})` }], { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.12, 1)', fill: 'forwards' });
  cover.animate([{ backgroundColor: '#fff6e1', backgroundImage: 'none' }, { backgroundColor: 'rgb(255 246 225 / 0)', backgroundImage: 'none' }], { duration: 560, delay: 220, easing: 'ease', fill: 'both' });
  await wait(420);
  fly.finished.then(() => { html.classList.remove('is-opening'); cover.remove(); });
}
