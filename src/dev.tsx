import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import App from './App';

/** Development only: render the page in the browser, synchronously, so motion can boot against real markup. */
export function mount(root: HTMLElement): void {
  flushSync(() => {
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
}
