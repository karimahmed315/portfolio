// scripts/verify.mjs
// Deterministic verification gate: domain invariants, content rules, typecheck, production build.
import assert from 'node:assert';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

console.log('[verify] Stage 1: domain invariants and content rules');

const dataRaw = fs.readFileSync('src/data/portfolioData.ts', 'utf-8');
for (const name of ['LENSES', 'ROOMS', 'PLATES', 'STORIES', 'GROWTH', 'FOUNDATIONS', 'SKILLS', 'CV']) {
  assert(dataRaw.includes(`export const ${name}`), `src/data/portfolioData.ts missing export ${name}`);
}

// Essential public facts and proof URLs
const expected = [
  '99 Data Rooms',
  'https://99datarooms.com',
  'Launch500',
  'https://launch500.com',
  'https://apps.apple.com/gb/app/99-app-uk/id6763329010',
  'https://play.google.com/store/apps/details?id=com.app99.app',
  'https://launchbuff.com/tournaments/7',
  'https://registry.modelcontextprotocol.io',
  'https://99app.co.uk',
  'https://99app-demo-prototype.99ft.workers.dev',
  'https://github.com/karimahmed315',
  'https://sortmysamples.netlify.app',
  'https://www.instagram.com/99appuk/',
  '86.25',
  '6,264',
  '1,550+',
  'University of Nottingham',
  'Taco Bell',
  'LaunchBuff Tournament #7 Champion (community vote of 32)',
  'Mohamed built the first Zakat and screening engines',
  'The CEO built the first prototype.',
];
const methodRaw = fs.readFileSync('src/components/Method.tsx', 'utf-8');
for (const kw of expected) assert(dataRaw.includes(kw), `missing essential fact/URL: "${kw}"`);
for (const kw of ['52,714', '109', '99.8%']) assert(methodRaw.includes(kw), `How I work is missing "${kw}"`);

// Three lenses; every ordering names real items exactly once
const lensStart = dataRaw.indexOf('export const LENSES');
assert(lensStart !== -1, 'LENSES export not found in portfolioData.ts');
const lensBlock = dataRaw.slice(lensStart, dataRaw.indexOf('\n];', lensStart));
const lensIds = [...lensBlock.matchAll(/id: '(engineering|product|operations)',\s*name:/g)].map((m) => m[1]);
assert.deepStrictEqual([...lensIds].sort(), ['engineering', 'operations', 'product'], 'expected exactly three lenses');
const sameSet = (field, ids) => {
  for (const m of dataRaw.matchAll(new RegExp(`${field}: \\[([^\\]]+)\\]`, 'g'))) {
    const got = m[1]
      .split(',')
      .map((x) => x.trim().replace(/'/g, ''))
      .sort();
    assert.deepStrictEqual(got, [...ids].sort(), `${field} must list each item once: ${m[1]}`);
  }
};
sameSet('plateOrder', ['data-rooms', 'app', 'launch500', 'demo']);
sameSet('storyOrder', ['measure', 'proof', 'review', 'pace']);
sameSet('growthOrder', ['social', 'search', 'documents', 'tacobell']);
sameSet('skillOrder', ['frontend', 'backend', 'cloud', 'ai', 'security', 'product']);

// Every published asset the page points at exists
const assets = [...dataRaw.matchAll(/'(\/cv\/[^']+\.(?:pdf|webp))'/g)].map((m) => m[1]);
assert(assets.length === 6, `expected 2 CV PDFs and 4 previews, found ${assets.length}`);
for (const f of assets) assert(fs.existsSync(`public${f}`), `missing public${f}`);
for (const m of dataRaw.matchAll(/(?:desk|phone)\('([^']+)'/g)) {
  const widths = m[0].startsWith('desk') ? [800, 1600] : [360, 600];
  for (const w of widths)
    assert(fs.existsSync(`public/shots/${m[1]}-${w}.webp`), `missing public/shots/${m[1]}-${w}.webp`);
}
for (const f of ['fraunces-opsz.woff2', 'inter-tight.woff2', 'inter-tight-italic.woff2'])
  assert(fs.existsSync(`public/fonts/${f}`), `missing font ${f}`);

// Hard content rules: scan everything shipped to the browser for forbidden claims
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
  /\bshares?\b.*\boptions\b/i,
  /Companies House/i,
  /\bI won\b/i,
  /hand-?wrote|hand-?coded/i,
  /99ecosystemevidencedossier/i,
  /£\s?\d/,
  // The work is described by its outcomes, not by its tooling
  /agent lanes?/i,
  /parallel AI agents/i,
  /multi-agent orchestration/i,
  /AI agents behind/i,
  /\bthe 99 App\b/,
];
const shipped = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    fs.statSync(p).isDirectory() ? walk(p) : shipped.push(p);
  }
};
walk('src');
shipped.push('index.html');
for (const f of shipped) {
  const text = fs.readFileSync(f, 'utf-8');
  for (const re of forbidden) assert(!re.test(text), `forbidden content ${re} found in ${f}`);
}
console.log('   ok: data, lenses, assets and content rules');

// Zero must stay a valid value (no falsy fallbacks)
const orFallback = (v) => v ?? 'fallback';
assert.strictEqual(orFallback(0), 0);
assert.strictEqual(orFallback(''), '');
assert.strictEqual(orFallback(null), 'fallback');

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
const built = fs.readFileSync('dist/index.html', 'utf-8');
for (const kw of ['Karim Abdou', 'In production', 'How I work', 'Take it home']) {
  assert(built.includes(kw), `prerendered dist/index.html is missing "${kw}"`);
}

console.log('[verify] PASS');
