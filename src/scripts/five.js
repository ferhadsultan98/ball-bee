// Five glasses, one film: the film is cut to the five rounded shapes the page has laid out.
import { $, $$ } from './dom.js';

export function initFive(root) {
  const pic = $('.five__film', root);
  const glasses = $$('li', root);
  const cut = () => {
    const o = root.getBoundingClientRect();
    pic.style.clipPath = `path('${glasses.map((g) => {
      const b = g.getBoundingClientRect(); const r = Math.min(44, b.width / 5); const x = b.left - o.left; const y = b.top - o.top; const w = b.width; const h = b.height;
      return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
    }).join('')}')`;
  };
  new ResizeObserver(cut).observe(root);
  document.fonts.ready.then(cut);
  cut();
}
