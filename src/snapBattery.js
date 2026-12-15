import { art, bevel, edge, el, line, path, rect, tag, text, tokens } from './core.js';

/** The small round positive snap and the larger hexagonal negative snap.
 * The compact frame fits small circuits. The legacy frame also preserves saved off-grid terminals. */
export function snapBattery({ frame = 'standard', voltage = 9 } = {}) {
  const rating = Number.isFinite(voltage) ? voltage : 9;
  // IEC miniature snaps have 12.7 mm centers. v02 preserves the former
  // four-pitch spacing of the full-size drawing in saved layouts.
  const compact = frame === 'compact' || frame === 'legacy';
  const T = tokens(),
    w = compact ? 48 : 10.4 * T.pitch,
    h = compact ? 64 : 19 * T.pitch;
  const cx = w / 2,
    offset = frame === 'legacy' ? 8 : compact ? T.pitch : (frame === 'v02' ? 2 : 2.5) * T.pitch,
    top = compact ? 10 : 14,
    side = compact ? 7 : 1;
  const caseWidth = w - 2 * side,
    band = h * 0.4;
  const pins = [
    { name: '+', x: cx - offset, y: 0 },
    { name: '-', x: cx + offset, y: 0 },
  ];
  let s = rect(side, top - 2, caseWidth, 8, T.metal, { rx: 1.5, ...edge(T, T['metal-edge'], 0.8) });
  for (const [i, pin] of pins.entries()) {
    const r = (i ? 5 : 3) * (compact ? 1 : 2);
    s += rect(pin.x - r, 0.5, 2 * r, top, r > 4 ? T['metal-edge'] : T.metal, {
      rx: i ? 0.5 : 1.5,
      ...edge(T, T['metal-edge'], 0.7),
    });
    s += rect(pin.x - r + 0.6, 1.4, 2 * r - 1.2, 1.8, T['plastic-white'], { rx: 0.6 });
    if (i)
      s += path(
        `M${pin.x - r} 4l${r / 2} -3h${r}l${r / 2} 3 -${r / 2} 4h-${r}z`,
        T['plastic-grey'],
        edge(T, T.metal, 1),
      );
  }
  const y = top + 5;
  s += rect(side, y, caseWidth, h - y - 2, T['plastic-black'], { rx: 2.5, ...edge(T, T['plastic-black-edge'], 0.8) });
  s += rect(side + 0.4, band, caseWidth - 0.8, h * 0.38, T['pcb-teal']);
  s += rect(side + 0.4, band, caseWidth - 0.8, 1, T.metal);
  s += bevel(T, side, y, caseWidth, h - y - 2, 2.4, 2.5);
  for (const [i, pin] of pins.entries()) {
    const yMark = (band + y) / 2;
    s += line(pin.x - 2.6, yMark, pin.x + 2.6, yMark, T.silk, 1.2);
    if (!i) s += line(pin.x, yMark - 2.6, pin.x, yMark + 2.6, T.silk, 1.2);
  }
  s += el(
    'text',
    {
      x: cx,
      y: h * 0.65,
      fill: T.silk,
      'font-family': 'ui-sans-serif,sans-serif',
      'font-size': compact ? 12 : 32,
      'font-weight': 700,
      'text-anchor': 'middle',
      ...(String(rating).length > 3 && { textLength: compact ? 28 : 86, lengthAdjust: 'spacingAndGlyphs' }),
    },
    `${rating}V`,
  );
  if (!compact && rating === 9) s += text(cx, h * 0.9, '6LR61', 8, T.metal);
  return art(w, h, `${rating} V battery`, tag('body', s), pins);
}
