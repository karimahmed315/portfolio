import { ADS, ANSWERS, GROW, POSITION, SEARCH, SOCIAL } from '../../content/grow';
import { Kicker } from '../Chapter';

/** Chart geometry: months across, Google position down the side with page one at the top. */
const W = 600;
const H = 240;
const PAD = { l: 8, r: 8, t: 22, b: 34 };
const TOP = 1; // position 1, the top of page one
const BOTTOM = 70;

export function chartPoints() {
  const n = POSITION.length;
  return POSITION.map((p, i) => ({
    ...p,
    x: PAD.l + (i / (n - 1)) * (W - PAD.l - PAD.r),
    y: PAD.t + ((p.value - TOP) / (BOTTOM - TOP)) * (H - PAD.t - PAD.b),
  }));
}

const page = (position: number) => Math.ceil(position / 10);

function SearchChart() {
  const pts = chartPoints();
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (!first || !last) throw new Error('POSITION needs at least two months');
  /* page bands every 10 positions, drawn as hairlines with their page number */
  const bands = [10, 20, 30, 40, 50, 60].map((v) => PAD.t + ((v + 0.5 - TOP) / (BOTTOM - TOP)) * (H - PAD.t - PAD.b));
  return (
    <svg
      className="chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Average Google position by month: ${POSITION.map((p) => `${p.month} ${p.value}`).join(', ')}. Lower is better.`}
    >
      {bands.map((y) => (
        <g key={y} className="band">
          <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} />
        </g>
      ))}
      <path className="trend" d={d} pathLength={1} />
      {pts.map((p) => (
        <g key={p.month} className="pt">
          <circle cx={p.x} cy={p.y} r={3.5} />
          <text className="month" x={p.x} y={H - 10} textAnchor="middle">
            {p.month}
          </text>
        </g>
      ))}
      <text className="pos" x={last.x} y={last.y - 12} textAnchor="end" data-from={first.value} data-to={last.value}>
        <tspan className="cnt">{Math.round(last.value)}</tspan>
      </text>
      <text className="pos-start" x={first.x + 6} y={first.y + 22}>
        page {page(first.value)}
      </text>
      <text className="pos-end" x={last.x} y={last.y + 24} textAnchor="end">
        page {page(last.value)}
      </text>
    </svg>
  );
}

/** Chapter 5: search, AI answers, ads and social, as four panels that each play when they arrive. */
export function Grow() {
  return (
    <section id="grow" className="chapter wide grow" data-chapter="grow" data-calm={0.5} aria-labelledby="grow-title">
      <div className="ch-inner">
        <div className="ch-copy">
          <Kicker id="grow" product={GROW.product} />
          <h2 className="ch-title" id="grow-title">
            {GROW.title}
          </h2>
          <p className="ch-lede">{GROW.lede}</p>
        </div>
        <div className="panels">
          <article className="panel p-search" data-panel="search">
            <h3>{SEARCH.title}</h3>
            <SearchChart />
            <p className="note">{SEARCH.body}</p>
          </article>
          <article className="panel p-answers" data-panel="answers">
            <h3>{ANSWERS.title}</h3>
            <p className="note">{ANSWERS.body}</p>
            <ol className="timeline">
              {ANSWERS.timeline.map((t) => (
                <li key={t.date} className="lit">
                  <span className="node" aria-hidden="true" />
                  <b>{t.date}:</b> <span>{t.text}</span>
                </li>
              ))}
            </ol>
          </article>
          <article className="panel p-ads" data-panel="ads">
            <h3>{ADS.title}</h3>
            <p className="note">{ADS.body}</p>
            <dl className="rates">
              {ADS.rates.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
            <figure className="shot">
              <img
                src={`${ADS.shot.base}-${ADS.shot.widths[1]}.webp`}
                srcSet={`${ADS.shot.base}-${ADS.shot.widths[0]}.webp ${ADS.shot.widths[0]}w, ${ADS.shot.base}-${ADS.shot.widths[1]}.webp ${ADS.shot.widths[1]}w`}
                sizes="(max-width: 860px) 92vw, 46vw"
                width={ADS.shot.width}
                height={ADS.shot.height}
                alt={ADS.shot.alt}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{ADS.shot.caption}</figcaption>
            </figure>
          </article>
          <article className="panel p-social" data-panel="social">
            <p className="big">{SOCIAL.value}</p>
            <p className="note">{SOCIAL.body}</p>
            <p className="proof">
              <a href={SOCIAL.proof.url} target="_blank" rel="noopener">
                {SOCIAL.proof.label}
              </a>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
