import type { CSSProperties } from 'react';
import type { Plate, Shot } from '../types/portfolio';

function Img({ shot, sizes, eager }: { shot: Shot; sizes: string; eager?: boolean }) {
  const [small, large] = shot.widths;
  return (
    <img
      src={`/shots/${shot.base}-${large}.webp`}
      srcSet={`/shots/${shot.base}-${small}.webp ${small}w, /shots/${shot.base}-${large}.webp ${large}w`}
      sizes={sizes}
      width={large}
      height={Math.round(large / shot.ratio)}
      alt={shot.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

/*
 * The product's real screens: web products in a drawn browser window, apps as a fan of phones.
 * `name` is the view-transition name shared with the open case study, so the picture morphs between them.
 */
export function Shots({ plate, name, large }: { plate: Plate; name?: string; large?: boolean }) {
  const style = name ? ({ viewTransitionName: name } as CSSProperties) : undefined;
  if (plate.kind === 'web') {
    const shot = plate.shots[0];
    return (
      <div className="browser" style={style}>
        <div className="browser__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{plate.where}</span>
        </div>
        <Img shot={shot} sizes={large ? '(min-width: 1024px) 70vw, 100vw' : '(min-width: 1024px) 46vw, 92vw'} />
      </div>
    );
  }
  return (
    <div className={`fan fan--${plate.id}`} style={style}>
      {plate.shots.map((s) => (
        <div key={s.base} className="fan__phone">
          <Img shot={s} sizes={large ? '(min-width: 1024px) 18vw, 32vw' : '(min-width: 1024px) 13vw, 30vw'} />
        </div>
      ))}
    </div>
  );
}
