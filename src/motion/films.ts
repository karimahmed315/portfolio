import { FILMS, RELEASES, type Film } from '../content/run';
import { screenPoint } from './copy';
import { all, gsap, narrow, one, reduce, type Timeline } from './env';
import type { Metal } from './metal';

/*
 * The How I work films (storyboard draft 15). The Frame walks a change through each step while a caption says what
 * happens there; then the film's own visual finishes the story (87 releases lighting left to right, nightly backups
 * and a restore drill, rules switching on). After it plays, every step opens on click or with the arrow keys.
 */

interface Visual {
  arm(): void;
  /** Tweens added as step `i` lands */
  onStep?(tl: Timeline, i: number): void;
  /** Tweens after the last step; returns the label the closing line should follow */
  finale(tl: Timeline, say: (html: string) => void): void;
}

function releases(film: HTMLElement, data: Film, detail: HTMLElement, metal: Metal | null): Visual {
  const ticks = all<HTMLElement>('.ticks i', film);
  const newest = ticks[ticks.length - 1];
  if (!newest || ticks.length !== RELEASES) throw new Error(`film ${data.id}: expected ${RELEASES} release ticks`);
  return {
    arm() {
      ticks.forEach((t) => t.classList.remove('lit', 'flash', 'new'));
      gsap.set(ticks, { scaleY: 0.15, opacity: 0 });
    },
    onStep(tl, i) {
      if (i === 0) tl.to(ticks, { scaleY: 1, opacity: 1, duration: 0.5, stagger: 0.006, ease: 'power3.out' }, '<');
    },
    finale(tl, say) {
      /* the count: releases light left to right, fast at first and slowing into the 87th, the number in step */
      tl.call(() => say(data.closing.replace('{n}', '<span class="cnt">0</span>')), undefined, '+=.25');
      tl.addLabel('count', '+=.45');
      const span = 1.8;
      const n = ticks.length;
      ticks.forEach((el, k) => {
        tl.call(
          () => {
            const c = detail.querySelector('.cnt');
            if (c) c.textContent = String(k + 1);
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
      tl.call(
        () => {
          gsap.fromTo(newest, { scaleY: 0.3 }, { scaleY: 1, duration: 0.6, ease: 'back.out(2.2)' });
          const p = screenPoint(newest);
          metal?.ripple(p.x, p.y, 0.4);
        },
        undefined,
        `count+=${span}`,
      );
    },
  };
}

function backups(film: HTMLElement, data: Film, metal: Metal | null): Visual {
  const nights = all<HTMLElement>('.nights i', film);
  const box = one<HTMLElement>('.nights', film);
  const rframe = one<HTMLElement>('.rframe', film);
  const backupStep = data.steps.findIndex((s) => s.t === 'Backups');
  const restoreStep = data.steps.findIndex((s) => s.t === 'Restore drill');
  if (backupStep < 0 || restoreStep < 0) throw new Error(`film ${data.id}: needs Backups and Restore drill steps`);
  const restored = nights[nights.length - 5];
  if (!restored) throw new Error(`film ${data.id}: not enough nights`);
  const over = (el: HTMLElement) => {
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - b.left - 7, width: r.width + 14 };
  };
  return {
    arm() {
      nights.forEach((t) => t.classList.remove('lit', 'flash', 'new'));
      gsap.set(nights, { scaleY: 0.15, opacity: 0 });
      gsap.set(rframe, { opacity: 0 });
    },
    onStep(tl, i) {
      if (i === 0) tl.to(nights, { scaleY: 1, opacity: 1, duration: 0.5, stagger: 0.02, ease: 'power3.out' }, '<');
      if (i === backupStep) {
        /* a backup lands each night, left to right */
        nights.forEach((el, k) => tl.call(() => el.classList.add('lit'), undefined, `<${(0.1 + k * 0.06).toFixed(2)}`));
      }
      if (i === restoreStep) {
        /* the drill: rewind along the nights to one backup, restore it, check it */
        const last = nights[nights.length - 1] as HTMLElement;
        tl.call(() => gsap.set(rframe, over(last)), undefined, '<')
          .to(rframe, { opacity: 1, duration: 0.25 }, '<')
          .to(rframe, { ...over(restored), duration: 0.7, ease: 'power3.inOut' }, '<.25')
          .call(
            () => {
              restored.classList.add('new');
              const p = screenPoint(restored);
              metal?.ripple(p.x, p.y, 0.35);
            },
            undefined,
            '>',
          );
      }
    },
    finale(tl, say) {
      tl.call(() => say(data.closing), undefined, '+=.6').to(rframe, { opacity: 0, duration: 0.5 }, '+=1.2');
    },
  };
}

function switches(film: HTMLElement, data: Film, metal: Metal | null): Visual {
  const items = all<HTMLElement>('.switches li', film);
  return {
    arm() {
      items.forEach((li) => li.classList.remove('on'));
    },
    onStep(tl, i) {
      const li = items[i];
      if (li) tl.call(() => li.classList.add('on'), undefined, '<.3');
    },
    finale(tl, say) {
      tl.call(
        () => {
          say(data.closing);
          const last = items[items.length - 1];
          if (last) {
            const p = screenPoint(last);
            metal?.ripple(p.x, p.y, 0.3);
          }
        },
        undefined,
        '+=.5',
      );
    },
  };
}

function initFilm(film: HTMLElement, data: Film, metal: Metal | null): void {
  const stepsBox = one<HTMLElement>('.steps', film);
  const steps = all<HTMLButtonElement>('.step', film);
  const frame = one<HTMLElement>('.fframe', film);
  const track = one<HTMLElement>('.track-line', film);
  const detail = one<HTMLElement>('.detail', film);
  const visual =
    data.visual === 'releases'
      ? releases(film, data, detail, metal)
      : data.visual === 'backups'
        ? backups(film, data, metal)
        : switches(film, data, metal);
  let tl: Timeline | null = null;
  let interactive = true;

  const frameVals = (i: number) => {
    const s = stepsBox.getBoundingClientRect();
    const r = (steps[i] as HTMLElement).getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, width: r.width, height: r.height };
  };
  const frameTo = (i: number, duration = 0) =>
    duration
      ? gsap.to(frame, { duration, ease: 'power3.inOut', overwrite: 'auto', ...frameVals(i) })
      : gsap.set(frame, frameVals(i));
  function say(html: string) {
    gsap.to(detail, {
      opacity: 0,
      y: 6,
      duration: 0.16,
      ease: 'power1.in',
      overwrite: 'auto',
      onComplete: () => {
        detail.innerHTML = `<p>${html}</p>`;
        gsap.to(detail, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
      },
    });
  }
  function select(i: number) {
    if (!interactive) return;
    const step = data.steps[i];
    if (!step) return;
    steps.forEach((s, k) => {
      s.setAttribute('aria-selected', String(k === i));
      s.tabIndex = k === i ? 0 : -1;
    });
    const html = `<b>${step.t}:</b> ${step.d}`;
    if (reduce) {
      frameTo(i);
      gsap.set(frame, { opacity: 1 });
      detail.innerHTML = `<p>${html}</p>`;
      return;
    }
    gsap.to(frame, { opacity: 1, duration: 0.2 });
    frameTo(i, 0.55);
    say(html);
  }
  steps.forEach((s, i) => {
    s.addEventListener('click', () => select(i));
    s.addEventListener('keydown', (e) => {
      const k = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
      if (!k) return;
      e.preventDefault();
      const n = (i + k + steps.length) % steps.length;
      steps[n]?.focus();
      select(n);
    });
  });

  function arm() {
    tl?.kill();
    interactive = false;
    steps.forEach((s) => {
      s.classList.remove('done');
      s.setAttribute('aria-selected', 'false');
    });
    visual.arm();
    gsap.set(track, narrow.matches ? { scaleY: 0, scaleX: 1 } : { scaleX: 0, scaleY: 1 });
    gsap.set(frame, { opacity: 0 });
    frameTo(0);
    detail.innerHTML = '<p>A change is ready.</p>';
    if (data.visual !== 'releases') detail.innerHTML = '<p>&nbsp;</p>';
  }
  function play() {
    arm();
    tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => void (interactive = true) });
    tl.to(
      track,
      narrow.matches
        ? { scaleY: 1, duration: 0.9, ease: 'power2.inOut' }
        : { scaleX: 1, duration: 0.9, ease: 'power2.inOut' },
    );
    tl.to(frame, { opacity: 1, duration: 0.35 }, '<.35');
    data.steps.forEach((step, i) => {
      const el = steps[i] as HTMLElement;
      if (i) tl?.add(frameTo(i, 0.62), '+=.28');
      tl?.call(
        () => {
          el.classList.add('done');
          say(step.s);
        },
        undefined,
        i ? '<.38' : '<.1',
      );
      if (tl) visual.onStep?.(tl, i);
    });
    visual.finale(tl, say);
    tl.to(frame, { opacity: 0, duration: 0.5 }, '+=.4');
  }

  addEventListener('resize', () => {
    if (tl?.isActive()) return;
    const sel = steps.findIndex((s) => s.getAttribute('aria-selected') === 'true');
    if (sel >= 0) frameTo(sel);
  });
  one<HTMLButtonElement>('.replay', film).addEventListener('click', play);

  if (reduce || !('IntersectionObserver' in window)) return;
  let played = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!played && e.intersectionRatio > 0 && e.intersectionRatio < 0.55) arm();
        if (!played && e.intersectionRatio >= 0.55) {
          played = true;
          play();
          io.disconnect();
        }
      }
    },
    { threshold: [0, 0.1, 0.55] },
  );
  io.observe(film);
}

export function initFilms(metal: Metal | null): void {
  for (const data of FILMS) initFilm(one<HTMLElement>(`[data-film="${data.id}"]`), data, metal);
}
