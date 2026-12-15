# API reference

[Parts Kit](../README.md) › API reference

Everything below is typed in [`src/index.d.ts`](../src/index.d.ts).

## Artwork

Every generator takes an options object and returns an `Artwork`.

| Field | Meaning |
| --- | --- |
| `width`, `height` | The part's size in CSS pixels at 96 dpi. |
| `svg` | The drawing. It has an explicit size, its own `<defs>`, and presentation attributes only (no `<style>`, no `style=""`). It has `role="img"` and an `aria-label` that names the part and, for simple states, says the state too (a lit LED, a pressed button, a servo's angle, an LCD's text). Board lamps and screen pictures are left for the host to describe. |
| `pins` | Each pin's `name`, `x` and `y` within the part. Every pin is a whole number of pitches (0.1 inch) from the first. |
| `imagePadding` | Optional standalone image margins in CSS pixels, ordered top, right, bottom, left. These leave room for light outside the part. |

`partPins(id, options)` returns a part's `width`, `height` and `pins` without the SVG. It draws the part once for each set of options and remembers the result.

### Pin details and packages

Use `name` for the connection and `number` for the physical package position where provided. Optional `signal`, `role`, `aliases`, `polarity` and `activeLow` describe a terminal. An omitted property is unknown. A bar above an IC label marks an active-low pin. Keep connection names unchanged when displaying aliases. A rotation or reflection carries the metadata with each pin.

`pinSignal(name)` classifies common supply, ground and I²C names. Unknown names return `passive` as a fallback. Prefer explicit per-pin metadata when available. Use `wide: true` on a DIP template for six pitches between rows. The grid is a drawing convention. Use the component's package drawing when laying out a PCB.

### Selecting a variant

- `batteryHolder({ cells: '4xAA-NiMH' })` shows a 4.8 V rechargeable pack. The default four alkaline cells show 6 V. The `voltage` option overrides the printed rating on holders and snap batteries. Use the configured source voltage here and show under-load readings separately. `BATTERY_HOLDERS` lists cell count, diameter and length in millimeters, chemistry and nominal pack voltage.
- `resistor({ watts: 0.5, film: 'metal', ohms: 330 })` draws a larger body. The half-watt part needs at least five pitches. `failed: true` on a resistor or LED shows permanent damage. Only apply this when the host reports failure. The fuse uses `blown`.
- `capacitor({ kind: 'electrolytic', diameter: 8, marking: '470µF' })` draws a marked can. The film and tantalum options also take `marking`. Ceramic discs use `code`. These are visual markings. The host sets capacitance separately.

### Saved layouts

New placements use the standard frame. The named generators `batteryHolder`, `hx711Board`, `multimeter`, `touchSensor` and `multiRelayModule` accept `{ frame: 'legacy' }` for drawings placed with version 0.2.0. This preserves their rotation centers and contacts. Pass the same frame to `multimeterLeadRests(frame)` and `multimeterLeadVia(jack, tip, frame)` so the cables follow the jacks. For a full-size snap battery placed before 0.3.0-rc.1 use `snapBattery({ frame: 'v02' })` to retain the original 10.16 mm terminal spacing. New drawings use 12.7 mm. For a previously compact snap battery use `snapBattery({ frame: 'compact' })`. The older `'legacy'` snap frame has off-grid terminal spacing. For placements through 0.3.0-rc.1, pass `{ frame: 'legacy' }` to `oledBreakout` (eight-pin SPI), `muxBreakout`, `ledStrip` (5050) and `stepper` (biaxial). These compatibility settings are available on the named generators only.

## State options

A state option has the same name on every part that has it. `CATALOG` lists each part's own.

