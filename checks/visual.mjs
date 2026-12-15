// Render both revisions in the same browser so fonts and antialiasing are comparable.
// The baseline is read from Git as data and executed only inside an offline browser page.
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.argv[2] || 'HEAD';
const destination = process.argv[3] || 'visual-report';
const revision = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', `${base}^{commit}`], {
  encoding: 'utf8',
}).trim();
const read = (file, previous) =>
  previous
    ? execFileSync('git', ['show', `${revision}:${file}`], { encoding: 'utf8', maxBuffer: 5e6 })
    : readFileSync(file, 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  await page.route('**/*', route => route.abort());
  async function collect(previous) {
    await page.goto('about:blank');
    await page.addScriptTag({ content: read('project/generators/bundle.js', previous) });
    return page.evaluate(
      css => {
        const kit = globalThis.PartsKit;
        kit.setTokenMode('vars');
        return {
          css,
          entries: Object.fromEntries(
            kit.CATALOG.map(({ id }) => {
              const art = kit.drawPart(id);
              return [id, kit.imageArtwork ? kit.imageArtwork(art) : art];
            }),
          ),
        };
      },
      read('tokens.css', previous),
    );
  }
  const before = await collect(true);
  const after = await collect(false);
  await page.goto('about:blank');
  mkdirSync(destination, { recursive: true });
  const ids = [...new Set([...Object.keys(after.entries), ...Object.keys(before.entries)])];
  const report = { revision, parts: Object.keys(after.entries).length, comparisons: 0, changes: [] };
  for (let i = 0; i < ids.length; i += 10) {
    const batch = ids.slice(i, i + 10);
    const subset = source => ({ css: source.css, entries: batch.map(id => source.entries[id] ?? null) });
    const results = await page.evaluate(
      async ([previous, current, names]) => {
        const output = [];
        for (const [index, id] of names.entries()) {
          const a = previous.entries[index],
            b = current.entries[index];
          const maxSize = Math.max(a?.width ?? 0, a?.height ?? 0, b?.width ?? 0, b?.height ?? 0);
          const sheet = globalThis.document.createElement('canvas');
          sheet.width = 768;
          sheet.height = 384;
          const ctx = sheet.getContext('2d');
          // Rasterize both revisions at the same origin. Drawing straight into
          // different sheet columns can round identical paths differently.
          const tile = globalThis.document.createElement('canvas');
          tile.width = tile.height = 192;
          const raster = tile.getContext('2d', { willReadFrequently: true });
          const changes = [];
          for (const [row, theme] of ['light', 'dark'].entries()) {
            for (const [col, size] of [80, 178].entries()) {
              const x = col * 384,
                y = row * 192;
              const scale = size / maxSize;
              for (const [side, source] of [previous, current].entries()) {
                const art = source.entries[index];
                if (!art) continue;
                const w = art.width * scale,
                  h = art.height * scale;
                const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" data-theme="${theme}" color="var(--canvas-ink)"><style>${source.css}</style><rect width="192" height="192" fill="var(--canvas)"/><g transform="translate(${(192 - w) / 2},${(192 - h) / 2}) scale(${scale})">${art.svg}</g></svg>`;
                const img = new globalThis.Image();
                img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
                await img.decode();
                raster.clearRect(0, 0, 192, 192);
                raster.drawImage(img, 0, 0);
                ctx.drawImage(tile, x + 192 * side, y);
              }
              const pixels = side => new Uint32Array(ctx.getImageData(x + side * 192, y, 192, 192).data.buffer);
              const old = pixels(0),
                next = pixels(1);
              if (b && !next.some(pixel => pixel !== next[0])) throw Error(`Blank ${id} at ${size}px in ${theme}`);
              let changed = 0;
              for (let k = 0; k < next.length; k++) if (next[k] !== old[k]) changed++;
              if (changed) changes.push({ theme, size, changed });
            }
          }
          if (changes.length)
            output.push({
              id,
              status: !a ? 'added' : !b ? 'removed' : 'changed',
              changes,
              png: sheet.toDataURL().split(',')[1],
            });
        }
        return output;
      },
      [subset(before), subset(after), batch],
    );
    for (const { png, ...result } of results) {
      if (!/^[a-z][a-z0-9-]*$/.test(result.id)) throw Error('Invalid part id');
      writeFileSync(`${destination}/${result.id}.png`, Buffer.from(png, 'base64'));
      report.changes.push(result);
    }
    report.comparisons += batch.length * 4;
  }
  writeFileSync(`${destination}/report.json`, JSON.stringify(report, null, 2));
  console.log(
    `Visual comparison: ${report.parts} parts, ${report.comparisons} views, ${report.changes.length} parts with visual changes against ${base}.`,
  );
} finally {
  await browser.close();
}
