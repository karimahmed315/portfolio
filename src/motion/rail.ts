import { all, gsap, one } from './env';
import type { Metal } from './metal';

/*
 * The chapter rail follows the film: the chapter crossing the middle of the screen is "on", the marker's corners
 * slide to it (or to whatever you point at), and the metal settles to that chapter's calm so text reads easily.
 * Two page states ride along: past-stage (scrims behind the fixed chrome) and past-name (the name joins the top bar).
 */

export function initRail(metal: Metal | null): void {
  const root = document.documentElement;
  const rail = one<HTMLElement>('.rail');
  const marker = one<HTMLElement>('.marker', rail);
  const items = all<HTMLAnchorElement>('a[data-rail]', rail);
  const sections = all<HTMLElement>('[data-chapter]');
  let active = items.find((a) => a.classList.contains('on')) ?? items[0];
  if (!active) throw new Error('rail: no chapters');

  const box = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const p = rail.getBoundingClientRect();
    return { x: r.left - p.left, y: r.top - p.top, width: r.width, height: r.height };
  };
  const place = () => gsap.set(marker, box(active as HTMLElement));
  const glide = (el: HTMLElement) =>
    gsap.to(marker, { duration: 0.45, ease: 'power3.out', overwrite: 'auto', ...box(el) });

  place();
  void document.fonts?.ready.then(place);
  addEventListener('resize', place);
  for (const a of items) a.addEventListener('pointerenter', () => glide(a));
  rail.addEventListener('pointerleave', () => active && glide(active));

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = (e.target as HTMLElement).dataset.chapter;
        const next = items.find((a) => a.dataset.rail === id);
        if (!next || next === active) continue;
        active?.classList.remove('on');
        active?.removeAttribute('aria-current');
        next.classList.add('on');
        next.setAttribute('aria-current', 'true');
        active = next;
        if (!rail.matches(':hover')) glide(next);
        const calm = Number((e.target as HTMLElement).dataset.calm ?? 0.08);
        metal?.calm(calm);
      }
    },
    { rootMargin: '-48% 0px -48% 0px' },
  );
  sections.forEach((s) => io.observe(s));

  const stage = one<HTMLElement>('.stage');
  new IntersectionObserver(([e]) => root.classList.toggle('past-stage', !!e && !e.isIntersecting), {
    rootMargin: '-45% 0px 0px 0px',
  }).observe(stage);
  new IntersectionObserver(([e]) =>
    root.classList.toggle('past-name', !!e && !e.isIntersecting && e.boundingClientRect.top < 0),
  ).observe(one('.stage .name'));
}
