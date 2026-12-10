import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import './styles/motion.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Fatal: #root element missing in index.html. Failing fast.');
}

const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

/* Production pages arrive prerendered (scripts/prerender.mjs), so React adopts that markup; dev renders fresh */
if (rootElement.hasChildNodes()) ReactDOM.hydrateRoot(rootElement, app);
else ReactDOM.createRoot(rootElement).render(app);
