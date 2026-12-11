import { all, gsap, one, onceInView, splitLines, type Timeline } from './env';

/*
 * The words of a chapter, kept calm: the title rises a line at a time and gains weight as it settles (the same
 * gesture as the name in the opening), the rest eases up, and the beats light one by one in step with the scene.
 */

export interface CopyParts {
  title: HTMLElement;
  lines: HTMLElement[];
  rest: HTMLElement[];
  beats: HTMLElement[];
}

export function armCopy(scope: HTMLElement): CopyParts {
  const title = one<HTMLElement>('.ch-title', scope);
  const lines = splitLines(title);
  const rest = all<HTMLElement>('.kicker, .ch-lede, .proof', scope).filter((el) => !el.closest('.panel, .foundations'));
  const beats = all<HTMLElement>('.beats li', scope);
  gsap.set(lines, { yPercent: 108 });
  gsap.set(title, { '--tw': 430 });
  if (rest.length) gsap.set(rest, { opacity: 0, y: 14 });
  return { title, lines, rest, beats };
}

/**
 * The words of a chapter play when they arrive, independently of its scene (on a phone the scene is further down).
 * Returns the beats, which stay readable and light one by one when the scene reaches them.
 */
export function revealCopy(chapter: HTMLElement): HTMLElement[] {
  const copy = one<HTMLElement>('.ch-copy', chapter);
  let parts: CopyParts | null = null;
  onceInView(
    copy,
    () => {
      parts = armCopy(chapter);
    },
    () => {
      if (parts) copyIn(gsap.timeline(), parts, 0);
    },
    0.25,
  );
  return all<HTMLElement>('.beats li', chapter);
}

export function dimBeats(beats: HTMLElement[]): void {
  beats.forEach((b) => b.classList.remove('lit'));
}

export function copyIn(tl: Timeline, parts: CopyParts, at = 0): Timeline {
  const [kicker, ...others] = parts.rest;
  if (kicker) tl.to(kicker, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, at);
  tl.to(parts.lines, { yPercent: 0, duration: 1.0, stagger: 0.1, ease: 'expo.out' }, at + 0.1);
  tl.to(parts.title, { '--tw': 620, duration: 1.3, ease: 'power3.inOut' }, at + 0.3);
  if (others.length) tl.to(others, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }, at + 0.55);
  return tl;
}

/** Each beat lights, a little under half a second apart */
export function beatsIn(tl: Timeline, beats: HTMLElement[], at: number | string, gap = 0.42): Timeline {
  tl.addLabel('beats', at);
  beats.forEach((b, i) => tl.call(() => b.classList.add('lit'), undefined, `beats+=${(i * gap).toFixed(2)}`));
  return tl;
}

/** Where an element sits on the screen, as fractions, for the metal's swells */
export function screenPoint(el: Element): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight };
}
