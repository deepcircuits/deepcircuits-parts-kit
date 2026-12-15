// The gallery bundle uses every export, which can hide missing initialization in a single named import.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { build } from 'esbuild';
import * as kit from '@deepcircuits/parts-kit';

const root = fileURLToPath(new URL('../', import.meta.url));
const generators = [
  'pinHeader', 'resistor', 'led', 'unoClassBoard', 'characterLcd', 'ultrasonicRanger',
  'panelButton', 'relayModule', 'lm358Dip', 'breadboard', 'logicSymbol',
];

async function bundled(name, format) {
  const { outputFiles, metafile } = await build({
    absWorkingDir: root,
    stdin: {
      contents: `import { ${name} } from '@deepcircuits/parts-kit'; export default ${name}();`,
      resolveDir: root,
    },
    bundle: true,
    platform: 'browser',
    format,
    globalName: format === 'iife' ? 'part' : undefined,
    minify: true,
    metafile: true,
    write: false,
  });
  if (name === 'led') {
    const inputs = Object.values(metafile.outputs)[0].inputs;
    assert.equal(inputs['src/boards.js']?.bytesInOutput ?? 0, 0, 'An LED must not include the board generators');
  }
  const [file] = outputFiles;
  if (format === 'iife') return runInNewContext(file.text + '\npart.default');
  const url = 'data:text/javascript;base64,' + Buffer.from(file.contents).toString('base64');
  return (await import(url)).default;
}

for (const name of generators) {
  const expected = JSON.stringify(kit[name]());
  for (const format of ['esm', 'iife']) {
    let artwork;
    try {
      artwork = await bundled(name, format);
    } catch (error) {
      throw new Error(`Bundled ${name} (${format}) failed: ${error.message}`);
    }
    assert.equal(JSON.stringify(artwork), expected, `${name} (${format}) differs from the source module`);
  }
}
console.log(`esbuild: ${generators.length} standalone imports match in minified ESM and IIFE bundles`);
