import { beatsIn, dimBeats, revealCopy, screenPoint } from '../copy';
import { gsap, one, onceInView } from '../env';
import type { Metal } from '../metal';

/*
 * Build: the founder's prototype (16 June 2026) on the laptop, then today's site wipes over it from the top of the
 * screen to the bottom, along the screen's own perspective, with a line of light on the boundary.
 * The two images are pixel-aligned composites; only the screen differs. The quad is the screen's corners in the
 * 1400x1395 composite (assets pipeline, 11 Dec 2026).
 */

const W = 1400;
const H = 1395;
const TL = [306.67, 248.87] as const;
const TR = [1286.56, 12.62] as const;
const BR = [1374.56, 761.61] as const;
const BL = [378.21, 960.86] as const;

/** Unit square to the screen quad (Heckbert's projective mapping), so a straight line on the screen stays straight */
function squareToQuad() {
  const [x0, y0] = TL;
  const [x1, y1] = TR;
  const [x2, y2] = BR;
  const [x3, y3] = BL;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + h * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + h * y3;
  return (u: number, v: number): [number, number] => {
    const w = g * u + h * v + 1;
    return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w];
  };
}
const at = squareToQuad();
const pct = ([x, y]: readonly [number, number] | [number, number]) =>
  `${((x / W) * 100).toFixed(3)}% ${((y / H) * 100).toFixed(3)}%`;

export function initBuild(metal: Metal | null): void {
  const chapter = one<HTMLElement>('#build');
  const scene = one<HTMLElement>('.sc-build', chapter);
  const twin = one<HTMLElement>('.twin', scene);
  const after = one<HTMLImageElement>('.devimg.after', twin);
  const line = one<SVGLineElement>('.scan line', twin);
  const before = one<HTMLElement>('.d-before', scene);
  const afterDate = one<HTMLElement>('.d-after', scene);
  const state = { p: 0 };

  function wipe(p: number) {
    const l = at(0, p);
    const r = at(1, p);
    after.style.clipPath = `polygon(${pct(TL)}, ${pct(TR)}, ${pct(r)}, ${pct(l)})`;
    line.setAttribute('x1', l[0].toFixed(1));
    line.setAttribute('y1', l[1].toFixed(1));
    line.setAttribute('x2', r[0].toFixed(1));
    line.setAttribute('y2', r[1].toFixed(1));
  }

  const beats = revealCopy(chapter);
  function arm() {
    dimBeats(beats);
    state.p = 0;
    wipe(0);
    gsap.set(twin, { opacity: 0, y: 30 });
    gsap.set(before, { opacity: 1 });
    gsap.set(afterDate, { opacity: 0 });
    gsap.set(line, { opacity: 0 });
  }
  function play() {
    const tl = gsap.timeline();
    tl.to(twin, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' }, 0);
    tl.addLabel('wipe', 1.5)
      .to(line, { opacity: 1, duration: 0.25 }, 'wipe')
      .to(state, { p: 1, duration: 2.4, ease: 'power2.inOut', onUpdate: () => wipe(state.p) }, 'wipe')
      .to(before, { opacity: 0, duration: 0.4 }, 'wipe+=1.0')
      .to(afterDate, { opacity: 1, duration: 0.6 }, 'wipe+=1.3')
      .to(line, { opacity: 0, duration: 0.35 }, 'wipe+=2.15')
      .call(
        () => {
          after.style.clipPath = '';
          const p = screenPoint(twin);
          metal?.ripple(p.x, p.y, 0.4);
        },
        undefined,
        'wipe+=2.4',
      );
    beatsIn(tl, beats, 'wipe+=2.5');
  }
  onceInView(scene, arm, play, 0.4);
}
