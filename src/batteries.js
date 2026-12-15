/** Nominal pack labels and dimensions in mm. The simulator owns load and discharge. */
const aa = (cells, rechargeable = false) => ({
  cells,
  d: 14.5,
  l: 50.5,
  voltage: Number((cells * (rechargeable ? 1.2 : 1.5)).toFixed(1)),
  label: `${cells} × AA${rechargeable ? ' NiMH' : ''}`,
  chemistry: rechargeable ? 'NiMH' : 'alkaline',
});
export const BATTERY_HOLDERS = Object.freeze({
  '2xAA': aa(2),
  '4xAA': aa(4),
  '6xAA': aa(6),
  '2xAA-NiMH': aa(2, true),
  '4xAA-NiMH': aa(4, true),
  '6xAA-NiMH': aa(6, true),
  '2x18650': { cells: 2, d: 18.6, l: 65, label: '2 × 18650', voltage: 7.4, chemistry: 'Li-ion' },
  CR2032: { cells: 1, d: 20, l: 3.2, label: 'CR2032', voltage: 3, chemistry: 'Li-MnO2' },
  CR2025: { cells: 1, d: 20, l: 2.5, label: 'CR2025', voltage: 3, chemistry: 'Li-MnO2' },
});
for (const holder of Object.values(BATTERY_HOLDERS)) Object.freeze(holder);
