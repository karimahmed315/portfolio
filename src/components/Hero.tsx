import { useEffect, useRef, useState } from 'react';
import { CHECKS, CV, LENSES } from '../data/portfolioData';
import { prefersReducedMotion } from '../lib/hooks';
import type { Lens, LensId, Theme } from '../types/portfolio';
import { IconDownload } from './Icons';
import { Typeset } from './Typeset';

/* The shader loads after first paint, so it never competes with the headline for the main thread */
function useInk() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (el === null) throw new Error('Hero: ink canvas missing');
    let stop: (() => void) | null = null;
    let cancelled = false;
    const begin = () => {
      import('../lib/ink').then(({ startInk }) => {
        if (cancelled) return;
        const handle = startInk(el, prefersReducedMotion());
        if (handle !== null) {
          el.classList.add('is-on');
          stop = handle.stop;
        }
      });
    };
    /* Safari has no requestIdleCallback; a short timeout after paint does the same job there */
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const idle = hasIdle ? window.requestIdleCallback(begin, { timeout: 1200 }) : window.setTimeout(begin, 400);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      stop?.();
    };
  }, []);
  return canvas;
}

interface Props {
  lens: Lens;
  setLens: (l: LensId) => void;
  theme: Theme;
  goTo: (place: string) => void;
}

export function Hero({ lens, setLens, theme, goTo }: Props) {
  const canvas = useInk();
  /*
   * The statement arrives still (it is the largest paint, so animating it delays LCP) and retypes itself
   * only when the visitor switches lens, where the motion means something.
   */
  const firstLens = useRef(lens.id);
  const [retype, setRetype] = useState(false);
  useEffect(() => {
    if (lens.id !== firstLens.current) setRetype(true);
  }, [lens.id]);
  const cv = theme === 'dark' ? CV.dark : CV.light;
  return (
    <section id="top" className="hero" aria-labelledby="name">
      <canvas ref={canvas} className="hero__ink" aria-hidden="true" />
      <div className="wrap hero__in">
        <h1 id="name" className="hero__name">
          <Typeset text="Karim Abdou" step={42} delay={80} blur />
        </h1>
        <p className="hero__role">Technical generalist across product, engineering and growth. London.</p>

        <p className={retype ? 'hero__statement is-retyped' : 'hero__statement'} key={lens.id}>
          <Typeset text={lens.statement} step={11} delay={420} />
        </p>
        <p className="hero__lede reveal-swap" key={`${lens.id}-lede`}>
          {lens.lede}
        </p>

        <div className="hero__actions">
          <a className="btn btn--solid" href={cv.file} download>
            <IconDownload />
            Download the CV
          </a>
          <a
            className="btn"
            href={`#${lens.id}/work`}
            onClick={(e) => {
              e.preventDefault();
              goTo('work');
            }}
          >
            See the work
          </a>
        </div>

        <div className="hero__lens">
          <p className="hero__lens-q" id="lens-q">
            Read the work as
          </p>
          <div className="lenses" role="radiogroup" aria-labelledby="lens-q">
            {LENSES.map((l) => (
              <button
                key={l.id}
                role="radio"
                aria-checked={lens.id === l.id}
                className="lens"
                onClick={() => setLens(l.id)}
              >
                <strong>{l.name}</strong>
                <span>{l.blurb}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="hero__checks">
          <span>Check it yourself</span>
          {CHECKS.map((c) => (
            <a key={c.url} href={c.url} target="_blank" rel="noreferrer">
              {c.label}
            </a>
          ))}
        </p>
      </div>
    </section>
  );
}
