import { fine, gsap, one, reduce } from './env';

/*
 * The cursor (fine pointers, motion allowed). An exact dot sits on the pointer every frame, never eased, so you
 * always know where you are; over text it becomes a blinking caret. A light Frame trails it and opens around
 * compact controls. Over the word "prototype" the Frame's four corners close into a square and extrude into a
 * cube above the word that turns as you move; leave, and it folds back into the corners.
 */

const INTERACT = 'button, a, .step, [data-tour]';
const TEXT = 'p, h1, h2, h3, li, dt, dd, figcaption';

type Mode = 'idle' | 'frame' | 'text' | 'cube';

export function initCursor(): void {
  if (!fine || reduce) return;
  const root = document.documentElement;
  const cur = one<HTMLElement>('#cur');
  const pt = one<HTMLElement>('#pt');
  const cube = one<HTMLElement>('#cube');
  const cb = one<HTMLElement>('.cb', cube);
  root.classList.add('has-cursor');

  let mode: Mode = 'idle';
  let target: Element | null = null;
  let mx = -100;
  let my = -100;
  let queued = 0;
  let shown = false;
  gsap.set(cur, { xPercent: -50, yPercent: -50, opacity: 0, width: 22, height: 22, '--c': '5px' });
  gsap.set(cube, { xPercent: -50, yPercent: -50, opacity: 0 });
  const qx = gsap.quickTo(cur, 'x', { duration: 0.16, ease: 'power3.out' });
  const qy = gsap.quickTo(cur, 'y', { duration: 0.16, ease: 'power3.out' });
  const qw = gsap.quickTo(cur, 'width', { duration: 0.28, ease: 'power3.out' });
  const qh = gsap.quickTo(cur, 'height', { duration: 0.28, ease: 'power3.out' });
  const cqx = gsap.quickTo(cube, 'x', { duration: 0.32, ease: 'power3.out' });
  const cqy = gsap.quickTo(cube, 'y', { duration: 0.32, ease: 'power3.out' });
  const rqx = gsap.quickTo(cb, 'rotationX', { duration: 0.7, ease: 'power3.out' });
  const rqy = gsap.quickTo(cb, 'rotationY', { duration: 0.7, ease: 'power3.out' });
  let crx = 0;
  let cry = 0;
  let lx = 0;
  let ly = 0;

  const paint = () => {
    queued = 0;
    pt.style.transform = `translate3d(${mx}px,${my}px,0)`;
  };
  /* the cube floats 22px above the word, clamped to its width, so it never covers the text */
  const anchor = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: Math.max(r.left + 16, Math.min(r.right - 16, mx)), y: r.top - 22 };
  };
  function cubeIn(el: Element) {
    const a = anchor(el);
    lx = mx;
    ly = my;
    gsap.set(cube, { x: a.x, y: a.y });
    qx(a.x);
    qy(a.y);
    qw(24);
    qh(24);
    gsap.to(cur, { opacity: 1, '--c': '12px', duration: 0.2, overwrite: 'auto' });
    gsap.to(cube, { opacity: 1, duration: 0.01, delay: 0.2, overwrite: 'auto' });
    gsap.to(cur, { opacity: 0, duration: 0.12, delay: 0.22 });
    gsap.to(cb, { '--z': '12px', duration: 0.55, ease: 'power3.out', delay: 0.2, overwrite: 'auto' });
    gsap.to(cb, { '--side': 1, duration: 0.35, delay: 0.24 });
    crx = -22;
    cry = 36;
    rqx(crx);
    rqy(cry);
  }
  function cubeTrack(el: Element) {
    const a = anchor(el);
    cqx(a.x);
    cqy(a.y);
    qx(a.x);
    qy(a.y);
    cry += (mx - lx) * 1.6;
    crx = Math.max(-55, Math.min(55, crx - (my - ly) * 1.6));
    lx = mx;
    ly = my;
    rqx(crx);
    rqy(cry);
  }
  function cubeOut() {
    cry = Math.round(cry / 90) * 90;
    crx = 0;
    rqx(crx);
    rqy(cry);
    gsap.to(cb, { '--z': '0px', '--side': 0, duration: 0.26, ease: 'power2.in', overwrite: 'auto' });
    gsap.to(cube, { opacity: 0, duration: 0.12, delay: 0.24, overwrite: 'auto' });
  }
  function setMode(m: Mode, el: Element | null) {
    if (m === mode && el === target) return;
    const was = mode;
    mode = m;
    target = el;
    pt.classList.toggle('text', m === 'text');
    if (was === 'cube' && m !== 'cube') cubeOut();
    const delay = was === 'cube' ? 0.26 : 0;
    if (m === 'cube' && el) cubeIn(el);
    else if (m === 'text' && el) {
      const size = Math.min(56, parseFloat(getComputedStyle(el).fontSize));
      pt.style.setProperty('--ch', `${Math.round(size * 1.1)}px`);
      gsap.to(cur, { opacity: 0, duration: 0.14, delay, overwrite: 'auto' });
    } else if (m === 'frame') gsap.to(cur, { opacity: 1, '--c': '8px', duration: 0.22, delay, overwrite: 'auto' });
    else {
      gsap.to(cur, { opacity: 0.55, '--c': '5px', duration: 0.22, delay, overwrite: 'auto' });
      qw(22);
      qh(22);
    }
  }

  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      if (!queued) queued = requestAnimationFrame(paint);
      if (!shown) {
        shown = true;
        gsap.set(cur, { x: mx, y: my });
        pt.style.opacity = '1';
      }
      const t = e.target instanceof Element ? e.target : null;
      const proto = t?.closest('.proto') ?? null;
      if (proto) {
        setMode('cube', proto);
        cubeTrack(proto);
        return;
      }
      const control = t?.closest(INTERACT) ?? null;
      if (control) {
        setMode('frame', control);
        const r = control.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        qx(cx + (mx - cx) * 0.08);
        qy(cy + (my - cy) * 0.08);
        qw(r.width + 10);
        qh(r.height + 10);
        return;
      }
      const text = t?.closest(TEXT) ?? null;
      setMode(text ? 'text' : 'idle', text);
      qx(mx);
      qy(my);
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', () => {
    shown = false;
    pt.style.opacity = '0';
    gsap.to(cur, { opacity: 0, duration: 0.15 });
  });
  addEventListener('pointerdown', () => pt.classList.add('press'));
  addEventListener('pointerup', () => pt.classList.remove('press'));
}
