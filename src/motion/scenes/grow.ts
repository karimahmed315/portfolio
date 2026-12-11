import { POSITION } from '../../content/grow';
import { revealCopy, screenPoint } from '../copy';
import { all, gsap, one, onceInView } from '../env';
import type { Metal } from '../metal';

/*
 * Grow: the copy, then four panels that each play as they arrive. The search line draws itself from July to
 * December and its label rides the tip, reading the position the line is at (so the number only moves with it).
 */

export function initGrow(metal: Metal | null): void {
  const chapter = one<HTMLElement>('#grow');
  revealCopy(chapter);

  initSearch(one<HTMLElement>('.p-search', chapter), metal);

  const answers = one<HTMLElement>('.p-answers', chapter);
  const items = all<HTMLElement>('.timeline li', answers);
  onceInView(
    answers,
    () => {
      items.forEach((li) => li.classList.remove('lit'));
      gsap.set(items, { opacity: 0, x: -8 });
    },
    () => {
      const tl = gsap.timeline();
      items.forEach((li, i) => {
        tl.to(li, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, 0.2 + i * 0.32);
        tl.call(() => li.classList.add('lit'), undefined, 0.38 + i * 0.32);
      });
    },
  );

  const ads = one<HTMLElement>('.p-ads', chapter);
  const adParts = all<HTMLElement>('.rates > div, .shot', ads);
  onceInView(
    ads,
    () => gsap.set(adParts, { opacity: 0, y: 18 }),
    () => {
      gsap.to(adParts, { opacity: 1, y: 0, duration: 0.8, stagger: 0.16, ease: 'power3.out', delay: 0.15 });
    },
    0.3,
  );

  const social = one<HTMLElement>('.p-social', chapter);
  const big = one<HTMLElement>('.big', social);
  onceInView(
    social,
    () => gsap.set(big, { opacity: 0, y: 24 }),
    () => {
      gsap.to(big, { opacity: 1, y: 0, duration: 1.0, ease: 'expo.out' });
    },
  );
}

function initSearch(panel: HTMLElement, metal: Metal | null): void {
  const svg = one<SVGSVGElement>('.chart', panel);
  const path = one<SVGPathElement>('.trend', svg);
  const dots = all<SVGGElement>('.pt circle', svg);
  const label = one<SVGTextElement>('.pos', svg);
  const cnt = one<SVGTSpanElement>('.cnt', label);
  const start = one<SVGTextElement>('.pos-start', svg);
  const end = one<SVGTextElement>('.pos-end', svg);
  const pts = dots.map((c) => ({ x: Number(c.getAttribute('cx')), y: Number(c.getAttribute('cy')) }));
  const values = POSITION.map((p) => p.value);
  /* cumulative length at each month, so the label knows which segment the tip is on */
  const seg = pts.slice(1).map((p, i) => Math.hypot(p.x - (pts[i]?.x ?? 0), p.y - (pts[i]?.y ?? 0)));
  const total = seg.reduce((a, b) => a + b, 0);
  const state = { p: 1 };

  function tip(p: number) {
    let along = p * total;
    for (let i = 0; i < seg.length; i++) {
      const s = seg[i] as number;
      if (along <= s || i === seg.length - 1) {
        const k = s ? Math.min(1, along / s) : 1;
        const a = pts[i] as { x: number; y: number };
        const b = pts[i + 1] as { x: number; y: number };
        const va = values[i] as number;
        const vb = values[i + 1] as number;
        return {
          x: a.x + (b.x - a.x) * k,
          y: a.y + (b.y - a.y) * k,
          value: va + (vb - va) * k,
          reached: k >= 1 ? i + 1 : i,
        };
      }
      along -= s;
    }
    throw new Error('search chart: no segments');
  }
  function render(p: number) {
    path.style.strokeDashoffset = String(1 - p);
    const t = tip(p);
    label.setAttribute('x', t.x.toFixed(1));
    label.setAttribute('y', (t.y - 12).toFixed(1));
    cnt.textContent = String(Math.round(t.value));
    dots.forEach((d, i) => d.classList.toggle('on', i <= t.reached));
  }

  onceInView(
    panel,
    () => {
      state.p = 0;
      render(0);
      gsap.set(dots, { scale: 0, transformOrigin: '50% 50%' });
      gsap.set([label, start, end], { opacity: 0 });
    },
    () => {
      const tl = gsap.timeline({ delay: 0.2 });
      tl.to([label, start], { opacity: 1, duration: 0.4 }, 0)
        .to(dots[0] ?? [], { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0)
        .to(
          state,
          {
            p: 1,
            duration: 2.4,
            ease: 'power1.inOut',
            onUpdate: () => {
              render(state.p);
              dots.forEach((d) => {
                if (d.classList.contains('on') && !d.dataset.popped) {
                  d.dataset.popped = '1';
                  gsap.to(d, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
                }
              });
            },
          },
          0.2,
        )
        .to(end, { opacity: 1, duration: 0.5 }, 2.5)
        .call(
          () => {
            const p = screenPoint(label);
            metal?.ripple(p.x, p.y, 0.3);
          },
          undefined,
          2.6,
        );
    },
  );
}
