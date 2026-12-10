import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';
import { LENS_IDS, ROOM_IDS } from '../data/portfolioData';
import type { LensId, RoomId, Theme } from '../types/portfolio';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches;

const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/* ---------- hash: #lens or #lens/room ---------- */
type Place = RoomId | 'top' | 'take';
interface HashState {
  lens: LensId;
  room: Place | null;
}

const parseHash = (): HashState => {
  const [l, r] = window.location.hash.replace(/^#\/?/, '').split('/');
  const lens = (LENS_IDS as readonly string[]).includes(l) ? (l as LensId) : 'engineering';
  const valid: readonly string[] = [...ROOM_IDS, 'top', 'take'];
  return { lens, room: r !== undefined && valid.includes(r) ? (r as Place) : null };
};

export const sectionId = (place: string): string => (place === 'top' || place === 'take' ? place : `room-${place}`);

/* The page is prerendered with the default lens; the hash is read after hydration so both renders match */
const DEFAULT_STATE: HashState = { lens: 'engineering', room: null };

export function useLens() {
  const [state, setState] = useState<HashState>(DEFAULT_STATE);

  useEffect(() => {
    const onHash = () => setState(parseHash());
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const writeHash = (lens: LensId, room: string | null) => {
    const next = room === null ? `#${lens}` : `#${lens}/${room}`;
    if (window.location.hash !== next) window.history.replaceState(null, '', next);
  };

  const setLens = useCallback((lens: LensId) => {
    writeHash(lens, null);
    setState({ lens, room: null });
  }, []);

  const goTo = useCallback((place: string) => {
    const el = document.getElementById(sectionId(place));
    if (!el) throw new Error(`goTo: no section for "${place}"`);
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    writeHash(parseHash().lens, place === 'top' ? null : place);
  }, []);

  return { lens: state.lens, initialRoom: state.room, setLens, goTo };
}

/*
 * ---------- theme ----------
 * The inline script in index.html sets data-theme before paint, so colours are right from the first frame.
 * The <html> attribute is the source of truth. React reads it as an external store: the server snapshot is 'light'
 * (matching the prerendered HTML) and the client snapshot takes over after hydration.
 */
const themeListeners = new Set<() => void>();
const subscribeTheme = (onChange: () => void): (() => void) => {
  themeListeners.add(onChange);
  return () => themeListeners.delete(onChange);
};
const readTheme = (): Theme => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, (): Theme => 'light');
  const toggle = useCallback(() => {
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* Storage can be blocked (private mode); the theme still applies for this visit. */
    }
    themeListeners.forEach((notify) => notify());
  }, []);
  return { theme, toggle };
}

/* ---------- which section sits under the reading line ---------- */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0] ?? '');
  const key = ids.join('|');
  useEffect(() => {
    let frame = 0;
    const els = ids.map((id) => document.getElementById(id));
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = ids[0] ?? '';
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) current = ids[i];
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/*
 * Reveal: content is visible by default. With JS, elements below the fold get .is-pending and animate
 * in as they approach (the observer looks 20% beyond the viewport), so a fast scroller never meets an
 * empty box. Runs once per lens, not on every render.
 */
export function useReveal(key: string): void {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'));
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('is-in'));
      return;
    }
    const fold = window.innerHeight;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          en.target.classList.remove('is-pending');
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      },
      { rootMargin: '0px 0px 20% 0px' },
    );
    for (const el of els) {
      if (el.getBoundingClientRect().top < fold) {
        el.classList.add('is-in');
        continue;
      }
      el.classList.add('is-pending');
      io.observe(el);
    }
    return () => io.disconnect();
  }, [key]);
}

/* ---------- element is near the viewport (once) ---------- */
export function useInView<T extends Element>(margin = '0px 0px 10% 0px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  // Without motion (or without IntersectionObserver) everything counts as seen; false on the server, like the HTML.
  const showAll = useSyncExternalStore(
    subscribeReducedMotion,
    () => prefersReducedMotion() || !('IntersectionObserver' in window),
    () => false,
  );
  useEffect(() => {
    const el = ref.current;
    if (el === null || showAll) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin, showAll]);
  return [ref, seen || showAll];
}
