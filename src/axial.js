/** Small two-terminal parts. The banded end of a diode is always the cathode. */
import { art, bevel, circle, edge, el, line, path, rect, sheen, tag, text, tokens } from './core.js';

function leg(T, x1, y1, x2, y2) {
  const end = { 'stroke-linecap': 'butt' };
  return tag(
    'leg',
    line(x1, y1, x2, y2, T['lead-edge'], T['lead-width'], end) + line(x1, y1, x2, y2, T.lead, T['lead-width'] - 1, end),
  );
}
function axial(T, label, pitches, body, names = ['1', '2'], gap = 0) {
  const w = pitches * T.pitch,
    y = T.pitch;
  return art(
    w,
    2 * y,
    label,
    leg(T, 0, y, w / 2 - gap, y) + leg(T, w, y, w / 2 + gap, y) + tag('body', body(w / 2, y)),
    names.map((name, i) => ({
      name,
      x: i * w,
      y,
      ...(name === 'A'
        ? { role: 'anode', aliases: ['Anode'] }
        : name === 'K'
          ? { role: 'cathode', aliases: ['Cathode'] }
          : {}),
    })),
  );
}

function junction(zener) {
  const T = tokens();
  return axial(
    T,
    zener ? 'Zener diode' : 'Silicon diode',
    5,
    (x, y) => {
      // Vishay DO-35 and DO-41, including the outline.
      const mm = T.pitch / 2.54;
      const w = (zener ? 3.85 : 5.1) * mm - 0.6,
        h = (zener ? 1.65 : 2.6) * mm - 0.6,
        left = x - w / 2,
        top = y - h / 2;
      let s = rect(left, top, w, h, zener ? T['plastic-amber'] : T['plastic-black'], {
        rx: 1.6,
        ...edge(T, T['chip-edge'], 0.6),
      });
      if (zener) {
        s += rect(left + 1, y - 1.6, 5, 3.2, T['band-brown']) + rect(x, y - 1.6, 6, 3.2, T.brass);
        s += rect(x - 1, y - 2.4, 1.5, 4.8, T['band-red']);
        s += rect(left + 0.4, top + 0.35, w - 0.8, h - 0.7, T.glass, { rx: 1.3, 'fill-opacity': 0.2 });
        s += line(left + 1, y + 2.1, x + 2, y + 2.1, '#fff', 0.6, { 'stroke-opacity': 0.5 });
      }
      s += rect(x + w / 2 - 5, top, 3, h, zener ? T['band-black'] : T['band-silver']);
      s += rect(left + 0.7, top + 1, w - 1.4, 1.2, '#ffffff', { rx: 0.6, 'fill-opacity': 0.35 });
      return s + bevel(T, left, top, w, h, 1.6, 1.6);
    },
    ['A', 'K'],
  );
}
export const diode = () => junction(false);
export const zenerDiode = () => junction(true);

export function inductor() {
  const T = tokens();
  return axial(T, 'Wire-wound inductor', 6, (x, y) => {
    const left = x - 15,
      top = y - 6;
    let s = rect(left, top, 30, 12, T['plastic-grey'], { rx: 1.6, ...edge(T, T['chip-edge']) });
    for (let i = 0; i < 10; i++) {
      const start = left + 3 + i * 2.5;
      s += line(start, top, start + 1.5, top + 12, T['band-brown'], 2.6);
      s += line(start, top, start + 1.5, top + 12, T['band-orange'], 1.5);
      s += line(start + 0.25, top + 2, start + 0.5, top + 4, T['band-yellow'], 1);
    }
    for (const end of [left - 1, left + 28])
      s += rect(end, top - 1.6, 3, 15.2, T['chip-edge'], { rx: 0.7 }) + rect(end, top + 0.6, 3, 1.5, T['plastic-grey']);
    return s;
  });
}

/** The two hooks allow a host to change the link without rebuilding its glass. */
export function cartridgeFuse({ blown = false } = {}) {
  const T = tokens();
  return axial(
    T,
    blown ? 'Cartridge fuse, open' : 'Cartridge fuse',
    10,
    (x, y) => {
      const left = x - 37.8,
        top = y - 8;
      let s = rect(left, top, 75.6, 16, T.metal, { rx: 1, 'fill-opacity': 0.26, ...edge(T, T['metal-edge'], 0.8) });
      s += rect(left + 12, top + 1, 51.6, 14, T['plastic-white'], { 'fill-opacity': 0.76 });
      s += el(
        'g',
        { 'data-hook': 'fuse-wire', opacity: blown ? 0 : 1 },
        line(x - 26, y, x + 26, y, T['chip-edge'], 1.25),
      );
      s += el(
        'g',
        { 'data-hook': 'fuse-blown', opacity: blown ? 1 : 0 },
        path(`M${x - 26} ${y}h18l3 3m10-6l3 3h18`, 'none', { stroke: T['band-brown'], 'stroke-width': 1.5 }) +
          el('ellipse', {
            cx: x,
            cy: y - 0.65,
            rx: 13,
            ry: 6.8,
            fill: sheen('glow', T['band-brown']),
            'fill-opacity': 0.62,
          }) +
          circle(x - 5, y + 3, 1.3, T['chip-edge']) +
          circle(x + 5, y - 3, 1.3, T['chip-edge']) +
          circle(x - 0.6, y + 2.8, 0.6, T['metal-edge']) +
          circle(x + 1.4, y + 1.4, 0.45, T['chip-edge']),
      );
      s += rect(left + 12, top + 1.2, 51.6, 2, '#ffffff', { 'fill-opacity': 0.65 });
      for (const end of [left, left + 63.6]) {
        s +=
          rect(end, top - 1.1, 12, 18.2, T.metal, { rx: 1, ...edge(T, T['metal-edge'], 0.7) }) +
          bevel(T, end, top - 1.1, 12, 18.2, 2, 1);
        s += rect(end + 0.6, top + 2, 10.8, 2, '#ffffff', { 'fill-opacity': 0.62 });
      }
      return s;
    },
    ['1', '2'],
    28,
  );
}

function discSensor(light) {
  const T = tokens(),
    p = T.pitch,
    x = p * 1.5,
    y = p * 1.35,
    h = 4 * p;
  const pins = [
    { name: '1', x: p, y: h },
    { name: '2', x: 2 * p, y: h },
  ];
  let s = pins.map(pin => leg(T, pin.x, h, pin.x, y)).join('');
  let body = circle(
    x,
    y,
    10,
    light ? T['resistor-body'] : T['plastic-blue'],
    edge(T, light ? T['resistor-body-edge'] : T['plastic-blue-edge'], 0.75),
  );
  if (light) {
    body += path(`M${x - 5} ${y + 6}v-10h2v9h2v-11h2v11h2v-9h2v10`, 'none', {
      stroke: T['band-brown'],
      'stroke-width': 1.1,
      'stroke-linejoin': 'round',
    });
    for (const pin of pins) body += circle(pin.x, y + 6, 1.45, T.brass, edge(T, T['brass-edge'], 0.5));
  } else {
    body += text(x, y + 1.7, 'NTC', 5, T.silk, { 'font-weight': 600 });
  }
  body += el('ellipse', {
    cx: x - 3,
    cy: y - 6,
    rx: 3.8,
    ry: 1.3,
    fill: '#ffffff',
    'fill-opacity': 0.36,
    transform: `rotate(-20 ${x - 3} ${y - 6})`,
  });
  s += tag('body', body);
  return art(3 * p, h, light ? 'Photoresistor' : 'Thermistor', s, pins);
}
export const photoresistor = () => discSensor(true);
export const thermistor = () => discSensor(false);
