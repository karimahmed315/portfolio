import { EPILOGUE, FOUNDATIONS } from '../content/epilogue';
import { CV, LINKS, PERSON } from '../content/site';
import { Kicker } from './Chapter';

/** Chapter 7: where it started, then the CV and a way to reach me. */
export function Epilogue() {
  return (
    <section
      id="epilogue"
      className="chapter epilogue"
      data-chapter="epilogue"
      data-calm={0.3}
      aria-labelledby="epilogue-title"
    >
      <div className="ch-inner">
        <Kicker id="epilogue" />
        <ul className="foundations">
          {FOUNDATIONS.map((f) => (
            <li key={f.title}>
              <h3>{f.title}</h3>
              <p className="meta">{f.meta}</p>
              <p>{f.body}</p>
              {f.figure ? (
                <p className="figure">
                  <b>{f.figure.value}</b> {f.figure.label}
                </p>
              ) : null}
              {f.proof ? (
                <p className="proof">
                  <a href={f.proof.url} target="_blank" rel="noopener">
                    {f.proof.label}
                  </a>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        <h2 className="ep-title" id="epilogue-title">
          {EPILOGUE.title}
        </h2>
        <p className="ep-body">{EPILOGUE.body}</p>
        <div className="ep-actions">
          <a className="cvbtn" href={CV.dark} data-cv download>
            <span>Download the CV</span>
            <em>PDF, in the edition that matches this page</em>
          </a>
          <a className="mail" href={`mailto:${PERSON.email}`}>
            {PERSON.email}
          </a>
          <span className="elsewhere">
            <a href={LINKS.linkedin} target="_blank" rel="noopener">
              LinkedIn
            </a>
            <a href={LINKS.github} target="_blank" rel="noopener">
              GitHub
            </a>
          </span>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <span>© 2026 {PERSON.name}</span>
      <span>Set in Instrument Sans and Hanken Grotesk. Devices from LS Graphics.</span>
    </footer>
  );
}
