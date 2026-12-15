/** Parts that move: the micro servo, steppers and the DPDT relay. */
import {
  PIN_LABEL,
  art,
  bevel,
  circle,
  edge,
  el,
  header,
  line,
  lotCode,
  path,
  r2,
  rect,
  sheen,
  tag,
  text,
  tokens,
} from './core.js';

// Keep the insulation visible against either canvas, including the black return wire.
function insulatedLead(T, d, color) {
  const round = { 'stroke-linecap': 'round' };
  const dark = color === T['band-black'];
  return (
    path(d, 'none', {
      ...round,
      stroke: dark ? T.metal : T['metal-edge'],
      'stroke-width': dark ? 3 : 2.6,
      'stroke-opacity': dark ? 0.9 : 0.78,
    }) + path(d, 'none', { ...round, stroke: color, 'stroke-width': 1.55 })
  );
}

function screwHead(T, x, y, r) {
  const slot = r * 0.53;
  return (
    circle(x, y, r, T.metal, edge(T, T['lead-edge'], T['stroke-fine'])) +
    circle(x, y, r, sheen('metal')) +
    line(x - slot, y, x + slot, y, T['lead-edge'], r * 0.32) +
    line(x, y - slot, x, y + slot, T['lead-edge'], r * 0.32)
  );
}

/**
 * A micro servo (SG90 class) from above: the blue body 22.8 x 12.2 mm with
 * its mounting ears, the output shaft at one end with the single-arm horn
 * (horn, data-angle, turned by the pulse), the three-wire lead to a
 * connector at the left edge whose pins (GND, V+, PWM) sit on the grid.
 */
export function servo(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const angle = Math.max(-90, Math.min(90, Number(props.angle) || 0));
  const w = r2(45 * mm);
  const h = r2(31.6 * mm);
  let s = '';
  const bw = 22.8 * mm;
  const bh = 12.2 * mm;
  const bx = w - bw - 4.6 * mm - 0.5 * p;
  const by = h - bh - 0.8 * p;
  const sx = bx + 6.0 * mm;
  const sy = by + bh / 2;
  const pins = [
    { name: 'GND', x: 0.5 * p, y: sy - p },
    { name: 'V+', x: 0.5 * p, y: sy },
    { name: 'PWM', x: 0.5 * p, y: sy + p },
  ];
  // The lead: three wires from the body's end to the connector.
  [
    ['#5a3a1a', -p],
    ['#c62828', 0],
    ['#f28c28', p],
  ].forEach(wr => {
    s += insulatedLead(
      T,
      `M${r2(bx)} ${r2(sy + wr[1] * 0.35)}C${r2(bx - 3 * p)} ${r2(sy + wr[1] * 0.35)} ${r2(3.5 * p)} ${r2(sy + wr[1])} ${r2(1.6 * p)} ${r2(sy + wr[1])}`,
      wr[0],
    );
  });
  s += tag(
    'connector',
    rect(
      0.5 * p - 3.6,
      sy - 1.5 * p,
      1.5 * p,
      3 * p,
      T['plastic-black'],
      Object.assign({ rx: 0.8 }, edge(T, T['plastic-black-edge'], T['stroke-detail'])),
    ),
  );
  pins.forEach(pn => {
    s += rect(pn.x - 1.5, pn.y - 1.5, 3, 3, T.cavity, { rx: 0.4, ...edge(T, T['plastic-grey'], T['stroke-detail']) });
    s += rect(pn.x + 4, pn.y - 1.2, 3, 2.4, T['plastic-grey'], { rx: 0.4 });
  });
  // The body with its ears and the gear housing, the shaft, the horn.
  s += tag(
    'body',
    rect(
      bx - 4.6 * mm,
      sy - 2.1 * mm,
      bw + 9.2 * mm,
      4.2 * mm,
      T['plastic-blue'],
      Object.assign({ rx: 1 }, edge(T, T['plastic-blue-edge'])),
    ) + rect(bx, by, bw, bh, T['plastic-blue'], Object.assign({ rx: 1.2 }, edge(T, T['plastic-blue-edge']))),
  );
  s += bevel(T, bx, by, bw, bh, 1.8, 1.2);
  [bx - 2.6 * mm, bx + bw + 2.6 * mm].forEach(x => {
    s += circle(x, sy, 1.55 * mm, sheen('lens'), { 'fill-opacity': 0.72 });
    s += circle(x, sy, 1.0 * mm, T.hole, edge(T, T['plastic-blue-edge'], T['stroke-fine']));
  });
  // The cover's moulding follows the two gears. The horn turns above these fixed surfaces.
  s += rect(bx + 1.4 * mm, by + 1.3 * mm, bw - 2.8 * mm, bh - 2.6 * mm, 'none', {
    rx: 1.6,
    ...edge(T, T['plastic-blue-edge'], T['stroke-detail']),
  });
  s += circle(sx + 8.2 * mm, sy, 3.4 * mm, T['plastic-blue'], edge(T, T['plastic-blue-edge'], T['stroke-detail']));
  s += circle(sx + 8.2 * mm, sy, 3.4 * mm, sheen('lens'));
  s +=
    circle(sx, sy, 5.8 * mm, T['plastic-blue'], edge(T, T['plastic-blue-edge'], T['stroke-detail'])) +
    circle(sx, sy, 5.8 * mm, sheen('lens')) +
    circle(sx, sy, 3.2 * mm, T['plastic-blue-edge'], { ...edge(T, T['plastic-blue'], 1.3) });
  const hornLen = 18 * mm;
  const holes = Array.from({ length: 6 }, (_, i) =>
    circle(sx, sy - (5 + 2.5 * i) * mm, 0.48 * mm, T.cavity, edge(T, T['plastic-white-edge'], 0.55)),
  ).join('');
  s += el(
    'g',
    {
      'data-hook': 'horn',
      'data-part': 'horn',
      'data-angle': r2(angle),
      'data-cx': r2(sx),
      'data-cy': r2(sy),
      transform: `rotate(${r2(-angle)} ${r2(sx)} ${r2(sy)})`,
    },
    path(
      `M${r2(sx - 2.2 * mm)} ${r2(sy)}a${r2(2.2 * mm)} ${r2(2.2 * mm)} 0 0 0 ${r2(4.4 * mm)} 0L${r2(sx + 1.4 * mm)} ${r2(sy - hornLen)}a${r2(1.4 * mm)} ${r2(1.4 * mm)} 0 0 0 ${r2(-2.8 * mm)} 0Z`,
      T['plastic-white'],
      Object.assign({ 'stroke-linejoin': 'round' }, edge(T, T['plastic-white-edge'], T['stroke-detail'])),
    ) +
      holes +
      circle(sx, sy, 2.45 * mm, T['plastic-white'], edge(T, T['plastic-white-edge'], T['stroke-detail'])) +
      screwHead(T, sx, sy, 1.4 * mm),
  );
  return art(w, h, `Micro servo at ${r2(angle)}°`, s, pins);
}

