import { useLayoutEffect, useRef } from 'react';
import { PLATES } from '../data/portfolioData';
import { Shots } from './Shots';

/*
 * A plate opened into its case study. The screenshot carries the same view-transition name as on the
 * wall, so it morphs from the plate into place. Native <dialog> gives focus trapping, Escape and inertness.
 */
export function CaseView({ id, onClose }: { id: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const plate = PLATES.find((p) => p.id === id);
  if (plate === undefined) throw new Error(`CaseView: unknown plate "${id}"`);

  useLayoutEffect(() => {
    const d = dialog.current;
    if (d === null) throw new Error('CaseView: dialog missing');
    if (!d.open) d.showModal();
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    d.addEventListener('cancel', onCancel);
    return () => d.removeEventListener('cancel', onCancel);
  }, [onClose]);

  return (
    <dialog
      ref={dialog}
      className="case"
      aria-labelledby="case-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="case__in">
        <header className="case__head">
          <h2 id="case-title">{plate.title}</h2>
          <button className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="case__media">
          <Shots plate={plate} name={`shot-${plate.id}`} large />
        </div>
        <div className="case__body">
          <div className="case__story">
            <h3>The problem</h3>
            <p>{plate.story.problem}</p>
            <h3>What I did</h3>
            <p>{plate.story.did}</p>
            <h3>The result</h3>
            <p>{plate.story.result}</p>
          </div>
          <dl className="case__facts">
            <dt>Year</dt>
            <dd>{plate.year}</dd>
            <dt>Role</dt>
            <dd>{plate.role}</dd>
            <dt>Built with</dt>
            <dd>{plate.stack}</dd>
            <dt>Status</dt>
            <dd>{plate.status}</dd>
            {plate.credit !== undefined && (
              <>
                <dt>Credit</dt>
                <dd>{plate.credit}</dd>
              </>
            )}
          </dl>
        </div>
        <p className="proof case__proof">
          {plate.proof.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.label}
            </a>
          ))}
        </p>
      </div>
    </dialog>
  );
}
