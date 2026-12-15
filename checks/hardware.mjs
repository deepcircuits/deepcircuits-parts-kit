// Default placements only. Measured features and explicit exceptions are in the audit.
// Keep these baselines separate from generated images and the per-build manifest.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATALOG, PITCH, drawPart } from '../src/index.js';

const read = path =>
  readFileSync(new URL(path, import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/);
const rows = read('../docs/hardware.md').filter(line => line.startsWith('| `'));
const contacts = read('contacts.txt');
const physical = [];
const covered = new Set();
assert.equal(rows.length, CATALOG.length);
assert.equal(contacts.length, CATALOG.length);

function contactLine(id, art) {
  return [id, art.width + 'x' + art.height, ...art.pins.map(({ name, x, y }) => name + '@' + x + ',' + y)].join(' ');
}

for (const line of rows) {
  const [, key, source, tag, size, notes] = line.split('|').map(cell => cell.trim());
  const id = key.slice(1, -1);
  assert(!covered.has(id), 'duplicate hardware record for ' + id);
  covered.add(id);
  const art = drawPart(id);
  assert.equal(
    contactLine(id, art),
    contacts.find(row => row.startsWith(id + ' ')),
    id + ' frame or contacts changed',
  );
  assert(notes && art.svg.includes('aria-label='), id);
  if (source === 'Virtual') {
    assert.equal(size, '—', id);
    continue;
  }
  assert.match(source, /^\[(Design|Example|Function)\]\(<https:\/\/[^>]+>\)$/, id);
  const dimensions = size.split(' × ').map(Number);
  assert(dimensions.length === 2 && dimensions.every(d => d > 0), id);
  assert(art.svg.includes('data-part="' + tag + '"'), id + ' missing measured feature');
  physical.push({ id, tag, dimensions, svg: art.svg });
}
assert.deepEqual(covered, new Set(CATALOG.map(part => part.id)));
assert.equal(physical.length, 164);

// Breadboard contacts are recessed openings. Check each socket, the channel,
// and the missing sixth position between groups of five on the power rails.
for (const [id, columns, perRail, first] of [
  ['mini-breadboard', 17, 0, 0],
  ['half-breadboard', 30, 25, 3],
  ['full-breadboard', 63, 50, 4],
]) {
  const holes = [...drawPart(id).svg.matchAll(/M([\d.]+) ([\d.]+)h3v3h-3z/g)];
  const positions = holes.map(([, x, y]) => [x, y].map(v => Math.round(((Number(v) + 1.5) / PITCH) * 100) / 100));
  const expected = [];
  for (let row = 0; row < 10; row++) {
    const y = (perRail ? 5 : 2.5) + row + (row >= 5 ? 2 : 0);
    for (let col = 0; col < columns; col++) expected.push([2 + col, y]);
  }
  for (const y of [1, 2, 19, 20]) {
    for (let i = 0; i < perRail; i++) expected.push([first + i + Math.floor(i / 5), y]);
  }
  assert.deepEqual(positions, expected, id);
}
console.log(covered.size + ' drawings match the hardware audit and contact table.');

// Called from the gallery test on an empty page. getBBox includes the complete
// tagged group (e.g. both caps of a fuse) but excludes its painted stroke.
export async function checkHardware(browser) {
  const page = await browser.newPage();
  try {
    const measured = await page.evaluate(
      drawings =>
        drawings.map(({ id, tag, svg }) => {
          const { document } = globalThis;
          document.body.innerHTML = svg;
          const group = document.querySelector('[data-part="' + tag + '"]');
          const shape = group.firstElementChild;
          const box = group.getBBox();
          const stroke = Number(shape.getAttribute('stroke-width')) || 0;
          const hasInsetBorder =
            shape.localName === 'rect' &&
            (tag === 'board' ||
              [
                'keypad-4x4',
                'ir-remote',
                'rotary-dialer',
                'logic-analyzer',
                'half-breadboard',
                'full-breadboard',
              ].includes(id) ||
              ['zener-diode', 'silicon-diode', 'a4988-stepper-driver', 'screw-terminal-block'].includes(id));
          const width = box.width + (hasInsetBorder || id === 'battery-holder' ? stroke : 0);
          return [width, box.height + (hasInsetBorder ? stroke : 0)];
        }),
      physical,
    );
    physical.forEach(({ id, dimensions }, i) =>
      dimensions.forEach((target, axis) => {
        const actual = (measured[i][axis] * 2.54) / PITCH;
        assert(
          Math.abs(actual - target) <= 0.015,
          id + ' ' + ['width', 'height'][axis] + ' expected ' + target + ' mm, got ' + actual.toFixed(3),
        );
      }),
    );
    console.log('Verified ' + physical.length + ' physical body measurements in Chromium.');
  } finally {
    await page.close();
  }
}