/**
 * A stepper motor from above (NEMA 17 by default, frameSize in mm): the
 * square body with its rounded corners, four mounting holes and the
 * shaft (rotor, data-angle), four wires to a header at the bottom edge
 * (A-, A+, B+, B-). biaxial draws the two-rotor clock motor with eight.
 */
export function stepper(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const frame = Math.max(20, Number(props.frameSize) || 42.3);
  const biaxial = !!props.biaxial;
  const pointer = !!props.pointer;
  const angle = Number(props.angle) || 0;
  const angle2 = Number(props.angle2) || 0;
  const names =
    props.pins || (biaxial ? ['A1-', 'A1+', 'B1+', 'B1-', 'A2-', 'A2+', 'B2+', 'B2-'] : ['A-', 'A+', 'B+', 'B-']);
  const gauge = biaxial && props.frame !== 'legacy';
  const bw = (gauge ? 64 : frame) * mm;
  const bh = gauge ? 35 * mm : bw;
  const w = Math.ceil((bw + 1.2 * p) / p) * p;
  const bx = (w - bw) / 2;
  const by = 0.5 * p;
  const h = by + bh + 2.6 * p;
  const cx = gauge ? bx + 22.5 * mm : w / 2;
  const cy = by + bh / 2;
  let s = '';
  if (gauge) {
    // VID28-05 board footprint. The concentric spindle is offset 9.5 mm
    // from the centre of the capsule, toward the first motor.
    s += tag('body', rect(bx, by, bw, bh, T['plastic-white'], { rx: bh / 2, ...edge(T, T['metal-edge']) }));
    s += bevel(T, bx, by, bw, bh, 2.1, bh / 2);
    s += rect(bx + 1.1 * mm, by + 1.1 * mm, bw - 2.2 * mm, bh - 2.2 * mm, 'none', {
      rx: bh / 2 - 1.1 * mm,
      ...edge(T, T['plastic-white-edge'], 0.7),
    });
    for (const [x, y, d] of [
      [7, 8.5, 3],
      [57, 8.5, 3],
      [32, 29.5, 3],
      [32, 2.4, 3.5],
      [32, 32.6, 3.5],
    ]) {
      s += circle(bx + x * mm, by + y * mm, (mm * d) / 2, T['plastic-grey'], edge(T, T['metal-edge'], 0.65));
      s += circle(
        bx + x * mm,
        by + y * mm,
        (mm * d) / 2 - 1.6,
        T['plastic-white'],
        edge(T, T['plastic-white-edge'], 0.55),
      );
    }
    for (const x of [12.62, 20.38, 43.62, 51.38])
      for (const y of [6.07, 28.93]) {
        s += circle(bx + x * mm, by + y * mm, 1.25 * mm, T['plastic-grey'], edge(T, T['plastic-white-edge'], 0.55));
        s += circle(bx + x * mm, by + y * mm, 0.47 * mm, T.metal, edge(T, T['metal-edge'], 0.6));
      }
    s += text(bx + 46 * mm, cy, 'VID28-05', 7.5, T['plastic-black'], { 'font-weight': 600 });
    s += text(bx + 46 * mm, cy + 7, 'DUAL SHAFT', PIN_LABEL + 1, T['plastic-black']);
    s += circle(cx, cy, 5 * mm, T.metal, edge(T, T['metal-edge']));
    s += circle(cx, cy, 4.5 * mm, T['plastic-black'], edge(T, T['lead-edge'], 0.7));
  } else {
    s += tag(
      'body',
      rect(bx, by, bw, bw, T['plastic-black'], Object.assign({ rx: 0.1 * bw }, edge(T, T['plastic-black-edge']))),
    );
    s += rect(
      bx + 0.06 * bw,
      by + 0.06 * bw,
      0.88 * bw,
      0.88 * bw,
      T.metal,
      Object.assign({ rx: 0.06 * bw }, edge(T, T['metal-edge'], T['stroke-detail'])),
    );
    s +=
      bevel(T, bx + 0.06 * bw, by + 0.06 * bw, 0.88 * bw, 0.88 * bw, 2.2, 0.06 * bw) +
      rect(bx + 0.06 * bw + 0.7, by + 0.06 * bw + 0.7, 0.88 * bw - 1.4, 0.88 * bw - 1.4, sheen('metal'), {
        rx: 0.06 * bw,
        'fill-opacity': 0.5,
      });
    const hole = frame >= 40 ? (31 * mm) / 2 : bw * 0.35;
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].forEach(c => {
      const x = cx + c[0] * hole;
      const y = cy + c[1] * hole;
      s += circle(x, y, Math.min(2.2 * mm, 0.08 * bw), T['metal-edge'], edge(T, T['plastic-white'], 0.65));
      s += circle(x, y, 1.5 * mm, T.hole, edge(T, T['lead-edge'], T['stroke-detail']));
    });
    const boss = Math.min(11 * mm, 0.38 * bw);
    s +=
      circle(cx, cy, boss, T['metal-edge'], edge(T, T['lead-edge'], T['stroke-detail'])) +
      circle(cx, cy, boss - 1.8, T.metal) +
      circle(cx, cy, boss - 1.8, sheen('metal')) +
      circle(cx, cy, 6 * mm, T['lead-edge'], edge(T, T['metal-edge'], 1.2)) +
      circle(cx, cy, 5.1 * mm, T['plastic-black'], edge(T, T['plastic-black-edge'], T['stroke-detail'])) +
      circle(cx, cy, 3.55 * mm, T['metal-edge']) +
      circle(cx, cy, 3.55 * mm, sheen('metal'));
  }
  // The D-flat is part of the rotating metal, with a dark edge against the fixed bearing.
  const shaft = gauge
    ? circle(cx, cy, 1.6 * mm, T.metal, edge(T, T['lead-edge'], 0.7)) +
      circle(cx, cy, 1.2 * mm, sheen('metal')) +
      line(cx, cy - 1.35 * mm, cx, cy, T['plastic-black'], 1)
    : path(
        `M${r2(cx - 1.5 * mm)} ${r2(cy - 2 * mm)}h${r2(3 * mm)}A${r2(2.5 * mm)} ${r2(2.5 * mm)} 0 1 1 ${r2(cx - 1.5 * mm)} ${r2(cy - 2 * mm)}Z`,
        T['chip-print'],
        edge(T, T['lead-edge'], 0.9),
      ) + line(cx, cy - 1.75 * mm, cx, cy - 0.4 * mm, T['lead-edge'], 1.5);
  if (biaxial) {
    const outerPtr = pointer
      ? path(
          `M${r2(cx - 0.85 * mm)} ${r2(cy - 3.6 * mm)}L${r2(cx)} ${r2(cy - 8.6 * mm)}L${r2(cx + 0.85 * mm)} ${r2(cy - 3.6 * mm)}Z`,
          T['plastic-blue'],
          edge(T, T['plastic-blue-edge'], T['stroke-fine']),
        )
      : '';
    const innerPtr = pointer
      ? path(
          `M${r2(cx - 0.7 * mm)} ${r2(cy - 1.8 * mm)}L${r2(cx)} ${r2(cy - 10.2 * mm)}L${r2(cx + 0.7 * mm)} ${r2(cy - 1.8 * mm)}Z`,
          T['plastic-red'],
          edge(T, T['plastic-red-edge'], T['stroke-fine']),
        )
      : '';
    s += el(
      'g',
      {
        'data-hook': 'rotor-2',
        'data-angle': r2(angle2),
        'data-cx': r2(cx),
        'data-cy': r2(cy),
        transform: `rotate(${r2(angle2)} ${r2(cx)} ${r2(cy)})`,
      },
      outerPtr +
        tag(
          'rotor',
          circle(cx, cy, 4.2 * mm, T['metal-edge'], edge(T, T['plastic-black-edge'], T['stroke-fine'])) +
            line(cx, cy - 4.2 * mm, cx, cy - 2.6 * mm, T['chip-print'], 1.2),
        ),
    );
    s += el(
      'g',
      {
        'data-hook': 'rotor',
        'data-angle': r2(angle),
        'data-cx': r2(cx),
        'data-cy': r2(cy),
        transform: `rotate(${r2(angle)} ${r2(cx)} ${r2(cy)})`,
      },
      innerPtr + tag('rotor', shaft),
    );
  } else {
    const ptr = pointer
      ? path(
          `M${r2(cx - 0.9 * mm)} ${r2(cy - 1.8 * mm)}L${r2(cx)} ${r2(cy - 10.2 * mm)}L${r2(cx + 0.9 * mm)} ${r2(cy - 1.8 * mm)}Z`,
          T['plastic-red'],
          edge(T, T['plastic-red-edge'], T['stroke-fine']),
        )
      : '';
    s += el(
      'g',
      {
        'data-hook': 'rotor',
        'data-part': 'rotor',
        'data-angle': r2(angle),
        'data-cx': r2(cx),
        'data-cy': r2(cy),
        transform: `rotate(${r2(angle)} ${r2(cx)} ${r2(cy)})`,
      },
      ptr + shaft,
    );
  }
  // The wires out of the bottom edge to the header.
  const hdr = header({
    x: r2(w / 2 - ((names.length - 1) * p) / 2),
    y: h - 0.6 * p,
    labels: names,
    kind: 'leg',
    side: 'above',
    silk: 'currentColor',
    size: PIN_LABEL,
    rotate: names.length > 4,
  });
  const cols = [T['band-blue'], T['band-red'], T['band-green'], T['band-black']];
  const exitY = by + bh - 2;
  // Separate the two winding bundles. Both control points stay between
  // the exit and the label so even the short eight-wire run never doubles back.
  hdr.pins.forEach((pn, i) => {
    const bank = names.length === 8 ? Math.sign(pn.x - w / 2) * (gauge ? 5 : 2) * p : 0;
    const start = r2(w / 2 + bank + (pn.x - w / 2 - bank) * 0.46);
    const end = pn.y - (names.length > 4 ? 1.35 : 1.0) * p;
    const halfway = r2((exitY + end) / 2);
    s += insulatedLead(
      T,
      `M${start} ${r2(exitY)}C${start} ${halfway} ${pn.x} ${halfway} ${pn.x} ${r2(end)}`,
      cols[i % cols.length],
    );
  });
  s += hdr.svg;
  return art(
    w,
    h,
    `${biaxial ? 'Biaxial stepper' : `NEMA ${Math.round(frame / 2.54)} stepper`} at ${r2(angle)}°`,
    s,
    hdr.pins,
  );
}