| Option | Meaning | Parts |
| --- | --- | --- |
| `on`, `brightness` | A light is on, and how bright (0 to 1) | `led`, `lightBulb`, `pulseSensor` |
| `indicators` | A board's lamps by name (`power`, `user`, `out`, `status`), each on or a level from 0 to 1 | boards, sensor and relay modules |
| `levels` | Each light's level from 0 to 1, in order | `ledBarGraph`, `sevenSegment` |
| `colors`, `color`, `r` `g` `b` | Pixel colours | `neopixel`, `ledRing`, `neopixelMatrix`, `ledStrip`, `rgbLed` |
| `lit`, `status` | Which lights, channels or relays are active | `max7219Matrix`, `logicAnalyzer`, `multiRelayModule`, `uln2003Board`, `neopixelMeter` |
| `value`, `colon`, `dp` | Digits, colon and decimal points shown | `sevenSegment`, `tm1637Module` |
| `lines`, `glyphs`, `pixels`, `caption` | An LCD's text and custom cells; a screen's picture or line of text | `characterLcd`, the screen modules |
| `pressed`, `values`, `closed` | A button or key held down, DIP switch levers, or reed contacts | `pushbutton`, `joystick`, `rotaryEncoder`, `keypad`, `irRemote`, `dipSwitch`, `reedSwitch` |
| `position` | How far it has moved, from 0 to 1 | `potentiometer`, `slidePotentiometer`, `solenoid` |
| `contact` | Which pin, 1 or 3, a slide switch's middle pin connects to | `slideSwitch` |
| `angle`, `angle2`, `blur`, `detent`, `x` `y` | Turned in degrees (with second pointer or spin blur) or by detents, or pushed (-1 to 1, positive is right and up) | `servo`, `stepper`, `gearedStepper`, `dcMotor`, `rotaryEncoder`, `joystick` |
| `energised`, `running` | A relay coil is energised, or a pump is running | `relay`, `waterPump` |
| `reading`, `unit`, `activity`, `samples`, `state`, `amps`, `fps`, `watts`, `peakAmps`, `limitAmps` | Instrument readouts and capture indicators | `multimeter`, `logicAnalyzer`, `neopixelMeter` |
| `occupied` | Breadboard holes currently wired, as `{ x, y }` centres | `breadboard` |
| `live` | Current along the legs (`flow`: `true`, or `'reverse'` for the other way), heat, and a probe on a pin | `resistor`, `led`, `lightBulb`, `buzzer`, `transistor` |

## Colours and themes

Colours come from the design tokens in [`project/tokens.json`](../project/tokens.json), with light and dark values. `setTokenMode` sets how the generators write them, and `withTokenMode(mode, options, fn)` switches the mode for a single call and restores it afterwards:

| Mode | Writes |
| --- | --- |
| `'values'` (default) | The light values, so the page's own styles never recolour a part. |
| `'vars'` | `var(--token, value)` for every colour, so the same SVG follows your theme. `{ prefix: 'kit-' }` adds a prefix to the property names. |
| `'live'` | The page's `--token` (or `--<prefix>token`) values at the moment it draws, or else the light values. It reads the page's styles at most every 50 ms. |

For `'vars'`, load a stylesheet that defines the properties. Use [`tokens.css`](../tokens.css) (light on `:root`, dark on `[data-theme="dark"]`), or make one with your own prefix and selectors:

```bash
npx parts-kit-tokens --prefix kit- --dark '.dark' --out src/kit-tokens.css
```

```js
import { setTokenMode } from '@deepcircuits/parts-kit';
import { tokensCss } from '@deepcircuits/parts-kit/tokens-css';
import tokens from '@deepcircuits/parts-kit/tokens.json'; // Node adds: with { type: 'json' }

setTokenMode('vars', { prefix: 'kit-' });
const css = tokensCss(tokens, { prefix: 'kit-', dark: '.dark' }); // the same stylesheet, built at run time
```

A part's body has fixed colours and looks the same on any background, as a real part does on any bench. Only print on the canvas itself (a chip's pin names, a logic symbol) follows the theme, through `currentColor`.

## Helpers

| Export | Use |
| --- | --- |
| `rotateArtwork(artwork, quarterTurns)` | Turns the drawing and its pins: `1` a quarter turn clockwise, `-1` anticlockwise, `2` a half turn. |
| `flipArtwork(artwork, axis)` | Mirrors the drawing and its pins, `'horizontal'` or `'vertical'`. |
| `imageArtwork(artwork)` | Returns the SVG, dimensions and pin coordinates for a standalone image. Applies any margins once, including when the LED is off. |
| `toDataUrl(artwork, { ink })` | The standalone image as a `data:` URL, for an `<img>`, a canvas or a CSS background. Includes the same margins as `imageArtwork`. |
| `scopeIds(artwork, prefix)` | Prefixes the drawing's gradient ids, for a page that needs every id to be unique. |
| `hookRect(artwork, hook)` | The rectangle a drawing marks with `data-hook="<hook>"` (`display`, `glass`, `field`, `face-0`), in artwork pixels, for laying a `<canvas>` over a screen. |
| `lcdLattice(artwork)` | A character LCD's `glass` rectangle and 5×8 dot-matrix lattice (`x`, `y` from `glass`'s top left). |
| `matrixLayout(artwork)` | A MAX7219 matrix or chain's combined `box`, faces left to right, 64 LED centres per face relative to `box`, and `ledRadius`. |
| `withTokenMode(mode, options?, fn)` | Runs `fn` in another token mode and restores the previous one afterwards, even on throw. |
| `PITCH` | 9.6, which is 0.1 inch in CSS pixels. |
| `check(artwork)`, from `/check` | The overlap check: labels touching labels or parts, parts touching parts, anything outside the box. Empty when the drawing is clean. |
| `pinsOnPitch(pins)`, from `/check` | True when every pin is a whole number of pitches from the first. |
| `mount(target, artwork, options)`, from `/mount` | Draws an artwork on a page over the pitch grid, for previews (`bundle.css` styles it). |
| `formatOhms`, `resistorBands`, from `/primitives` | A resistance as text, and its colour bands. |
| `testLead(props)`, `leadCable(props)`, `probeTip(props)`, from `/primitives` | A test lead from its plug to its probe tip at any two points, touching or at rest: the cable, the probe, or both, with the cable's path, the probe's tail and its pointer outline. |
| `multimeterLeadRests(frame)`, `multimeterLeadVia(jack, tip, frame)` | Where the multimeter's probes lie when they touch nothing, and the points a cable passes so it never lies across the meter's face, in the meter's pixels. |

