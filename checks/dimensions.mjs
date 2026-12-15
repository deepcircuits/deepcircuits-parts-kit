// Independent physical targets in millimeters. Measure the emitted geometry,
// including the outline on inset PCBs, separately from the SVG frame.
import assert from 'node:assert/strict';
import {
  CATALOG,
  PITCH,
  drawPart,
  batteryHolder,
  multimeter,
  snapBattery,
  hx711Board,
  oledBreakout,
  muxBreakout,
  ledStrip,
  stepper,
  touchSensor,
  multiRelayModule,
} from '../src/index.js';

assert.equal(PITCH, 9.6);
const mm = px => (px * 2.54) / PITCH;
const near = (got, expected, name, tolerance = 0.015) =>
  assert(Math.abs(got - expected) <= tolerance, `${name}: expected ${expected} mm, got ${got.toFixed(3)} mm`);
function attr(shape, name) {
  return Number(shape.match(new RegExp(' ' + name + '="([^"]+)"'))?.[1]);
}
function box(art, tag = 'body', outline = false) {
  const start = art.svg.indexOf(`data-part="${tag}"`);
  assert(start >= 0, art.svg.slice(0, 150));
  const shape = art.svg.slice(start).match(/<rect [^>]+>/)?.[0];
  assert(shape);
  const stroke = outline ? attr(shape, 'stroke-width') : 0;
  return ['width', 'height'].map(dim => mm(attr(shape, dim) + stroke));
}
function size(id, width, height, tag = 'board', art = drawPart(id)) {
  const [w, h] = box(art, tag, tag === 'board');
  near(w, width, id + ' width');
  near(h, height, id + ' height');
}
size('pico-class-board', 21, 50.8);
size('esp32-dev-board-38-pin', 27.94, 48.26);
size('oled-0-96in-spi', 38, 28.5);
const oled = oledBreakout();
near(mm(oled.pins[0].x), 10.11, 'OLED data header inset');
near(mm(oled.pins[0].y), 3.07, 'OLED header row');
size('analog-multiplexer-16-channel', 40.64, 17.78);
const mux = muxBreakout().pins;
assert.deepEqual(mux.slice(8).sort((a, b) => a.x - b.x).map(p => p.name), Array.from({ length: 16 }, (_, i) => 'C' + (15 - i)));
near(mm(mux[0].y - mux[8].y), 15.24, 'mux rows');
size('biaxial-stepper', 64, 35, 'body');
const gauge = stepper({ biaxial: true }).svg;
const housing = gauge.match(/data-part="body"><rect [^>]+>/)[0];
for (const rotor of ['rotor', 'rotor-2']) {
  const shaft = gauge.match(new RegExp('<g [^>]*data-hook="' + rotor + '"[^>]*>'))[0];
  near(mm(attr(shaft, 'data-cx') - attr(housing, 'x')), 22.5, rotor + ' inset');
  near(mm(attr(shaft, 'data-cy') - attr(housing, 'y')), 17.5, rotor + ' centre');
}
for (const pixels of [1, 8, 144]) {
  size('addressable-led-strip', pixels * 1000 / 144, 12, 'board', ledStrip({ pixels }));
}
for (const [generate, options, width, height, x, y] of [
  [oledBreakout, {}, 101.76, 105.6, 17.28, 5.76],
  [muxBreakout, {}, 182.4, 69.12, 57.6, 63.36],
  [ledStrip, {}, 278.4, 38.4, 0, 9.6],
  [stepper, { biaxial: true }, 172.8, 189.63, 52.8, 183.87],
]) {
  const old = generate({ ...options, frame: 'legacy' });
  assert.deepEqual([old.width, old.height, old.pins[0].x, old.pins[0].y], [width, height, x, y]);
  assert.deepEqual(old.pins.map(p => p.name), generate(options).pins.map(p => p.name));
}
size('gas-sensor', 20, 32);
size('time-of-flight-sensor', 25, 10.7);
size('time-of-flight-sensor', 4.4, 2.4, 'chip');
size('pulse-oximeter', 5.6, 3.3, 'chip');
size('touch-sensor', 11, 14.7);
assert.deepEqual(
  touchSensor()
    .pins.sort((a, b) => a.x - b.x)
    .map(p => p.name),
  ['GND', 'SIG', 'VCC'],
);
for (const [channels, w, h] of [
  [2, 41, 50],
  [4, 75, 55],
  [8, 138, 56],
]) {
  const id = 'relay-module-' + channels + '-channel';
  size(id, w, h);
  const contacts = drawPart(id).pins.slice(channels + 3);
  for (let i = 0; i < channels; i++) {
    const group = contacts.slice(3 * i, 3 * i + 3);
    assert.deepEqual(
      group.map(p => p.name),
      ['NO', 'COM', 'NC'].map(n => n + (i + 1)),
    );
    near(mm(group[1].x - group[0].x), 5.08, id + ' NO to COM');
    near(mm(group[2].x - group[1].x), 5.08, id + ' COM to NC');
  }
}
size('potentiometer', 9.53, 9.53, 'body');
size('slide-switch', 8.5, 3.5, 'body');
size('dip-switch-8-way', 22.4, 6.6, 'body');
size('nano-class-board', 18.29, 45);
size('esp32-dev-board-30-pin', 28.45, 54.61);
size('load-cell-amplifier', 31.75, 24.13);
size('led-matrix-8x8', 32, 50);
size('led-bar-graph', 25.4, 10.2, 'body');
size('seven-segment-display-1-digit', 12.49, 19.05, 'body');
size('seven-segment-display-4-digits', 50.59, 19, 'body');
size('multimeter', 55, 109, 'body');
const meter = multimeter();
near(mm(meter.pins[1].x - meter.pins[0].x), 15.24, 'meter jack spacing');
near(mm(snapBattery().pins[1].x - snapBattery().pins[0].x), 12.7, '9 V snap pitch');
near(mm(snapBattery().width), 26.42, '9 V battery width');
near(mm(snapBattery().height), 48.26, '9 V battery height');
for (const [cells, w, h] of [
  ['2xAA', 32.9, 59.5],
  ['4xAA', 63, 58],
  ['6xAA', 93, 57],
  ['2x18650', 41, 76.12],
]) {
  const art = batteryHolder({ cells });
  const [width, height] = box(art);
  near(width + mm(0.8), w, cells + ' tray width');
  near(height, h, cells + ' tray length');
  near(mm(art.height) - height, 3.81, cells + ' exposed leads');
  if (cells.endsWith('AA')) assert.deepEqual(box(batteryHolder({ cells: cells + '-NiMH' })), [width, height]);
}
const pack = batteryHolder();
const uno = drawPart('uno-class-board');
assert(
  (pack.width * pack.height) / (uno.width * uno.height) < 1.02,
  '4×AA drawing should be close to the Uno footprint',
);
for (const part of CATALOG.filter(c => c.family === 'chip')) {
  const art = drawPart(part.id);
  if (art.pins.length < 8) continue;
  const n = art.pins.length;
  const surface = part.id === 'nlsf595-driver';
  if (surface) size(part.id, 4.4, 5, 'body', art);
  else size(part.id, n === 28 ? 13.97 : 6.35, { 8: 9.81, 14: 18.29, 16: 19.3, 28: 36.07 }[n], 'body', art);
  near(mm(art.pins.at(-1).x - art.pins[0].x), surface ? 5.08 : n === 28 ? 15.24 : 7.62, part.id + ' row spacing');
  if (!part.options.package) continue;
  for (const [kind, pitch] of [
    ['tssop', 0.65],
    ['soic', 1.27],
  ]) {
    const carrier = drawPart(part.id, { package: kind });
    const legs = [...carrier.svg.matchAll(/<rect [^>]*data-package-lead="\d+"[^>]*>/g)];
    assert.equal(legs.length, n);
    near(mm(attr(legs[1][0], 'y') - attr(legs[0][0], 'y')), pitch, part.id + ' ' + kind);
    near(mm(carrier.pins[1].y - carrier.pins[0].y), 2.54, part.id + ' carrier');
  }
}
// These centers and contacts are part of the coordinate system of saved layouts.
const legacy = { frame: 'legacy' };
for (const [art, w, h] of [
  [multimeter(legacy), 134.4, 240],
  [batteryHolder(legacy), 243.4, 262],
  [hx711Board(legacy), 115.2, 91.2],
  [snapBattery({ frame: 'compact' }), 48, 64],
]) {
  assert.deepEqual([art.width, art.height], [w, h]);
}
assert.deepEqual(
  snapBattery({ frame: 'v02' }).pins.map(pin => pin.x),
  [30.72, 69.12],
);
const touch = touchSensor(legacy);
assert.deepEqual([touch.width, touch.height], [56.69, 92.6]);
assert.deepEqual(
  touch.pins.map(({ name, x, y }) => [name, x, y]),
  [
    ['SIG', 18.75, 92.6],
    ['VCC', 28.35, 92.6],
    ['GND', 37.95, 92.6],
  ],
);
for (const [channels, width] of [
  [2, 153.6],
  [4, 288],
  [8, 556.8],
]) {
  const saved = multiRelayModule({ channels, ...legacy });
  assert.deepEqual([saved.width, saved.height], [width, 201.6]);
  assert.deepEqual(
    saved.pins.map(p => p.name),
    multiRelayModule({ channels }).pins.map(p => p.name),
  );
  for (const [i, pin] of saved.pins.entries()) {
    const j = i - channels - 3;
    const x = j < 0 ? (j === -1 ? width / PITCH - 1.5 : 1.5 + i) : 2.5 + 7 * Math.floor(j / 3) + 2 * (j % 3);
    near(mm(pin.x), x * 2.54, 'saved ' + pin.name);
    near(mm(pin.y), (j < 0 ? 19.8 : 2.8) * 2.54, 'saved ' + pin.name);
  }
}
assert.deepEqual(batteryHolder(legacy).pins, pack.pins);
assert.deepEqual(
  hx711Board(legacy).pins.map(p => p.x),
  [105.6, 105.6, 105.6, 105.6, 105.6, 9.6, 9.6, 9.6, 9.6, 9.6],
);
console.log('Physical dimensions, package pitches, carrier pins and saved frames verified.');