/** The 28BYJ-48's lead colours, in the order its plug holds them, and the pin each one is. */
const GEARED_STEPPER_WIRES = [
  ['BLUE', 'band-blue'],
  ['PINK', '#e98bb0'],
  ['YELLOW', 'band-yellow'],
  ['ORANGE', 'band-orange'],
  ['RED', 'band-red'],
];

/**
 * The 28BYJ-48 geared unipolar stepper from its shaft side: the 28 mm steel
 * can, the mounting flange with its two holes 35 mm apart, the output shaft
 * 8 mm off the can's centre with its two flats (rotor, data-angle) on its
 * boss, and the blue cover over the lead exit. Five leads run from the cover
 * to a header of legs at the bottom edge in the plug's order (BLUE, PINK,
 * YELLOW, ORANGE, RED); the pins are returned in drive order (ORANGE,
 * YELLOW, PINK, BLUE, RED), RED being the two windings' common centre tap.
 */
export function gearedStepper(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const angle = Number(props.angle) || 0;
  const pointer = !!props.pointer;
  const w = 18 * p;
  const cx = w / 2;
  const cy = 0.5 * p + 14 * mm;
  const coverY = cy + 9.5 * mm;
  const coverB = cy + 17 * mm;
  const h = r2(coverB + 4 * p);
  const sy = cy - 8 * mm;
  let s = '';
  // The leads first, so the cover sits over their ends.
  const hdr = header({
    x: r2(cx - 2 * p),
    y: h - 0.6 * p,
    labels: GEARED_STEPPER_WIRES.map(wire => wire[0]),
    kind: 'leg',
    side: 'above',
    silk: 'currentColor',
    size: PIN_LABEL,
    rotate: true,
  });
  hdr.pins.forEach((pn, i) => {
    const x0 = cx + (i - 2) * 0.32 * p;
    const color = GEARED_STEPPER_WIRES[i][1];
    s += path(
      `M${r2(x0)} ${r2(coverB - 1)}C${r2(x0)} ${r2(coverB + 0.9 * p)} ${r2(pn.x)} ${r2(coverB + 0.4 * p)} ${r2(pn.x)} ${r2(pn.y - 2.0 * p)}`,
      'none',
      { stroke: color.startsWith('#') ? color : T[color], 'stroke-width': 1.4, 'stroke-linecap': 'round' },
    );
  });
  // The flange across the can, its ears rounded round the holes, then the can and the cover.
  const ear = 3.5 * mm;
  const span = 17.5 * mm;
  s += tag(
    'body',
    path(
      `M${r2(cx - span)} ${r2(cy - ear)}H${r2(cx + span)}A${r2(ear)} ${r2(ear)} 0 0 1 ${r2(cx + span)} ${r2(cy + ear)}H${r2(cx - span)}A${r2(ear)} ${r2(ear)} 0 0 1 ${r2(cx - span)} ${r2(cy - ear)}Z`,
      T.metal,
      edge(T, T['metal-edge']),
    ) + circle(cx, cy, 14 * mm, T.metal, edge(T, T['metal-edge'])),
  );
  s += circle(cx, cy, 14 * mm - 0.8, sheen('metal'), { 'fill-opacity': 0.5 });
  [-1, 1].forEach(k => {
    s += circle(cx + k * span, cy, 2.1 * mm, T.hole, edge(T, T['metal-edge'], T['stroke-fine']));
  });
  // The rolled seam round the can's face, the cover over it at the lead exit, and the can's print below the shaft.
  s += circle(cx, cy, 12.6 * mm, 'none', { stroke: T['metal-edge'], 'stroke-width': T['stroke-detail'] });
  s += tag(
    'cover',
    rect(
      cx - 8.5 * mm,
      coverY,
      17 * mm,
      coverB - coverY,
      T['plastic-blue'],
      Object.assign({ rx: 1.2 }, edge(T, T['plastic-blue-edge'])),
    ) + bevel(T, cx - 8.5 * mm, coverY, 17 * mm, coverB - coverY, 1.4, 1.2),
  );
  s += text(cx, cy + 3.2 * mm, '28BYJ-48', PIN_LABEL + 0.4, T['band-black'], { 'font-weight': 600 });
  s += text(cx, cy + 5.6 * mm, `5VDC ${lotCode('28BYJ')}`, PIN_LABEL, T['band-black'], { 'fill-opacity': 0.8 });
  // The shaft's boss, and the shaft with its two flats on the rotor hook.
  s += circle(cx, sy, 4.6 * mm, T.metal, edge(T, T['metal-edge'], T['stroke-detail']));
  s += circle(cx, sy, 4.6 * mm, sheen('metal')) + circle(cx, sy, 2.9 * mm, T['lead-edge']);
  const gearedPtr = pointer
    ? path(
        `M${r2(cx - 0.7 * mm)} ${r2(sy - 1.6 * mm)}L${r2(cx)} ${r2(sy - 5.4 * mm)}L${r2(cx + 0.7 * mm)} ${r2(sy - 1.6 * mm)}Z`,
        T['plastic-red'],
        edge(T, T['plastic-red-edge'], T['stroke-fine']),
      )
    : '';
  s += el(
    'g',
    {
      'data-hook': 'rotor',
      'data-part': 'rotor',
      'data-angle': r2(angle),
      'data-cx': r2(cx),
      'data-cy': r2(sy),
      transform: `rotate(${r2(angle)} ${r2(cx)} ${r2(sy)})`,
    },
    gearedPtr +
      path(flatted(cx, sy, 2.5 * mm, 1.5 * mm, 'x'), T.brass, edge(T, T['brass-edge'], T['stroke-fine'])) +
      line(cx, sy - 1.6 * mm, cx, sy - 0.4 * mm, T['band-brown'], 1.2),
  );
  s += hdr.svg;
  const at = new Map(hdr.pins.map(pn => [pn.name, pn]));
  return art(
    w,
    h,
    `28BYJ-48 geared stepper at ${r2(angle)}°`,
    s,
    ['ORANGE', 'YELLOW', 'PINK', 'BLUE', 'RED'].map(name => at.get(name)),
  );
}

