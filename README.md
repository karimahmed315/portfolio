# Karim Abdou · Portfolio

[![CI](https://github.com/karimahmed315/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/karimahmed315/portfolio/actions/workflows/ci.yml)

Source for [karimabdou.pages.dev](https://karimabdou.pages.dev): **After the prototype**, a portfolio played as a short
film in eight chapters. Anyone can build a prototype now; the film is about what comes after it: shipping, securing,
getting found and keeping things running.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.webp">
  <img alt="The opening frame: the name Karim Abdou, the line 'Anyone can build a prototype now.', and 99 Data Rooms, Launch500 and 99 App on a MacBook Pro and an iPhone over a liquid-metal background" src="docs/screenshot-light.webp">
</picture>

## Highlights

- **A scroll film.** A prologue (a caret becomes the Frame, the work arrives on photoreal devices, the name sets), then
  Build, Ship, Launch, Scale, Grow, Run and an epilogue. Each scene plays once as it comes into view and rests on a
  readable final frame. **Play the tour** runs the whole film hands-free in about ninety seconds, with captions.
- **Numbers that move only with what they count.** Release ticks light left to right as the count climbs; a request
  storm is counted dot by dot; a search chart's label reads the position its line has reached.
- **Liquid metal, off the main thread.** One fragment shader (domain-warped value noise, finite-difference normals,
  two positional lights) renders at 0.38x on alternate frames inside a module worker via `OffscreenCanvas`. It
  refuses software renderers, steps down or bows out when frames run slow, and falls back to a CSS light.
- **No React in the browser.** React renders the page to HTML at build time. The browser receives that HTML plus
  about 46 KB (gzipped) of motion code built on GSAP. Every word is real text that reads without scripts.
- **Two lights, one metal.** Dark and light themes share the same palette family and light directions. Switching is a
  change of light: colours ease across while the metal blends its lights in order.
- **Calm when asked.** `prefers-reduced-motion` shows every scene's final frame. Keyboard: the tour pauses with
  <kbd>Space</kbd> and stops with <kbd>Esc</kbd>; film steps move with the arrow keys.
- **Measured.** Lighthouse on a 2015 ThinkPad: desktop 97; mobile around 90 with 4x CPU throttling; CLS 0;
  accessibility, best practices and SEO 100.

## Tech stack

| Area     | Choice                                                                                  |
| -------- | --------------------------------------------------------------------------------------- |
| Markup   | React 19 and TypeScript (strict), rendered at build time only                           |
| Motion   | GSAP 3 (core and ScrollToPlugin), IntersectionObserver                                  |
| Graphics | Raw WebGL in a module worker (`OffscreenCanvas`), with an on-page fallback              |
| Build    | Vite 8: client build, SSR build, then a prerender step                                  |
| Styling  | Plain CSS with custom properties and container queries; self-hosted variable fonts      |
| Quality  | ESLint (typescript-eslint), Prettier, a verify gate for content, assets and bundle size |
| CI       | GitHub Actions on every push and pull request; Dependabot for updates                   |
| Hosting  | Cloudflare Pages                                                                        |

## Getting started

Requires Node.js 22 (see `.nvmrc`).

```bash
npm ci
npm run dev
```

## Scripts

| Script                            | What it does                                                                  |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`                     | Start the Vite dev server                                                     |
| `npm run build`                   | Type-check, build the client and SSR bundles, and prerender `dist/index.html` |
| `npm run preview`                 | Serve the production build locally                                            |
| `npm run lint`                    | ESLint                                                                        |
| `npm run format` / `format:check` | Prettier write / check                                                        |
| `npm run verify`                  | Content rules, assets, strict type-check, production build and bundle budget  |
| `npm run check`                   | `lint`, `format:check` and `verify`: the same gate CI runs                    |
| `npm run deploy`                  | `verify`, then upload `dist/` to Cloudflare Pages                             |

## Project structure

```text
.
├── index.html               HTML shell; applies the saved theme and holds the stage before first paint
├── public/                  Fonts, device composites, the staff console sample, CV files, headers, robots.txt
├── scripts/
│   ├── prerender.mjs        Renders the app at build time and injects it into dist/index.html
│   └── verify.mjs           Facts, copy rules, assets, type-check, build, and what ships to the browser
├── src/
│   ├── main.ts              Browser entry: styles and motion only (renders the page itself only in dev)
│   ├── entry-server.tsx     Build-time render used by the prerender step
│   ├── App.tsx              The film, chapter by chapter
│   ├── content/             Every word, figure and link on the site, typed
│   ├── components/          Stage (prologue), Chrome, Chapter, scenes, Run (films), Epilogue
│   ├── motion/              Boot, the prologue, cursor, rail, scenes, films, tour, theme, and the liquid metal
│   └── styles/              Tokens, base, stage, chrome, chapters, scenes, films, cursor
└── docs/                    README images
```

## How it works

**Content.** All copy, figures and links live in `src/content`. Components lay it out and never invent text.

**Rendering.** `npm run build` builds the client and an SSR bundle, then `scripts/prerender.mjs` renders `App` to
HTML. Each scene is rendered in its final state, so the page reads completely with scripts off. In the browser,
`src/motion` arms each scene just before it scrolls into view and plays it once.

**Motion.** Each chapter's words reveal as they arrive; its scene plays when it is mostly in view, and its beats light
in step with the scene. The opening and the films are GSAP timelines; the metal takes small commands (palette, ripple,
calm) from the page and draws on its own thread.

**Quality gate.** `npm run check` must pass before anything ships. `verify` checks the content itself (required facts
and proof links, wording rules across everything shipped), that every referenced asset exists, that React stays out of
the browser bundle, and that shipped scripts stay under 60 KB gzipped.

## Deployment

`npm run deploy` runs the full verification and uploads `dist/` to Cloudflare Pages with Wrangler (one-time
`npx wrangler login`). Response headers are set in `public/_headers`.

## Licence

Copyright © 2026 Karim Abdou. All rights reserved. The source is public to read; it is not licensed for reuse. See
[LICENSE](LICENSE). Instrument Sans and Hanken Grotesk are used under the SIL Open Font License 1.1
(`public/fonts/OFL-*.txt`). Device mockups are composited from LS Graphics' free MacBook Pro and iPhone kits; only
the finished images are published. Product names and screenshots belong to their respective owners.
