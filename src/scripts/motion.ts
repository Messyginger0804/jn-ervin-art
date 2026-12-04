import { animate, inView, scroll } from 'motion';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const COLORS = ['#ff4d6d', '#3a86ff', '#ffd23f', '#2ec4b6', '#8338ec', '#ff9f1c'];
const cleanups: Array<() => void> = [];

function onIdle(fn: () => void, timeout = 1500) {
  const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => void }).requestIdleCallback;
  if (ric) ric(fn, { timeout });
  else setTimeout(fn, 200);
}

// ---------- Three.js hero (lazy) ----------
function webglOk(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}
function initHero() {
  const host = document.querySelector<HTMLElement>('.hero');
  const canvas = document.querySelector<HTMLCanvasElement>('.hero__gl');
  if (!host || !canvas || !webglOk()) return;
  let handle: { destroy(): void } | null = null;
  let gone = false;
  const boot = () => {
    onIdle(async () => {
      if (gone || reduce.matches || handle) return;
      try {
        const mod = await import('./hero-gl');
        if (gone || reduce.matches) return;
        handle = mod.startHeroGL(canvas, host);
      } catch { handle = null; /* CSS/SVG hero stays */ }
    });
  };
  const off = () => { gone = true; handle?.destroy(); handle = null; };
  window.addEventListener('pagehide', off);
  window.addEventListener('pageshow', (e) => { if (e.persisted) { gone = false; boot(); } });
  cleanups.push(off);
  boot();
}

// ---------- Kinetic headline ----------
function initKinetic() {
  const root = document.querySelector<HTMLElement>('.kw');
  const word = root?.querySelector<HTMLElement>('.kw__word');
  const path = root?.querySelector<SVGPathElement>('.kw__line path');
  if (!root || !word || !path) return;
  const words = (root.dataset.words ?? '').split(',').filter(Boolean);
  if (words.length < 2) return;
  let i = Math.max(0, words.indexOf(word.textContent ?? ''));
  let timer = 0, onScreen = true;
  const draw = () => animate(path, { strokeDashoffset: [1, 0] }, { duration: 0.7, ease: 'easeOut' });
  path.style.stroke = COLORS[i % COLORS.length]!;
  draw();
  const next = async () => {
    await animate(word, { opacity: [1, 0], y: [0, -14] }, { duration: 0.18 }).finished;
    i = (i + 1) % words.length;
    word.textContent = words[i]!;
    path.style.stroke = COLORS[i % COLORS.length]!;
    animate(word, { opacity: [0, 1], y: [14, 0] }, { duration: 0.28, ease: 'easeOut' });
    draw();
  };
  const tick = () => { if (onScreen && !document.hidden) void next(); };
  const start = () => { if (!timer) timer = window.setInterval(tick, 2400); };
  const stop = () => { clearInterval(timer); timer = 0; };
  const io = new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting; });
  io.observe(root);
  start();
  cleanups.push(() => { stop(); io.disconnect(); });
}

// ---------- Reveals (cards rise + stagger, headings paint-swipe) ----------
function initReveals() {
  let batch: HTMLElement[] = [];
  let queued = false;
  const flush = () => {
    queued = false;
    const els = batch; batch = [];
    els.forEach((el, k) => {
      const done = () => { el.classList.add('rv-done'); el.style.removeProperty('opacity'); el.style.removeProperty('translate'); };
      animate(el, { opacity: [0, 1], translate: ['0px 26px', '0px 0px'] }, { duration: 0.55, delay: k * 0.07, ease: 'easeOut' }).finished.then(done, done);
    });
  };
  inView('.rv', (el) => {
    if (el.classList.contains('rv-done') || batch.includes(el as HTMLElement)) return;
    batch.push(el as HTMLElement);
    if (!queued) { queued = true; requestAnimationFrame(flush); }
  }, { amount: 0.15 });

  inView('.swipe', (el) => {
    if (el.classList.contains('rv-done')) return;
    const done = () => el.classList.add('rv-done');
    animate(el, { '--x': ['0%', '101%'] }, { duration: 0.75, ease: [0.77, 0, 0.18, 1] }).finished.then(done, done);
  }, { amount: 0.6 });
}

// ---------- Card tilt + paint splat ----------
function splat(card: HTMLElement, x: number, y: number) {
  if (card.dataset.splat === '1') return;
  card.dataset.splat = '1';
  setTimeout(() => delete card.dataset.splat, 900);
  const r = card.getBoundingClientRect();
  const ox = Math.min(Math.max(x, r.left), r.right) + window.scrollX;
  const oy = Math.min(Math.max(y, r.top), r.bottom) + window.scrollY;
  const dots: HTMLElement[] = [];
  for (let n = 0; n < 7; n++) {
    const d = document.createElement('span');
    d.className = 'splat';
    d.setAttribute('aria-hidden', 'true');
    const size = 8 + Math.random() * 12;
    d.style.cssText = `left:${ox}px;top:${oy}px;width:${size}px;height:${size}px;background:${COLORS[n % COLORS.length]}`;
    document.body.appendChild(d);
    dots.push(d);
    const a = (Math.PI * 2 * n) / 7 + Math.random() * 0.6, dist = 28 + Math.random() * 34;
    animate(d, { x: [0, Math.cos(a) * dist], y: [0, Math.sin(a) * dist], scale: [0.2, 1, 0.6], opacity: [1, 1, 0] }, { duration: 0.65, ease: 'easeOut' }).finished.then(() => d.remove(), () => d.remove());
  }
}
function initCards() {
  document.querySelectorAll<HTMLElement>('.card, .help__item').forEach((card) => {
    card.addEventListener('pointerenter', (e) => splat(card, (e as PointerEvent).clientX, (e as PointerEvent).clientY));
    card.addEventListener('focusin', () => { const r = card.getBoundingClientRect(); splat(card, r.left + r.width / 2, r.top + r.height / 2); });
  });
  if (!fine.matches) return;
  document.querySelectorAll<HTMLElement>('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', `${(px * 8).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${(-py * 8).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
  });
}

// ---------- Parallax blobs ----------
function initParallax() {
  document.querySelectorAll<HTMLElement>('.blob').forEach((el) => {
    const speed = Number(el.dataset.speed ?? 1);
    const host = el.parentElement;
    if (!host) return;
    const stopScroll = scroll(animate(el, { y: [-50 * speed, 50 * speed] }, { ease: 'linear' }), { target: host, offset: ['start end', 'end start'] });
    cleanups.push(stopScroll);
  });
}

function main() {
  if (reduce.matches) return;
  (window as unknown as { __motion?: boolean }).__motion = true;
  initHero();
  initKinetic();
  initReveals();
  initCards();
  initParallax();
}
reduce.addEventListener('change', () => { if (reduce.matches) { cleanups.forEach((f) => f()); document.documentElement.classList.remove('js'); } });
main();