/**
 * A DPDT relay in its amber can, 20.5 x 10 mm, eight pins in two rows three
 * pitches apart (NO2, NC2, P2, COIL2 along the top; NO1, NC1, P1, COIL1
 * along the bottom): the contacts two pitches apart and the coil three past
 * the common, 1.25 mm in from the can's end, as the data sheet's PCB layout
 * has them. energised marks the body (data-energised).
 */
export function relay(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const w = 9 * p;
  const h = 5.4 * p;
  const cy = 2.7 * p;
  const bw = 20.5 * mm;
  const bh = 10.0 * mm;
  const bx = 8 * p + 1.25 * mm - bw;
  const by = cy - bh / 2;
  let s = '';
  const pins = [];
  const top = ['NO2', 'NC2', 'P2', 'COIL2'];
  const bot = ['NO1', 'NC1', 'P1', 'COIL1'];
  const at = [1, 3, 5, 8];
  top.forEach((n, i) => {
    pins.push({ name: n, x: at[i] * p, y: cy - 1.5 * p });
  });
  bot.forEach((n, i) => {
    pins.push({ name: n, x: at[i] * p, y: cy + 1.5 * p });
  });
  s += tag(
    'body',
    rect(
      bx,
      by,
      bw,
      bh,
      T['plastic-amber'],
      Object.assign(
        { rx: 1.2, 'data-hook': 'relay', 'data-energised': props.energised ? 'true' : 'false' },
        edge(T, T['plastic-amber-edge']),
      ),
    ),
  );
  s += rect(bx + 2, by + 1.2, bw - 4, 1.4, '#ffffff', { rx: 0.7, 'fill-opacity': T['opacity-light'] * 0.5 });
  s += bevel(T, bx, by, bw, bh, 1.4, 1.2);
  // A state cue on the two coil terminals leaves the sealed lid intact.
  // Keep the longer COIL legends inboard of the moulded edge.
  pins.forEach((pn, i) => {
    const coil = i % 4 === 3;
    if (coil && props.energised) s += circle(pn.x, pn.y, 3.15, T['chip-print'], edge(T, T['plastic-amber-edge'], 0.75));
    s += circle(
      pn.x,
      pn.y,
      1.4,
      coil && props.energised ? T['plastic-black'] : T['plastic-amber-edge'],
      edge(T, T['plastic-amber-edge'], T['stroke-fine']),
    );
    s += text(coil ? pn.x - 4 : pn.x, i < 4 ? cy - 7.3 : cy + 10.7, pn.name, PIN_LABEL, T['plastic-black']);
  });
  s += text(bx + bw / 2, cy - 2.2, 'KS2E-M-DC5', PIN_LABEL + 0.4, T['plastic-black'], { 'font-weight': 600 });
  s += text(bx + bw / 2, cy + 3.0, `DPDT 5V ${lotCode('KS2E')}`, PIN_LABEL, T['plastic-black'], {
    'fill-opacity': 0.85,
  });
  s += circle(bx + 3, by + bh - 3, 1.0, T['plastic-black'], { 'fill-opacity': 0.8 });
  return art(w, h, `DPDT relay${props.energised ? ', energised' : ''}`, s, pins);
}

