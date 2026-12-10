import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './hooks';

/* Last pointer position, so a theme switch can ripple out from the button that was pressed */
const pointer = { x: 0, y: 30 };
if (typeof window !== 'undefined') {
  pointer.x = window.innerWidth - 60;
  window.addEventListener(
    'pointerdown',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true },
  );
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

/* Wrap a state change in a View Transition. Browsers without the API just apply the change. */
export function morph(update: () => void, kind: 'lens' | 'theme' | 'case'): void {
  const doc = document as ViewTransitionDoc;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  const root = document.documentElement;
  root.style.setProperty('--vt-x', `${pointer.x}px`);
  root.style.setProperty('--vt-y', `${pointer.y}px`);
  root.setAttribute('data-vt', kind);
  const t = doc.startViewTransition(() => flushSync(update));
  t.finished.finally(() => root.removeAttribute('data-vt'));
}

/* Reading progress for the hairline under the header: one passive listener, one custom property. */
export function useScrollProgress(): void {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--scroll', (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
}

/* Split "6,264", "+65%", "4 months", "86.25" into prefix, number, suffix and decimals */
export function parseFigure(value: string) {
  const m = value.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (m === null) return null;
  const raw = m[2];
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
  return { prefix: m[1], target: Number(raw.replace(/,/g, '')), decimals, suffix: m[3], grouped: raw.includes(',') };
}

/*
 * Counts a figure up once it is in view, writing straight to the node (no React render per frame).
 * The final value is in the markup from the start, so no-JS, reduced motion and screen readers get it as is.
 */
export function useCountUp<T extends HTMLElement>(value: string, active: boolean) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    const parsed = parseFigure(value);
    if (!active || el === null || parsed === null || prefersReducedMotion()) return;
    const format = (n: number) => {
      const digits = parsed.decimals ? n.toFixed(parsed.decimals) : String(Math.round(n));
      const body = parsed.grouped
        ? Number(digits).toLocaleString('en-GB', {
            minimumFractionDigits: parsed.decimals,
            maximumFractionDigits: parsed.decimals,
          })
        : digits;
      return `${parsed.prefix}${body}${parsed.suffix}`;
    };
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1300);
      el.textContent = format(parsed.target * (1 - Math.pow(1 - k, 4)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value, active]);
  return ref;
}
