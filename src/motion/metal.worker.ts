import { createRenderer, type Command, type ThemeName } from './metal-core';

/*
 * The liquid metal, off the main thread. The page hands over its canvas (transferControlToOffscreen); this worker
 * creates the WebGL context, compiles the shader and draws every frame, so none of it can block scrolling, input
 * or the opening's timeline. The page only sends small commands.
 */

type Init = { type: 'init'; canvas: OffscreenCanvas; initial: ThemeName };
/** The parts of a dedicated worker's global scope this file uses (kept local, so worker typings stay out of the page) */
interface WorkerScope {
  onmessage: ((e: MessageEvent<Init | Command>) => void) | null;
  postMessage(message: unknown): void;
  requestAnimationFrame?: (cb: (t: number) => void) => number;
  cancelAnimationFrame?: (id: number) => void;
}
const scope = self as unknown as WorkerScope;
let send: ((cmd: Command) => void) | null = null;

scope.onmessage = (e: MessageEvent<Init | Command>) => {
  const msg = e.data;
  if (msg.type === 'init') {
    const rafImpl = scope.requestAnimationFrame?.bind(scope);
    const cafImpl = scope.cancelAnimationFrame?.bind(scope);
    const raf = rafImpl ?? ((cb: (t: number) => void) => Number(setTimeout(() => cb(performance.now()), 16)));
    const caf = cafImpl ?? ((id: number) => clearTimeout(id));
    send = createRenderer(msg.canvas, msg.initial, (reason) => scope.postMessage({ type: 'give', reason }), raf, caf);
    return;
  }
  if (!send) throw new Error(`metal worker: ${msg.type} arrived before init`);
  send(msg);
};
