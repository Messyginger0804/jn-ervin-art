import { animate } from 'motion';

const KEY = 'jag-ad-dismissed';
const root = document.documentElement;
const side = document.querySelector<HTMLElement>('[data-ad="side"]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function dismissed(): boolean {
  try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; }
}

if (side) {
  root.classList.add('ad-js');
  const body = side.querySelector<HTMLElement>('.ad__body')!;
  const tab = side.querySelector<HTMLButtonElement>('.ad__tab')!;
  const close = side.querySelector<HTMLButtonElement>('.ad__x')!;
  const hero = document.querySelector<HTMLElement>('.hero');
  const wide = window.matchMedia('(min-width: 1560px)');
  let shown = false;

  const setOpen = (open: boolean) => {
    side.classList.toggle('is-open', open);
    tab.setAttribute('aria-expanded', String(open));
  };
  const show = (on: boolean) => {
    if (on === shown) return;
    shown = on;
    side.classList.toggle('is-in', on);
    if (!reduce.matches) {
      animate(side, on ? { opacity: [0, 1], x: [24, 0] } : { opacity: [1, 0], x: [0, 24] }, { duration: 0.4, ease: 'easeOut' });
    }
    if (!on) setOpen(false);
  };

  if (!dismissed()) {
    if (hero) {
      new IntersectionObserver(([e]) => show(!!e && !e.isIntersecting && e.boundingClientRect.top < 0)).observe(hero);
    } else show(true);
  } else root.classList.add('ad-dismissed');

  tab.addEventListener('click', () => setOpen(!side.classList.contains('is-open')));
  close.addEventListener('click', () => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ }
    const focusTarget = document.getElementById('main');
    root.classList.add('ad-dismissed');
    focusTarget?.setAttribute('tabindex', '-1');
    focusTarget?.focus({ preventScroll: true });
  });
  side.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !wide.matches && side.classList.contains('is-open')) { setOpen(false); tab.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!wide.matches && side.classList.contains('is-open') && !side.contains(e.target as Node)) setOpen(false);
  });
  void body;
}
