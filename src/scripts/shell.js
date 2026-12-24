// Header, menu, and the way headings and blocks come in.
import { $, $$, calm, html } from './dom.js';

export function initMenu() {
  const menu = $('[data-menu]');
  const honey = $('.menu__honey', menu);
  const inside = $('.menu__in', menu);
  const rows = () => $$('.menu__top, .menu__main li, .menu__foot > *', menu);
  let busy = false;
  const pour = (from, to, ms, easing) => honey.animate([{ transform: `translateY(${from})` }, { transform: `translateY(${to})` }], { duration: calm ? 0 : ms, easing, fill: 'both' });
  $('[data-menu-open]').addEventListener('click', () => {
    menu.showModal();
    html.style.overflow = 'hidden';
    inside.scrollTop = 0;
    inside.style.opacity = '';
    pour('-106%', '0', 760, 'cubic-bezier(0.5, 0, 0.12, 1)');
    if (!calm) rows().forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 210 + i * 26, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }));
  });
  const close = async () => {
    if (busy || !menu.open) return;
    busy = true;
    if (!calm) inside.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then((a) => { inside.style.opacity = 0; a.cancel(); });
    await pour('0', '-106%', 460, 'cubic-bezier(0.5, 0, 0.5, 1)').finished;
    menu.close();
    html.style.overflow = '';
    busy = false;
  };
  $('[data-menu-close]').addEventListener('click', close);
  menu.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  // The menu belongs to small screens; growing the window puts it away.
  matchMedia('(min-width: 74.01rem)').addEventListener('change', (e) => { if (e.matches && menu.open) { menu.close(); html.style.overflow = ''; } });
}

export function initLang() {
  for (const box of $$('[data-lang]')) {
    const button = $('summary', box);
    const close = async () => {
      if (!box.open) return;
      if (!calm) await $('ul', box).animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.94 }], { duration: 130, easing: 'ease-in' }).finished;
      box.open = false;
    };
    button.addEventListener('click', (e) => { if (box.open) { e.preventDefault(); close(); } });
    addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) close(); });
    box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) close(); });
    // Escape puts away the list only, not the menu it may stand in.
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.open) { e.preventDefault(); e.stopPropagation(); button.focus(); close(); } });
  }
}

export function splitWords() {
  for (const el of $$('[data-words]')) {
    let n = 0;
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w" style="--w:${n++}">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join(' ');
  }
}

export function reveal() {
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '99999px 0px -10% 0px' });
  $$('[data-words], [data-rise], [data-pour]').forEach((el) => (el.closest('[data-hero]') ? el.classList.add('is-in') : io.observe(el)));
}
