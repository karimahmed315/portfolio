import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

export { gsap };
export type Timeline = gsap.core.Timeline;

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(pointer: fine)').matches;
export const narrow = matchMedia('(max-width: 620px)');

export function one<T extends Element>(selector: string, scope: ParentNode = document): T {
  const el = scope.querySelector<T>(selector);
  if (!el) throw new Error(`motion: ${selector} is missing from the page`);
  return el;
}

export function all<T extends Element>(selector: string, scope: ParentNode = document): T[] {
  return Array.from(scope.querySelectorAll<T>(selector));
}

/**
 * Plays a scene once, when it is mostly in view. `arm` puts it in its first frame while it is still below the
 * fold (the prerendered page shows the last frame, so nothing flashes); `play` runs it. Reduced motion keeps
 * the prerendered final frame and never arms.
 */
export function onceInView(el: Element, arm: () => void, play: () => void, threshold = 0.45): void {
  if (reduce || !('IntersectionObserver' in window)) return;
  let armed = false;
  let played = false;
  const early = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting && !armed) {
          armed = true;
          arm();
          early.disconnect();
        }
      }
    },
    { rootMargin: '0px 0px 30% 0px' },
  );
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!played && e.intersectionRatio >= threshold) {
          played = true;
          if (!armed) {
            armed = true;
            arm();
          }
          play();
          io.disconnect();
        }
      }
    },
    { threshold: [0, threshold] },
  );
  early.observe(el);
  io.observe(el);
}

/** Wraps each rendered line of a text element in a mask, so lines can rise into place. Returns the inner lines. */
export function splitLines(el: HTMLElement, keep?: (word: string) => string): HTMLElement[] {
  const text = el.dataset.text ?? el.textContent ?? '';
  el.dataset.text = text;
  el.innerHTML = text
    .split(' ')
    .map((w) => `<span class="w">${w}</span>`)
    .join(' ');
  const rows: string[][] = [];
  let last: number | null = null;
  for (const w of all<HTMLElement>('.w', el)) {
    if (last === null || Math.abs(w.offsetTop - last) > 2) {
      rows.push([]);
      last = w.offsetTop;
    }
    rows[rows.length - 1]?.push(w.textContent ?? '');
  }
  el.innerHTML = rows
    .map((r) => `<span class="ln"><span class="li">${r.map((w) => (keep ? keep(w) : w)).join(' ')}</span></span>`)
    .join('');
  return all<HTMLElement>('.li', el);
}
