// Fails the deployment if the built site would be broken.
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, normalize } from 'node:path';

const problems = [];
const text = (file) => readFile(join('dist', file), 'utf8');
const manifest = JSON.parse(await text('manifest.webmanifest'));
const base = manifest.scope;

function mustExist(reference, from) {
  let path = reference.split(/[?#]/)[0];
  if (!path || /^(__|https?:|data:|mailto:)/.test(path)) return;
  path = path.startsWith(base) ? path.slice(base.length) : normalize(join(dirname(from), path));
  if (path === '' || path === '.' || path.endsWith('/')) path = join(path, 'index.html');
  if (!existsSync(join('dist', path))) problems.push(`${from}: missing file "${reference}"`);
}

const all = await readdir('dist', { recursive: true });
for (const file of all.filter((f) => f.endsWith('.html'))) {
  const html = await text(file);
  for (const [, ref] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) mustExist(ref, file);
}
for (const file of all.filter((f) => f.endsWith('.css'))) {
  for (const [, ref] of (await text(file)).matchAll(/url\('([^']+)'\)/g)) mustExist(ref, file);
}
for (const file of all.filter((f) => f.endsWith('.js'))) {
  for (const [, ref] of (await text(file)).matchAll(/from '(\.[^']+)'/g)) mustExist(ref, file);
}

for (const image of [...manifest.icons, ...manifest.screenshots]) mustExist(image.src, 'manifest.webmanifest');
for (const size of ['192x192', '512x512']) {
  if (!manifest.icons.some((i) => i.sizes === size)) problems.push(`manifest: no ${size} icon`);
}
if (!manifest.icons.some((i) => i.purpose === 'maskable')) problems.push('manifest: no maskable icon');

const worker = await text('sw.js');
if (/__[A-Z_]+__/.test(worker)) problems.push('sw.js: a placeholder was not filled in');
const cached = JSON.parse(worker.match(/const FILES = (\[[\s\S]*?\]);/)?.[1] ?? '[]');
if (!cached.length) problems.push('sw.js: nothing to cache');
cached.forEach((file) => mustExist(file, 'sw.js'));
for (const file of all.filter((f) => /\.(html|webmanifest|xml|txt)$/.test(f) && !f.includes('OFL-'))) {
  if (/__(SITE_URL|BASE_PATH|REPO_URL)__/.test(await text(file))) problems.push(`${file}: a placeholder was not filled in`);
}

if (problems.length) {
  console.error(`The site was NOT published. Fix these:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`All checks passed: ${all.length} items, ${cached.length} saved for offline use.`);
