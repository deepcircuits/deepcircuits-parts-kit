// The downloadable drawings and the local gallery share the same variants and file names.
import { exampleValue, optionApplies } from '../src/catalog.js';
import { drawPart } from '../src/draw.js';

const kebab = key => key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);
const slug = text =>
  String(text)
    .toLowerCase()
    .replace(/#/g, ' hash ')
    .replace(/\*/g, ' star ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const lower = text => text.charAt(0).toLowerCase() + text.slice(1);

/** The pictures of a part: a file suffix, a label and the options that draw it. */
function picturesOf(entry) {
  const specs = Object.entries(entry.options);
  const applies = options => Object.entries(options).every(([key]) => optionApplies(entry.options[key], { ...entry.preset, ...options }));
  const states = specs.filter(([key, spec]) => entry.state.includes(key) && (spec.type === 'boolean' || spec.type === 'level'));
  const pictures = [{ suffix: '', label: 'At rest', options: {} }];
  // Show the selector, socket and units changing together.
  if (entry.id === 'multimeter')
    pictures.push({ suffix: 'current', label: 'Current in mA', options: { mode: 'current', redJack: 'mA', reading: '12.34' } });
  for (const [key, spec] of states) pictures.push({ suffix: kebab(key), label: spec.label ?? key, options: { [key]: true } });
  // A board's or a module's indicator LEDs, all lit: how it looks powered.
  for (const [key, spec] of specs) {
    const fields = Object.entries(spec.fields ?? {});
    if (entry.state.includes(key) && fields.length && fields.every(([, f]) => f.type === 'boolean' || f.type === 'level'))
      pictures.push({
        suffix: `${kebab(key)}-lit`,
        label: `${spec.label ?? key}, lit`,
        options: { [key]: Object.fromEntries(fields.map(([field]) => [field, true])) },
      });
  }
  // A state that is a number (an angle, a knob's position, a colour channel), at each end of its range.
  for (const [key, spec] of specs)
    if (entry.state.includes(key) && (spec.type === 'number' || spec.type === 'integer') && !spec.examples)
      for (const value of [spec.min, spec.max])
        // A whole turn from its default looks the same as the default.
        if (value !== undefined && !(spec.unit === '°' && (value - (spec.default ?? 0)) % 360 === 0))
          pictures.push({
            suffix: `${kebab(key)}-${value < 0 ? `minus-${-value}` : value}`,
            label: `${spec.label ?? key}: ${value}${spec.unit ? ` ${spec.unit}` : ''}`,
            options: { [key]: value },
          });
  const example = Object.fromEntries(specs.filter(([, spec]) => spec.example !== undefined).map(([key, spec]) => [key, spec.example]));
  if (Object.keys(example).length) pictures.push({ suffix: 'example', label: 'Example', options: example });
  for (const [key, spec] of specs)
    for (const ex of spec.examples ?? []) {
      const value = exampleValue(entry, spec, ex);
      const name = typeof ex.value === 'number' ? ex.value : slug(ex.label);
      pictures.push({ suffix: `${kebab(key)}-${name}`, label: `${spec.label ?? key}: ${ex.label}`, options: { [key]: value } });
    }
  const colours = specs.filter(
    ([, spec]) => spec.type === 'color' || (spec.type === 'enum' && spec.choices?.length && spec.choices.every(c => c.swatch)),
  );
  for (const [key, spec] of colours)
    for (const choice of spec.choices) {
      const colour = slug(choice.value);
      pictures.push({ suffix: colour, label: choice.label, options: { [key]: choice.value } });
      // A lens colour is worth seeing lit: each state in each colour.
      if (spec.type === 'color')
        for (const [state, s] of states)
          pictures.push({
            suffix: `${colour}--${kebab(state)}`,
            label: `${choice.label}, ${lower(s.label ?? state)}`,
            options: { [key]: choice.value, [state]: true },
          });
    }
  return pictures.filter(p => applies(p.options));
}

export function* drawingsFor(entry) {
  const seen = new Set();
  for (const { suffix, label, options } of picturesOf(entry)) {
    const art = drawPart(entry.id, options);
    if (seen.has(art.svg)) continue;
    seen.add(art.svg);
    const file = `${entry.id}${suffix ? `--${suffix}` : ''}.svg`;
    yield { file, label, options, art };
  }
}
