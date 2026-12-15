import assert from 'node:assert/strict';
import {
  CATALOG,
  voltageSensorModule,
  PITCH,
  drawPart,
  rotateArtwork,
  flipArtwork,
  batteryHolder,
  BATTERY_HOLDERS,
  snapBattery,
  resistor,
  led,
  capacitor,
  cartridgeFuse,
  screwTerminal,
  pinHeader,
  ne555Timer,
  as6c62256,
  lm358Dip,
  lm393Dip,
  shiftRegister595,
} from '../src/index.js';

for (const { id } of CATALOG) {
  const art = drawPart(id);
  assert(!/\b(?:NaN|undefined)\b/.test(art.svg), id);
  for (const pin of art.pins) {
    assert(pin.name && Number.isFinite(pin.x) && Number.isFinite(pin.y), id);
    if (pin.number !== undefined) assert(Number.isInteger(pin.number) && pin.number > 0, id);
  }
}
for (const [draw, limit, label] of [[pinHeader, 20, 'Post'], [screwTerminal, 8, 'Wire']]) {
  for (let ways = 2; ways <= limit; ways++) {
    const { pins } = draw({ ways });
    assert.equal(pins.length, ways * 2);
    for (let number = 1; number <= ways; number++) {
      const [tail, upper] = pins.filter(pin => pin.number === number);
      assert.equal(tail.name, String(number));
      assert.equal(upper.name, label + ' ' + number);
      assert.equal(tail.x, upper.x);
      assert(tail.y > upper.y);
    }
  }
}
const pitch = (art, n) => {
  assert(Math.abs(art.pins.at(-1).x - art.pins[0].x - n * PITCH) < 0.001);
  for (const [i, pin] of art.pins.entries()) assert.equal(pin.number, i + 1);
};
pitch(ne555Timer(), 3);
pitch(as6c62256(), 6);
for (const ic of [lm358Dip(), lm393Dip()]) {
  pitch(ic, 3);
  assert.deepEqual(
    ic.pins.slice(0, 3).map(pin => pin.name),
    ['1OUT', '1IN−', '1IN+'],
  );
  assert.equal(ic.pins[6].name, '2OUT');
}
const divider = voltageSensorModule().pins;
assert.deepEqual(divider.map(pin => pin.name), ['VCC', 'GND', 'S', '+', '-']);
assert.equal(divider[0].signal, 'passive');
assert.equal(divider[3].role, 'not connected');
assert.equal(divider[3].polarity, undefined);
assert.equal(divider[4].signal, 'ground');
const shift = shiftRegister595();
const enable = shift.pins[12];
assert(enable.activeLow && enable.aliases.includes('Output enable'));
assert(shift.svg.includes('data-active-low="OE"'));
assert.deepEqual(flipArtwork(rotateArtwork(shift, 1), 'horizontal').pins[12].aliases, enable.aliases);
assert.equal(shift.pins[7].signal, 'ground');
assert.equal(shift.pins[15].signal, 'power');
for (const [cells, holder] of Object.entries(BATTERY_HOLDERS)) {
  const drawing = batteryHolder({ cells });
  assert.deepEqual(drawing.pins, batteryHolder().pins, cells);
  assert(drawing.svg.includes(`${holder.voltage}V`), cells);
  assert(batteryHolder({ cells, voltage: 4.25 }).svg.includes('4.25V'), cells);
}
assert.equal(BATTERY_HOLDERS['4xAA'].voltage, 6);
assert.equal(BATTERY_HOLDERS['4xAA-NiMH'].voltage, 4.8);
assert(snapBattery({ voltage: 8.4 }).svg.includes('>8.4V</text>'));
for (const fn of [led, resistor]) {
  const damaged = fn({ failed: true, on: true, live: { heat: 1, flow: true } });
  assert(damaged.svg.includes('data-damage'));
  assert(!damaged.svg.includes(', lit'));
  assert.deepEqual(damaged.pins, fn().pins);
}
assert.deepEqual(cartridgeFuse().pins, cartridgeFuse({ blown: true }).pins);
assert.equal(capacitor({ kind: 'tantalum' }).pins[0].polarity, 'positive');
assert.equal(capacitor({ kind: 'film' }).pins[0].polarity, undefined);
assert.equal(capacitor({ diameter: 8 }).pins[1].polarity, 'negative');
console.log(
  `Terminal and state checks passed across ${CATALOG.length} parts and ${Object.keys(BATTERY_HOLDERS).length} holders.`,
);
