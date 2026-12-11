import { one } from './env';

const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });

/** London time in the top bar, updated on the minute */
export function initClock(): void {
  const el = one<HTMLElement>('[data-clock]');
  const tick = () => {
    el.textContent = fmt.format(new Date());
    window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
  };
  tick();
}
