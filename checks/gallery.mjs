// Run after npm run build, with Playwright Chromium or CHROMIUM_PATH. No server required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { checkHardware } from './hardware.mjs';
import { CARDS } from '../project/generators/cards.js';

const { parts } = JSON.parse(readFileSync(new URL('../images/manifest.json', import.meta.url)));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  await checkHardware(browser);
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const url = new URL('../index.html', import.meta.url);
  await page.goto(url.href);
  await page.waitForSelector('.stage svg');
  assert.equal(await page.locator('.tile').count(), parts.length);
  assert.equal(await page.locator('.card').count(), 0);

  // Measure the actual curves, text and light envelopes. The overlap checker
  // only sees grouped parts, so a gate can pass even with a very wide arc.
  await page.evaluate(() => {
    const K = globalThis.PartsKit;
    const doc = globalThis.document;
    const host = doc.createElement('div');
    doc.body.append(host);
    function draw(id, options) {
      const art = K.imageArtwork(K.drawPart(id, options));
      host.innerHTML = art.svg;
      const svg = host.firstElementChild;
      const b = svg.getBBox();
      if (b.x < -0.05 || b.y < -0.05 || b.x + b.width > art.width + 0.05 || b.y + b.height > art.height + 0.05)
        throw Error(`${id} ${JSON.stringify(options)} extends outside the image`);
      return svg;
    }
    for (const gate of ['and', 'nand', 'or', 'nor', 'xor', 'xnor']) {
      for (let inputs = 2; inputs <= 8; inputs++) {
        const svg = draw(gate + '-gate', { inputs });
        const body = svg.querySelector('path');
        const leads = svg.querySelectorAll('line:not([data-level-pin])');
        if (leads.length !== inputs) throw Error(`${gate} missing inputs`);
        for (const lead of leads) {
          const end = new globalThis.DOMPoint(lead.x2.baseVal.value, lead.y2.baseVal.value);
          if (!body.isPointInStroke(end)) throw Error(`${gate} with ${inputs} inputs has a disconnected lead`);
        }
      }
    }
    for (const id of ['environment-sensor', 'accelerometer-and-gyro', 'pulse-oximeter', 'time-of-flight-sensor']) {
      const svg = draw(id);
      // Compact GY-530 boards omit the silkscreen border around the optic.
      // Check the package itself as well as the border wherever fitted.
      const chip = svg.querySelector('[data-part="chip"]').getBoundingClientRect();
      const frame = svg.querySelector('rect[stroke-opacity="0.55"]')?.getBoundingClientRect();
      const clearance = Math.max(chip.bottom, frame?.bottom ?? 0);
      const pins = K.partPins(id).pins;
      const labels = [...svg.querySelectorAll('text')].filter(el => pins.some(p => p.name === el.textContent));
      if (labels.length !== pins.length || labels.some(el => el.getBoundingClientRect().top < clearance))
        throw Error(`${id} has missing or obscured pin labels`);
    }
    draw('led-5-mm', { on: true });
    draw('rgb-led', { g: 1 });
    draw('addressable-led', { b: 1 });
    // Each wire has an outer edge and an inner stroke on the same path.
    // Follow the centre lines down from the housing to the two pin banks.
    const stepper = draw('biaxial-stepper');
    const paths = [...stepper.querySelectorAll('path[stroke-linecap="round"]')];
    const wires = [...new Map(paths.map(el => [el.getAttribute('d'), el])).values()];
    if (wires.length !== 8) throw Error('Missing stepper leads');
    let previous;
    for (let step = 0; step <= 20; step++) {
      const points = wires.map(wire => wire.getPointAtLength((step / 20) * wire.getTotalLength()));
      if (points.some((p, i) => i && p.x <= points[i - 1].x)) throw Error('Crossed stepper leads');
      if (previous && points.some((p, i) => p.y < previous[i].y)) throw Error('Stepper lead doubles back');
      previous = points;
    }
    for (const cells of ['2xAA', '4xAA', '6xAA', '2x18650', 'CR2032']) {
      const svg = draw('battery-holder', { cells });
      const body = [...svg.querySelectorAll('[data-part="body"] > *')];
      const insulation = [...svg.querySelectorAll('path[stroke-linecap="round"]')];
      const leads = [...new Map(insulation.map(path => [path.getAttribute('d'), path])).values()];
      if (leads.length !== 2) throw Error(`${cells} missing leads`);
      const pins = K.partPins('battery-holder', { cells }).pins;
      for (const [index, path] of leads.entries()) {
        const end = path.getPointAtLength(path.getTotalLength());
        if (
          !body.some(shape => shape.isPointInFill(end)) ||
          Math.abs(path.getPointAtLength(0).x - pins[index].x) > 0.01
        )
          throw Error(`${cells} lead misses its holder or terminal`);
      }
      // The bounding rectangles overlap on the round holder. Test the
      // actual stroke against points along the neighbouring wire.
      const [red, black] = leads;
      for (let i = 0; i <= red.getTotalLength(); i += 0.5)
        if (black.isPointInStroke(red.getPointAtLength(i))) throw Error(`${cells} leads cross`);
    }
    host.remove();
  });

  // A changed aria-label or data attribute alone is invisible on the bench.
  await page.evaluate(async () => {
    const K = globalThis.PartsKit;
    async function pixels(id, options) {
      const image = new globalThis.Image();
      image.src = K.withTokenMode('values', () => K.toDataUrl(K.drawPart(id, options)));
      await image.decode();
      const canvas = globalThis.document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    }
    for (const [id, options] of [
      ['dpdt-relay', { energised: true }],
      ['pushbutton', { pressed: true }],
      ['pushbutton-6-mm', { pressed: true }],
      ['rotary-encoder', { detent: 1 }],
      ['rotary-encoder', { pressed: true }],
      ['ir-remote', { pressed: 'play' }],
      ['keypad-4x4', { pressed: [[true]] }],
      ['multimeter', { mode: 'current' }],
    ]) {
      const rest = await pixels(id, {});
      const active = await pixels(id, options);
      let changed = 0;
      for (let i = 0; i < rest.length; i += 4)
        if (
          Math.abs(rest[i] - active[i]) +
            Math.abs(rest[i + 1] - active[i + 1]) +
            Math.abs(rest[i + 2] - active[i + 2]) >
          80
        )
          changed++;
      if (changed < 12) throw Error(`${id} has no clear visible state change at 1x`);
    }
  });
  await page.click('#power');
  assert.equal(await page.locator('#samples [data-hook="glow"][fill-opacity="0"]').count(), 3);
  await page.fill('#q', 'hcsr04');
  assert.equal(await page.locator('.tile:visible .name').innerText(), 'Ultrasonic ranger');
  await page.getByRole('button', { name: 'Boards', exact: true }).click();
  assert.ok(await page.isVisible('#empty'));
  await page.click('#reset');

  // Exercise the actual tile, selector, generated call, SVG geometry and download for every variant.
  const total = await page.evaluate(catalog => {
    const doc = globalThis.document;
    const find = selector => doc.querySelector(selector);
    const tiles = new Map(
      [...doc.querySelectorAll('.tile')].map(el => [el.querySelector('.call span').textContent, el]),
    );
    const variant = find('#variant');
    let count = 0;
    for (const { id, images, pins, width, height } of catalog) {
      tiles.get(id).querySelector('.inspect').click();
      if (variant.length !== images.length) throw Error(id);
      for (const [i, image] of images.entries()) {
        variant.selectedIndex = i;
        variant.dispatchEvent(new globalThis.Event('change'));
        const opts = Object.keys(image.options).length ? ', ' + JSON.stringify(image.options) : '';
        const art = find('#drawing svg');
        if (
          variant.selectedOptions[0].text !== image.label ||
          find('#code').textContent !== `drawPart('${id}'${opts})` ||
          find('#download').download !== image.file ||
          art.viewBox.baseVal.width.toFixed(2) !== (image.width ?? width).toFixed(2) ||
          art.viewBox.baseVal.height.toFixed(2) !== (image.height ?? height).toFixed(2) ||
          find('#pin').length !== (image.pins ?? pins).length + 1
        )
          throw Error(image.file);
        count++;
      }
      find('#close').click();
    }
    return count;
  }, parts);

  await page.setViewportSize({ width: 360, height: 740 });
  await page.click('#theme');
  await page.fill('#q', 'arduino uno');
  await page.locator('.inspect:visible').click();
  const box = await page.locator('#drawing .pk-art').boundingBox();
  const uno = parts.find(p => p.id === 'uno-class-board');
  const first = uno.pins[0];
  await page.mouse.click(box.x + (first.x * box.width) / uno.width, box.y + (first.y * box.height) / uno.height);
  assert.equal(await page.inputValue('#pin'), '0');
  await page.selectOption('#pin', { label: 'A4' });
  await page.click('#zoom');
  await page.selectOption('#variant', '1');
  assert.match(await page.innerText('#details'), /^A4 ·/);
  const marker = await page.locator('.marker').boundingBox();
  const view = await page.locator('#viewport').boundingBox();
  assert.ok(marker.x > view.x && marker.x + marker.width < view.x + view.width);
  assert.ok(marker.y > view.y && marker.y + marker.height < view.y + view.height);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
  assert.equal(download.suggestedFilename(), 'uno-class-board--indicators-lit.svg');
  assert.equal(await download.failure(), null);
  assert.deepEqual(
    readFileSync(await download.path()),
    readFileSync(new URL('../images/' + download.suggestedFilename(), import.meta.url)),
  );
  // On restricted pages the fallback must offer the current call, including the selected state.
  await page.evaluate(() => {
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: undefined });
  });
  const prompt = page.waitForEvent('dialog');
  const click = page.click('#copy-call');
  const fallback = await prompt;
  const offered = fallback.defaultValue();
  await fallback.dismiss();
  await click;
  assert.equal(offered, await page.textContent('#code'));
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('.inspect:focus').count());
  assert.ok(await page.evaluate(() => globalThis.document.body.scrollWidth <= globalThis.innerWidth));

  await page.goto(url.href + '#card-Resistor');
  await page.waitForSelector('#card-Resistor .pk-grid');
  assert.equal(await page.locator('.card').count(), CARDS.length);
  assert.equal(await page.getByText('This card did not draw', { exact: false }).count(), 0);
  const problems = await page.evaluate(() => {
    const doc = globalThis.document;
    const ids = [...doc.querySelectorAll('[id]')].map(el => el.id);
    const failures = ids.filter((id, i) => ids.indexOf(id) !== i);
    for (const box of doc.querySelectorAll('.pk-grid:has(.pk-pins circle)')) {
      const pin = box.querySelector('.pk-pins circle');
      const style = globalThis.getComputedStyle(box);
      const scale = Number(style.getPropertyValue('--pk-scale'));
      const step = parseFloat(style.backgroundSize);
      for (const [axis, offset] of [
        ['cx', style.backgroundPositionX],
        ['cy', style.backgroundPositionY],
      ]) {
        const dots = (Number(pin.getAttribute(axis)) * scale - parseFloat(offset)) / step - 0.5;
        if (Math.abs(dots - Math.round(dots)) * step > 0.05) failures.push(box.parentElement.innerText);
      }
    }
    return failures;
  });
  assert.deepEqual(problems, []);
  assert.deepEqual(errors, []);
  console.log(
    `gallery: ${parts.length} parts, ${total} views, ${CARDS.length} cards, grid alignment, search, zoom and download verified`,
  );
} finally {
  await browser.close();
}
