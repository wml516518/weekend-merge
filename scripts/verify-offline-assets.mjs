// CI guard for the 3-minute offline interview demo (PRD 14.4 / 14.6).
// The production bundle and its demo fixtures must not reference any external
// render-blocking resource: CDN fonts, stylesheets, scripts, images or tiles.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

// Inert strings, NOT network requests:
//  - W3C XML namespaces (svg / xlink / MathML / xml) embedded by bundled libs
//  - React error-message documentation URLs printed to the console
const ALLOWED_HOSTS = new Set(['www.w3.org', 'react.dev']);

const ROOTS = ['dist', 'tests/fixtures'];
const offenders = [];

function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) { scan(file); continue; }
    const buf = readFileSync(file);
    if (buf.includes(0)) continue; // binary asset: no URL text
    const text = buf.toString('utf8');
    const where = relative(process.cwd(), file);

    // Any absolute URL must resolve to an allowlisted inert host.
    for (const match of text.matchAll(/https?:\/\/([^\s"'`)>\\]+)/g)) {
      const host = match[1].split('/')[0].toLowerCase();
      if (!ALLOWED_HOSTS.has(host)) offenders.push(`${where}: ${match[0].slice(0, 120)}`);
    }
    // A protocol-relative URL (//host/path) is always an external request.
    if (/(?:src|href)\s*=\s*["']\/\/|url\(\s*["']?\/\//i.test(text)) {
      offenders.push(`${where}: protocol-relative external reference`);
    }
    // CSS @import is render-blocking even if its host were allowlisted.
    if (/@import\s+(?:url\(\s*)?["']?https?:/i.test(text)) {
      offenders.push(`${where}: render-blocking CSS @import`);
    }
  }
}

for (const root of ROOTS) {
  try { scan(root); }
  catch (error) {
    if (error.code === 'ENOENT') {
      console.error(`Missing build output: ${root} (run npm run build first)`);
      process.exit(1);
    }
    throw error;
  }
}

if (offenders.length) {
  console.error(`FAIL: ${offenders.length} external reference(s) in ${ROOTS.join(', ')}:`);
  for (const line of offenders) console.error(`  - ${line}`);
  process.exit(1);
}
console.log(`PASS: ${ROOTS.join(' + ')} contain no external render-blocking resources`);
