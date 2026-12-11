/** Chapter 7, Epilogue: where it started, then the way to reach me. */

export interface Foundation {
  title: string;
  meta: string;
  body: string;
  figure?: { value: string; label: string };
  proof?: { label: string; url: string };
}

export const EPILOGUE = {
  title: 'What I’d build with you.',
  body: 'Products that still work after the demo: secure, quick, easy to find and calm to run. I’m a Product Engineer in London, and I like the part after the prototype best.',
} as const;

export const FOUNDATIONS: readonly Foundation[] = [
  {
    title: 'BEng Electronic and Computer Engineering',
    meta: 'University of Nottingham, 2022 to 2025, IET-accredited',
    body: 'Hardware and software in one degree, which is why I think in whole systems, from the sensor to the screen.',
  },
  {
    title: 'ManageMe',
    meta: 'Lead developer, 2024 to 2025',
    body: 'An assistive system joining a wearable, backend services and a database, tested with people outside the project.',
    figure: { value: '86.25', label: 'System Usability Scale, rated Excellent' },
  },
  {
    title: 'Sort My Samples',
    meta: 'Founder and developer, 2025 to now',
    body: 'Local-first AI search for a music producer’s own sample library: find sounds by description, by similarity, or by the key and tempo that fit a track.',
    proof: { label: 'sortmysamples.netlify.app', url: 'https://sortmysamples.netlify.app' },
  },
];
