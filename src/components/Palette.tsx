import { useEffect, useMemo, useRef, useState } from 'react';
import { CV, EMAIL, LENSES, PLATES, ROOMS, ROOM_IDS } from '../data/portfolioData';
import type { LensId, Theme } from '../types/portfolio';

interface Cmd {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  setLens: (l: LensId) => void;
  goTo: (r: string) => void;
  toggleTheme: () => void;
  theme: Theme;
  openCase: (id: string) => void;
}

export function Palette({ open, onClose, setLens, goTo, toggleTheme, theme, openCase }: Props) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQ('');
      setSel(0);
    }
  }
  const input = useRef<HTMLInputElement>(null);

  const cmds = useMemo<Cmd[]>(() => {
    const list: Cmd[] = [
      { id: 'top', label: 'Go to the top', hint: 'Room', run: () => goTo('top') },
      ...ROOM_IDS.map((r) => ({ id: r, label: `Go to ${ROOMS[r].title}`, hint: 'Room', run: () => goTo(r) })),
      { id: 'take', label: 'Go to the CV and contact', hint: 'Room', run: () => goTo('take') },
      ...PLATES.map((p) => ({
        id: `case-${p.id}`,
        label: `Open the ${p.title} case study`,
        hint: 'Case',
        run: () => openCase(p.id),
      })),
      ...LENSES.map((l) => ({
        id: `lens-${l.id}`,
        label: `Read the work as ${l.name}`,
        hint: 'Lens',
        run: () => setLens(l.id),
      })),
      {
        id: 'cv',
        label: 'Download the CV',
        hint: 'PDF',
        run: () => window.open(theme === 'dark' ? CV.dark.file : CV.light.file, '_blank'),
      },
      ...PLATES.flatMap((p) =>
        p.proof.map((l) => ({
          id: `${p.id}-${l.url}`,
          label: `${p.title}: ${l.label}`,
          hint: 'Proof link',
          run: () => window.open(l.url, '_blank', 'noopener'),
        })),
      ),
      { id: 'theme', label: 'Toggle daylight and after-hours theme', hint: 'Theme', run: toggleTheme },
      { id: 'mail', label: `Email ${EMAIL}`, hint: 'Contact', run: () => (window.location.href = `mailto:${EMAIL}`) },
    ];
    return list;
  }, [goTo, setLens, toggleTheme, theme, openCase]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? cmds.filter((c) => (c.label + ' ' + c.hint).toLowerCase().includes(t)) : cmds;
  }, [cmds, q]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [open]);

  if (!open) return null;

  const run = (c: Cmd | undefined) => {
    if (!c) return;
    onClose();
    setTimeout(c.run, 30);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSel((s) => Math.min(shown.length - 1, s + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(shown[sel]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  return (
    <div className="pal__veil" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pal" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKey}>
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          placeholder="Jump to a room, open a case study, switch lens"
          role="combobox"
          aria-expanded="true"
          aria-controls="pal-list"
          aria-activedescendant={shown[sel] ? `pal-${shown[sel].id}` : undefined}
          aria-label="Search commands"
        />
        <ul id="pal-list" role="listbox">
          {shown.map((c, i) => (
            <li key={c.id} id={`pal-${c.id}`} role="option" aria-selected={i === sel}>
              <button tabIndex={-1} onMouseMove={() => setSel(i)} onClick={() => run(c)}>
                <span>{c.label}</span>
                <span className="pal__hint">{c.hint}</span>
              </button>
            </li>
          ))}
        </ul>
        {shown.length === 0 && <p className="pal__empty">Nothing matches. Try a product name, such as Launch500.</p>}
        <p className="pal__foot">Arrow keys move, Enter runs, Esc closes</p>
      </div>
    </div>
  );
}
