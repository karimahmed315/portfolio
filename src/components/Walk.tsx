import { useEffect, useRef } from 'react';
import type { CSSProperties, FocusEvent } from 'react';
import { PLATES } from '../data/portfolioData';
import type { Lens, Plate } from '../types/portfolio';
import { Fig, RoomHead } from './Room';
import { Shots } from './Shots';

const WALK = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

/*
 * The gallery walk: on wide screens the section pins and vertical scroll walks the wall sideways.
 * One transform per frame on the track, driven by the section's own position, so it stays on the compositor.
 */
function useWalk() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sec = section.current;
    const tr = track.current;
    if (sec === null || tr === null) throw new Error('Walk: refs missing');
    const mq = window.matchMedia(WALK);
    let dist = 0;
    let frame = 0;
    const paint = () => {
      frame = 0;
      if (dist <= 0) return;
      const r = sec.getBoundingClientRect();
      const run = sec.offsetHeight - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      tr.style.transform = `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)`;
      sec.style.setProperty('--walk', p.toFixed(4));
    };
    const measure = () => {
      if (!mq.matches) {
        dist = 0;
        sec.style.removeProperty('height');
        tr.style.removeProperty('transform');
        return;
      }
      dist = Math.max(0, tr.scrollWidth - window.innerWidth);
      sec.style.height = `${window.innerHeight + dist}px`;
      paint();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    mq.addEventListener('change', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
      mq.removeEventListener('change', measure);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* Keyboard focus inside the pinned wall scrolls the page to the matching point of the walk */
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    const sec = section.current;
    const tr = track.current;
    if (sec === null || tr === null || !window.matchMedia(WALK).matches) return;
    const target = e.target as HTMLElement;
    /* Keyboard only: a mouse click must not move the page between press and release */
    if (!target.matches(':focus-visible')) return;
    const panel = target.closest<HTMLElement>('.panel');
    if (panel === null) return;
    const dist = tr.scrollWidth - window.innerWidth;
    const p = dist > 0 ? Math.min(1, Math.max(0, (panel.offsetLeft - window.innerWidth * 0.08) / dist)) : 0;
    const top = sec.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + p * (sec.offsetHeight - window.innerHeight), behavior: 'auto' });
  };

  return { section, track, onFocus };
}

function Panel({ plate, open, openCase }: { plate: Plate; open: string | null; openCase: (id: string) => void }) {
  const style = { viewTransitionName: `plate-${plate.id}` } as CSSProperties;
  return (
    <article className={`panel panel--${plate.kind}`} style={style} aria-labelledby={`p-${plate.id}`}>
      <button
        className="panel__media"
        onClick={() => openCase(plate.id)}
        aria-label={`Open the ${plate.title} case study`}
      >
        <Shots plate={plate} name={open === plate.id ? undefined : `shot-${plate.id}`} />
      </button>
      <div className="panel__text">
        <h3 id={`p-${plate.id}`}>{plate.title}</h3>
        <p className="panel__outcome">{plate.outcome}</p>
        <Fig value={plate.figure.value} label={plate.figure.label} />
        <p className="proof">
          {plate.proof.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.label}
            </a>
          ))}
        </p>
        <button className="btn btn--ghost" onClick={() => openCase(plate.id)}>
          Read the case
        </button>
      </div>
    </article>
  );
}

export function Walk({ lens, open, openCase }: { lens: Lens; open: string | null; openCase: (id: string) => void }) {
  const { section, track, onFocus } = useWalk();
  const plates = lens.plateOrder.map((id) => {
    const p = PLATES.find((x) => x.id === id);
    if (p === undefined) throw new Error(`Walk: lens ${lens.id} names unknown plate "${id}"`);
    return p;
  });
  return (
    <section id="room-work" ref={section} className="walk" aria-labelledby="h-work" onFocus={onFocus}>
      <div className="walk__pin">
        <div className="walk__track" ref={track}>
          <div className="walk__intro">
            <RoomHead id="work" lens={lens} />
          </div>
          {plates.map((p) => (
            <Panel key={p.id} plate={p} open={open} openCase={openCase} />
          ))}
        </div>
        <div className="walk__progress" aria-hidden="true" />
      </div>
    </section>
  );
}
