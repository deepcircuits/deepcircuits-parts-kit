/** Wire entry faces the observer. The row of solder tails is on the lower edge. */
import { art, bevel, circle, edge, lensColor, line, path, rect, sheen, tag, text, tokens } from './core.js';
import { wire } from './pieces.js';

export function screwTerminal({ ways = 2 } = {}) {
  const T = tokens(),
    p = T.pitch,
    n = Math.min(8, Math.max(2, Math.round(ways) || 2)),
    w = n * 2 * p,
    h = 5 * p;
  let s = '',
    body = '';
  const pins = [];
  for (let i = 0; i < n; i++) {
    const x = (2 * i + 1) * p;
    pins.push({ name: String(i + 1), number: i + 1, x, y: h, role: 'terminal' });
    s += wire(x, 3 * p, x, h);
    const l = x - p + 0.4;
    body += rect(l, 1, 2 * p - 0.8, 3.7 * p, T['pcb-green'], { rx: 1, ...edge(T, T['chip-edge'], 0.65) });
    body += bevel(T, l, 1, 2 * p - 0.8, 3.7 * p, 1.4, 1);
    body += circle(x, 11, 7.2, T['chip-edge']) + circle(x, 11, 5.9, T.metal) + circle(x, 11, 5.9, sheen('metal'));
    body += line(x - 3.5, 14.4, x + 3.5, 7.4, T['metal-edge'], 2) + line(x - 3.5, 15.4, x + 4.3, 7.7, '#fff', 0.55);
    body += rect(x - 6, 21, 12, 11, T['chip-edge'], { rx: 1.4 }) + rect(x - 4.8, 22, 9.6, 2, T.brass, { rx: 0.4 });
    body += line(x - 4.5, 30, x + 4.5, 30, T['metal-edge'], 1.5);
  }
  // Keep tail handles first. The clamp above each tail is the other end of that same conductor.
  pins.push(...pins.map(pin => ({ ...pin, name: `Wire ${pin.number}`, role: 'wire entry', y: 3 * p })));
  return art(w, h, `${n}-way screw terminal`, s + tag('body', body), pins);
}

export function pinHeader({ ways = 4 } = {}) {
  const T = tokens(),
    p = T.pitch,
    n = Math.min(20, Math.max(2, Math.round(ways) || 4)),
    h = 3 * p,
    pins = [];
  let posts = '',
    base = '';
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * p;
    posts +=
      rect(x - 1.3, 0.5, 2.6, h - 1, T.brass, { rx: 0.55, ...edge(T, T['brass-edge'], 0.5) }) +
      line(x - 0.6, 1, x - 0.6, h - 1, '#fff', 0.55, { 'stroke-opacity': 0.65 });
    base +=
      rect(x - p / 2 + 0.25, p, p - 0.5, p, T['plastic-black'], { rx: 1.6, ...edge(T, T['chip-edge'], 0.5) }) +
      bevel(T, x - p / 2 + 0.25, p, p - 0.5, p, 1, 1.6);
    pins.push({ name: String(i + 1), number: i + 1, role: 'contact', x, y: h });
  }
  pins.push(...pins.map(pin => ({ ...pin, name: `Post ${pin.number}`, role: 'mating post', y: 0 })));
  return art(n * p, h, `${n}-way pin header`, posts + tag('body', base), pins);
}

