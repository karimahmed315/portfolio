import { LENSES, ROOMS } from '../data/portfolioData';
import type { LensId, RoomId, Theme } from '../types/portfolio';
import { IconMoon, IconSearch, IconSun } from './Icons';

interface Props {
  lens: LensId;
  setLens: (l: LensId) => void;
  active: string;
  theme: Theme;
  toggleTheme: () => void;
  openPalette: () => void;
  onHome: () => void;
}

const hereLabel = (active: string): string => {
  if (active === 'top') return '';
  if (active === 'take') return 'Take it home';
  const room = ROOMS[active.replace('room-', '') as RoomId];
  if (room === undefined) throw new Error(`Header: unknown section "${active}"`);
  return room.title;
};

export function Header({ lens, setLens, active, theme, toggleTheme, openPalette, onHome }: Props) {
  return (
    <header className="bar">
      <div className="wrap bar__in">
        <a
          className="bar__name"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onHome();
          }}
        >
          Karim Abdou
        </a>
        <span className="bar__here" aria-live="polite">
          {hereLabel(active)}
        </span>
        <div className="lensbar" role="radiogroup" aria-label="Read the work as">
          {LENSES.map((l) => (
            <button key={l.id} role="radio" aria-checked={lens === l.id} onClick={() => setLens(l.id)}>
              {l.name}
            </button>
          ))}
        </div>
        <div className="bar__tools">
          <button className="iconbtn" onClick={openPalette} aria-label="Search the site and jump anywhere">
            <IconSearch />
            <kbd>Ctrl K</kbd>
          </button>
          <button
            className="iconbtn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to the daylight theme' : 'Switch to the after-hours theme'}
            title={theme === 'dark' ? 'Daylight' : 'After hours'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </div>
      <div className="bar__progress" aria-hidden="true" />
    </header>
  );
}