```js
import { drawPart, rotateArtwork, toDataUrl } from '@deepcircuits/parts-kit';

const upright = rotateArtwork(drawPart('servo'), 1);
img.src = toDataUrl(drawPart('led-5-mm', { on: true }));
```

## Loading less

Import a generator by name to let the bundler drop unrelated parts. The package keeps its root entry point in the initialization order so esbuild runs the shared drawing helpers before the first generator call. The generator and helper modules remain tree-shakeable. `drawPart` can draw any part and includes all families. To load just one family on demand, use `loadPart(id)` from the catalog entry point.

```js
import { loadPart } from '@deepcircuits/parts-kit/catalog';

const drawServo = await loadPart('servo');
host.innerHTML = drawServo({ angle: 45 }).svg;
```

`@deepcircuits/parts-kit/catalog` has the catalog and its checks without any drawing code.

## Package entry points

| Import | What it is |
| --- | --- |
| `@deepcircuits/parts-kit` | Every generator, `drawPart`, the catalog, the helpers and the colour settings. |
| `@deepcircuits/parts-kit/boards`, `/displays`, `/sensors`, `/inputs`, `/outputs`, `/modules`, `/chips`, `/passives`, `/breadboards`, `/symbols` | One family's generators. |
| `@deepcircuits/parts-kit/catalog` | `CATALOG`, `FAMILIES`, `FAMILY_TITLES`, `findPart`, `searchParts`, `checkOptions`, `optionApplies`, `exampleValue`, `callOf` and `loadPart`, without drawing code. |
| `@deepcircuits/parts-kit/templates` | The templates the parts are built from, for parts of your own. |
| `@deepcircuits/parts-kit/primitives` | The drawing building blocks (pins, headers, boards, lenses, the live layer) for making a part. |
| `@deepcircuits/parts-kit/dom` | `patchSvg`, `syncSvg` and `findHook`, for updating a drawn part on a page (with optional `{ hookAttribute }` when a host copies hooks to another attribute). |
| `@deepcircuits/parts-kit/element` | Defines `<parts-kit-part>` on a page; also `definePartElement` and `optionsFromAttributes`. |
| `@deepcircuits/parts-kit/controls` | `knobPosition`, `slidePosition`, `sliderKeyStep`, `detentsTurned`, `angleBetween`, `JOYSTICK_FULL_DRAG`, `joystickPosition`, `joystickGeometry`, `KEYPAD_KEYS`, `keypadKeyOf`, `keypadHookOf`, `dipLeverIndex` and `remoteKeyForKeyboard`: the geometry and key maps for operating the input parts. |
| `@deepcircuits/parts-kit/check` | `check` and `pinsOnPitch`. |
| `@deepcircuits/parts-kit/mount` | `mount`, the preview helper. |
| `@deepcircuits/parts-kit/cards` | `CARDS`, every generator's gallery card (`name`, `intro`, `draw(K, root)`), typed with `GeneratorCard` and `CardKit`. |
| `@deepcircuits/parts-kit/bundle.js` | The whole kit as one classic script. It defines `window.PartsKit` and, on a page, `<parts-kit-part>`. |
| `@deepcircuits/parts-kit/bundle.css` | Styles for `mount` previews and the `data-live` animation. |
| `@deepcircuits/parts-kit/tokens.css` | The tokens as CSS custom properties, light and dark. |
| `@deepcircuits/parts-kit/tokens.json` | The tokens themselves. |
| `@deepcircuits/parts-kit/tokens-css` | `tokensCss(tokens, options)`, which writes a tokens stylesheet. |

The package is ES modules only, for current browsers and Node.
