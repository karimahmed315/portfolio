import { FOUNDATIONS, GROWTH } from '../data/portfolioData';
import type { Exhibit, Lens } from '../types/portfolio';
import { Fig, Room } from './Room';

function ExhibitView({ e }: { e: Exhibit }) {
  return (
    <article className="exhibit" aria-labelledby={`e-${e.id}`}>
      <div className="exhibit__text">
        <h3 id={`e-${e.id}`}>{e.title}</h3>
        <p className="exhibit__meta">
          {e.role}. {e.year}
        </p>
        <p>{e.body}</p>
        {e.note !== undefined && <p className="exhibit__note">{e.note}</p>}
        {e.proof !== undefined && (
          <p className="proof">
            {e.proof.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                {l.label}
              </a>
            ))}
          </p>
        )}
      </div>
      {e.figure !== undefined && <Fig value={e.figure.value} label={e.figure.label} />}
    </article>
  );
}

export function Growth({ lens }: { lens: Lens }) {
  const items = lens.growthOrder.map((id) => {
    const e = GROWTH.find((x) => x.id === id);
    if (e === undefined) throw new Error(`Growth: lens ${lens.id} names unknown exhibit "${id}"`);
    return e;
  });
  return (
    <Room id="growth" lens={lens}>
      <div className="exhibits">
        {items.map((e) => (
          <ExhibitView key={e.id} e={e} />
        ))}
      </div>
    </Room>
  );
}

export function Foundations({ lens }: { lens: Lens }) {
  return (
    <Room id="foundations" lens={lens}>
      <div className="exhibits exhibits--two">
        {FOUNDATIONS.map((e) => (
          <ExhibitView key={e.id} e={e} />
        ))}
      </div>
    </Room>
  );
}
