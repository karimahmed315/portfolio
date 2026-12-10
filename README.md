# Karim Abdou · Portfolio

[![CI](https://github.com/karimahmed315/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/karimahmed315/portfolio/actions/workflows/ci.yml)

Source for [karimabdou.pages.dev](https://karimabdou.pages.dev): a portfolio laid out like a small exhibition, with
rooms of work, a label on every piece, and a proof link wherever the work is public.
React 19 prerendered to static HTML, with no UI framework and no animation library.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.webp">
  <img alt="Portfolio home page: the name Karim Abdou set large in a serif, a one-line statement, a download button for the CV and three lenses to read the work through" src="docs/screenshot-light.webp">
</picture>

## Highlights

- **Prerendered, then hydrated.** Every room is rendered to static HTML at build time and React adopts that markup in
  the browser. The page is complete and readable before any JavaScript runs.
- **Three lenses on one body of work.** Engineering, Product & growth, and Operations & delivery reorder the rooms
  and rewrite the framing around the same verified facts. The lens lives in the URL hash, so every view is linkable.
- **Motion with a budget.** One scroll and pointer engine and one stylesheet drive reveals, count-ups, plate graphics
  and the horizontal gallery walk. All of it sits behind `prefers-reduced-motion`. Lens and theme switches use the
  View Transitions API where the browser supports it.
- **Ink on paper.** A raw WebGL fragment shader draws paper fibre and ink that blooms under the cursor. It loads after
  first paint, renders at reduced resolution, and sleeps whenever nothing is changing.
- **Daylight and after hours.** Light and dark themes follow the system, can be toggled, and are applied before first
  paint, so there is no flash. The CV on the page turns with the theme.
- **Keyboard first.** <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd> opens a command palette; <kbd>1</kbd> <kbd>2</kbd>
  <kbd>3</kbd> switch lens; <kbd>d</kbd> switches theme.
- **Two runtime dependencies:** `react` and `react-dom`.

## Tech stack

| Area     | Choice                                                                            |
| -------- | --------------------------------------------------------------------------------- |
| UI       | React 19, TypeScript (strict)                                                     |
| Build    | Vite 6: client build, SSR build, then a prerender step                            |
| Styling  | Plain CSS with custom properties; self-hosted variable fonts                      |
| Graphics | Raw WebGL (no library)                                                            |
| Quality  | ESLint (typescript-eslint, React Hooks rules), Prettier, content and asset checks |
| CI       | GitHub Actions on every push and pull request; Dependabot for updates             |
| Hosting  | Cloudflare Pages                                                                  |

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
| `npm run verify`                  | Content rules, strict type-check, and a full production build with prerender  |
| `npm run check`                   | `lint`, `format:check` and `verify`: the same gate CI runs                    |
| `npm run deploy`                  | `verify`, then upload `dist/` to Cloudflare Pages                             |

## Project structure

```text
.
├── index.html               HTML shell; sets the theme before first paint
├── public/                  Static files served as-is: fonts, screenshots, CV files, headers, robots.txt
├── scripts/
│   ├── prerender.mjs        Injects the server-rendered app into dist/index.html
│   └── verify.mjs           Content rules, asset checks, type-check and build
├── src/
│   ├── main.tsx             Client entry: hydrates the prerendered markup
│   ├── entry-server.tsx     Build-time render used by the prerender step
│   ├── App.tsx              Page composition, keyboard shortcuts, routing by URL hash
│   ├── components/          Header, Hero, Walk (gallery), CaseView, Method, Exhibits, Take (CV), Palette, …
│   ├── data/                portfolioData.ts: every piece of content on the site
│   ├── lib/                 Hooks (lens, theme, in-view), motion engine, WebGL ink layer
│   ├── styles/              Global styles and the motion stylesheet
│   └── types/               Content model types
└── docs/                    README images
```

## How it works

**Content model.** All copy, figures and links live in `src/data/portfolioData.ts`, typed by
`src/types/portfolio.ts`. Components render whatever the data describes; the lens decides order and framing.

**Rendering.** `npm run build` produces a client bundle and an SSR bundle, then `scripts/prerender.mjs` renders the
default view to HTML and writes it into `dist/index.html`. In the browser, `main.tsx` hydrates that markup. State that
depends on the browser (theme, reduced motion) is read with `useSyncExternalStore`, with server snapshots that match
the prerendered HTML.

**Quality gate.** `npm run check` must pass before anything ships. Besides linting and formatting, `verify` checks the
content itself: every room and lens names real items exactly once, every referenced screenshot and font exists, and
wording rules hold across everything shipped to the browser.

## Deployment

`npm run deploy` runs the full verification and uploads `dist/` to Cloudflare Pages with Wrangler (one-time
`npx wrangler login`). Response headers are set in `public/_headers`.

## Licence

Copyright © 2026 Karim Abdou. All rights reserved. The source is public to read; it is not licensed for reuse. See
[LICENSE](LICENSE). The Fraunces and Inter Tight fonts are used under the SIL Open Font License 1.1
(`public/fonts/OFL-*.txt`). Product names and screenshots belong to their respective owners.
