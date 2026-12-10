export type LensId = 'engineering' | 'product' | 'operations';
export type RoomId = 'work' | 'method' | 'growth' | 'foundations';
export type Theme = 'light' | 'dark';

export interface ProofLink {
  label: string;
  url: string;
}

/** One reading of the same body of work. Switching lens reorders it; it never changes the facts. */
export interface Lens {
  id: LensId;
  name: string;
  /** Short line on the lens switch */
  blurb: string;
  statement: string;
  lede: string;
  plateOrder: readonly string[];
  storyOrder: readonly string[];
  growthOrder: readonly string[];
  skillOrder: readonly string[];
  /** One curator sentence per room, rewritten per lens */
  roomNotes: Readonly<Record<RoomId, string>>;
}

export interface Room {
  id: RoomId;
  title: string;
}

/** A screenshot in public/shots, published as <base>-<width>.webp */
export interface Shot {
  base: string;
  widths: readonly [number, number];
  /** Intrinsic aspect, width / height */
  ratio: number;
  alt: string;
}

export interface Plate {
  id: string;
  title: string;
  /** Domain shown in the browser frame, or the store name for apps */
  where: string;
  kind: 'web' | 'phones';
  year: string;
  outcome: string;
  /** The one real number for this piece */
  figure: { value: string; label: string };
  stack: string;
  role: string;
  status: string;
  credit?: string;
  story: { problem: string; did: string; result: string };
  shots: readonly Shot[];
  proof: readonly ProofLink[];
}

export interface Story {
  id: 'measure' | 'review' | 'pace' | 'proof';
  title: string;
  body: string;
}

export interface Exhibit {
  id: string;
  title: string;
  year: string;
  role: string;
  body: string;
  note?: string;
  figure?: { value: string; label: string };
  proof?: readonly ProofLink[];
}

export interface SkillGroup {
  id: string;
  name: string;
  items: string;
}
