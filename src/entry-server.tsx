import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

/* Build-time render of the whole page; the browser receives this HTML plus the motion bundle, and no React. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
