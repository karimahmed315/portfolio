import { BUILD, LAUNCH, SCALE, SHIP } from './content/chapters';
import { Chapter } from './components/Chapter';
import { Chrome } from './components/Chrome';
import { Epilogue, Footer } from './components/Epilogue';
import { Run } from './components/Run';
import { Stage } from './components/Stage';
import { Grow } from './components/scenes/Grow';
import { BuildScene, LaunchScene, ScaleScene, ShipScene } from './components/scenes/Scenes';

/** The cursor: an exact point, a light Frame that frames controls, and the cube that "prototype" builds */
function Cursor() {
  return (
    <>
      <div id="cur" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div id="pt" aria-hidden="true" />
      <div id="cube" aria-hidden="true">
        <div className="cb">
          <i className="f1" />
          <i className="f2" />
          <i className="f3" />
          <i className="f4" />
          <i className="f5" />
          <i className="f6" />
        </div>
      </div>
    </>
  );
}

/**
 * "After the prototype": the whole site, rendered to HTML at build time (scripts/prerender.mjs).
 * No React runs in the browser; src/motion brings the prerendered page to life.
 */
export default function App() {
  return (
    <>
      <canvas id="metal" className="metal" aria-hidden="true" />
      <div className="glow" aria-hidden="true" />
      <Chrome />
      <main>
        <Stage />
        <Chapter id="build" calm={0.45} {...BUILD}>
          <BuildScene />
        </Chapter>
        <Chapter id="ship" calm={0.45} {...SHIP}>
          <ShipScene />
        </Chapter>
        <Chapter id="launch" calm={0.45} {...LAUNCH}>
          <LaunchScene />
        </Chapter>
        <Chapter id="scale" calm={0.4} {...SCALE}>
          <ScaleScene />
        </Chapter>
        <Grow />
        <Run />
        <Epilogue />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}
