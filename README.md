# karimabdou

Source of Karim Abdou's portfolio site: React 19, TypeScript and Vite, prerendered to static HTML, hosted on Cloudflare Pages.

| Command          | What it does                                                 |
| ---------------- | ------------------------------------------------------------ |
| `npm run dev`    | Local dev server                                             |
| `npm run verify` | Content rules, strict types, production build with prerender |
| `npm run deploy` | Verify, then upload `dist/` to Cloudflare Pages              |

Content lives in `src/data/portfolioData.ts`. Public facts and own-output numbers only.

## Launch checklist (pre-launch now)

- [ ] Remove `public/_headers` (it sets `X-Robots-Tag: noindex` while the site lives on pages.dev only).
- [ ] Custom domain; then absolute `og:image`, `og:url` and a canonical link in `index.html`.

© Karim Abdou. The code is public for reference; it is not licensed for reuse.
