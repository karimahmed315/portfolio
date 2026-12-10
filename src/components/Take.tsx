import { CV, EMAIL, GITHUB, LANGUAGES, LINKEDIN, SKILLS } from '../data/portfolioData';
import type { Lens, Theme } from '../types/portfolio';
import { IconDownload } from './Icons';

/* Both editions are in the page; the theme decides which one shows, so the CV turns with the room. */
function CvPreview() {
  return (
    <div className="cvstack" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i} className={`cvstack__page cvstack__page--${i + 1}`}>
          <img
            className="cvstack__light"
            src={CV.light.pages[i]}
            width={900}
            height={1273}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <img
            className="cvstack__dark"
            src={CV.dark.pages[i]}
            width={900}
            height={1273}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
      ))}
    </div>
  );
}

export function Take({ lens, theme, toggleTheme }: { lens: Lens; theme: Theme; toggleTheme: () => void }) {
  const skills = lens.skillOrder.map((id) => {
    const s = SKILLS.find((x) => x.id === id);
    if (s === undefined) throw new Error(`Take: lens ${lens.id} names unknown skill group "${id}"`);
    return s;
  });
  const here = theme === 'dark' ? CV.dark : CV.light;
  const other = theme === 'dark' ? CV.light : CV.dark;
  return (
    <section id="take" className="room take" aria-labelledby="h-take">
      <div className="wrap take__grid">
        <CvPreview />
        <div className="take__text">
          <h2 id="h-take">Take it home</h2>
          <p className="take__lede">
            One CV, written for people and for the software that screens them. It follows this page:{' '}
            <button className="link" onClick={toggleTheme}>
              switch to {theme === 'dark' ? 'daylight' : 'after hours'}
            </button>{' '}
            and it turns with the room.
          </p>
          <div className="take__actions">
            <a className="btn btn--solid" href={here.file} download>
              <IconDownload />
              Download the CV
            </a>
            <a className="btn" href={other.file} download>
              {theme === 'dark' ? 'Daylight edition' : 'After-hours edition'}
            </a>
          </div>

          <h3 className="take__sub">Say hello</h3>
          <p className="contact">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p className="take__links">
            <a href={LINKEDIN} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={GITHUB} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <span>London, with UK right to work</span>
          </p>

          <h3 className="take__sub">Toolkit, most relevant to {lens.name.toLowerCase()} first</h3>
          <dl className="kit">
            {skills.map((s) => (
              <div key={s.id}>
                <dt>{s.name}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
            <div>
              <dt>Languages</dt>
              <dd>{LANGUAGES}</dd>
            </div>
          </dl>
        </div>
      </div>
      <footer className="wrap foot">
        <span>Public facts and my own output numbers only. Checked 23 Oct 2026.</span>
        <span>
          Keys: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> lens, <kbd>d</kbd> theme, <kbd>Ctrl K</kbd> search
        </span>
      </footer>
    </section>
  );
}
