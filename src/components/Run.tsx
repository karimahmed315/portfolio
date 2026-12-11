import { FILMS, RELEASES, RUN, type Film } from '../content/run';
import { Kicker } from './Chapter';

const NIGHTS = 30;

function Visual({ film }: { film: Film }) {
  switch (film.visual) {
    case 'releases':
      return (
        <div className="ticks" aria-hidden="true">
          {Array.from({ length: RELEASES }, (_, i) => (
            <i key={i} className={i === RELEASES - 1 ? 'lit new' : 'lit'} />
          ))}
        </div>
      );
    case 'backups':
      return (
        <div className="nights" aria-hidden="true">
          {Array.from({ length: NIGHTS }, (_, i) => (
            <i key={i} className="lit" />
          ))}
          <span className="rframe">
            <b />
            <b />
            <b />
            <b />
          </span>
        </div>
      );
    case 'switches':
      return (
        <ul className="switches" aria-hidden="true">
          {film.steps.map((s) => (
            <li key={s.t} className="on">
              <span className="sw" />
              <span>{s.t}</span>
            </li>
          ))}
        </ul>
      );
  }
}

function FilmCard({ film, index }: { film: Film; index: number }) {
  const closing = film.closing.replace('{n}', `<span class="cnt">${RELEASES}</span>`);
  return (
    <article className="film" data-film={film.id} data-visual={film.visual} aria-labelledby={`${film.id}-title`}>
      <p className="film-head">
        Film {index + 1} of {FILMS.length}
      </p>
      <h3 className="film-title" id={`${film.id}-title`}>
        {film.title}
      </h3>
      <div className="steps" role="tablist" aria-label={film.title}>
        <i className="track-line" aria-hidden="true" />
        <i className="fframe" aria-hidden="true">
          <b />
          <b />
          <b />
          <b />
        </i>
        {film.steps.map((s, i) => (
          <button
            key={s.t}
            type="button"
            className="step done"
            role="tab"
            id={`${film.id}-step-${i}`}
            aria-selected="false"
            aria-controls={`${film.id}-detail`}
            tabIndex={i === 0 ? 0 : -1}
          >
            <span className="node" aria-hidden="true" />
            <span className="lab">{s.t}</span>
          </button>
        ))}
      </div>
      <div className="detail" id={`${film.id}-detail`} role="tabpanel" aria-live="polite">
        <p dangerouslySetInnerHTML={{ __html: closing }} />
      </div>
      <div className="visual">
        <Visual film={film} />
      </div>
      <div className="film-foot">
        <p className="note">{film.note}</p>
        <button type="button" className="replay">
          Replay film
        </button>
      </div>
    </article>
  );
}

/** Chapter 6: how I work, as three short films that play once in view and then open step by step. */
export function Run() {
  return (
    <section id="run" className="chapter wide run" data-chapter="run" data-calm={0.4} aria-labelledby="run-title">
      <div className="ch-inner">
        <div className="ch-copy">
          <Kicker id="run" />
          <h2 className="ch-title" id="run-title">
            {RUN.title}
          </h2>
          <p className="ch-lede">{RUN.lede}</p>
        </div>
        <div className="films">
          {FILMS.map((f, i) => (
            <FilmCard key={f.id} film={f} index={i} />
          ))}
        </div>
        <p className="hiring">{RUN.hiring}</p>
      </div>
    </section>
  );
}
