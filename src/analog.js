/** Single-section analog symbols. A section is not an eight-pin package. */
import { art, circle, edge, line, path, text, tokens } from './core.js';

export function groundSymbol() {
  const T = tokens(),
    p = T.pitch;
  let s = line(1.5 * p, 0, 1.5 * p, p, 'currentColor', T['stroke-symbol']);
  for (let i = 0; i < 3; i++) {
    const r = p * (1 - 0.33 * i);
    s += line(1.5 * p - r, p + i * 4, 1.5 * p + r, p + i * 4, 'currentColor', T['stroke-symbol']);
  }
  return art(3 * p, 2.25 * p, 'Ground', s, [{ name: 'GND', x: 1.5 * p, y: 0 }]);
}
export function currentSource() {
  const T = tokens(),
    p = T.pitch,
    x = 2 * p,
    y = 3 * p;
  let s = line(x, 0, x, 6 * p, 'currentColor', T['stroke-symbol']);
  s += circle(x, y, 1.5 * p, T.canvas, edge(T, T['canvas-ink'], T['stroke-symbol']));
  s += line(x, y + 8, x, y - 4, T['canvas-ink'], 1.8) + path(`M${x} ${y - 10}l4 7h-8Z`, T['canvas-ink']);
  s += text(x + 6, 7, '+', 6, 'currentColor') + text(x + 6, 6 * p - 2, '−', 6, 'currentColor');
  return art(4 * p, 6 * p, 'DC current source', s, [
    { name: '+', x, y: 0 },
    { name: '-', x, y: 6 * p },
  ]);
}
function amplifier(comparator) {
  const T = tokens(),
    p = T.pitch,
    c = 3 * p,
    ink = T['canvas-ink'],
    sw = T['stroke-symbol'];
  const names = comparator ? ['IN+', 'IN−', 'VCC', 'GND', 'OUT'] : ['IN+', 'IN−', 'V+', 'V−', 'OUT'];
  const pins = [
    [0, 2],
    [0, 4],
    [3, 0],
    [3, 6],
    [6, 3],
  ].map(([x, y], i) => ({ name: names[i], x: x * p, y: y * p }));
  let s = '';
  for (const pin of pins) {
    const vertical = pin.x === c;
    s += line(pin.x, pin.y, vertical ? pin.x : c, vertical ? c : pin.y, 'currentColor', sw);
  }
  s += path(`M${p} ${0.6 * p}L${5 * p} ${c}L${p} ${5.4 * p}Z`, T.canvas, {
    ...edge(T, ink, sw),
    'stroke-linejoin': 'round',
  });
  s += text(p + 5, 2 * p + 2, '+', 7, ink) + text(p + 5, 4 * p + 2, '−', 7, ink);
  s += text(2.45 * p, c + 1.7, comparator ? '393' : '358', 5.4, ink, { 'font-weight': 600 });
  s +=
    text(c + 7, 6, comparator ? 'VCC' : 'V+', 4.5, 'currentColor') +
    text(c + 7, 6 * p - 2, comparator ? 'GND' : 'V−', 4.5, 'currentColor');
  return art(6 * p, 6 * p, comparator ? 'LM393 comparator section' : 'LM358 op-amp section', s, pins);
}
export const opAmp = () => amplifier(false);
export const comparator = () => amplifier(true);