/**
 * Two leads from where they leave a part (`from`, each [x, y]) down to a
 * header of legs whose first pin is at `x0`, `y`: red for the first, black
 * for the second, as the motors and the solenoid are wired.
 */
function twoLeads(T, names, from, x0, y) {
  const p = T.pitch;
  const hdr = header({ x: r2(x0), y, count: 2, names, kind: 'leg' });
  let s = '';
  let ends = '';
  [T['band-red'], T['band-black']].forEach((col, i) => {
    const pn = hdr.pins[i];
    const f = from[i];
    const tip = pn.y - 0.5 * p;
    s += insulatedLead(
      T,
      `M${r2(f[0])} ${r2(f[1])}C${r2(f[0] - 1.2 * p)} ${r2(f[1] + 0.4 * p)} ${r2(pn.x)} ${r2(pn.y - 2.4 * p)} ${r2(pn.x)} ${r2(tip)}`,
      col,
    );
    // Carry the stripped end to the wire anchor. Keep the label off the conductor.
    ends += tag(
      'leg',
      line(pn.x, tip, pn.x, pn.y, T['lead-edge'], T['lead-width'], { 'stroke-linecap': 'butt' }) +
        line(pn.x, tip, pn.x, pn.y, T.lead, T['lead-width'] - 1, { 'stroke-linecap': 'butt' }),
    );
    ends += text(pn.x + (i ? 2.6 : -2.6), pn.y - 3.8, pn.name, PIN_LABEL, 'currentColor', {
      'text-anchor': i ? 'start' : 'end',
    });
  });
  return { svg: s, pins: hdr.pins, header: ends };
}

/** A circle of radius r with two flats d from the centre, across `axis` ('y': flats top and bottom). */
function flatted(cx, cy, r, d, axis) {
  const a = Math.sqrt(Math.max(0, r * r - d * d));
  if (axis === 'x')
    return `M${r2(cx - d)} ${r2(cy - a)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(cx + d)} ${r2(cy - a)}V${r2(cy + a)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(cx - d)} ${r2(cy + a)}Z`;
  return `M${r2(cx - a)} ${r2(cy - d)}H${r2(cx + a)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(cx + a)} ${r2(cy + d)}H${r2(cx - a)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(cx - a)} ${r2(cy - d)}Z`;
}

/**
 * A brushed DC motor. `variant: 'hobby-130'` (the default) is the 130-size
 * can seen end on, 20.1 mm across with its flats 15.1 mm apart, the
 * bearing boss, two M2 holes and the two-blade fan on its shaft, 32 mm
 * across (rotor, data-angle);
 * `'tt-gear'` is the yellow TT gear motor lying flat, the 130 can behind
 * its 37 mm gearbox and the double-D output shaft pointing up out of the
 * gearbox (rotor, data-angle). Two leads from the can's end tabs to a
 * header of legs at the bottom edge (M+, M-).
 */
