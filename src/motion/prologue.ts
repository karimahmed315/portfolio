import { all, gsap, narrow, one, reduce, splitLines, type Timeline } from './env';
import type { Metal } from './metal';

/*
 * The opening, exactly as storyboard draft 15: a caret blinks in an empty file and becomes the Frame; 99 Data Rooms
 * rises into it on a laptop and, without stopping, drifts to its place as the Frame opens to the edges and the metal
 * pushes out with a swell; Launch500 and the phone arrive; the name rises and gains weight; "Anyone can build a
 * prototype now." lands alone; the rest follows a line at a time; the chrome arrives last.
 */

const root = document.documentElement;
const keepProto = (w: string) => (w === 'prototype' ? '<span class="proto">prototype</span>' : w);

export interface Prologue {
  /** Resolves when the opening has finished (or was skipped) */
  done: Promise<void>;
}

export function initPrologue(metal: Metal | null): Prologue {
  const stage = one<HTMLElement>('.stage');
  const frame = one<HTMLElement>('.frame', stage);
  const corners = all<HTMLElement>('i', frame);
  const caret = one<HTMLElement>('.caret', stage);
  const metalCanvas = one<HTMLCanvasElement>('#metal');
  const devs = {
    dr: one<HTMLElement>('.dev-dr', stage),
    l5: one<HTMLElement>('.dev-l5', stage),
    ph: one<HTMLElement>('.dev-ph', stage),
  };
  const floats = all<HTMLElement>('.float', stage);
  const chars = all<HTMLElement>('.name .ch', stage);
  const l1El = one<HTMLElement>('.line .l1', stage);
  const l2El = one<HTMLElement>('.line .l2', stage);
  const chrome = all<HTMLElement>('[data-chrome]');
  const playBtn = one<HTMLElement>('.playbtn');
  const rest = parseFloat(getComputedStyle(root).getPropertyValue('--w-rest'));
  const from = parseFloat(getComputedStyle(root).getPropertyValue('--w-from'));
  let idle: gsap.core.Tween[] = [];
  let pulseTimer = 0;
  let tl: Timeline | null = null;

  metal?.veil(narrow.matches ? 2 : 1, 0.52);
  narrow.addEventListener('change', () => metal?.veil(narrow.matches ? 2 : 1, 0.52));

  /** The devices rise a little as a swell passes under them, nearest first */
  function lift(x: number, y: number) {
    for (const d of [devs.l5, devs.dr, devs.ph]) {
      const r = d.getBoundingClientRect();
      const dx = (r.left + r.width / 2) / innerWidth - x;
      const dy = (r.top + r.height / 2) / innerHeight - y;
      gsap.fromTo(
        one('.float', d),
        { scale: 1 },
        {
          scale: 1.01,
          duration: 0.55,
          ease: 'sine.out',
          yoyo: true,
          repeat: 1,
          delay: Math.hypot(dx, dy) * 1.1,
          overwrite: false,
        },
      );
    }
  }
  function pulse() {
    if (!metal || stage.getBoundingClientRect().bottom < innerHeight * 0.3) return;
    const x = 0.55 + Math.random() * 0.35;
    const y = 0.2 + Math.random() * 0.6;
    metal.ripple(x, y, 0.24);
    lift(x, y);
  }
  function stopIdle() {
    idle.forEach((t) => t.kill());
    idle = [];
    window.clearInterval(pulseTimer);
  }
  /** After the opening the stage never sits dead: devices drift, and a soft swell passes every nine seconds */
  function startIdle() {
    stopIdle();
    if (reduce) return;
    pulseTimer = window.setInterval(pulse, 9000);
    floats.forEach((f, i) => {
      idle.push(
        gsap.to(f, {
          y: i % 2 ? 7 : -7,
          rotation: i % 2 ? 0.5 : -0.4,
          duration: 4.6 + i * 0.9,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: i * 0.4,
        }),
      );
    });
  }

  /** The visible extent of the laptop, so the Frame can border it with room to breathe */
  function devBox(dev: HTMLElement) {
    const r = one('.devimg', dev).getBoundingClientRect();
    return { l: r.left, t: r.top, r: r.right, b: r.bottom };
  }
  function centreOffset(dev: HTMLElement) {
    const s = stage.getBoundingClientRect();
    const b = devBox(dev);
    return { x: s.left + s.width / 2 - (b.l + b.r) / 2, y: s.top + s.height * 0.48 - (b.t + b.b) / 2 };
  }

  function lines() {
    return { l1: splitLines(l1El, keepProto), l2: splitLines(l2El) };
  }

  function play(): Promise<void> {
    stopIdle();
    const { l1, l2 } = lines();
    playBtn.classList.remove('open');
    gsap.set([devs.dr, devs.l5, devs.ph, ...floats], { clearProps: 'transform,opacity' });
    gsap.set(devs.dr, { scale: 1.18 });
    const c = centreOffset(devs.dr);
    gsap.set(devs.dr, { x: c.x, y: c.y });
    const s = stage.getBoundingClientRect();
    const bx = devBox(devs.dr);
    const pad = s.width * 0.035;
    /* The Frame's corners move by transform, relative to where CSS puts them at rest (the stage edges). Its box never
       changes, so the opening causes no layout shift and the motion stays on the compositor. */
    gsap.set(corners, { clearProps: 'transform' });
    const f = frame.getBoundingClientRect();
    const home = { l: f.left - s.left, t: f.top - s.top, r: f.right - s.left, b: f.bottom - s.top };
    const clampX = (v: number) => Math.max(s.width * 0.02, Math.min(s.width * 0.98, v));
    const clampY = (v: number) => Math.max(s.height * 0.02, Math.min(s.height * 0.98, v));
    const around = {
      l: clampX(bx.l - s.left - pad),
      t: clampY(bx.t - s.top - pad),
      r: clampX(bx.r - s.left + pad),
      b: clampY(bx.b - s.top + pad),
    };
    const box = { l: s.width / 2, t: s.height / 2, r: s.width / 2, b: s.height / 2 };
    const [tlc, trc, blc, brc] = corners;
    const paintFrame = () => {
      if (tlc) gsap.set(tlc, { x: box.l - home.l, y: box.t - home.t });
      if (trc) gsap.set(trc, { x: box.r - home.r, y: box.t - home.t });
      if (blc) gsap.set(blc, { x: box.l - home.l, y: box.b - home.b });
      if (brc) gsap.set(brc, { x: box.r - home.r, y: box.b - home.b });
    };

    /* 0.01, not 0: invisible to the eye, but painted, so the browser records the laptop as the page's largest paint
       when it first appears (an element first painted at 0 and revealed by a compositor fade is never recorded) */
    gsap.set(devs.dr, { y: c.y + 60, opacity: 0.01 });
    gsap.set(chars, { '--w': from, yPercent: 60, opacity: 0 });
    gsap.set([...l1, ...l2], { yPercent: 105, opacity: 0 });
    gsap.set(chrome, { opacity: 0, y: 6 });
    paintFrame();
    gsap.set(frame, { opacity: 0 });
    gsap.set(caret, { opacity: 1, scaleY: 1 });
    gsap.set(devs.l5, { opacity: 0, scale: 0.86, y: -12 });
    gsap.set(devs.ph, { opacity: 0, y: s.width * 0.16, rotation: 5 });
    gsap.set(metalCanvas, { opacity: 0 });
    metal?.play();
    root.classList.remove('arming');

    return new Promise((resolve) => {
      /* On a machine that cannot keep up (software rendering), the timeline slows rather than skips frames. Real
         time wins: whatever happens, the finished frame is on screen fifteen seconds after the opening began. */
      const failsafe = window.setTimeout(() => {
        if (tl?.isActive()) {
          console.warn('prologue: this device is running slowly, so the opening jumps to its last frame');
          tl.progress(1);
        }
      }, 15000);
      tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete: () => {
          window.clearTimeout(failsafe);
          startIdle();
          resolve();
        },
      });
      tl.to(caret, { opacity: 0, duration: 0.05, repeat: 3, yoyo: true, repeatDelay: 0.26, ease: 'none' }, 0.2)
        .to(caret, { scaleY: 0, duration: 0.2, ease: 'power2.in' })
        .addLabel('open', '<.05')
        .to(frame, { opacity: 1, duration: 0.9, ease: 'power3.inOut' }, 'open')
        .to(box, { ...around, duration: 0.9, ease: 'power3.inOut', onUpdate: paintFrame }, 'open')
        .to(devs.dr, { opacity: 1, duration: 0.8, ease: 'power1.out' }, 'open+=.2')
        .to(devs.dr, { y: 0, duration: 2.1, ease: 'power3.out' }, 'open+=.2')
        .addLabel('group', 'open+=1')
        .to(devs.dr, { x: 0, scale: 1, duration: 1.55, ease: 'power2.inOut' }, 'group')
        .to(
          box,
          {
            ...home,
            duration: 1.55,
            ease: 'power2.inOut',
            onUpdate: paintFrame,
            onComplete: () => void gsap.set(corners, { clearProps: 'transform' }),
          },
          'group',
        )
        .to(metalCanvas, { opacity: 1, duration: 1.6, ease: 'power2.out' }, 'group')
        .call(
          () => {
            metal?.ripple(0.5, 0.46, 0.55);
            lift(0.5, 0.46);
          },
          undefined,
          'group+=.05',
        )
        .to(devs.l5, { opacity: 1, scale: 1, y: 0, duration: 1.3, ease: 'power3.out' }, 'group+=.35')
        .to(devs.ph, { opacity: 1, y: 0, rotation: 0, duration: 1.2, ease: 'power3.out' }, 'group+=.65')
        .to(chars, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.05 }, 'group+=.9')
        .to(chars, { '--w': rest, duration: 1.2, stagger: 0.05, ease: 'power3.inOut' }, 'group+=1.15')
        .addLabel('lead', 'group+=2.3')
        .to(l1, { yPercent: 0, opacity: 1, duration: 1.0, stagger: 0.1 }, 'lead')
        .addLabel('rest', 'lead+=1.1')
        .to(l2, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.16 }, 'rest')
        .to(
          chrome,
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out', clearProps: 'transform' },
          `rest+=${(0.5 + l2.length * 0.16).toFixed(2)}`,
        )
        .call(() => playBtn.classList.add('open'), undefined, '>.3');
    });
  }

  /** Arriving mid-page, or asking for less motion: the final frame, still alive where motion is allowed */
  function settle(): Promise<void> {
    lines();
    root.classList.remove('arming');
    if (metal) {
      if (reduce) metal.still();
      else metal.play();
    }
    startIdle();
    return Promise.resolve();
  }

  let resizeTimer = 0;
  addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!tl || !tl.isActive()) lines();
    }, 200);
  });

  const midPage = window.scrollY > innerHeight * 0.4 || location.hash.length > 1;
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const done = reduce || midPage ? fonts.then(settle) : fonts.then(play);
  return { done };
}
