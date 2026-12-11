import { CHAPTERS, CV, PERSON, tourLength } from '../content/site';

/**
 * The fixed frame around the film: who and where at the top, the chapter rail and the tour at the bottom.
 * Everything here is real markup, so it works with scripts off; motion only fades it in after the opening.
 */
export function Chrome() {
  return (
    <>
      <a className="skiplink" href="#build">
        Skip to the work
      </a>
      <div className="scrim scrim-top" aria-hidden="true" />
      <div className="scrim scrim-bottom" aria-hidden="true" />
      <header className="chrome chrome-top" data-chrome>
        <a className="who" href="#prologue">
          <span className="who-name">{PERSON.name}</span>
          <span className="who-role">{PERSON.role}</span>
        </a>
        <div className="tools">
          <span className="clk">
            {PERSON.city} <b data-clock>London time</b>
          </span>
          <button type="button" className="theme-btn" data-theme-toggle aria-label="Switch theme">
            Theme
          </button>
          <a className="cv-link" href={CV.dark} data-cv download>
            CV
          </a>
        </div>
      </header>
      <nav className="chrome rail" aria-label="Chapters" data-chrome>
        <i className="marker" aria-hidden="true" />
        {CHAPTERS.map((c) => (
          <a key={c.id} href={`#${c.id}`} data-rail={c.id} className={c.n === 0 ? 'on' : undefined}>
            <b className="n">{c.n}</b>
            <span className="t">{c.label}</span>
          </a>
        ))}
      </nav>
      <div className="chrome cta" data-chrome>
        <button type="button" className="playbtn open" data-tour aria-label={`Play the tour, ${tourLength()}`}>
          <span className="pi" aria-hidden="true" />
          <span className="pt" aria-hidden="true">
            <span>
              <span className="pt-play">
                Play the tour<em>{tourLength()}</em>
              </span>
              <span className="pt-pause">Pause the tour</span>
            </span>
          </span>
        </button>
        <a className="skip" href="#build">
          Skip to the work
        </a>
      </div>
      <div className="captions" aria-live="polite" hidden>
        <p className="cap-text" />
        <p className="cap-keys">Space pauses. Escape hands control back to you.</p>
        <i className="cap-bar" aria-hidden="true" />
      </div>
    </>
  );
}
