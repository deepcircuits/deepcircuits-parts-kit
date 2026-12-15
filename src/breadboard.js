/** Breadboards: full, half and mini. */
import { PIN_LABEL, art, bevel, circle, edge, el, path, r2, rect, tag, text, tokens } from './core.js';
import { BREADBOARD_COLORS, BREADBOARD_PAINT, breadboardColor } from './breadboardColors.js';

export { BREADBOARD_COLORS, breadboardColor };
/** A colour's paint: body, edge, hole and print. */
export function breadboardPaint(value, T) {
  const k = breadboardColor(value);
  if (k !== 'white') return BREADBOARD_PAINT[k];
  T = T || tokens();
  return { body: T['bread-body'], edge: T['bread-edge'], hole: T['bread-hole'], print: T['bread-print'] };
}

/**
 * The solderless breadboard on the grid: variant 'breadboard' (63 columns
 * with power rails), 'breadboard-half' (30 columns with rails) or
 * 'breadboard-mini' (17 columns, strips only). Rows a to e and f to j are
 * one pitch apart, e and f three pitches apart across the channel, the
 * rails three pitches outside them with their holes in groups of five. Row
 * letters and column numbers print as on the real board. The mini's body is
 * the real 46 x 34.5 mm, centred in its box. `color` picks the
 * body (BREADBOARD_COLORS), `splitRails` breaks the full board's rail
 * stripes between holes 25 and 26, as on boards whose rails are cut in
 * half, and `occupied` rings the holes in use, given as their centres
 * ({ x, y }). No pins: a host names the holes itself. The
 * holes and their recessed rims are batched by block.
 */
