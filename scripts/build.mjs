// Copies src/ to dist/ and fills in the site address, base path and cache version.
// Runs inside GitHub Actions. No dependencies.
import { createHash } from 'node:crypto';
import { cp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const siteUrl = (process.env.SITE_URL || 'https://babatundeawo.github.io/number-guessing-game').replace(/\/+$/, '');
const basePath = `${new URL(siteUrl).pathname.replace(/\/+$/, '')}/`;

const repoUrl = `https://github.com/${process.env.GITHUB_REPOSITORY || 'babatundeawo/number-guessing-game'}`;

await rm('dist', { recursive: true, force: true });
await cp('src', 'dist', { recursive: true, filter: (path) => !path.endsWith('README.md') });

async function list(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  const nested = await Promise.all(entries.map((e) =>
    (e.isDirectory() ? list(join(folder, e.name)) : [join(folder, e.name)])));
  return nested.flat().sort();
}

const files = await list('dist');
for (const file of files.filter((f) => /\.(html|webmanifest|xml|txt)$/.test(f))) {
  const text = await readFile(file, 'utf8');
  await writeFile(file, text.replaceAll('__SITE_URL__', siteUrl).replaceAll('__BASE_PATH__', basePath)
    .replaceAll('__REPO_URL__', repoUrl));
}

// Save only what the game needs offline; social and install images stay online.
const offline = files
  .map((f) => relative('dist', f).split(sep).join('/'))
  .filter((f) => !/^(sw\.js|robots\.txt|sitemap\.xml|assets\/)|OFL-/.test(f));

const hash = createHash('sha256');
for (const file of offline) hash.update(file).update(await readFile(join('dist', file)));
const worker = await readFile('dist/sw.js', 'utf8');
hash.update(worker);

await writeFile('dist/sw.js', worker
  .replace('__VERSION__', hash.digest('hex').slice(0, 12))
  .replace('__FILES__', JSON.stringify(['./', ...offline], null, 2)));

console.log(`Built ${files.length} files for ${siteUrl} (base path ${basePath})`);
