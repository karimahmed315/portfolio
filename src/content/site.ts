/** Identity, links and the chapter list. Every fact on the site lives in src/content; components only lay it out. */

export const PERSON = {
  name: 'Karim Abdou',
  role: 'Product Engineer',
  city: 'London',
  email: 'karim.abdou.531@gmail.com',
} as const;

export const LINKS = {
  github: 'https://github.com/karimahmed315',
  linkedin: 'https://www.linkedin.com/in/karimabdou-',
} as const;

/** The CV in the edition that matches the theme. Both are public copies (no phone number). */
export const CV = {
  light: '/cv/Karim_Abdou_CV.pdf',
  dark: '/cv/Karim_Abdou_CV_Dark.pdf',
} as const;

/** The opening line, in two beats: the first lands alone, the rest follows a line at a time. */
export const LEAD = 'Anyone can build a prototype now.';
export const REST = 'My work is what comes after: shipping it, securing it, getting it found and keeping it running.';

export type ChapterId = 'prologue' | 'build' | 'ship' | 'launch' | 'scale' | 'grow' | 'run' | 'epilogue';

export interface ChapterRef {
  id: ChapterId;
  n: number;
  label: string;
  /** Caption shown while the hands-free tour holds on this chapter */
  caption: string;
  /** Seconds the tour holds here; the eight add up to about 90 */
  hold: number;
}

export const CHAPTERS: readonly ChapterRef[] = [
  { id: 'prologue', n: 0, label: 'Prologue', caption: 'After the prototype.', hold: 6 },
  {
    id: 'build',
    n: 1,
    label: 'Build',
    caption: '99 Data Rooms, from the founder’s prototype to production.',
    hold: 12,
  },
  { id: 'ship', n: 2, label: 'Ship', caption: '99 App, through App Store review and onto both stores.', hold: 11 },
  {
    id: 'launch',
    n: 3,
    label: 'Launch',
    caption: 'Launch500, from first commit to live payments in 15 days.',
    hold: 10,
  },
  { id: 'scale', n: 4, label: 'Scale', caption: 'A server bill traced to its cause and cut by 99.8%.', hold: 10 },
  { id: 'grow', n: 5, label: 'Grow', caption: 'Getting it found: search, AI answers and ads.', hold: 14 },
  { id: 'run', n: 6, label: 'Run', caption: 'How I work, in three short films.', hold: 18 },
  { id: 'epilogue', n: 7, label: 'Epilogue', caption: 'Where it started, and how to reach me.', hold: 9 },
];

export const TOUR_SECONDS = CHAPTERS.reduce((sum, c) => sum + c.hold, 0);

export function tourLength(): string {
  const m = Math.floor(TOUR_SECONDS / 60);
  const s = TOUR_SECONDS % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
