// Three sayings, one at a time; the names under them choose.
import { $$, calm } from './dom.js';

export function initSay(root) {
  const says = $$('blockquote', root);
  const names = $$('button', root);
  root.classList.add('is-live');
  const show = (n) => {
    says.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.toggleAttribute('inert', i !== n); });
    names.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    if (!calm) says[n].animate([{ opacity: 0, transform: 'translateY(1.25rem)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  };
  names.forEach((b, i) => b.addEventListener('click', () => show(i)));
  show(0);
}