export function dcMotor(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const tt = props.variant === 'tt-gear';
  const angle = Number(props.angle) || 0;
  const blur = Math.max(0, Math.min(1, Number(props.blur) || 0));
  const names = props.pins || ['M+', 'M-'];
  let s = '';
  let w;
  let h;
  let cx;
  let cy;
  let leads;
  const rotor = (inner, x, y) =>
    el(
      'g',
      {
        'data-hook': 'rotor',
        'data-part': 'rotor',
        'data-angle': r2(angle),
        'data-cx': r2(x),
        'data-cy': r2(y),
        transform: `rotate(${r2(angle)} ${r2(x)} ${r2(y)})`,
      },
      inner,
    );
  if (!tt) {
    // The can end on, and the two-blade fan on its shaft, 32 mm across.
    const R = 10.05 * mm;
    const fan = 16 * mm;
    w = 13 * p;
    cx = w / 2;
    cy = 0.5 * p + fan;
    h = cy + fan + 2.2 * p;
    leads = twoLeads(
      T,
      names,
      [
        [cx - 1.5 * mm, cy + 4 * mm],
        [cx + 1.5 * mm, cy + 4 * mm],
      ],
      cx - p / 2,
      h - 0.6 * p,
    );
    s += leads.svg;
    s += tag('body', path(flatted(cx, cy, R, 7.55 * mm, 'y'), T.metal, edge(T, T['metal-edge'])));
    s += path(flatted(cx, cy, R - 0.8, 7.55 * mm - 0.8, 'y'), sheen('metal'), { 'fill-opacity': 0.5 });
    [-1, 1].forEach(k => {
      s += circle(cx + k * 6 * mm, cy, 0.9 * mm, T.cavity, edge(T, T['metal-edge'], T['stroke-fine']));
    });
    s += circle(cx, cy, 3.2 * mm, T.metal, edge(T, T['metal-edge'], T['stroke-detail']));
    const blade = path(
      `M${r2(cx - 1.4 * mm)} ${r2(cy - 2.6 * mm)}C${r2(cx - 4.6 * mm)} ${r2(cy - 7 * mm)} ${r2(cx - 4.2 * mm)} ${r2(cy - fan + 0.6 * mm)} ${r2(cx)} ${r2(cy - fan)}C${r2(cx + 3.2 * mm)} ${r2(cy - fan + 0.4 * mm)} ${r2(cx + 3.6 * mm)} ${r2(cy - 8 * mm)} ${r2(cx + 1.4 * mm)} ${r2(cy - 2.6 * mm)}Z`,
      T['plastic-red'],
      Object.assign({ 'stroke-linejoin': 'round' }, edge(T, T['plastic-red-edge'], T['stroke-detail'])),
    );
    const sweepR = fan - 0.5 * mm;
    const streak = (deg, r, span, op) => {
      const a0 = ((deg - span / 2) * Math.PI) / 180;
      const a1 = ((deg + span / 2) * Math.PI) / 180;
      return path(
        `M${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))}A${r2(r)} ${r2(r)} 0 0 1 ${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))}`,
        'none',
        { stroke: T['plastic-red'], 'stroke-width': r2(2.6 * mm), 'stroke-linecap': 'round', 'stroke-opacity': op },
      );
    };
    const blurLayer = el(
      'g',
      { 'data-hook': 'rotor-blur', opacity: r2(blur), 'pointer-events': 'none' },
      circle(cx, cy, sweepR, T['plastic-red'], { 'fill-opacity': 0.22 }) +
        circle(cx, cy, sweepR, 'none', {
          stroke: T['plastic-red-edge'],
          'stroke-width': T['stroke-detail'],
          'stroke-opacity': 0.35,
        }) +
        streak(-75, fan * 0.72, 70, 0.34) +
        streak(105, fan * 0.72, 70, 0.34) +
        streak(-25, fan * 0.5, 55, 0.24) +
        streak(155, fan * 0.5, 55, 0.24),
    );
    const bladesLayer = el(
      'g',
      { 'data-hook': 'rotor-blades', opacity: r2(1 - 0.55 * blur) },
      blade + el('g', { transform: `rotate(180 ${r2(cx)} ${r2(cy)})` }, blade),
    );
    s += rotor(
      blurLayer +
        bladesLayer +
        circle(cx, cy, 3.4 * mm, T['plastic-red'], edge(T, T['plastic-red-edge'], T['stroke-detail'])) +
        circle(cx, cy, 0.8 * mm, T.metal, edge(T, T['metal-edge'], T['stroke-fine'])),
      cx,
      cy,
    );
  } else {
    // Left to right: the can's end tabs, the can (25 x 15.1 mm, flats up), the gearbox (41.6 x 22 mm).
    const gh = 22 * mm;
    const ch = 15.1 * mm;
    const cap = 2.4 * mm;
    const canX = 1.5 * mm;
    const canL = 25 * mm;
    const gx = canX + cap + canL;
    const gl = 41.6 * mm;
    // Overall 70 mm including the projecting tabs. Retain the lead anchors.
    w = Math.ceil((gx + gl + 0.5 * mm) / p) * p;
    cy = 0.5 * p + 11.25 * mm;
    h = cy + 11.25 * mm + 2.7 * p;
    cx = gx + gl - 11.3 * mm;
    leads = twoLeads(
      T,
      names,
      [
        [canX - 0.4 * mm, cy - 2.2 * mm],
        [canX - 0.4 * mm, cy + 2.2 * mm],
      ],
      p,
      h - 0.6 * p,
    );
    s += leads.svg;
    s += tag(
      'body',
      rect(
        canX,
        cy - ch / 2 + 0.6 * mm,
        cap,
        ch - 1.2 * mm,
        T['plastic-black'],
        Object.assign({ rx: 0.6 }, edge(T, T['plastic-black-edge'], T['stroke-detail'])),
      ) +
        rect(canX + cap, cy - ch / 2, canL, ch, T.metal, Object.assign({ rx: 1.2 }, edge(T, T['metal-edge']))) +
        rect(gx, cy - gh / 2, gl, gh, T['band-yellow'], Object.assign({ rx: 1.4 }, edge(T, T['brass-edge']))),
    );
    s += rect(canX + cap + 1, cy - ch / 2 + 0.8, canL - 2, ch - 1.6, sheen('metal'), { rx: 1, 'fill-opacity': 0.5 });
    [-1, 1].forEach(k => {
      s += rect(
        canX - 1.0 * mm,
        cy + k * 2.2 * mm - 0.5 * mm,
        1.4 * mm,
        1.0 * mm,
        T.brass,
        edge(T, T['brass-edge'], T['stroke-fine']),
      );
    });
    // The rolled edge of the can and the gearbox lid's stepped perimeter.
    s += rect(canX + cap + 1, cy - ch / 2 + 0.6, 1.15 * mm, ch - 1.2, T['metal-edge'], { 'fill-opacity': 0.55 });
    s += rect(canX + cap + 1, cy - ch / 2 + 0.6, 1.15 * mm, ch - 1.2, sheen('metal'));
    s += bevel(T, gx, cy - gh / 2, gl, gh, 2.4, 1.4);
    s += rect(gx + 1.4 * mm, cy - gh / 2 + 1.4 * mm, gl - 2.8 * mm, gh - 2.8 * mm, 'none', {
      rx: 1.6 * mm,
      stroke: T['brass-edge'],
      'stroke-opacity': 0.55,
      'stroke-width': T['stroke-detail'],
    });
    for (const sign of [-1, 1]) {
      const y = cy + sign * 6 * mm;
      s += rect(gx + 2 * mm, y - 0.7 * mm, 8 * mm, 1.4 * mm, T['band-yellow'], {
        rx: 1.2,
        ...edge(T, T['band-gold'], 0.65),
      });
      s += bevel(T, gx + 2 * mm, y - 0.7 * mm, 8 * mm, 1.4 * mm, 1, 1.2);
    }
    // Four case screws, the mounting hole through the box and the gear ratio moulded on it.
    [
      [gx + 2.6 * mm, cy - gh / 2 + 2.6 * mm],
      [gx + 2.6 * mm, cy + gh / 2 - 2.6 * mm],
      [gx + gl - 2.6 * mm, cy - gh / 2 + 2.6 * mm],
      [gx + gl - 2.6 * mm, cy + gh / 2 - 2.6 * mm],
    ].forEach(c => {
      s += circle(c[0], c[1], 1.85 * mm, T['band-gold'], edge(T, T['brass-edge'], T['stroke-fine']));
      s += screwHead(T, c[0], c[1], 1.25 * mm);
    });
    s += circle(gx + 14 * mm, cy, 2.65 * mm, sheen('lens'), edge(T, T['band-gold'], T['stroke-detail']));
    s += circle(gx + 14 * mm, cy, 1.6 * mm, T.cavity, edge(T, T['brass-edge'], T['stroke-detail']));
    s += text(gx + 14 * mm, cy - 4 * mm, '1:48', PIN_LABEL + 1.2, T['band-brown'], { 'font-weight': 600 });
    s += circle(cx, cy, 5.35 * mm, T['band-gold'], edge(T, T['brass-edge'], T['stroke-detail']));
    s += circle(cx, cy, 4.95 * mm, T['band-yellow']) + circle(cx, cy, 4.95 * mm, sheen('lens'));
    s += circle(cx, cy, 3.05 * mm, T['brass-edge']);
    const ttBlur = el(
      'g',
      { 'data-hook': 'rotor-blur', opacity: r2(blur), 'pointer-events': 'none' },
      circle(cx, cy, 2.7 * mm, T['plastic-white'], { 'fill-opacity': 0.35 }) +
        circle(cx, cy, 2.7 * mm, 'none', {
          stroke: T['plastic-white-edge'],
          'stroke-width': T['stroke-detail'],
          'stroke-opacity': 0.45,
        }),
    );
    s += rotor(
      ttBlur +
        path(
          flatted(cx, cy, 2.7 * mm, 1.85 * mm, 'x'),
          T['plastic-white'],
          edge(T, T['plastic-white-edge'], T['stroke-detail']),
        ) +
        path(`M${r2(cx)} ${r2(cy - 0.5 * mm)}V${r2(cy - 2.1 * mm)}`, 'none', {
          stroke: T['metal-edge'],
          'stroke-width': 1.2,
          'stroke-linecap': 'round',
        }),
      cx,
      cy,
    );
  }
  s += leads.header;
  return art(w, h, `${tt ? 'TT gear motor' : 'DC motor'} at ${r2(angle)}°`, s, leads.pins);
}

