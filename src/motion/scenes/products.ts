import { beatsIn, dimBeats, revealCopy, screenPoint } from '../copy';
import { all, gsap, one, onceInView } from '../env';
import type { Metal } from '../metal';

/** Ship: the phone rises; the three review rounds land in time, the third lights as it is approved. */
export function initShip(metal: Metal | null): void {
  const chapter = one<HTMLElement>('#ship');
  const scene = one<HTMLElement>('.sc-ship', chapter);
  const phone = one<HTMLElement>('.phone', scene);
  const rounds = all<HTMLElement>('.reviews li', scene);
  const beats = revealCopy(chapter);

  onceInView(
    scene,
    () => {
      dimBeats(beats);
      gsap.set(phone, { opacity: 0, y: 40 });
      rounds.forEach((r) => r.classList.remove('lit'));
      gsap.set(rounds, { opacity: 0, x: -10 });
    },
    () => {
      const tl = gsap.timeline();
      tl.to(phone, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, 0);
      rounds.forEach((r, i) => {
        const t = 0.9 + i * 0.85;
        tl.to(r, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' }, t);
        tl.call(
          () => {
            r.classList.add('lit');
            if (r.classList.contains('ok')) {
              const p = screenPoint(phone);
              metal?.ripple(p.x, p.y, 0.4);
            }
          },
          undefined,
          t + 0.2,
        );
      });
      beatsIn(tl, beats, 0.9 + rounds.length * 0.85 + 0.2);
    },
    0.4,
  );
}

/** Launch: fifteen days light left to right, slowing into the fifteenth, with the day counting in step. */
export function initLaunch(metal: Metal | null): void {
  const chapter = one<HTMLElement>('#launch');
  const scene = one<HTMLElement>('.sc-launch', chapter);
  const lap = one<HTMLElement>('.lap', scene);
  const toast = one<HTMLElement>('.toast', scene);
  const ticks = all<HTMLElement>('.ruler i', scene);
  const cnt = one<HTMLElement>('.cnt', scene);
  const beats = revealCopy(chapter);

  onceInView(
    scene,
    () => {
      dimBeats(beats);
      gsap.set(lap, { opacity: 0, y: 30 });
      gsap.set(toast, { opacity: 0, y: 14, scale: 0.96 });
      ticks.forEach((t) => t.classList.remove('lit', 'new', 'flash'));
      gsap.set(ticks, { scaleY: 0.15, opacity: 0 });
      cnt.textContent = '0';
    },
    () => {
      const tl = gsap.timeline();
      tl.to(lap, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' }, 0);
      tl.to(ticks, { scaleY: 1, opacity: 1, duration: 0.5, stagger: 0.02, ease: 'power3.out' }, 0.7);
      tl.addLabel('count', 1.2);
      const n = ticks.length;
      const span = 1.7;
      ticks.forEach((el, k) => {
        tl.call(
          () => {
            cnt.textContent = String(k);
            if (k === n - 1) {
              el.classList.add('new');
              return;
            }
            el.classList.add('lit', 'flash');
            window.setTimeout(() => el.classList.remove('flash'), 150);
          },
          undefined,
          `count+=${(span * Math.pow(k / (n - 1), 2.2)).toFixed(3)}`,
        );
      });
      tl.to(toast, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.6)' }, `count+=${span + 0.15}`);
      tl.call(
        () => {
          const p = screenPoint(toast);
          metal?.ripple(p.x, p.y, 0.35);
        },
        undefined,
        `count+=${span + 0.2}`,
      );
      beatsIn(tl, beats, `count+=${span + 0.8}`);
    },
    0.4,
  );
}
