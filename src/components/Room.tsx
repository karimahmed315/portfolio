import type { ReactNode } from 'react';
import { ROOMS } from '../data/portfolioData';
import { useInView } from '../lib/hooks';
import { useCountUp } from '../lib/motion';
import type { Lens, RoomId } from '../types/portfolio';

export function RoomHead({ id, lens }: { id: RoomId; lens: Lens }) {
  return (
    <div className="room__head">
      <h2 id={`h-${id}`}>{ROOMS[id].title}</h2>
      <p className="room__note reveal-swap" key={lens.id}>
        {lens.roomNotes[id]}
      </p>
    </div>
  );
}

export function Room({
  id,
  lens,
  inverse,
  children,
}: {
  id: RoomId;
  lens: Lens;
  inverse?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={`room-${id}`} className={`room${inverse ? ' room--inverse' : ''}`} aria-labelledby={`h-${id}`}>
      <div className="wrap">
        <RoomHead id={id} lens={lens} />
        {children}
      </div>
    </section>
  );
}

/* One real number with its label. The final value is in the markup; the count-up only animates it. */
export function Fig({ value, label }: { value: string; label: string }) {
  const [box, seen] = useInView<HTMLDivElement>();
  const num = useCountUp<HTMLSpanElement>(value, seen);
  return (
    <div className="fig" ref={box}>
      <p className="fig__value">
        <span className="fig__ghost" aria-hidden="true">
          {value}
        </span>
        <span className="fig__live" ref={num}>
          {value}
        </span>
      </p>
      <p className="fig__label">{label}</p>
    </div>
  );
}
