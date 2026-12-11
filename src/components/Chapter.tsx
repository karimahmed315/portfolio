import type { ReactNode } from 'react';
import type { Proof } from '../content/chapters';
import { CHAPTERS, type ChapterId } from '../content/site';

interface Props {
  id: ChapterId;
  product?: string;
  title: string;
  lede: string;
  beats?: readonly string[];
  proof?: readonly Proof[];
  /** How calm the metal gets behind this chapter (0 lively, 1 still) */
  calm: number;
  /** Copy above a full-width scene instead of beside it */
  wide?: boolean;
  children: ReactNode;
}

export function chapterRef(id: ChapterId) {
  const ref = CHAPTERS.find((c) => c.id === id);
  if (!ref) throw new Error(`unknown chapter ${id}`);
  return ref;
}

export function Kicker({ id, product }: { id: ChapterId; product?: string }) {
  const ref = chapterRef(id);
  return (
    <p className="kicker">
      <b className="n">{ref.n}</b>
      <span>
        {ref.label}
        {product ? ':' : ''}
      </span>
      {product ? <span className="prod">{product}</span> : null}
    </p>
  );
}

export function ProofLinks({ proof }: { proof: readonly Proof[] }) {
  if (proof.length === 0) return null;
  return (
    <p className="proof">
      {proof.map((p) => (
        <a key={p.url} href={p.url} target="_blank" rel="noopener">
          {p.label}
        </a>
      ))}
    </p>
  );
}

/** One chapter of the film: the words on one side, the scene that plays on the other. */
export function Chapter({ id, product, title, lede, beats, proof, calm, wide = false, children }: Props) {
  return (
    <section
      id={id}
      className={wide ? 'chapter wide' : 'chapter'}
      data-chapter={id}
      data-calm={calm}
      aria-labelledby={`${id}-title`}
    >
      <div className="ch-inner">
        <div className="ch-copy">
          <Kicker id={id} product={product} />
          <h2 className="ch-title" id={`${id}-title`}>
            {title}
          </h2>
          <p className="ch-lede">{lede}</p>
          {beats && beats.length > 0 ? (
            <ol className="beats">
              {beats.map((b) => (
                <li key={b} className="lit">
                  <span className="node" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ol>
          ) : null}
          {proof ? <ProofLinks proof={proof} /> : null}
        </div>
        <div className="scene">{children}</div>
      </div>
    </section>
  );
}
