import { createRenderer, type Command, type Metal, type ThemeName } from './metal-core';

export type { Metal, ThemeName } from './metal-core';
export { PALETTES } from './metal-core';

/*
 * Liquid metal: one fragment shader on one fixed canvas behind the film (see metal-core.ts). Where the browser can
 * hand a canvas to a worker, the metal runs there and the page never waits on it; elsewhere it runs on the page.
 * Either way the page talks to it through the same small set of commands, and it sleeps when the tab is hidden.
 */

/** `onGiveUp(reason)` runs once if the metal cannot run well here; the page then keeps its CSS light */
export function createMetal(canvas: HTMLCanvasElement, initial: ThemeName, onGiveUp: (reason: string) => void): Metal {
  let send: (cmd: Command) => void;
  let gaveUp = false;
  const give = (reason: string) => {
    if (gaveUp) return;
    gaveUp = true;
    onGiveUp(reason);
  };

  if ('transferControlToOffscreen' in canvas && typeof Worker !== 'undefined') {
    const worker = new Worker(new URL('./metal.worker.ts', import.meta.url), { type: 'module' });
    const offscreen = canvas.transferControlToOffscreen();
    worker.postMessage({ type: 'init', canvas: offscreen, initial }, [offscreen]);
    worker.onmessage = (e: MessageEvent<{ type: 'give'; reason: string }>) => {
      if (e.data.type === 'give') {
        give(e.data.reason);
        worker.terminate();
      }
    };
    worker.onerror = (e) => give(`the worker failed: ${e.message}`);
    send = (cmd) => {
      if (!gaveUp) worker.postMessage(cmd);
    };
  } else {
    send = createRenderer(
      canvas,
      initial,
      give,
      (cb) => requestAnimationFrame(cb),
      (id) => cancelAnimationFrame(id),
    );
  }

  const measure = () => {
    const r = canvas.getBoundingClientRect();
    send({ type: 'size', width: r.width, height: r.height, dpr: window.devicePixelRatio || 1 });
  };
  measure();
  new ResizeObserver(measure).observe(canvas);
  let wanted = false;
  const sync = () => send({ type: wanted && !document.hidden ? 'play' : 'stop' });
  document.addEventListener('visibilitychange', sync);

  return {
    play() {
      wanted = true;
      sync();
    },
    still() {
      send({ type: 'still' });
    },
    palette(name) {
      send({ type: 'palette', name, fade: false });
    },
    fade(name) {
      send({ type: 'palette', name, fade: true });
    },
    ripple(x, y, amp) {
      send({ type: 'ripple', x, y, amp });
    },
    calm(value, duration = 1.4) {
      send({ type: 'calm', value, duration });
    },
    veil(mode, strength) {
      send({ type: 'veil', mode, strength });
    },
  };
}
