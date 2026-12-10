import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

/* Build-time render of the default lens and daylight theme; main.tsx hydrates it in the browser. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
