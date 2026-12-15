import { art, bevel, circle, edge, line, rect, tag, text, tokens } from './core.js';

/** A4988 carrier, component side up with the current adjustment at the bottom. */
export function a4988Carrier() {
  const T = tokens(),
    p = T.pitch,
    w = 6 * p,
    h = 8 * p;
  const rows = [
    ['ENABLE', 'MS1', 'MS2', 'MS3', 'RESET', 'SLEEP', 'STEP', 'DIR'],
    ['VMOT', 'GND', '2B', '2A', '1A', '1B', 'VDD', 'GND.2'],
  ];
  const pins = [];
  let s = tag(
    'body',
    rect(0.5, 0.5, w - 1, h - 1, T['pcb-green'], { rx: 1, ...edge(T, T['pcb-green-edge']) }) +
      bevel(T, 0.5, 0.5, w - 1, h - 1, 1.2, 1),
  );
  for (const [side, names] of rows.entries()) {
    for (const [i, name] of names.entries()) {
      const x = (side ? 5.5 : 0.5) * p,
        y = (i + 0.5) * p;
      pins.push({
        name,
        x,
        y,
        ...(name === 'VMOT' && { signal: 'power', role: 'motor supply' }),
        ...(name === 'VDD' && { role: 'logic supply' }),
        ...(['RESET', 'ENABLE', 'SLEEP'].includes(name) && { activeLow: true }),
      });
      s += circle(x, y, 3, T.pad, edge(T, T['brass-edge'], 0.4)) + circle(x, y, 1.65, T.hole);
      const label = name.startsWith('GND')
        ? 'GND'
        : name === 'ENABLE'
          ? 'EN'
          : name === 'RESET'
            ? 'RST'
            : name === 'SLEEP'
              ? 'SLP'
              : name;
      s += text(side ? w - 8.8 : 8.8, y + 1.4, label, 4, T.silk, { 'text-anchor': side ? 'end' : 'start' });
    }
  }
  const cx = w / 2;
  for (const x of [cx - 4, cx + 4]) {
    s += rect(x - 2.5, 3, 5, 9, T.metal, { rx: 0.4 }) + rect(x - 2.5, 4.3, 5, 6.4, T['chip-edge']);
    s += rect(x - 2.5, 43, 5, 8, T.metal, { rx: 0.4 }) + rect(x - 2.5, 44.3, 5, 5.4, T['cap-ceramic']);
  }
  s += rect(cx - 8.4, 20, 16.8, 16.8, T.chip, { rx: 1, ...edge(T, T['chip-edge'], 0.7) });
  s += bevel(T, cx - 8.4, 20, 16.8, 16.8, 1, 1) + circle(cx - 6, 22.5, 0.8, T.metal);
  s += text(cx, 30, 'A4988', 4.5, T['chip-print']);
  for (let i = 0; i < 7; i++) {
    const d = (i - 3) * 2.1;
    for (const sign of [-1, 1]) {
      s += line(cx + d, 28.4 + sign * 8.6, cx + d, 28.4 + sign * 9.9, T.metal, 1.1);
      s += line(cx + sign * 8.6, 28.4 + d, cx + sign * 9.9, 28.4 + d, T.metal, 1.1);
    }
  }
  s += rect(cx - 6.5, 55, 13, 15, T['plastic-blue'], { rx: 1.4, ...edge(T, T['plastic-blue-edge'], 0.7) });
  s += circle(cx, 62.5, 5.8, T.metal, edge(T, T['metal-edge'], 0.6));
  s += line(cx - 2.7, 65.2, cx + 2.7, 59.8, T['plastic-grey'], 1.6);
  return art(w, h, 'A4988 stepper motor driver', s, pins);
}
