import type { ComponentType, CSSProperties } from 'react';
import { STORIES } from '../data/portfolioData';
import { useInView } from '../lib/hooks';
import { useCountUp } from '../lib/motion';
import type { Lens, Story } from '../types/portfolio';
import { IconCheck, IconCross } from './Icons';
import { Room } from './Room';

const at = (i: number) => ({ '--i': i }) as CSSProperties;

function Measure() {
  const [box, seen] = useInView<HTMLDivElement>();
  const before = useCountUp<HTMLSpanElement>('52,714', seen);
  const after = useCountUp<HTMLSpanElement>('109', seen);
  return (
    <div
      ref={box}
      className={`storm${seen ? ' is-on' : ''}`}
      role="img"
      aria-label="Billed requests every 15 seconds fell from 52,714 to 109, a 99.8% cut"
    >
      <div className="storm__row" aria-hidden="true">
        <p>
          <span className="storm__num" ref={before}>
            52,714
          </span>{' '}
          requests every 15 seconds, before
        </p>
        <div className="storm__bar" />
      </div>
      <div className="storm__row" aria-hidden="true">
        <p>
          <span className="storm__num storm__num--after" ref={after}>
            109
          </span>{' '}
          after the fix, 99.8% fewer
        </p>
        <div className="storm__bar storm__bar--after" />
      </div>
    </div>
  );
}

const STEPS = ['Change', 'Automated tests', 'Release window', 'Production', 'Restore drill'];

function Proof() {
  return (
    <ol
      className="pipeline"
      aria-label="Every change passes, in order: automated tests, a release window, production, and backups proven by a restore drill"
    >
      {STEPS.map((s, i) => (
        <li key={s} style={at(i)} className={i === 3 ? 'is-key' : undefined}>
          <span className="pipeline__dot" aria-hidden="true" />
          {s}
        </li>
      ))}
    </ol>
  );
}

function Review() {
  return (
    <ol
      className="verdicts"
      aria-label="Review one: rejected. Review two: rejected. Third build: approved, live on 29 July 2026"
    >
      <li className="verdict verdict--no" style={at(0)}>
        <IconCross />
        Rejected
      </li>
      <li className="verdict verdict--no" style={at(1)}>
        <IconCross />
        Rejected
      </li>
      <li className="verdict verdict--yes" style={at(2)}>
        <IconCheck />
        Approved, live 29 Jul 2026
      </li>
    </ol>
  );
}

function Pace() {
  return (
    <svg
      className="ruler"
      viewBox="0 0 480 92"
      role="img"
      aria-label="A ruler of 15 days from first commit to live payments"
    >
      <path className="ruler__base" d="M10 56h460" />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 10 + i * (460 / 15);
        const end = i === 15;
        const tall = end || i === 0 ? 40 : i % 5 === 0 ? 22 : 12;
        return (
          <path
            key={i}
            className={end ? 'ruler__notch ruler__notch--end' : 'ruler__notch'}
            style={at(i)}
            d={`M${x} 56v${-tall}`}
          />
        );
      })}
      <text x="10" y="82">
        Day 0, first commit
      </text>
      <text x="470" y="82" textAnchor="end">
        Day 15, payments live
      </text>
    </svg>
  );
}

const VISUAL: Record<Story['id'], ComponentType> = { measure: Measure, proof: Proof, review: Review, pace: Pace };

export function Method({ lens }: { lens: Lens }) {
  const stories = lens.storyOrder.map((id) => {
    const s = STORIES.find((x) => x.id === id);
    if (s === undefined) throw new Error(`Method: lens ${lens.id} names unknown story "${id}"`);
    return s;
  });
  return (
    <Room id="method" lens={lens} inverse>
      <div className="stories">
        {stories.map((s) => {
          const Visual = VISUAL[s.id];
          return (
            <article key={s.id} className={`story story--${s.id}`} data-reveal aria-labelledby={`s-${s.id}`}>
              <div className="story__text">
                <h3 id={`s-${s.id}`}>{s.title}</h3>
                <p>{s.body}</p>
              </div>
              <div className="story__visual">
                <Visual />
              </div>
            </article>
          );
        })}
      </div>
    </Room>
  );
}
