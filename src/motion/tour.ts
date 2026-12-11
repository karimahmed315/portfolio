import { CHAPTERS, TOUR_SECONDS } from '../content/site';
import { gsap, one, reduce, type Timeline } from './env';

/*
 * Play the tour: the whole film, hands-free, in about ninety seconds. The page glides to each chapter and drifts
 * through it while its scenes play, with a caption for each. Space pauses; Escape, a wheel, a touch or a scroll key
 * hands control straight back, wherever you are.
 */

export function initTour(): void {
  const root = document.documentElement;
  const btn = one<HTMLButtonElement>('[data-tour]');
  const captions = one<HTMLElement>('.captions');
  const text = one<HTMLElement>('.cap-text', captions);
  const bar = one<HTMLElement>('.cap-bar', captions);
  let tl: Timeline | null = null;

  const label = () =>
    btn.setAttribute(
      'aria-label',
      !tl ? (btn.dataset.label ?? 'Play the tour') : tl.paused() ? 'Resume the tour' : 'Pause the tour',
    );
  btn.dataset.label = btn.getAttribute('aria-label') ?? 'Play the tour';

  function stop() {
    if (!tl) return;
    tl.kill();
    tl = null;
    root.classList.remove('touring', 'tour-paused');
    captions.hidden = true;
    removeEventListener('wheel', stop);
    removeEventListener('touchstart', stop);
    label();
  }
  function togglePause() {
    if (!tl) return;
    tl.paused(!tl.paused());
    root.classList.toggle('tour-paused', tl.paused());
    label();
  }
  function caption(i: number) {
    const c = CHAPTERS[i];
    if (c) text.innerHTML = `<b>${c.label}:</b> ${c.caption}`;
  }

  function start() {
    stop();
    root.classList.add('touring');
    captions.hidden = false;
    const glide = reduce ? 0.01 : 1.2;
    tl = gsap.timeline({ onComplete: stop });
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: TOUR_SECONDS, ease: 'none' }, 0);
    let t = 0;
    CHAPTERS.forEach((c, i) => {
      const el = one<HTMLElement>(`#${c.id}`);
      tl?.call(() => caption(i), undefined, t);
      tl?.to(window, { scrollTo: { y: el, autoKill: false }, duration: glide, ease: 'power2.inOut' }, t);
      /* drift through a chapter taller than the screen, so each of its scenes comes into view and plays */
      const drift = Math.max(0, c.hold - glide - 1.5);
      tl?.to(
        window,
        {
          scrollTo: { y: el.offsetTop + Math.max(0, el.offsetHeight - innerHeight), autoKill: false },
          duration: drift,
          ease: 'sine.inOut',
        },
        t + glide + 0.8,
      );
      t += c.hold;
    });
    /* a person taking over ends the tour at once */
    addEventListener('wheel', stop, { passive: true, once: true });
    addEventListener('touchstart', stop, { passive: true, once: true });
    label();
  }

  btn.addEventListener('click', () => {
    if (!tl) start();
    else togglePause();
  });
  addEventListener('keydown', (e) => {
    if (!tl) return;
    if (e.key === 'Escape') stop();
    else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      togglePause();
    } else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) stop();
  });
  /* the rail and "Skip to the work" are ways out too */
  document.addEventListener('click', (e) => {
    if (tl && e.target instanceof Element && e.target.closest('a[href^="#"]')) stop();
  });
}