/**
 * The mini submersible pump lying flat: its 34 x 24 mm black body, the
 * pump head at the right end with its inlet slots, and the 7.5 mm outlet
 * pointing up; `running` draws the water leaving the outlet (flow) and
 * marks the body (data-running). Two leads from the sealed left end to a
 * header of legs at the bottom edge (M+, M-).
 */
export function waterPump(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const running = props.running === true;
  const names = props.pins || ['M+', 'M-'];
  const bl = 34 * mm;
  const bh = 24 * mm;
  const bx = 1.6 * p;
  const by = 5.2 * p;
  const cy = by + bh / 2;
  const w = Math.ceil((bx + bl + 0.5 * p) / p) * p;
  const h = by + bh + 2.7 * p;
  const ox = bx + bl - 8 * mm;
  const nozzle = 9 * mm;
  let s = '';
  const leads = twoLeads(
    T,
    names,
    [
      [bx - 0.6 * mm, cy - 1.6 * mm],
      [bx - 0.6 * mm, cy + 1.6 * mm],
    ],
    p,
    h - 0.6 * p,
  );
  s += leads.svg;
  if (running) {
    let d = '';
    [-1, 0, 1].forEach(k => {
      const x = ox + k * 1.6 * mm;
      d += `M${r2(x)} ${r2(by - nozzle - 0.8 * mm)}C${r2(x + k * 1.2 * mm - 1.0 * mm)} ${r2(by - nozzle - 2.4 * mm)} ${r2(x + k * 2.4 * mm + 1.0 * mm)} ${r2(by - nozzle - 3.6 * mm)} ${r2(x + k * 3.2 * mm)} ${r2(0.4 * p)}`;
    });
    s += tag(
      'flow',
      path(d, 'none', {
        stroke: T['lens-blue'],
        'stroke-width': 1.2,
        'stroke-linecap': 'round',
        'stroke-dasharray': '2.4 1.6',
        'stroke-opacity': T['opacity-flow'],
      }),
      { 'data-hook': 'flow' },
    );
  }
  s += tag(
    'body',
    rect(
      ox - 3.75 * mm,
      by - nozzle,
      7.5 * mm,
      nozzle + 1.5 * mm,
      T['plastic-black'],
      Object.assign({ rx: 0.8 }, edge(T, T['plastic-black-edge'], T['stroke-detail'])),
    ) +
      rect(
        bx - 1.2 * mm,
        cy - 3.2 * mm,
        1.6 * mm,
        6.4 * mm,
        T['plastic-black'],
        Object.assign({ rx: 0.6 }, edge(T, T['plastic-black-edge'], T['stroke-detail'])),
      ) +
      rect(bx, by, bl, bh, T['plastic-black'], Object.assign({ rx: 5 * mm }, edge(T, T['plastic-black-edge']))),
    { 'data-hook': 'pump', 'data-running': running ? 'true' : 'false' },
  );
  s += bevel(T, bx, by, bl, bh, 2.2, 5 * mm);
  s += bevel(T, ox - 3.75 * mm, by - nozzle, 7.5 * mm, nozzle, 1.4, 0.8);
  // The raised outlet lip, the base of the spigot and the moulded motor shell.
  for (const y of [by - nozzle + 1.8 * mm, by - 1.6 * mm]) {
    s += rect(ox - 4.15 * mm, y, 8.3 * mm, 1.35 * mm, T['plastic-black'], {
      rx: 0.8,
      ...edge(T, T['plastic-black-edge'], 0.6),
    });
    s += bevel(T, ox - 4.15 * mm, y, 8.3 * mm, 1.35 * mm, 0.9, 0.8);
  }
  s += rect(bx + 1, by + 1, bl - 2, bh - 2, sheen('lens'), { rx: 5 * mm, 'fill-opacity': 0.44 });
  s += rect(ox - 2.6 * mm, by - nozzle + 0.6 * mm, 5.2 * mm, 1.2 * mm, T.cavity, { rx: 0.5 });
  // The seam between the motor and the pump head, and the inlet slots in the head's end.
  const seam = bx + bl - 15 * mm;
  s += rect(seam - mm, by, 2 * mm, bh, T['plastic-black'], { rx: 1, ...edge(T, T['plastic-black-edge'], 0.7) });
  s += bevel(T, seam - mm, by, 2 * mm, bh, 1.2, 1);
  const grille = bx + bl - 4.2 * mm;
  [-1, 0, 1].forEach(k => {
    const y = cy + k * 3 * mm;
    s += rect(grille, y - 0.65 * mm, 3 * mm, 1.55 * mm, T['plastic-grey'], { rx: 1 });
    s += rect(grille, y - 0.8 * mm, 3 * mm, 1.4 * mm, T.glass, { rx: 1 });
  });
  s += leads.header;
  return art(w, h, `Water pump${running ? ', running' : ''}`, s, leads.pins);
}

