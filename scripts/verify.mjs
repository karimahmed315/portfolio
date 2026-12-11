// scripts/verify.mjs
// Deterministic verification gate: content rules, assets, typecheck, production build, shipped-bundle budget.
import assert from 'node:assert';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const read = (f) => fs.readFileSync(f, 'utf-8');
const walk = (d, out = []) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

console.log('[verify] Stage 1: content, facts and assets');
const content = walk('src/content')
  .map((f) => read(f))
  .join('\n');

// Essential public facts and proof URLs the film must carry
const expected = [
  'Anyone can build a prototype now.',
  'My work is what comes after: shipping it, securing it, getting it found and keeping it running.',
  'https://99datarooms.com',
  'https://registry.modelcontextprotocol.io',
  'https://launchbuff.com/tournaments/7',
  'https://apps.apple.com/gb/app/99-app-uk/id6763329010',
  'https://play.google.com/store/apps/details?id=com.app99.app',
  'https://99app.co.uk',
  'https://launch500.com',
  'https://www.instagram.com/99appuk/',
  'https://sortmysamples.netlify.app',
  'https://github.com/karimahmed315',
  '29 July 2026',
  '16 June 2026',
  'before: 52714',
  'after: 109',
  '99.8%',
  'RELEASES = 87',
  '86.25',
  'University of Nottingham',
  'Working towards Cyber Essentials',
];
for (const kw of expected) assert(content.includes(kw), `src/content is missing "${kw}"`);

// Hard content rules, scanned across everything that ships to the browser
const forbidden = [
  /\bfounding\b/i,
  /\bCTO\b/,
  /founder-level/i,
  /\bsalary\b/i,
  /\bequity\b/i,
  /\bvisa\b/i,
  /volunteer/i,
  /unpaid/i,
  /\brevenue\b/i,
  /Companies House/i,
  /\bI won\b/i,
  /99ecosystemevidencedossier/i,
  /£\s?\d/,
  /—/, // no em dashes in copy
  // Show the system, not the tools that wrote the code
  /\bClaude\b/,
  /AI agents? (wrote|built|ship)/i,
  /agent lanes?/i,
  /multi-agent/i,
  /\bthe 99 App\b/,
  // Only one volume figure is public: 87 production releases
  /1,272|pull requests merged|merged pull requests/i,
  /13,951|\bcommits\b/i,
  /\bcertified\b/i,
  // Absolute traffic figures are 99 Developers' to publish
  /77,648|26,713|10,196|5,619|\b471 clicks/,
  // Never the 99 App demo
  /demo\.99app|99app\.co\.uk\/demo/i,
];
const shipped = [...walk('src'), 'index.html'];
for (const f of shipped) {
  const text = read(f);
  for (const re of forbidden) assert(!re.test(text), `forbidden content ${re} found in ${f}`);
}

// Every asset the page points at exists
const assetRefs = new Set();
for (const f of walk('src')) {
  for (const m of read(f).matchAll(/'(\/(?:devices|shots|fonts|cv)\/[^']+)'/g)) assetRefs.add(m[1]);
}
const expand = (ref) =>
  /\.(webp|pdf|woff2)$/.test(ref)
    ? [ref]
    : ref.includes('iphone')
      ? [`${ref}-280.webp`, `${ref}-560.webp`]
      : ref.includes('staff-console')
        ? [`${ref}-800.webp`, `${ref}-1600.webp`]
        : [`${ref}-700.webp`, `${ref}-1400.webp`];
for (const ref of assetRefs) for (const f of expand(ref)) assert(fs.existsSync(`public${f}`), `missing public${f}`);
for (const f of ['instrument-sans.woff2', 'hanken-grotesk.woff2', 'OFL-InstrumentSans.txt', 'OFL-HankenGrotesk.txt'])
  assert(fs.existsSync(`public/fonts/${f}`), `missing font file ${f}`);
console.log(
  `   ok: ${expected.length} facts, ${forbidden.length} rules over ${shipped.length} files, ${assetRefs.size} assets`,
);

// The public CVs never carry a phone number. RenderCV always links a phone as an uncompressed tel: URI, so its absence
// in the raw bytes is a dependency-free check; the number itself is searched for too.
for (const f of fs.readdirSync('public/cv').filter((n) => n.endsWith('.pdf'))) {
  const raw = fs.readFileSync(`public/cv/${f}`).toString('latin1');
  assert(!/tel:|7470\s?163328/.test(raw), `public/cv/${f} contains a phone number; publish the public edition`);
}
console.log('   ok: public CVs carry no phone number');

// Zero must stay a valid value (no falsy fallbacks)
const orFallback = (v) => v ?? 'fallback';
assert.strictEqual(orFallback(0), 0);
assert.strictEqual(orFallback(''), '');

console.log('[verify] Stage 2: strict TypeScript (tsc --noEmit)');
try {
  execSync('npx tsc --noEmit', { stdio: 'inherit' });
} catch {
  console.error('Stage 2 failed');
  process.exit(1);
}

console.log('[verify] Stage 3: production build with prerender (npm run build)');
try {
  execSync('npm run build', { stdio: 'inherit' });
} catch {
  console.error('Stage 3 failed');
  process.exit(1);
}
const built = read('dist/index.html');
for (const kw of [
  'Karim Abdou',
  'Anyone can build a',
  'Built from a founder’s prototype.',
  'Approved on the third try.',
  'Fifteen days to live payments.',
  'Getting it found.',
  'Prove it before it ships.',
  'What I’d build with you.',
]) {
  assert(built.includes(kw), `prerendered dist/index.html is missing "${kw}"`);
}

console.log('[verify] Stage 4: what ships to the browser');
const js = walk('dist/assets').filter((f) => f.endsWith('.js'));
const bundle = js.map((f) => read(f)).join('\n');
assert(
  !/react-dom|__SECRET_INTERNALS|react\.element/i.test(bundle),
  'React reached the browser bundle; it must stay build-time only',
);
const gz = js.reduce((sum, f) => sum + zlib.gzipSync(fs.readFileSync(f)).length, 0);
assert(gz <= 60 * 1024, `script budget: ${(gz / 1024).toFixed(1)} KB gzipped, over 60 KB`);
console.log(`   ok: ${js.length} script file(s), ${(gz / 1024).toFixed(1)} KB gzipped, no React`);

console.log('[verify] PASS');