/** SPDT panel toggle or rotary panel potentiometer. */
function panel(rotary, value) {
  const T = tokens(),
    p = T.pitch,
    w = p * 6,
    h = p * 8,
    c = w / 2,
    y = p * 3;
  const pins = (rotary ? ['1', 'W', '2'] : ['1', 'COM', '3']).map((name, i) => ({
    name,
    number: i + 1,
    role: i === 1 ? (rotary ? 'wiper' : 'common') : rotary ? 'track' : 'throw',
    x: p + 2 * p * i,
    y: h,
  }));
  let s = '';
  for (const pin of pins) {
    s += wire(pin.x, 5 * p, pin.x, h);
    s += rect(pin.x - 3.2, 5.3 * p, 6.4, 13, T.brass, { rx: 1, ...edge(T, T['brass-edge'], 0.6) });
    s += circle(pin.x, 6.2 * p, 1.65, T['chip-edge']);
  }
  if (rotary) {
    s += tag('body', circle(c, y, c - 1, T.metal, edge(T, T['metal-edge']))) + circle(c, y, c - 1, sheen('metal'));
    s += circle(c, y, 24, T['plastic-black'], edge(T, T['chip-edge']));
    for (let i = 1; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      s += line(
        c + 20 * Math.sin(a),
        y + 20 * Math.cos(a),
        c + 23 * Math.sin(a),
        y + 23 * Math.cos(a),
        T['plastic-grey'],
        1.3,
      );
    }
    s +=
      circle(c, y, 18, T['chip-edge']) +
      circle(c, y, 17, T['plastic-black'], { 'data-hook': 'knob', 'data-cx': c, 'data-cy': y });
    const a = (value - 0.5) * Math.PI * 1.5;
    s += line(c + 7 * Math.sin(a), y - 7 * Math.cos(a), c + 17 * Math.sin(a), y - 17 * Math.cos(a), T.silk, 2.5);
    s += text(c, 52, 'W', 5, T.silk);
  } else {
    s += tag('body', rect(3, 5, w - 6, 50, T['pcb-blue'], { rx: 3, ...edge(T, T['chip-edge']) }));
    s += bevel(T, 3, 5, w - 6, 50, 2, 3);
    s += path('M12 29L20 15H37L45 29L37 43H20Z', T.metal, edge(T, T['metal-edge']));
    s += line(20, 16, 36, 16, '#fff', 0.85);
    s += circle(c, y, 11, T['metal-edge']) + circle(c, y, 8, T['chip-edge']);
    const x = c + (value === 1 ? -16 : 16);
    s += line(c, y, x, y, T['chip-edge'], 9) + line(c, y, x, y, T.metal, 7) + line(c, y - 2, x, y - 2, '#fff', 0.8);
    s += circle(x, y, 5, T.metal, edge(T, T['metal-edge'])) + circle(x, y, 5, sheen('metal'));
    s += text(c, 51, 'COM', 5, T.silk);
  }
  return art(
    w,
    h,
    rotary ? `Panel potentiometer ${Math.round(value * 100)}%` : `Toggle switch, COM to ${value}`,
    s,
    pins,
  );
}
export function toggleSwitch({ contact = 1 } = {}) {
  return panel(false, contact === 3 ? 3 : 1);
}
export function panelPotentiometer({ position = 0.5 } = {}) {
  return panel(true, Math.min(1, Math.max(0, Number(position) || 0)));
}

/** Normally open, two solder lugs, flush metal bezel and a spring-return cap. */
export function panelButton({ pressed = false, cap = 'red' } = {}) {
  const T = tokens(),
    p = T.pitch,
    c = 3 * p,
    h = 8 * p;
  const pins = [
    { name: '1', number: 1, x: 2 * p, y: h, role: 'contact' },
    { name: '2', number: 2, x: 4 * p, y: h, role: 'contact' },
  ];
  let s = '';
  for (const pin of pins) {
    s += wire(pin.x, 5 * p, pin.x, h);
    s += rect(pin.x - 3.8, 5 * p, 7.6, 17, T.metal, { rx: 1.4, ...edge(T, T['metal-edge'], 0.8) });
    s += rect(pin.x - 1.5, 6 * p, 3, 4.2, T['chip-edge'], { rx: 1 });
  }
  s += tag('body', circle(c, c, c - 0.6, T.metal, edge(T, T['metal-edge'])));
  s += circle(c, c, c - 1, sheen('metal')) + circle(c, c, c - 3, 'none', edge(T, T['metal-edge'], 0.6));
  s += circle(c, c, 22, T['chip-edge']) + circle(c, c, 20.5, T['plastic-black']);
  const y = c + (pressed ? 1 : -1.8),
    radius = pressed ? 17 : 19;
  s += circle(c, y, radius, lensColor(T, cap), {
    'data-hook': 'cap',
    'data-axis': 'y',
    'data-travel': 2.8,
    'data-cx': c,
    'data-cy': c,
    'data-pressed': pressed ? 'true' : undefined,
    ...edge(T, T['chip-edge'], 0.65),
  });
  s += circle(c, y, radius - 0.5, pressed ? '#000' : sheen('lens'), { 'fill-opacity': pressed ? 0.22 : 0.8 });
  s += circle(c, y, radius - 2.2, 'none', {
    stroke: '#fff',
    'stroke-opacity': pressed ? 0.12 : 0.38,
    'stroke-width': 0.75,
  });
  return art(2 * c, h, pressed ? 'Panel pushbutton, pressed' : 'Panel pushbutton', s, pins);
}