/**
 * The open-frame push-pull solenoid (JF-0530B class) from its side: the
 * 27 x 14 mm frame around the taped coil and the 10 mm stroke plunger out
 * of its right end with the return spring and the end collar. `position`
 * runs from 0, the spring holding it out, to 1, pulled in (plunger,
 * data-position). `volts` is the coil rating printed on the tape (12 by
 * default). Two leads from the coil to a header of legs at the bottom edge
 * (1, 2).
 */
export function solenoid(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const mm = p / 2.54;
  const position = Math.max(0, Math.min(1, Number(props.position) || 0));
  const volts = Number(props.volts) > 0 ? Number(props.volts) : 12;
  const names = props.pins || ['1', '2'];
  const fl = 27 * mm;
  const fh = 14 * mm;
  const fx = 1.6 * p;
  const fy = 0.5 * p;
  const cy = fy + fh / 2;
  const plate = 1.5 * mm;
  const out = 14 * mm - 10 * mm * position;
  const w = Math.ceil((fx + fl + 14 * mm + 1.6 * mm + 0.5 * p) / p) * p;
  const h = fy + fh + 2.7 * p;
  let s = '';
  const leads = twoLeads(
    T,
    names,
    [
      [fx, cy - 1.8 * mm],
      [fx, cy + 1.8 * mm],
    ],
    p,
    h - 0.6 * p,
  );
  s += leads.svg;
  const fe = fx + fl;
  s += rect(fx - mm, cy - 2.7 * mm, 1.5 * mm, 5.4 * mm, T['plastic-black'], {
    rx: 0.6,
    ...edge(T, T['metal-edge'], T['stroke-fine']),
  });
  s += tag(
    'body',
    rect(fx, fy, fl, fh, T.metal, Object.assign({ rx: 0.6 }, edge(T, T['metal-edge']))) +
      rect(
        fx + plate,
        fy + plate,
        fl - 2 * plate,
        fh - 2 * plate,
        T['plastic-black'],
        Object.assign({ rx: 0.4 }, edge(T, T['plastic-black-edge'], T['stroke-detail'])),
      ) +
      rect(
        fx + plate + 0.8 * mm,
        fy + plate + 0.6 * mm,
        fl - 2 * plate - 1.6 * mm,
        fh - 2 * plate - 1.2 * mm,
        T['band-yellow'],
        Object.assign({ rx: 0.6 }, edge(T, T['brass-edge'], T['stroke-fine'])),
      ),
  );
  s += bevel(T, fx, fy, fl, fh, 1.5, 0.6);
  const tapeX = fx + plate + 0.8 * mm;
  const tapeW = fl - 2 * plate - 1.6 * mm;
  s += rect(tapeX, cy - 4.9 * mm, tapeW, 9.8 * mm, sheen('metal'), { rx: 0.6, 'fill-opacity': 0.7 });
  s += rect(tapeX, cy - 3.9 * mm, tapeW, 1.15 * mm, '#ffffff', { 'fill-opacity': T['opacity-light'] });
  s += rect(tapeX, cy + 2.8 * mm, tapeW, 1.6 * mm, '#000000', { 'fill-opacity': T['opacity-shade'] });
  s += text(fx + fl / 2, cy + 2, `${String(volts)}V`, PIN_LABEL + 2, T['plastic-black'], { 'font-weight': 600 });
  // The return spring between the frame and the collar, closer wound as the plunger goes in.
  const turns = 5;
  const step = (out - 1.6 * mm - 1.4) / turns;
  const top = cy - 3 * mm,
    bottom = cy + 3 * mm;
  let rear = '',
    front = '';
  for (let i = 0; i < turns; i++) {
    const x = fe + 0.7 + i * step;
    rear += `M${r2(x)} ${r2(bottom)}L${r2(x + step / 2)} ${r2(top)}`;
    front += `M${r2(x + step / 2)} ${r2(top)}L${r2(x + step)} ${r2(bottom)}`;
  }
  s += path(rear, 'none', { stroke: T['lead-edge'], 'stroke-width': 1.1, 'stroke-linecap': 'round' });
  s += el(
    'g',
    {
      'data-hook': 'plunger',
      'data-part': 'plunger',
      'data-position': r2(position),
    },
    rect(
      fe,
      cy - 2.25 * mm,
      out,
      4.5 * mm,
      T.metal,
      Object.assign({ rx: 0.4 }, edge(T, T['metal-edge'], T['stroke-detail'])),
    ) +
      rect(fe, cy - 2.25 * mm, out, 4.5 * mm, sheen('metal')) +
      path(front, 'none', { stroke: T['lead-edge'], 'stroke-width': 1.45, 'stroke-linecap': 'round' }) +
      path(front, 'none', { stroke: T['chip-print'], 'stroke-width': 0.6, 'stroke-linecap': 'round' }) +
      rect(
        fe + out - 1.6 * mm,
        cy - 3.6 * mm,
        1.6 * mm,
        7.2 * mm,
        T.metal,
        Object.assign({ rx: 0.4 }, edge(T, T['metal-edge'], T['stroke-detail'])),
      ) +
      bevel(T, fe + out - 1.6 * mm, cy - 3.6 * mm, 1.6 * mm, 7.2 * mm, 1, 0.4),
  );
  s += leads.header;
  return art(w, h, `Solenoid, ${position >= 1 ? 'pulled in' : position <= 0 ? 'released' : 'moving'}`, s, leads.pins);
}
