/** Two- and three-leg parts in front elevation: wire legs, the resistor and its colour code, LEDs (single and RGB), the miniature light bulb, capacitors and the buzzer. */
import {
  PIN_LABEL,
  art,
  bevel,
  circle,
  edge,
  el,
  flow,
  lensColor,
  line,
  path,
  probe,
  r2,
  rect,
  sheen,
  shine,
  tag,
  text,
  tokens,
} from './core.js';
import { BATTERY_HOLDERS } from './batteries.js';
import { wire } from './pieces.js';

function wirePath(d) {
  const T = tokens();
  return (
    path(d, 'none', {
      stroke: T['lead-edge'],
      'stroke-width': T['leg-width'] + 0.6,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }) +
    path(d, 'none', {
      stroke: T.lead,
      'stroke-width': T['leg-width'] - 0.4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
  );
}
/** Light on the left of a vertical cylinder, shade on the right. */
function shadeV(x, y, w, h) {
  const T = tokens();
  return (
    rect(x + w * 0.1, y + 0.8, w * 0.16, h - 1.6, '#ffffff', { rx: w * 0.08, 'fill-opacity': T['opacity-light'] }) +
    rect(x + w * 0.74, y + 0.8, w * 0.2, h - 1.6, '#000000', { rx: w * 0.1, 'fill-opacity': T['opacity-shade'] })
  );
}

const BANDS = [
  'band-black',
  'band-brown',
  'band-red',
  'band-orange',
  'band-yellow',
  'band-green',
  'band-blue',
  'band-violet',
  'band-grey',
  'band-white',
];
/** The four bands for a resistance in ohms: two digits, a multiplier and the tolerance. */
export function resistorBands(ohms, tolerance) {
  const v = Math.max(0.01, Number(ohms) || 0);
  let e = Math.floor(Math.log10(v));
  let digits = Math.round(v / Math.pow(10, e - 1));
  if (digits >= 100) {
    digits = Math.round(digits / 10);
    e += 1;
  }
  const mult = e - 1;
  const multiplier = mult === -1 ? 'band-gold' : mult === -2 ? 'band-silver' : BANDS[Math.max(0, Math.min(9, mult))];
  return [
    BANDS[Math.floor(digits / 10)],
    BANDS[digits % 10],
    multiplier,
    tolerance === 10 ? 'band-silver' : 'band-gold',
  ];
}
export function formatOhms(ohms) {
  const v = Number(ohms) || 0;
  const u = v >= 1e6 ? [1e6, 'MΩ'] : v >= 1e3 ? [1e3, 'kΩ'] : [1, 'Ω'];
  const n = v / u[0];
  return `${(Math.round(n * 100) / 100).toString().replace(/\.0+$/, '')} ${u[1]}`;
}
/**
 * A quarter-watt axial resistor lying flat, legs `span` pitches apart (4
 * unless given, at least 3, as the leads are bent): the dog-bone body
 * (wider end caps on a narrower middle), four bands on the middle (one
 * black band for a zero-ohm jumper), and light and shade along the cylinder.
 */
export function resistor(props) {
  const watts = props?.watts;
  // Representative axial body lengths. Keep the four-band pattern proportional.
  const length = watts === 0.5 ? 9 : watts === 0.125 ? 3.6 : 6.3;
  const span = Math.max(watts === 0.5 ? 5 : 3, Math.round(Number(props?.span) || 4));
  const T = tokens();
  const p = T.pitch;
  const w = span * p;
  const h = 2 * p;
  const y = p;
  let s = '';
  const value = props && props.ohms !== undefined ? props.ohms : 1000;
  s += wire(0, y, w, y);
  const mm = (p / 2.54) * (length / 6.3);
  const bx = (w - 6.3 * mm) / 2;
  const bw = 6.3 * mm;
  // Millimetres along the body and above/below its axis. One continuous outline
  // keeps the enamel and the heat wash together through both rounded shoulders.
  const at = (x, dy) => `${r2(bx + x * mm)} ${r2(y + dy * mm)}`;
  const outline = [
    `M${at(0, 0)} Q${at(0, -1.25)} ${at(0.65, -1.25)}`,
    `C${at(1, -1.25)} ${at(1, -1.05)} ${at(1.3, -1.05)} H${r2(bx + 5 * mm)}`,
    `C${at(5.3, -1.05)} ${at(5.3, -1.25)} ${at(5.65, -1.25)} Q${at(6.3, -1.25)} ${at(6.3, 0)}`,
    `Q${at(6.3, 1.25)} ${at(5.65, 1.25)} C${at(5.3, 1.25)} ${at(5.3, 1.05)} ${at(5, 1.05)}`,
    `H${r2(bx + 1.3 * mm)} C${at(1, 1.05)} ${at(1, 1.25)} ${at(0.65, 1.25)}`,
    `Q${at(0, 1.25)} ${at(0, 0)}Z`,
  ].join(' ');
  s += tag(
    'body',
    path(
      outline,
      props?.film === 'metal' ? T['pcb-blue'] : T['resistor-body'],
      edge(T, T['resistor-body-edge'], T['stroke-detail']),
    ),
  );
  // A zero-ohm jumper has one central black band. Otherwise leave a wider gap before the tolerance.
  const jumper = Number(value) === 0;
  const bands = jumper ? ['band-black'] : resistorBands(value, props && props.tolerance);
  const bandW = 0.58 * mm;
  const positions = jumper ? [3.15] : [1.58, 2.54, 3.5, 4.72];
  const mh = 2.1 * mm;
  bands.forEach((name, i) => {
    s += rect(bx + positions[i] * mm - bandW / 2, y - mh / 2 + 0.3, bandW, mh - 0.6, T[name], {
      'data-band': i + 1,
      stroke:
        name === 'band-white' || name === 'band-yellow' || name === 'band-gold' || name === 'band-silver'
          ? T['resistor-body-edge']
          : undefined,
      'stroke-width': T['stroke-fine'],
    });
  });
  const live = props?.failed ? {} : props?.live || {};
  const heat = props?.failed ? 0 : Math.max(0, Math.min(1, Number(live.heat) || 0));
  s += path(outline, T['band-red'], {
    'data-hook': 'heat',
    'data-live': 'heat',
    'fill-opacity': r2(T['opacity-heat'] * heat),
  });
  // Follow the raised ends with the same bench light as the cylindrical middle.
  const stripe = (side, ink, opacity) => {
    const point = (x, dy) => at(x, side * dy);
    return path(
      `M${point(0.32, 0.63)} Q${point(0.52, 0.99)} ${point(0.94, 0.79)} L${point(1.3, 0.68)}` +
        ` L${point(5, 0.68)} L${point(5.36, 0.79)} Q${point(5.78, 0.99)} ${point(5.98, 0.63)}`,
      'none',
      { stroke: ink, 'stroke-width': 0.34 * mm, 'stroke-linecap': 'round', 'stroke-opacity': opacity },
    );
  };
  s += stripe(-1, '#ffffff', T['opacity-light']) + stripe(1, '#000000', T['opacity-shade']);
  if (props?.failed) {
    // Scorch the coating across the centre, leaving both end bands visible.
    const centre = w / 2;
    s += el('ellipse', {
      cx: centre,
      cy: y,
      rx: 2.6 * mm,
      ry: 1.06 * mm,
      fill: sheen('glow', T['band-brown']),
      'data-damage': 'scorch',
    });
    s += el('ellipse', { cx: centre, cy: y, rx: 1.45 * mm, ry: mm, fill: sheen('glow', T['chip-edge']) });
    s += path(`M${at(2.9, -0.96)}L${at(3.28, -0.4)}L${at(3, 0.16)}L${at(3.34, 0.45)}L${at(3.1, 0.92)}`, 'none', {
      stroke: T['chip-edge'],
      'stroke-width': 0.21 * mm,
    });
    for (const [x, dy] of [
      [2.7, 0.5],
      [3.74, -0.44],
      [3.65, 0.55],
      [2.45, -0.12],
    ])
      s += circle(bx + x * mm, y + dy * mm, 0.08 * mm, T['chip-edge']);
  }
  s += flow(0, y, bx, y, live.flow, 'flow-1') + flow(bx + bw, y, w, y, live.flow, 'flow-2');
  if (live.probe) s += probe(live.probe === '2' ? w : 0, y);
  return art(w, h, `${formatOhms(value)} resistor${props?.failed ? ', burned out' : heat > 0.8 ? ', hot' : ''}`, s, [
    { name: '1', x: 0, y },
    { name: '2', x: w, y },
  ]);
}

/** An LED's flange seen from the front: a thin rim in the lens colour with its rounded lower corners, an edge, a light along its top and a shade along its underside; the cathode flat darkens one end (the right unless flatLeft). */
function flange(T, x0, x1, y, h, fill, opacity, flatLeft) {
  const w = x1 - x0;
  let s = '';
  s += rect(x0, y, w, h, fill, { rx: 0.9, 'fill-opacity': opacity });
  s += rect(x0, y + h * 0.5, w, h * 0.5, '#000000', { rx: 0.9, 'fill-opacity': 0.3 });
  s += rect(x0 + 0.8, y + 0.35, w - 1.6, 0.7, '#ffffff', { rx: 0.35, 'fill-opacity': 0.4 });
  s += rect(flatLeft ? x0 : x1 - 1.6, y, 1.6, h, '#000000', { rx: 0.6, 'fill-opacity': 0.25 });
  s += rect(x0, y, w, h, 'none', {
    rx: 0.9,
    stroke: T['plastic-grey-edge'],
    'stroke-width': T['stroke-fine'],
    'stroke-opacity': 0.7,
  });
  return s;
}

// The widest bloom has a radius of three dome radii. Reserve it even when
// unlit so swapping image files never moves a pin. Leave room for the feet.
function ledPadding(r, top, cx) {
  const side = Math.ceil(3 * r - cx);
  return [Math.ceil(3 * r - (top + r + 1.5)), side, 2, side];
}

/**
 * A 5 mm LED standing on the bench, seen from the front, at the real
 * part's size: a 5 mm dome, 8.6 mm from the flange to the top, a 5.8 mm
 * flange with its flat on the cathode side, legs 2.54 mm apart, the
 * cathode on the left and the anode on the right. The lead frame shows
 * through the epoxy: the post (anode), the anvil cup and its stem
 * (cathode) and the bond wire between them. Unlit, the lens is
 * translucent colour over plastic-white; lit, it is opaque with a glow.
 */
export function led(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const w = 3.2 * p;
  const h = 6.2 * p;
  const color = lensColor(T, props.color || 'red');
  const on = !!props.on && !props.failed;
  const b = on ? (props.brightness === undefined ? 1 : Math.max(0, Math.min(1, props.brightness))) : 0;
  const L = shine(b);
  let s = '';
  const mm = p / 2.54;
  const x0 = (w - 5 * mm) / 2;
  const x1 = x0 + 5 * mm;
  const r = 2.5 * mm;
  const cx = w / 2;
  const top = 0.6 * p + 1.2;
  const base = top + 7.6 * mm;
  const flangeH = 1.0 * mm;
  // toC points from the anode towards the cathode: the lead frame's inner sides face each other.
  const xa = 2.1 * p;
  const xc = 1.1 * p;
  const toC = xc > xa ? 1 : -1;
  const legTop = base + flangeH - 0.4;
  const dome = `M${r2(x0)} ${r2(base)}V${r2(top + r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x1)} ${r2(top + r)}V${r2(base)}Z`;
  const white = color === T['lens-white'];
  const glowColor = white ? '#ffd66b' : color;
  // The halo grows with every level, from a thin rim round the dome, barely lit, to well past the drawing at full brightness
  // (a host that shows overflow shows it all), over a softer bloom of the colour that spreads further still; neither takes
  // the pointer.
  if (L.level)
    s += tag(
      'glow',
      el('ellipse', {
        cx,
        cy: top + r + 1.5,
        rx: r2(r * (1.4 + 1.6 * L.spread)),
        ry: r2(r * (1.4 + 1.6 * L.spread)),
        fill: sheen('bloom', glowColor),
        'fill-opacity': r2(0.75 * L.spread),
        'pointer-events': 'none',
      }),
    );
  s += tag(
    'glow',
    el('ellipse', {
      'data-hook': 'glow',
      cx,
      cy: top + r + 1.5,
      rx: r2(r * (1.1 + 1.5 * L.spread)),
      ry: r2(r * (1.05 + 1.5 * L.spread)),
      fill: sheen('halo', glowColor),
      'fill-opacity': r2(L.halo),
      'pointer-events': 'none',
    }),
  );
  s += wire(xa, legTop, xa, h) + wire(xc, legTop, xc, h);
  s += tag(
    'body',
    path(dome, T['plastic-white']) +
      path(dome, white && on ? '#fff6d8' : color, {
        'data-hook': 'lens',
        'fill-opacity': on ? r2(0.6 + 0.4 * L.lens) : 0.6,
      }) +
      (L.shade ? path(dome, T['plastic-black'], { 'fill-opacity': r2(white ? 0.6 * L.shade : L.shade) }) : ''),
  );
  // The lead frame inside the epoxy, as the real one is built: the anvil (cathode) is the heavy piece, a stem widening into the
  // reflector cup that holds the die; the post (anode) is the thin piece with a small flag at its top, and the bond wire arcs
  // from that flag down into the cup. Both leads keep their leg width where they enter the flange.
  const frame = { fill: T['plastic-black-edge'], 'fill-opacity': r2(0.58 - 0.42 * L.wash) };
  const cupTop = top + r - 1.2;
  const mm2 = mm;
  const cupW = 1.6 * mm2;
  const cupH = 1.3 * mm2;
  const cupBot = cupTop + cupH;
  const postW = 0.42 * mm2;
  // The anvil's silhouette: a broad slab out of the flange, a diagonal shoulder on the inner side rising to the narrow bar that carries the cup.
  const slabIn = xc - toC * 1.25 * mm2;
  const slabOut = xc + toC * 0.7 * mm2;
  const barIn = xc - toC * 0.1 * mm2;
  const barC = (barIn + slabOut) / 2;
  const shoulderY = cupBot + 2.3 * mm2;
  s += path(
    `M${r2(slabIn)} ${r2(base)}V${r2(shoulderY)}L${r2(barIn)} ${r2(cupBot + 0.2)}V${r2(cupBot - 0.3)}H${r2(slabOut)}V${r2(base)}Z`,
    T['plastic-black-edge'],
    frame,
  );
  s += path(`M${r2(slabIn + toC * 0.3)} ${r2(shoulderY)}L${r2(barIn + toC * 0.3)} ${r2(cupBot + 0.2)}`, 'none', {
    stroke: '#ffffff',
    'stroke-width': 0.4,
    'stroke-opacity': r2(0.35 - 0.12 * L.wash),
  });
  s += path(
    `M${r2(barC - cupW / 2)} ${r2(cupTop)}H${r2(barC + cupW / 2)}L${r2(barC + cupW * 0.3)} ${r2(cupBot)}H${r2(barC - cupW * 0.3)}Z`,
    T['plastic-black-edge'],
    frame,
  );
  // The reflector cup catches the light: a paler wedge inside the anvil's top, the die a dark speck at its floor.
  s += path(
    `M${r2(barC - cupW * 0.36)} ${r2(cupTop + 0.35)}H${r2(barC + cupW * 0.36)}L${r2(barC + cupW * 0.18)} ${r2(cupBot - 0.6)}H${r2(barC - cupW * 0.18)}Z`,
    on ? '#ffffff' : T['plastic-grey'],
    { 'fill-opacity': on ? r2(0.3 + 0.3 * L.wash) : 0.5 },
  );
  s += rect(barC - 0.5, cupBot - 1.4, 1.0, 0.75, T['plastic-black'], { 'fill-opacity': r2(0.8 - 0.35 * L.wash) });
  s += rect(xa - postW / 2, cupTop - 0.4, postW, base - cupTop + 0.4, T['plastic-black-edge'], frame);
  s += rect(
    toC > 0 ? xa - postW / 2 : xa + postW / 2 - postW * 2.2,
    cupTop - 0.4,
    postW * 2.2,
    1.3,
    T['plastic-black-edge'],
    Object.assign({ rx: 0.3 }, frame),
  );
  s += path(
    `M${r2(xa + toC * postW * 1.5)} ${r2(cupTop + 0.2)}Q${r2((xa + barC) / 2)} ${r2(cupTop - 3.4)} ${r2(barC)} ${r2(cupBot - 1.1)}`,
    'none',
    { stroke: T['plastic-black-edge'], 'stroke-width': 0.45, 'stroke-opacity': r2(0.6 - 0.28 * L.wash) },
  );
  // Both leads thicken to the leg width where they are held in the flange.
  s += rect(xa - 0.95, base - 2.4, 1.9, 2.6, T['plastic-black-edge'], frame);
  // Lit, the light pours out of the cup. Even barely lit the die shows as a bright point in the cup; the epoxy fills with
  // the colour, deeper and wider as the current rises; from about a third up a white-hot core grows from the die until,
  // at full, the middle of the dome burns white and washes the frame out. Everything stays inside the dome.
  if (L.level) {
    s += el('ellipse', {
      cx,
      cy: cupTop + 0.9,
      rx: r2(r * (0.55 + 0.4 * L.spread)),
      ry: r2(r * (0.6 + 0.45 * L.spread)),
      fill: sheen('glow', glowColor),
      'fill-opacity': r2(L.core),
    });
    const die = { cx: barC, cy: cupTop + 0.5, rx: r2(0.42 * r), ry: r2(0.5 * r) };
    s += el('ellipse', Object.assign({ fill: sheen('glow', glowColor) }, die));
    // The white-hot core grows from a point on the die to most of the dome.
    const hx = cx - 0.25 * (cx - barC);
    s += el('ellipse', {
      cx: r2(hx),
      cy: cupTop + 0.9,
      rx: r2((hx - x0) * (0.25 + 0.75 * L.hot)),
      ry: r2(r * (0.3 + 0.85 * L.hot)),
      fill: sheen('hot'),
      'fill-opacity': r2(0.55 + 0.45 * L.hot),
    });
    if (L.bloom)
      s += el('ellipse', {
        cx,
        cy: r2(top + r + 3),
        rx: r2(r * 1.05),
        ry: r2(r * 1.5),
        fill: sheen('hot'),
        'fill-opacity': r2(L.bloom),
      });
  }
  if (props.failed) {
    s += circle(barC, cupTop, 5, sheen('glow', T['band-brown']), { 'fill-opacity': 0.8, 'data-damage': 'die' });
    s +=
      circle(barC, cupTop, 2, T['band-black']) +
      path(`M${r2(barC)} ${r2(cupTop)}l2 -3 -0.65 -1.2 2 -1.8`, 'none', {
        stroke: T['chip-edge'],
        'stroke-width': 0.8,
      });
  }
  s += path(dome, sheen('dome'), { 'fill-opacity': on ? 0.7 : 0.8 });
  s += path(dome, 'none', { stroke: T['plastic-grey-edge'], 'stroke-width': T['stroke-fine'], 'stroke-opacity': 0.8 });
  // The flange sits under the dome, a little wider on the anode side; the flat on the cathode side brings it flush with the dome there.
  const fx0 = toC > 0 ? x0 - 0.4 * mm : x0;
  const fx1 = toC > 0 ? x1 : x1 + 0.4 * mm;
  s += flange(T, fx0, fx1, base, flangeH, color, on ? r2(0.6 + 0.4 * L.lens) : 0.6, toC < 0);
  const live = props.failed ? {} : props.live || {};
  s += flow(xa, h, xa, legTop + 1, live.flow, 'flow-a') + flow(xc, legTop + 1, xc, h, live.flow, 'flow-c');
  if (live.probe) s += probe(live.probe === 'K' || live.probe === 'C' ? xc : xa, h);
  return art(
    w,
    h,
    `${props.color || 'red'} LED${props.failed ? ', burned out' : on ? ', lit' : ''}`,
    s,
    [
      { name: 'A', role: 'anode', aliases: ['Anode'], polarity: 'positive', x: xa, y: h },
      { name: 'K', role: 'cathode', aliases: ['Cathode'], polarity: 'negative', x: xc, y: h },
    ],
    ledPadding(r, top, cx),
  );
}

/** Two #rrggbb colours mixed, t from 0 (all a) to 1 (all b). */
function mixHex(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const at = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  let out = '#';
  for (let i = 0; i < 3; i++)
    out += Math.round(at(a, i) + (at(b, i) - at(a, i)) * k)
      .toString(16)
      .padStart(2, '0');
  return out;
}
// The filament's colour as it heats: dull red barely lit, orange, then a white-yellow at full. The light it gives the glass.
const FILAMENT_DIM = '#8a2410';
const FILAMENT_WARM = '#ff7a1c';
const FILAMENT_HOT = '#fff3cc';
const FILAMENT_COLD = '#3b4146';
const BULB_LIGHT = '#ffb84d';

/**
 * A miniature incandescent bulb standing on the bench, seen from the front,
 * the kind a flashlight takes: a 10 mm clear glass globe narrowing to its
 * neck, a metal screw base with its thread, the black insulator under it and
 * two tinned leads two pitches apart, 1 on the left and 2 on the right. Inside
 * the glass the stem rises from the neck with its two support wires, the coiled
 * filament strung between their tops and held up in the middle. Lit at a
 * brightness from 0 to 1 (as bright as it looks: shine), the filament runs from
 * a dull red through orange to a white-yellow, the glass fills with warm light
 * and a halo widens round the globe; at full the glass burns white from the
 * filament out. The halo at its widest stays inside the box. ids: glass,
 * filament, glow (for state animation).
 */
export function lightBulb(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const w = 6 * p;
  const h = 8 * p;
  const cx = w / 2;
  const on = !!props.on;
  const b = on ? (props.brightness === undefined ? 1 : Math.max(0, Math.min(1, props.brightness))) : 0;
  const L = shine(b);
  let s = '';
  // The globe, and the widest the halo grows (HALO × r), which sets how far down the globe sits.
  const r = 5 * mm;
  const HALO = 1.45;
  const cy = r * HALO + 0.5;
  // The globe narrows at its shoulders into the neck the base is cemented to.
  const shoulder = 0.72 * r;
  const shoulderY = cy + Math.sqrt(r * r - shoulder * shoulder);
  const neck = 3.1 * mm;
  const collarTop = cy + r;
  const globe =
    `M${r2(cx - neck)} ${r2(collarTop)}Q${r2(cx - neck)} ${r2(shoulderY + 2.5)} ${r2(cx - shoulder)} ${r2(shoulderY)}` +
    `A${r2(r)} ${r2(r)} 0 1 1 ${r2(cx + shoulder)} ${r2(shoulderY)}Q${r2(cx + neck)} ${r2(shoulderY + 2.5)} ${r2(cx + neck)} ${r2(collarTop)}Z`;
  // The screw base: a metal collar a little wider than the neck, four turns of thread, then the black insulator.
  const cw = neck + 0.7;
  const ch = 3.6 * mm;
  const collarBot = collarTop + ch;
  const turn = ch / 4;
  const xl = cx - cw;
  const xr = cx + cw;
  let collar = `M${r2(xl)} ${r2(collarTop)}H${r2(xr)}`;
  for (let k = 0; k < 4; k++)
    collar += `Q${r2(xr + 1.1)} ${r2(collarTop + turn * (k + 0.5))} ${r2(xr)} ${r2(collarTop + turn * (k + 1))}`;
  collar += `H${r2(xl)}`;
  for (let k = 3; k >= 0; k--)
    collar += `Q${r2(xl - 1.1)} ${r2(collarTop + turn * (k + 0.5))} ${r2(xl)} ${r2(collarTop + turn * k)}`;
  collar += 'Z';
  const iw = 3 * mm;
  const insTop = collarBot - 0.3;
  const insBot = insTop + 1 * mm;
  // The leads leave the insulator one pitch either side of the middle, so the pins are two pitches apart.
  const x1 = cx - p;
  const x2 = cx + p;
  // The filament: a coil strung between the support wires' tops, sagging a little to its middle support.
  const fy = cy - 2.5;
  const fx0 = cx - 1.9 * mm;
  const fx1 = cx + 1.9 * mm;
  const stemTop = cy + 7;
  const halfWaves = 22;
  const amp = 1.25;
  const sag = x => 1.4 * (1 - Math.pow((x - cx) / (fx1 - cx), 2));
  let coil = `M${r2(fx0)} ${r2(fy)}`;
  for (let i = 1; i <= halfWaves; i++) {
    const xa = fx0 + ((i - 1) * (fx1 - fx0)) / halfWaves;
    const xb = fx0 + (i * (fx1 - fx0)) / halfWaves;
    const xm = (xa + xb) / 2;
    coil += `Q${r2(xm)} ${r2(fy + sag(xm) + (i % 2 ? -2 : 2) * amp)} ${r2(xb)} ${r2(fy + sag(xb))}`;
  }
  const heat = L.spread;
  const filamentColor = !L.level
    ? FILAMENT_COLD
    : heat < 0.65
      ? mixHex(FILAMENT_DIM, FILAMENT_WARM, heat / 0.65)
      : mixHex(FILAMENT_WARM, FILAMENT_HOT, (heat - 0.65) / 0.35);
  // Behind the bulb: a bloom of warm light past the halo when lit, and the halo, both centred on the globe and at their
  // widest HALO × r, inside the box; neither takes the pointer.
  if (L.level)
    s += tag(
      'glow',
      circle(cx, cy, r2(r * (1.1 + (HALO - 1.1) * L.spread)), sheen('bloom', BULB_LIGHT), {
        'fill-opacity': r2(0.8 * L.spread),
        'pointer-events': 'none',
      }),
    );
  s += tag(
    'glow',
    circle(cx, cy, r2(r * (1.02 + 0.4 * L.spread)), sheen('halo', BULB_LIGHT), {
      'data-hook': 'glow',
      'fill-opacity': r2(L.halo),
      'pointer-events': 'none',
    }),
  );
  s += tag('leg', wire(x1, insBot - 1, x1, h));
  s += tag('leg', wire(x2, insBot - 1, x2, h));
  let body = '';
  // The clear glass: a pale tint over what is behind it, warming as the bulb lights.
  body += path(globe, '#eef4f7', { 'data-hook': 'glass', 'fill-opacity': 0.4 });
  if (L.level) body += path(globe, '#ffd98a', { 'fill-opacity': r2(L.lens * (0.1 + 0.75 * L.spread)) });
  // The stem: the glass mount rising from the neck that carries the wires.
  body += path(
    `M${r2(cx - 6.5)} ${r2(collarTop + 0.2)}L${r2(cx - 2.6)} ${r2(stemTop)}H${r2(cx + 2.6)}L${r2(cx + 6.5)} ${r2(collarTop + 0.2)}Z`,
    '#ffffff',
    { 'fill-opacity': 0.3, stroke: T['plastic-grey-edge'], 'stroke-width': T['stroke-fine'], 'stroke-opacity': 0.35 },
  );
  // The two support wires (the lead-in wires, out through the base to the leads) and the middle support.
  const support = {
    stroke: T['lead-edge'],
    'stroke-width': 0.8,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  };
  body += path(
    `M${r2(cx - 2)} ${r2(collarTop + 0.5)}L${r2(cx - 2)} ${r2(stemTop + 1)}L${r2(fx0)} ${r2(fy)}`,
    'none',
    support,
  );
  body += path(
    `M${r2(cx + 2)} ${r2(collarTop + 0.5)}L${r2(cx + 2)} ${r2(stemTop + 1)}L${r2(fx1)} ${r2(fy)}`,
    'none',
    support,
  );
  body += line(cx, stemTop, cx, fy + sag(cx) + 0.8, T['lead-edge'], 0.5);
  body += circle(cx, stemTop - 0.6, 1.1, '#ffffff', { 'fill-opacity': 0.4 });
  // Lit, the light pours from the filament: a warm glow round it, deeper and wider as the power rises, a white-hot core
  // that grows along the coil and, from about two thirds up, white flooding the globe. Everything stays in the glass.
  if (L.level) {
    body += circle(cx, fy, r2(r * (0.3 + 0.5 * L.spread)), sheen('glow', BULB_LIGHT), { 'fill-opacity': r2(L.core) });
    body += el('ellipse', {
      cx,
      cy: r2(fy + 0.4),
      rx: r2((fx1 - cx) * (0.3 + 0.8 * L.hot)),
      ry: r2(2 + 4 * L.hot),
      fill: sheen('hot'),
      'fill-opacity': r2(0.4 + 0.6 * L.hot),
    });
    if (L.bloom) body += circle(cx, cy, r2(r * 0.96), sheen('hot'), { 'fill-opacity': r2(0.7 * L.bloom) });
    body += path(coil, 'none', {
      stroke: BULB_LIGHT,
      'stroke-width': r2(1 + 2.2 * L.spread),
      'stroke-opacity': r2(0.25 + 0.35 * L.lens),
      'stroke-linecap': 'round',
    });
  }
  body += path(coil, 'none', {
    'data-hook': 'filament',
    'data-level': r2(L.level),
    stroke: filamentColor,
    'stroke-width': r2(0.6 + 0.4 * L.hot),
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  // The glass's sheen and its edge, and the bench light caught on the globe's upper left.
  body += path(globe, sheen('dome'), { 'fill-opacity': r2(0.8 - 0.4 * L.lens) });
  body += path(
    `M${r2(cx - 0.62 * r)} ${r2(cy - 0.18 * r)}A${r2(0.7 * r)} ${r2(0.7 * r)} 0 0 1 ${r2(cx - 0.08 * r)} ${r2(cy - 0.74 * r)}` +
      `A${r2(0.86 * r)} ${r2(0.86 * r)} 0 0 0 ${r2(cx - 0.62 * r)} ${r2(cy - 0.18 * r)}Z`,
    '#ffffff',
    { 'fill-opacity': 0.55 },
  );
  body += path(globe, 'none', {
    stroke: T['plastic-grey-edge'],
    'stroke-width': T['stroke-detail'],
    'stroke-opacity': 0.6,
  });
  // The screw base over the neck: the collar with its thread and the bench light along it, the insulator, and the two
  // contacts the leads are soldered to.
  body += path(collar, T.metal, edge(T, T['metal-edge'], T['stroke-detail']));
  for (let k = 1; k < 4; k++) {
    const y = collarTop + turn * k;
    body += line(xl + 0.5, y + 0.9, xr - 0.5, y - 0.9, T['metal-edge'], 0.6);
    body += line(xl + 0.5, y + 1.7, xr - 0.5, y - 0.1, '#ffffff', 0.6, { 'stroke-opacity': 0.45 });
  }
  body += path(collar, sheen('metal'), { 'fill-opacity': 0.7 });
  body += rect(
    cx - iw,
    insTop,
    2 * iw,
    insBot - insTop,
    T['plastic-black'],
    Object.assign({ rx: 1.4 }, edge(T, T['plastic-black-edge'], T['stroke-detail'])),
  );
  for (const x of [x1, x2])
    body += rect(
      x - 1.6,
      insBot - 1.6,
      3.2,
      1.9,
      T.metal,
      Object.assign({ rx: 0.6 }, edge(T, T['metal-edge'], T['stroke-fine'])),
    );
  s += tag('body', body);
  const live = props.live || {};
  s += flow(x1, h, x1, insBot, live.flow, 'flow-1') + flow(x2, insBot, x2, h, live.flow, 'flow-2');
  if (live.probe) s += probe(live.probe === '2' ? x2 : x1, h);
  return art(w, h, `Light bulb${on ? ', lit' : ''}`, s, [
    { name: '1', x: x1, y: h },
    { name: '2', x: x2, y: h },
  ]);
}

/**
 * A radial capacitor standing on the bench, seen from the front, at the
 * real size: a 5 × 11 mm electrolytic can with its top lip, sleeve and
 * the negative stripe, or a 5 mm ceramic disc with its code. Two tinned
 * legs one pitch apart.
 */
export function capacitor(props) {
  // Lead pitch is independent of case diameter.
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  if (props.kind === 'film' || props.kind === 'tantalum') return dippedCapacitor(props);
  const kind = props.kind === 'ceramic' ? 'ceramic' : 'electrolytic';
  const large = kind === 'electrolytic' && props.diameter === 8;
  const w = (large ? 3.4 : 2) * p;
  let s = '';
  const xa = w / 2 - p / 2;
  const xc = w / 2 + p / 2;
  if (kind === 'ceramic') {
    const h = 4 * p;
    const cx = p;
    const cy = 1.3 * p;
    const r = 2.6 * mm;
    s +=
      wirePath(`M${r2(cx - 0.3 * p)} ${r2(cy + r - 1)}L${r2(xa)} ${r2(cy + r + 0.5 * p)}V${r2(h)}`) +
      wirePath(`M${r2(cx + 0.3 * p)} ${r2(cy + r - 1)}L${r2(xc)} ${r2(cy + r + 0.5 * p)}V${r2(h)}`);
    s += tag(
      'body',
      el(
        'ellipse',
        Object.assign(
          { cx, cy, rx: r, ry: r * 0.92, fill: T['cap-ceramic'] },
          edge(T, T['resistor-body-edge'], T['stroke-detail']),
        ),
      ),
    );
    s += el('ellipse', {
      cx: cx - r * 0.3,
      cy: cy - r * 0.35,
      rx: r * 0.35,
      ry: r * 0.22,
      fill: '#ffffff',
      'fill-opacity': 0.3,
      transform: `rotate(-25 ${r2(cx - r * 0.3)} ${r2(cy - r * 0.35)})`,
    });
    if (props.code !== '') s += text(cx, cy + 1.6, props.code || '104', PIN_LABEL, T['plastic-black-edge']);
    return art(w, h, props.code === '' ? 'Ceramic capacitor' : `ceramic capacitor ${props.code || '104'}`, s, [
      { name: '1', x: xa, y: h },
      { name: '2', x: xc, y: h },
    ]);
  }
  const hh = (large ? 7 : 6) * p;
  const cw = (large ? 8 : 5) * mm;
  const x0 = (w - cw) / 2;
  const top = 1.2;
  const bottom = top + (large ? 12 : 11) * mm;
  s += wire(xa, bottom - 0.6, xa, hh) + wire(xc, bottom - 0.6, xc, hh);
  s += tag(
    'body',
    rect(
      x0,
      top,
      cw,
      bottom - top,
      T['cap-electrolytic'],
      Object.assign({ rx: 2.2 }, edge(T, T['plastic-black-edge'])),
    ),
  );
  s += rect(x0 + cw * 0.66, top + 0.4, cw * 0.22, bottom - top - 0.8, T['cap-stripe'], { rx: 0.6 });
  [0.28, 0.46, 0.64, 0.82].forEach(f => {
    s += rect(x0 + cw * 0.7, top + (bottom - top) * f, cw * 0.14, 1.1, T['cap-electrolytic'], { rx: 0.3 });
  });
  s += rect(x0, top, cw, 2.8, '#000000', { rx: 2.2, 'fill-opacity': 0.3 });
  s += rect(x0 + 1.2, top + 2.4, cw - 2.4, 0.6, '#ffffff', { 'fill-opacity': 0.25 });
  s += rect(x0, bottom - 2.6, cw, 2.6, '#000000', { rx: 1.5, 'fill-opacity': 0.25 });
  s += shadeV(x0, top + 3.2, cw, bottom - top - 6);
  s += text(x0 + cw * 0.3, top + (bottom - top) * (props.marking ? 0.75 : 0.6), '+', 5.6, T['cap-stripe'], {
    'font-weight': 700,
  });
  if (props.marking)
    s += text(x0 + cw * 0.36, top + 13, String(props.marking).slice(0, 6), 4.5, T['cap-stripe'], {
      transform: `rotate(-90 ${r2(x0 + cw * 0.36)} ${r2(top + 13)})`,
    });
  return art(w, hh, 'electrolytic capacitor', s, [
    { name: '+', x: xa, y: hh },
    { name: '-', x: xc, y: hh },
  ]);
}

/** A 12 mm piezo buzzer from above, at the real size: a black can with its stepped top, the sound hole, the + mark over the positive leg (the left, pin 1), two tinned legs three pitches apart as on the real part (7.6 mm). `sealed` draws the active buzzer, which carries its own oscillator: the same can with its sound hole under the round white seal it is sold with. live.flow runs up leg 1 and down leg 2. */
export function buzzer(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const w = 5 * p;
  const h = 6.4 * p;
  const cx = 2.5 * p;
  const cy = 2.5 * p;
  const r = 6 * mm;
  let s = '';
  const legTop = cy + r / 2;
  s += wire(p, legTop, p, h) + wire(4 * p, legTop, 4 * p, h);
  s += tag('body', circle(cx, cy, r, T['plastic-black'], edge(T, T['plastic-black-edge'])));
  // A rolled rim surrounds the inset cap. The sound port sits down inside it.
  s += circle(cx, cy, r - 1.2, T['plastic-grey-edge'], edge(T, T['plastic-grey'], 0.65));
  s += circle(cx, cy + 0.5, r - 2.4, T['plastic-black'], edge(T, T['plastic-black-edge']));
  s += circle(cx, cy, r - 3, sheen('lens'), { 'fill-opacity': 0.32 });
  if (props.sealed)
    s += tag(
      'seal',
      circle(cx, cy, r * 0.6, T['plastic-white'], edge(T, T['plastic-white-edge'], T['stroke-fine'])) +
        circle(cx, cy, r * 0.42, 'none', {
          stroke: T['plastic-white-edge'],
          'stroke-width': 0.4,
          'stroke-opacity': 0.6,
        }),
    );
  else {
    s += circle(cx, cy, r * 0.42, T['plastic-black'], edge(T, T['plastic-grey-edge'], 0.7));
    s += circle(cx, cy, 1.45 * mm, T['plastic-black-edge'], edge(T, T['plastic-grey'], 0.6));
    s += circle(cx, cy + 0.65, 1.1 * mm, T.cavity);
    s += path(`M${r2(cx - 3)} ${r2(cy + 2)}q3 3 6 0`, 'none', {
      stroke: T.brass,
      'stroke-width': 0.7,
      'stroke-opacity': 0.6,
    });
  }
  s += path(
    `M${r2(cx - r * 0.72)} ${r2(cy - r * 0.3)}A${r2(r * 0.78)} ${r2(r * 0.78)} 0 0 1 ${r2(cx - r * 0.3)} ${r2(cy - r * 0.72)}`,
    'none',
    { stroke: '#ffffff', 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-opacity': 0.2 },
  );
  s += text(cx - r * 0.56, cy + r * 0.65, '+', 8, T['chip-print'], { 'font-weight': 700 });
  const live = props.live || {};
  s += flow(p, h, p, legTop, live.flow, 'flow-1') + flow(4 * p, legTop, 4 * p, h, live.flow, 'flow-2');
  if (live.probe) s += probe(live.probe === '-' || live.probe === '2' ? 4 * p : p, h);
  return art(w, h, props.sealed ? 'Active buzzer' : 'Buzzer', s, [
    { name: '+', x: p, y: h },
    { name: '-', x: 4 * p, y: h },
  ]);
}

/**
 * A 5 mm diffused RGB LED in front elevation: a milky dome lit by the mix
 * of its three channels (r, g, b from 0 to 1), four legs a pitch apart in
 * the real order, red, common, green, blue; the common leg is the longest,
 * as on the real part, and ends a pitch below the others. The lens takes
 * the mix and lights by the strongest channel (shine); a mix near white
 * glows a cool white, so it still shows on a white bench.
 */
export function rgbLed(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const w = 4 * p;
  const h = 6.6 * p;
  let s = '';
  const legEnd = function (i) {
    return i === 1 ? h : h - p;
  };
  const ch = ['r', 'g', 'b'].map(k => {
    const v = Number(props[k]);
    return isNaN(v) ? 0 : Math.max(0, Math.min(1, v));
  });
  const level = Math.max(ch[0], ch[1], ch[2]);
  const on = level > 0;
  const L = shine(level);
  const hx = function (v) {
    const n = Math.round(v * 255).toString(16);
    return (n.length < 2 ? '0' : '') + n;
  };
  const mix = on ? `#${hx(ch[0] / level)}${hx(ch[1] / level)}${hx(ch[2] / level)}` : T['plastic-white'];
  const glowColor = on && Math.min(ch[0], ch[1], ch[2]) > 0.8 * level ? '#a9c8ff' : mix;
  const mm = p / 2.54;
  const x0 = (w - 5 * mm) / 2;
  const x1 = x0 + 5 * mm;
  const r = 2.5 * mm;
  const cx = w / 2;
  const top = 1.2;
  const base = top + 7.6 * mm;
  const flangeH = 1.0 * mm;
  const xs = [0.5 * p, 1.5 * p, 2.5 * p, 3.5 * p];
  const names = ['Red', 'Common', 'Green', 'Blue'];
  const legTop = base + flangeH - 0.4;
  const dome = `M${r2(x0)} ${r2(base)}V${r2(top + r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x1)} ${r2(top + r)}V${r2(base)}Z`;
  if (on)
    s += tag(
      'glow',
      el('ellipse', {
        cx,
        cy: top + r + 1.5,
        rx: r2(r * (1.4 + 1.6 * L.spread)),
        ry: r2(r * (1.4 + 1.6 * L.spread)),
        fill: sheen('bloom', glowColor),
        'fill-opacity': r2(0.75 * L.spread),
        'pointer-events': 'none',
      }),
    );
  s += tag(
    'glow',
    el('ellipse', {
      'data-hook': 'glow',
      cx,
      cy: top + r + 1.5,
      rx: r2(r * (1.1 + 1.5 * L.spread)),
      ry: r2(r * (1.05 + 1.5 * L.spread)),
      fill: sheen('halo', on ? glowColor : T['lens-white']),
      'fill-opacity': r2(L.halo),
      'pointer-events': 'none',
    }),
  );
  // The four legs leave the base 1.27 mm apart, as the real part's do, and splay out to the grid below it.
  xs.forEach((x, i) => {
    const xi = cx + (i - 1.5) * 1.27 * mm;
    s += wirePath(`M${r2(xi)} ${r2(legTop)}V${r2(legTop + 0.6 * p)}L${r2(x)} ${r2(legTop + 1.6 * p)}V${r2(legEnd(i))}`);
  });
  // The milky diffuser, then the lit mix over it; the four posts of the lead frame show through faintly.
  s += tag(
    'body',
    path(dome, T['plastic-white'], { 'fill-opacity': 1 }) +
      path(dome, mix, {
        'data-hook': 'lens',
        'fill-opacity': on ? r2(0.25 + 0.75 * L.lens) : 0.08,
        'data-r': ch[0],
        'data-g': ch[1],
        'data-b': ch[2],
      }) +
      (L.shade ? path(dome, T['plastic-black'], { 'fill-opacity': r2(0.7 * L.shade) }) : ''),
  );
  const cupTop = top + r + 2.2;
  [
    [-2.6, 1.4],
    [-0.9, -0.6],
    [0.9, 1.0],
    [2.6, 0.4],
  ].forEach(q => {
    s += rect(cx + q[0] * 1.3 - 0.55, cupTop + q[1] * mm, 1.1, base - cupTop - q[1] * mm, T['plastic-black-edge'], {
      'fill-opacity': r2(0.35 - 0.15 * L.wash),
    });
  });
  // The diffuser spreads the dies' light through the dome: the colour, and a white-hot middle that grows with the level.
  if (on) {
    s += el('ellipse', {
      cx,
      cy: top + r + 1.5,
      rx: r2(r * (0.6 + 0.35 * L.spread)),
      ry: r2(r * (0.7 + 0.35 * L.spread)),
      fill: sheen('glow', glowColor),
      'fill-opacity': r2(L.core),
    });
    s += el('ellipse', {
      cx,
      cy: top + r + 1.5,
      rx: r2(r * (0.2 + 0.75 * L.hot)),
      ry: r2(r * (0.25 + 0.75 * L.hot)),
      fill: sheen('hot'),
      'fill-opacity': r2(0.55 + 0.45 * L.hot),
    });
    if (L.bloom)
      s += el('ellipse', {
        cx,
        cy: r2(top + r + 3),
        rx: r2(r * 1.05),
        ry: r2(r * 1.5),
        fill: sheen('hot'),
        'fill-opacity': r2(L.bloom),
      });
  }
  s += path(dome, sheen('dome'), { 'fill-opacity': on ? 0.7 : 0.8 });
  s += path(dome, 'none', { stroke: T['plastic-grey-edge'], 'stroke-width': T['stroke-fine'], 'stroke-opacity': 0.8 });
  const fx0 = x0 - 0.4 * mm;
  const fx1 = x1;
  s += flange(T, fx0, fx1, base, flangeH, on ? mix : T['plastic-white'], 1);
  return art(
    w,
    h,
    `RGB LED${on ? `, lit ${mix}` : ''}`,
    s,
    xs.map((x, i) => {
      return { name: names[i], x, y: legEnd(i) };
    }),
    ledPadding(r, top, cx),
  );
}

/** A cylindrical cell lying in its holder from above, its axis along y, + at the top when `up`. */
function cylinderCell(T, x, y, w, h, up, wrap, rechargeable) {
  const nub = Math.min(w * 0.4, 5.5 * (T.pitch / 2.54));
  const nubH = 1.2 * (T.pitch / 2.54);
  const top = up ? y + nubH : y;
  const bodyH = h - nubH;
  let s = '';
  s += rect(
    x + (w - nub) / 2,
    up ? y : y + h - nubH - 0.5,
    nub,
    nubH + 0.5,
    T.metal,
    edge(T, T['metal-edge'], T['stroke-fine']),
  );
  s += rect(x, top, w, bodyH, T[wrap], Object.assign({ rx: w * 0.12 }, edge(T, T['plastic-black-edge'])));
  // A dark shoulder at the positive end, rolled metal rims and the
  // reflection along the length of the wrapper follow the cell orientation.
  const shoulder = bodyH * 0.24;
  const bandY = up ? top + shoulder : top + bodyH - shoulder;
  const mid = x + w / 2;
  s += rect(x + 0.5, up ? top + 2 : bandY, w - 1, shoulder - 2, T['plastic-black'], { rx: 2, 'fill-opacity': 0.48 });
  s += rect(x + 0.5, bandY - 1, w - 1, 2, T.brass);
  for (const dy of [0, bodyH - 3]) {
    s += rect(x + 2, top + dy, w - 4, 3, T.metal, { rx: 1 });
    s += rect(x + 2, top + dy, w - 4, 3, sheen('metal'), { rx: 1 });
  }
  for (const [left, span, paint, opacity] of [
    [0.025, 0.08, '#000000', 0.16],
    [0.14, 0.24, '#ffffff', 0.11],
    [0.19, 0.08, '#ffffff', 0.24],
    [0.67, 0.3, '#000000', 0.12],
    [0.82, 0.15, '#000000', 0.2],
  ])
    s += rect(x + w * left, top + 2, w * span, bodyH - 4, paint, { rx: 2, 'fill-opacity': opacity });
  for (const positive of [true, false]) {
    const markY = top + bodyH * (positive === up ? 0.12 : 0.88);
    s += text(mid, markY + w * 0.115, positive ? '+' : '−', w * 0.36, T['chip-print'], { 'font-weight': 700 });
  }
  s += text(mid, top + bodyH / 2 + 3, w > (16 * T.pitch) / 2.54 ? '18650' : 'AA', w * 0.21, T['chip-print'], {
    'font-weight': 700,
  });
  if (rechargeable) s += text(mid, top + bodyH / 2 + 14, 'NiMH', 6.5, T['chip-print']);
  return s;
}

/** Route the insulation from the tinned leg to the strain relief at (anchor, y0).
 * Only the straight pin is a leg. Check curved wire separation along the paths in checks/gallery.mjs. */
function lead(T, x, y0, y1, colour, anchor) {
  const tin = y1 + 0.9 * T.pitch;
  // Stagger the bends so both wires remain visible at the round holder.
  const bend = (x === T.pitch ? 0.69 : 0.31) * (y0 - tin) + tin;
  const d =
    anchor === x
      ? `M${r2(x)} ${r2(tin)}V${r2(y0)}`
      : `M${r2(x)} ${r2(tin)}Q${r2(x)} ${r2(bend)} ${r2(x + 7)} ${r2(bend)}H${r2(anchor - 7)}Q${r2(anchor)} ${r2(bend)} ${r2(anchor)} ${r2(y0)}`;
  const insulation = (stroke, width) => path(d, 'none', { stroke, 'stroke-width': width, 'stroke-linecap': 'round' });
  return (
    insulation(T['metal-edge'], T['leg-width'] + 1.5) +
    insulation(T[colour], T['leg-width'] + 0.4) +
    tag('leg', wire(x, tin, x, y1))
  );
}

/**
 * A battery holder from above at its true size, with its red and black leads ending in two pins: AA cells side by
 * side in a black tray (`cells` '2xAA', '4xAA' or '6xAA'), two 18650 cells ('2x18650'), or a CR2025 or CR2032 coin cell in its
 * round holder. Append -NiMH to an AA id for rechargeable cells. A voltage override changes only the label. The cells sit in series, each turned against its neighbour, with the springs at the
 * negative ends. Whatever the holder, the leads leave its top edge and end one and two pitches from the left at the
 * top edge, + (red) first, so a host can change the holder without moving a pin. The 4 × AA holder is the default.
 */
export function batteryHolder(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const kind = Object.hasOwn(BATTERY_HOLDERS, props.cells) ? props.cells : '4xAA';
  const spec = BATTERY_HOLDERS[kind];
  const voltage = Number.isFinite(props.voltage) ? props.voltage : spec.voltage;
  const rating = `${spec.label}  ${voltage}V`;
  const coin = spec.cells === 1;
  // Saved layouts rotate about the old frame center. Keep its size on request.
  const legacy = props.frame === 'legacy';
  const trayTop = !coin && !legacy ? 1.5 * p : 3 * p;
  let s = '';
  let w;
  let h;
  if (coin) {
    // The round holder: a black ring round the cell with its two solder tabs, the leads from the + tab at the top.
    const r = 12 * mm;
    w = Math.max(3 * p, 2 * r + 2 * p);
    h = trayTop + 2 * r + 0.6 * p;
    const cx = w / 2;
    const cy = trayTop + r;
    s += tag(
      'body',
      circle(cx, cy, r, T['plastic-black'], edge(T, T['plastic-black-edge'])) +
        rect(
          cx - r * 0.35,
          trayTop - 0.2 * p,
          r * 0.7,
          0.9 * p,
          T['plastic-black'],
          Object.assign({ rx: 1 }, edge(T, T['plastic-black-edge'])),
        ),
    );
    s += circle(cx, cy, (spec.d / 2) * mm, T.metal, edge(T, T['metal-edge']));
    s += circle(cx, cy, (spec.d / 2) * mm, sheen('metal'), { 'fill-opacity': 0.6 });
    s += circle(cx, cy, (spec.d / 2 - 1.2) * mm, 'none', { stroke: T['metal-edge'], 'stroke-width': T['stroke-fine'] });
    s += text(cx, cy - 1, spec.label, 5, T['plastic-grey'], { 'font-weight': 600 });
    s += text(
      cx,
      cy + 6,
      `${voltage}V  +`,
      4.4,
      T['plastic-grey'],
      String(voltage).length > 7 ? { textLength: 36, lengthAdjust: 'spacingAndGlyphs' } : {},
    );
    // The + clip across the cell to the top tab.
    s += rect(
      cx - 2 * mm,
      trayTop - 0.2 * p,
      4 * mm,
      r * 0.75,
      T.metal,
      Object.assign({ rx: 0.6, 'fill-opacity': 0.9 }, edge(T, T['metal-edge'], T['stroke-fine'])),
    );
  } else {
    const wall = 1.6 * mm;
    // The plastic shell includes the contacts. Preserve the cell dimensions, then
    // distribute the remaining clearance between the wells and spring contacts.
    const aa = spec.d === 14.5;
    const oldWidth = spec.cells * (spec.d + 0.8) + 3.2;
    const oldHeight = spec.l + 11.2;
    const [width, length] = legacy
      ? [oldWidth, oldHeight]
      : aa
        ? { 2: [32.9, 59.5], 4: [63, 58], 6: [93, 57] }[spec.cells]
        : [41, 76.12];
    w = width * mm;
    const trayH = length * mm;
    const pitch = (w - 2 * wall) / spec.cells;
    const cellW = spec.d * mm;
    const contact = (trayH - 2 * wall - spec.l * mm) / 2;
    h = trayTop + trayH;
    s += tag(
      'body',
      rect(
        0.4,
        trayTop,
        w - 0.8,
        trayH,
        T['plastic-black'],
        Object.assign({ rx: 1.6 * mm }, edge(T, T['plastic-black-edge'])),
      ),
    );
    s += bevel(T, 0.4, trayTop, w - 0.8, trayH, 1.6, 1.6 * mm);
    const wrap = spec.d > 15 ? 'plastic-blue' : spec.chemistry === 'NiMH' ? 'pcb-green' : 'pcb-teal';
    for (let i = 0; i < spec.cells; i++) {
      const x = wall + i * pitch + (pitch - cellW) / 2;
      const y = trayTop + wall + contact;
      // Series: the cells alternate, so the first cell's + and the last cell's - meet the leads at the top.
      const up = i % 2 === 0;
      // The well each cell lies in, then its spring at the - end and its plate at the + end.
      const clearance = Math.min(0.4 * mm, pitch - cellW);
      s += rect(x - clearance / 2, trayTop + wall, cellW + clearance, trayH - 2 * wall, '#000000', {
        rx: 1,
        'fill-opacity': 0.3,
      });
      const springY = up ? y + spec.l * mm : trayTop + wall;
      const mx = x + cellW / 2;
      // Show the return side of each spring behind the bright front coil.
      const turns = contact < 3 * mm ? 3 : 4;
      for (let k = 0; k < turns; k++) {
        const a = cellW * (0.19 + 0.035 * (up ? k : 3 - k));
        const step = contact / turns;
        const sy = springY + k * step;
        s += line(mx + a, sy, mx - a, sy + step / 2, T['metal-edge'], Math.min(1.4, step * 0.4));
        s += line(mx - a, sy + step / 2, mx + a, sy + step, T.metal, Math.min(1.8, step * 0.55));
      }
      const plateY = up ? trayTop + wall + contact - 1.2 : y + spec.l * mm + 0.2;
      s += rect(x + cellW * 0.2, plateY, cellW * 0.6, 1.0, T.metal, { rx: 0.3 });
      s += cylinderCell(T, x, y, cellW, spec.l * mm, up, wrap, spec.chemistry === 'NiMH');
    }
    // Centre the rating on the bottom lip, clear of the springs.
    s += text(
      w / 2,
      h - 1.5,
      rating,
      4.4,
      T.metal,
      rating.length * 3 > w - 10 ? { textLength: w - 10, lengthAdjust: 'spacingAndGlyphs' } : {},
    );
  }
  // The leads: red from +, black from -, both up from the tray's top edge to the pins.
  const start = coin ? w / 2 - p / 2 : p;
  for (const [i, colour] of ['plastic-red', 'plastic-black'].entries()) {
    const x = start + i * p;
    s += lead(T, (i + 1) * p, trayTop + 2, 0, colour, x);
    s += rect(x - 3.2, trayTop - 1, 6.4, 5, T['plastic-black'], { rx: 1, ...edge(T, T['metal-edge'], 0.6) });
    s += line(x - 2, trayTop + 1, x + 2, trayTop + 1, T['plastic-grey'], 0.9);
  }
  return art(w, h, `Battery holder, ${rating}`, s, [
    { name: '+', x: p, y: 0 },
    { name: '-', x: 2 * p, y: 0 },
  ]);
}

/** A boxed film part has no polarity. The dipped bead marks its positive leg. */
function dippedCapacitor({ kind, marking }) {
  const T = tokens(),
    p = T.pitch;
  const bead = kind === 'tantalum',
    w = (bead ? 2.4 : 4.4) * p,
    h = 5 * p,
    c = w / 2;
  const lead = (bead ? 0.5 : 1.5) * p;
  const code = String(marking ?? (bead ? '106' : '104J')).slice(0, 6);
  let s = wire(c - lead, 2 * p, c - lead, h) + wire(c + lead, 2 * p, c + lead, h);
  if (bead) {
    const d = `M${c} 1 C2 1 1 15 3 24 Q4 29 5 31 Q7 33 ${c} 29 Q17 33 18 31 Q21 24 21 13 Q21 1 ${c} 1Z`;
    s += tag('body', path(d, T['plastic-amber'], edge(T, T['band-brown'], 0.85)));
    s += path('M5 12Q6 5 11 4', 'none', {
      stroke: '#fff',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-opacity': 0.5,
    });
    s += path('M4 24Q12 28 20 23L18 30Q17 31 12 28Q6 31 4 24Z', T['band-brown'], { 'fill-opacity': 0.26 });
    s += text(c - 4.8, 24, '+', 7, T['chip-edge'], { 'font-weight': 700 });
  } else {
    s += tag('body', rect(1, 1, w - 2, 25, T['plastic-red'], { rx: 2, ...edge(T, T['plastic-red-edge'], 0.8) }));
    s += bevel(T, 1, 1, w - 2, 25, 2, 2);
    s += line(3, 5, w - 3, 5, '#fff', 0.8, { 'stroke-opacity': 0.4 });
    s += rect(2, 22, w - 4, 3, T['plastic-red-edge'], { rx: 1, 'fill-opacity': 0.45 });
  }
  s += text(c, bead ? 16 : 17, code, bead ? 4.5 : 6, bead ? T['chip-edge'] : T.silk, { 'font-weight': 600 });
  return art(w, h, `${bead ? 'Tantalum' : 'Film'} capacitor ${code}`, s, [
    { name: bead ? '+' : '1', x: c - lead, y: h },
    { name: bead ? '-' : '2', x: c + lead, y: h },
  ]);
}
