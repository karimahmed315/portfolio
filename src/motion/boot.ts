import { initClock } from './clock';
import { initCursor } from './cursor';
import { one, reduce } from './env';
import { initFilms } from './films';
import { createMetal, type Metal } from './metal';
import { initPrologue } from './prologue';
import { initRail } from './rail';
import { initBuild } from './scenes/build';
import { initGrow } from './scenes/grow';
import { initLaunch, initShip } from './scenes/products';
import { initScale } from './scenes/scale';
import { currentTheme, initTheme } from './theme';
import { initTour } from './tour';

/** WebGL can be missing or blocked; the page then keeps its CSS light (the .glow layer), and says so in the console */
function metalOrNull(): Metal | null {
  const root = document.documentElement;
  const canvas = one<HTMLCanvasElement>('#metal');
  try {
    const metal = createMetal(canvas, currentTheme(), (reason) => {
      console.warn(`metal: ${reason}, so the CSS light is used instead`);
      canvas.style.transition = 'opacity .8s';
      canvas.style.opacity = '0';
      root.classList.remove('has-metal');
    });
    root.classList.add('has-metal');
    return metal;
  } catch (error) {
    console.error('metal: falling back to the CSS gradient', error);
    return null;
  }
}

/** Brings the prerendered page to life. Every module reads the page it is given and fails loudly if it is not there. */
export function boot(): void {
  const metal = metalOrNull();
  if (reduce) metal?.still();
  initTheme(metal);
  initClock();
  initPrologue(metal);
  initRail(metal);
  initCursor();
  initBuild(metal);
  initShip(metal);
  initLaunch(metal);
  initScale(metal);
  initGrow(metal);
  initFilms(metal);
  initTour();
}
