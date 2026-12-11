import { CV } from '../content/site';
import { all, one, reduce } from './env';
import type { Metal, ThemeName } from './metal';

const KEY = 'theme';
const root = document.documentElement;
const systemLight = matchMedia('(prefers-color-scheme: light)');

export function currentTheme(): ThemeName {
  const t = root.dataset.theme;
  if (t === 'dark' || t === 'light') return t;
  return systemLight.matches ? 'light' : 'dark';
}

/** The CV in the edition that matches the page, and a button label that says where it goes */
function sync(): void {
  const theme = currentTheme();
  for (const a of all<HTMLAnchorElement>('[data-cv]')) a.href = theme === 'light' ? CV.light : CV.dark;
  one<HTMLButtonElement>('[data-theme-toggle]').setAttribute(
    'aria-label',
    theme === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme',
  );
}

function remember(theme: ThemeName): void {
  try {
    localStorage.setItem(KEY, theme);
  } catch (error) {
    // Storage can be blocked (private windows, strict settings); the choice still applies for this visit.
    console.warn('theme: could not remember the choice', error);
  }
}

/** A change of theme is the light changing: colours ease across while the metal blends its lights in order. */
export function initTheme(metal: Metal | null): void {
  let timer = 0;
  sync();
  one<HTMLButtonElement>('[data-theme-toggle]').addEventListener('click', () => {
    const next: ThemeName = currentTheme() === 'dark' ? 'light' : 'dark';
    if (!reduce) root.classList.add('theming');
    window.clearTimeout(timer);
    root.dataset.theme = next;
    remember(next);
    sync();
    if (metal) {
      if (reduce) metal.palette(next);
      else metal.fade(next);
    }
    timer = window.setTimeout(() => root.classList.remove('theming'), 1300);
  });
  systemLight.addEventListener('change', () => {
    if (root.dataset.theme) return;
    sync();
    metal?.fade(currentTheme());
  });
}
