import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const outDir = resolve(flag('--out', join(repo, 'dist')));
const esbuildModule = flag('--esbuild', 'esbuild');
const esbuild = require(esbuildModule);

const result = await esbuild.build({
  entryPoints: [join(here, 'entry.js')],
  bundle: true,
  format: 'esm',
  minify: true,
  target: ['es2022'],
  write: false,
  banner: {
    js: '/* Worldpane Papercraft Engine — adapted from xikhar/papercraft (MIT) & lampooo/handcraft-3d-studio (MIT, see PAPERCRAFT-LICENSE.txt) */',
  },
  plugins: [
    {
      name: 'external-three',
      setup(build) {
        build.onResolve({ filter: /^three$/ }, () => ({
          path: './vendor/three.module.js',
          external: true,
        }));
        build.onResolve({ filter: /^papercraft\/lib\// }, (args) => ({
          path: join(repo, 'skills/papercraft/assets', args.path.slice('papercraft/'.length)),
        }));
      },
    },
  ],
});

const code = result.outputFiles[0].text.replace(/\r\n/g, '\n');
if (/https?:\/\//i.test(code)) throw new Error('Remote URL found in papercraft-engine.js');
if (/\bnew\s+Worker\s*\(/i.test(code)) throw new Error('Web Worker found in papercraft-engine.js');
if (Buffer.byteLength(code, 'utf8') > 1024 * 1024) throw new Error('Engine exceeds 1 MiB');
for (const [, spec] of code.matchAll(/\b(?:from\s*|import\s*)['"]([^'"]+)['"]/g)) {
  if (!spec.startsWith('./')) throw new Error('Non-relative import in papercraft-engine.js: ' + spec);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'papercraft-engine.js'), code, 'utf8');
const upstreamLicense = readFileSync(join(repo, 'LICENSE'), 'utf8').replace(/\r\n/g, '\n').trimEnd();
const craftModesNotice = [
  '',
  '---',
  '',
  'Additional craft-mode primitives (worldpane/craft-modes.js: cardstock watercolor rim,',
  'perforated papercut artist & geometric cutouts) adapted from:',
  'lampooo/handcraft-3d-studio (MIT License)',
  'Copyright (c) 2026 lampooo',
  '',
  'Permission is hereby granted, free of charge, to any person obtaining a copy',
  'of this software and associated documentation files (the "Software"), to deal',
  'in the Software without restriction, including without limitation the rights',
  'to use, copy, modify, merge, publish, distribute, sublicense, and/or sell',
  'copies of the Software, and to permit persons to whom the Software is',
  'furnished to do so, subject to the following conditions:',
  '',
  'The above copyright notice and this permission notice shall be included in all',
  'copies or substantial portions of the Software.',
  '',
  'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR',
  'IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,',
  'FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE',
  'AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER',
  'LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,',
  'OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE',
  'SOFTWARE.',
  '',
].join('\n');
writeFileSync(join(outDir, 'PAPERCRAFT-LICENSE.txt'), `${upstreamLicense}\n${craftModesNotice}`, 'utf8');
writeFileSync(join(outDir, 'papercraft.md'), readFileSync(join(here, 'GUIDE.md'), 'utf8').replace(/\r\n/g, '\n'), 'utf8');

console.log(JSON.stringify({ id: 'papercraft', bytes: Buffer.byteLength(code, 'utf8'), outDir }));
