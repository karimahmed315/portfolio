// scripts/prerender.mjs
// Renders the page to HTML at build time and injects it into dist/index.html, so text paints before
// any JavaScript runs (mobile LCP) and crawlers read the full content. main.tsx then hydrates it.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const entry = path.resolve('dist-ssr/entry-server.js');
if (!fs.existsSync(entry)) throw new Error(`prerender: ${entry} missing; run the SSR build first`);
const { render } = await import(pathToFileURL(entry).href);

const file = 'dist/index.html';
const template = fs.readFileSync(file, 'utf-8');
const slot = '<div id="root"></div>';
if (!template.includes(slot)) throw new Error(`prerender: ${file} has no empty ${slot} to fill`);

const html = render();
if (!html.includes('Karim Abdou')) throw new Error('prerender: rendered HTML is missing the name; refusing to ship it');
fs.writeFileSync(file, template.replace(slot, `<div id="root">${html}</div>`));
fs.rmSync('dist-ssr', { recursive: true, force: true });
console.log(`prerender: ${(html.length / 1024).toFixed(1)} KB of HTML injected into ${file}`);
