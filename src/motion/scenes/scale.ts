import { SCALE_NUMBERS } from '../../content/chapters';
import { beatsIn, dimBeats, revealCopy, screenPoint } from '../copy';
import { gsap, one, onceInView, reduce } from '../env';
import type { Metal } from '../metal';

/*
 * Scale: one dot for every hundred billed requests. They arrive as a storm while the count climbs in step to 52,714;
 * the Frame finds the one that matters (the cause); the fix lands and they go out until one dot, 109, is left.
 * The number never moves on its own: it is always the dots on screen, counted.
 */

const PER_DOT = 100;
const COLS = 31;
const ROWS = 17;
const TOTAL = Math.round(SCALE_NUMBERS.before / PER_DOT); // 527

/** A fixed shuffle, so the storm looks the same every time */
function order(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  let seed = 7;
  for (let i = n - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [a[i], a[j]] = [a[j] as number, a[i] as number];
  }
  return a;
}

export function initScale(metal: Metal | null): void {
  const chapter = one<HTMLElement>('#scale');
  const scene = one<HTMLElement>('.sc-scale', chapter);
  const box = one<HTMLElement>('.storm-box', scene);
  const canvas = one<HTMLCanvasElement>('.storm', scene);
  const frame = one<HTMLElement>('.sframe', scene);
  const cnt = one<HTMLElement>('.cnt', scene);
  const cause = one<HTMLElement>('.cause', scene);
  const cut = one<HTMLElement>('.cut', scene);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('scale: 2D canvas unavailable');
  const seq = order(COLS * ROWS);
  const keep = seq[0] as number; // the dot that is left after the fix, and the one the Frame finds
  const state = { shown: 1, recent: 0 };
  let colours = { dot: '', hot: '' };

  const cell = (i: number) => {
    const w = canvas.width;
    const h = canvas.height;
    const gx = w / (COLS + 1);
    const gy = h / (ROWS + 1);
    return { x: gx * ((i % COLS) + 1), y: gy * (Math.floor(i / COLS) + 1), r: Math.min(gx, gy) * 0.22 };
  };
  function readColours() {
    const cs = getComputedStyle(document.documentElement);
    colours = {
      dot: `rgb(${cs.getPropertyValue('--fg-rgb').trim()} / 0.55)`,
      hot: cs.getPropertyValue('--accent').trim(),
    };
  }
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.clientWidth * dpr);
    canvas.height = Math.round(box.clientHeight * dpr);
  }
  /** Draw the first `shown` dots of the storm; the last few to arrive glow */
  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const n = Math.round(state.shown);
    for (let k = 0; k < n; k++) {
      const i = seq[k] as number;
      const c = cell(i);
      const hot = i === keep || k >= n - state.recent;
      ctx.fillStyle = hot ? colours.hot : colours.dot;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const fmt = (v: number) => Math.round(v).toLocaleString('en-GB');
  /** On the way up the count is the dots times a hundred; on the way down it lands exactly on 109 */
  const upCount = () => fmt(Math.min(SCALE_NUMBERS.before, (state.shown / TOTAL) * SCALE_NUMBERS.before));
  const downCount = () =>
    fmt(SCALE_NUMBERS.after + ((state.shown - 1) / (TOTAL - 1)) * (SCALE_NUMBERS.before - SCALE_NUMBERS.after));

  size();
  readColours();
  draw();
  new ResizeObserver(() => {
    size();
    draw();
  }).observe(box);
  new MutationObserver(() => {
    readColours();
    draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
    readColours();
    draw();
  });
  if (reduce) return;

  const beats = revealCopy(chapter);
  onceInView(
    scene,
    () => {
      dimBeats(beats);
      state.shown = 0;
      state.recent = 0;
      draw();
      cnt.textContent = '0';
      gsap.set([cause, cut], { opacity: 0, y: 10 });
      gsap.set(frame, { opacity: 0 });
    },
    () => {
      readColours();
      const tl = gsap.timeline();
      tl.addLabel('storm', 0.4)
        .set(state, { recent: 14 }, 'storm')
        .to(
          state,
          {
            shown: TOTAL,
            duration: 2.4,
            ease: 'power2.in',
            onUpdate: () => {
              draw();
              cnt.textContent = upCount();
            },
          },
          'storm',
        )
        .set(state, { recent: 0, onComplete: draw }, 'storm+=2.4')
        .addLabel('trace', 'storm+=2.7');
      /* the Frame searches, then settles on the cause */
      const target = () => {
        const c = cell(keep);
        const k = box.clientWidth / canvas.width;
        return { x: c.x * k - 30, y: c.y * k - 30 };
      };
      tl.set(frame, { x: box.clientWidth * 0.62, y: box.clientHeight * 0.2 }, 'trace')
        .to(frame, { opacity: 1, duration: 0.3 }, 'trace')
        .to(
          frame,
          { x: box.clientWidth * 0.25, y: box.clientHeight * 0.58, duration: 0.6, ease: 'power3.inOut' },
          'trace+=.25',
        )
        .to(frame, { ...target(), duration: 0.6, ease: 'power3.inOut' }, 'trace+=.95')
        .to(cause, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 'trace+=1.4')
        .addLabel('fix', 'trace+=2.4')
        .to(frame, { opacity: 0, duration: 0.4 }, 'fix')
        .to(
          state,
          {
            shown: 1,
            duration: 1.8,
            ease: 'power2.out',
            onUpdate: () => {
              draw();
              cnt.textContent = downCount();
            },
          },
          'fix',
        )
        .to(cut, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 'fix+=1.6')
        .call(
          () => {
            const p = screenPoint(box);
            metal?.ripple(p.x, p.y, 0.35);
          },
          undefined,
          'fix+=1.8',
        );
      beatsIn(tl, beats, 'fix+=2.1');
    },
    0.4,
  );
}
