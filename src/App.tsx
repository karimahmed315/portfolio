import { useCallback, useEffect, useRef, useState } from 'react';
import { LENSES, ROOM_IDS } from './data/portfolioData';
import { sectionId, useActiveSection, useLens, useReveal, useTheme } from './lib/hooks';
import { morph, useScrollProgress } from './lib/motion';
import { CaseView } from './components/CaseView';
import { Foundations, Growth } from './components/Exhibits';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Method } from './components/Method';
import { Palette } from './components/Palette';
import { Take } from './components/Take';
import { Walk } from './components/Walk';
import type { LensId } from './types/portfolio';

const SECTION_IDS = ['top', ...ROOM_IDS.map((r) => sectionId(r)), 'take'];

export const App: React.FC = () => {
  const { lens: lensId, initialRoom, setLens, goTo } = useLens();
  const { theme, toggle } = useTheme();
  const [palette, setPalette] = useState(false);
  const [openCase, setOpenCase] = useState<string | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const lens = LENSES.find((l) => l.id === lensId);
  if (lens === undefined) throw new Error(`App: unknown lens "${lensId}"`);
  const active = useActiveSection(SECTION_IDS);
  useReveal(lens.id);
  useScrollProgress();
  const toggleTheme = useCallback(() => morph(toggle, 'theme'), [toggle]);

  /* Go to the room named in the URL hash, on load and whenever the hash names a new one */
  useEffect(() => {
    if (initialRoom === null) return;
    const t = setTimeout(() => goTo(initialRoom), 60);
    return () => clearTimeout(t);
  }, [initialRoom, goTo]);

  useEffect(() => {
    document.documentElement.setAttribute('data-lens', lens.id);
  }, [lens.id]);

  /* The camera move: plates and statement carry view-transition names, so a lens change reshuffles them in place */
  const chooseLens = useCallback((id: LensId) => morph(() => setLens(id), 'lens'), [setLens]);

  const showCase = useCallback((id: string) => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    morph(() => setOpenCase(id), 'case');
  }, []);
  const closeCase = useCallback(() => {
    morph(() => setOpenCase(null), 'case');
    returnFocus.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if (palette || openCase !== null || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      /* Keyboard shortcuts are repeated actions: they switch instantly, without the transition */
      if (e.key === '1' || e.key === '2' || e.key === '3') setLens(LENSES[Number(e.key) - 1].id);
      else if (e.key === 'd') toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [palette, openCase, setLens, toggle]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to the work
      </a>
      <Header
        lens={lens.id}
        setLens={chooseLens}
        active={active}
        theme={theme}
        toggleTheme={toggleTheme}
        openPalette={() => setPalette(true)}
        onHome={() => goTo('top')}
      />
      <main id="main">
        <Hero lens={lens} setLens={chooseLens} theme={theme} goTo={goTo} />
        <Walk lens={lens} open={openCase} openCase={showCase} />
        <Method lens={lens} />
        <Growth lens={lens} />
        <Foundations lens={lens} />
        <Take lens={lens} theme={theme} toggleTheme={toggleTheme} />
      </main>
      {openCase !== null && <CaseView id={openCase} onClose={closeCase} />}
      <Palette
        open={palette}
        onClose={() => setPalette(false)}
        setLens={chooseLens}
        goTo={goTo}
        toggleTheme={toggleTheme}
        theme={theme}
        openCase={showCase}
      />
    </>
  );
};

export default App;