export function breadboard(props) {
  props = props || {};
  const T = tokens();
  const p = T.pitch;
  const v = props.variant || 'breadboard';
  const L = { breadboard: [63, 50, 3], 'breadboard-half': [30, 25, 2], 'breadboard-mini': [17, 0, 0] }[v] || [
    63, 50, 3,
  ];
  const cols = L[0];
  const railHoles = L[1];
  const railStart = L[2];
  const rails = railHoles > 0;
  const a = rails ? 5 : 2.5;
  const rowY = {};
  const letters = 'abcdefghij';
  let s = '';
  const c = breadboardPaint(props.color, T);
  const font = { 'font-family': 'ui-sans-serif,sans-serif', 'font-weight': 600 };
  const printSize = PIN_LABEL + 1.5;
  for (let i = 0; i < 10; i++) rowY[letters[i]] = (a + i + (i >= 5 ? 2 : 0)) * p;
  const bottom = rails ? rowY.j + 4 * p + p : rowY.j + 2.5 * p;
  const w = (cols - 1) * p + 4 * p;
  const h = bottom;
  const colX = function (k) {
    return 2 * p + (k - 1) * p;
  };
  // Center the 163 mm full board and the 46 x 34.5 mm mini on their
  // existing hole grids. Saved wire endpoints include the outside clearance.
  const mm = p / 2.54;
  const bw = cols === 63 ? 163 * mm - 2 * T['board-inset'] : rails ? w - 2 * T['board-inset'] : 46 * mm;
  const bh = rails ? h - 2 * T['board-inset'] : 34.5 * mm;
  const bx = (w - bw) / 2;
  const by = (h - bh) / 2;
  s += tag('body', rect(bx, by, bw, bh, c.body, Object.assign({ rx: 3 }, edge(T, c.edge))));
  s += bevel(T, bx, by, bw, bh, 2.6, 3);
  // Each horizontal subpath starts a fresh dash cycle for the bevels
  // and contacts. Power rails restart after each group of five.
  const holes = function (rows) {
    // Keep the 3 px openings explicit so hosts can check their centres
    // against the electrical layout independently of the paint.
    let openings = '';
    for (const [left, top, count] of rows)
      for (let i = 0; i < count; i++) openings += `M${r2(left + i * p - 1.5)} ${r2(top - 1.5)}h3v3h-3z`;
    const face = (x, y, width, height, stroke, extra) => {
      const d = rows
        .map(([left, top, count]) => `M${r2(left + x)} ${r2(top + y)}h${r2((count - 1) * p + width)}`)
        .join('');
      return path(d, 'none', {
        stroke,
        'stroke-width': height,
        'stroke-dasharray': `${width} ${r2(p - width)}`,
        ...extra,
      });
    };
    return (
      face(-2.35, 0, 4.7, 4.7, '#000000', { 'stroke-opacity': T['opacity-shade'] }) +
      face(-2.35, 1.925, 4.7, 0.85, '#ffffff', { 'stroke-opacity': T['opacity-light'] }) +
      face(1.5, -0.425, 0.85, 3.85, '#ffffff', { 'stroke-opacity': T['opacity-light'] }) +
      path(openings, c.hole) +
      face(-1.45, 0, 2.9, 1.25, T.lead, { 'stroke-dasharray': `0.65 1.6 0.65 ${r2(p - 2.9)}` })
    );
  };
  const strip = first => holes(Array.from({ length: 5 }, (_, i) => [colX(1), rowY[letters[first + i]], cols]));
  // The strips in two blocks, the channel between them.
  const channelX = bx + 0.6 * p - T['board-inset'];
  const channelY = rowY.e + 0.85 * p;
  const channelW = w - 2 * channelX;
  const channelH = 1.3 * p;
  s += rect(channelX, channelY, channelW, channelH, '#000000', { rx: 2, 'fill-opacity': 0.09 });
  s += rect(channelX, channelY, channelW, 1.8, '#000000', { rx: 0.8, 'fill-opacity': T['opacity-shade'] });
  s += rect(channelX, channelY + channelH - 1.5, channelW, 1.5, '#ffffff', {
    rx: 0.7,
    'fill-opacity': T['opacity-light'],
  });
  s += strip(0) + strip(5);
  const letterX = rails ? (bx + colX(1)) / 2 : bx + 1.2 * mm;
  let labels = '';
  for (let i = 0; i < 10; i++) {
    const y = rowY[letters[i]] + 1.9;
    labels += el('text', { x: letterX, y }, letters[i]) + el('text', { x: w - letterX, y }, letters[i]);
  }
  for (let k = 1; k <= cols; k++)
    if (k === 1 || k % 5 === 0 || k === cols)
      labels +=
        el('text', { x: colX(k), y: rowY.a - 0.57 * p }, k) + el('text', { x: colX(k), y: rowY.j + 0.81 * p }, k);
  s += el('g', { ...font, 'font-size': printSize, fill: c.print, 'text-anchor': 'middle' }, labels);
  if (rails) {
    const railRows = { tp: p, tn: 2 * p, bp: rowY.j + 3 * p, bn: rowY.j + 4 * p };
    const railX = function (n) {
      return colX(railStart + n - 1 + Math.floor((n - 1) / 5));
    };
    const x0 = railX(1);
    const x1 = railX(railHoles);
    const split = !!props.splitRails && v === 'breadboard';
    const spans = split
      ? [
          [x0 - 0.6 * p, railX(25) + 0.3 * p],
          [railX(26) - 0.3 * p, x1 + 0.6 * p],
        ]
      : [[x0 - 0.6 * p, x1 + 0.6 * p]];
    const q = [];
    Object.keys(railRows).forEach(r => {
      const y = railRows[r];
      const plus = r === 'tp' || r === 'bp';
      const lineY = plus ? y - 0.55 * p : y + 0.55 * p;
      const ink = plus ? T['rail-plus'] : T['rail-minus'];
      spans.forEach(sp => {
        s += rect(sp[0], lineY - 0.6, sp[1] - sp[0], 1.2, ink, { rx: 0.6, 'fill-opacity': 0.9 });
      });
      s +=
        text(x0 - 1.2 * p, lineY + 1.5, plus ? '+' : '-', 5, ink, { 'font-weight': 700 }) +
        text(x1 + 1.2 * p, lineY + 1.5, plus ? '+' : '-', 5, ink, { 'font-weight': 700 });
      for (let n = 1; n <= railHoles; n += 5) q.push([railX(n), y, 5]);
    });
    s += holes(q);
  }
  const rings = (props.occupied || [])
    .map(at => {
      return circle(at.x, at.y, 3.1, 'none', { stroke: T['mark-focus'], 'stroke-width': 1.2 });
    })
    .join('');
  if (rings) s += tag('occupied', rings);
  return art(
    w,
    h,
    { breadboard: 'Full breadboard', 'breadboard-half': 'Half breadboard', 'breadboard-mini': 'Mini breadboard' }[v],
    s,
    [],
  );
}
