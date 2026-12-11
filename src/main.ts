import './styles/tokens.css';
import './styles/base.css';
import './styles/stage.css';
import './styles/chrome.css';
import './styles/chapters.css';
import './styles/scenes.css';
import './styles/films.css';
import './styles/cursor.css';
import { boot } from './motion/boot';

/*
 * Production pages arrive prerendered (scripts/prerender.mjs) and no React ships to the browser: this entry only
 * brings the static page to life. In development the page is rendered here first, from the same components.
 */
const root = document.getElementById('root');
if (!root) throw new Error('index.html is missing #root');

if (import.meta.env.DEV && !root.hasChildNodes()) {
  void import('./dev').then(({ mount }) => {
    mount(root);
    boot();
  });
} else {
  boot();
}
