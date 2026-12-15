# Changelog

Every change that a user of the package would notice is recorded here, newest first.

## 0.3.0-rc.2 — local release candidate

- Removed the rotary telephone dialer from the catalog, generators, controls, element events and image exports. The rotary encoder remains available.
- Matched the eight-pin SPI OLED, 16-channel multiplexer, 5050 LED strip and biaxial stepper to the references in the [hardware audit](docs/hardware.md). All 163 physical drawings now have a design or example reference.
- Preserved pin indexes and added a `legacy` frame on the four named generators for existing circuits.

## 0.3.0-rc.1 — local release candidate

- Audited all 183 default drawings. The [hardware notes](docs/hardware.md) distinguish manufacturer dimensions, example modules and kit conventions.
- Corrected the 9 V snap spacing, six-AA tray, Pico mounting holes, ESP32 DevKitC V4 PCB, MQ and time-of-flight sensors, touch module, multi-channel relay boards, full breadboard, motors, switches, keypad, trimmer, diodes, tantalum bead and fuse.
- Clarified the voltage divider terminals. Its VCC connection is a measurement input. The unused + header contact no longer reports positive polarity.
- For existing placements, `touchSensor` and `multiRelayModule` accept `frame: 'legacy'`. The previous full-size `snapBattery` uses `frame: 'v02'`. See [saved frames](docs/api.md).

## 0.3.0-rc.0 — local release candidate

- Resized AA and 18650 trays, the pocket meter, HX711, classic Nano and 30-pin ESP32, the single MAX7219 module, LED bar graph, seven-segment packages and narrow DIP bodies. The default four-AA tray measures 63 × 58 mm plus 3.81 mm of exposed leads.
- SOIC and TSSOP drawings show the package leads at their own pitch on carriers. Wires still connect to the same 2.54 mm contacts.
- Existing layouts can pass `frame: 'legacy'` to `batteryHolder`, `hx711Board` and `multimeter`. Pass the same frame to the meter's probe helpers. The standard 9 V battery remains the default in the kit.

## 0.2.0 — 2026-12-15

- Added 39 parts, bringing the catalog to 183. New parts include LM358 and LM393 DIP packages, logic and memory chips, motor drivers, panel controls, connectors, film and tantalum capacitors, sensors, a 9 V snap battery and analog symbols. The cartridge fuse has intact and open states.
- Fixed standalone named imports from `@deepcircuits/parts-kit` in esbuild bundles. Shared drawing helpers now initialize before the first part is drawn.
- The AS6C62256 now has 600 mil row spacing. Its right row moves three pitches. Keep the previous drawing with saved coordinates when loading an old layout.
- Added rechargeable AA packs and CR2025 holders. Set the voltage on the holder or snap battery to match a configured source. Added resistor ratings, metal film, selectable electrolytic sizes and damage states for LEDs and resistors.
- The inspector shows physical numbers, alternate names, signal classes and active-low markings when available. The visual comparison runs in both themes at two sizes.
- Compact breadboard drawings retain explicit socket positions. Chip pin names stay readable over a contrasting board, and two-wire actuators now have metal lead ends at their connection points.

- Redrew battery holders and attached the CR2032 leads to the case. Improved the solder joints, sockets, USB shells, radio shields and package markings on boards and discrete parts.
- Pushbuttons now sit lower when pressed. The encoder has a fixed nut and rotating index, the remote uses transport symbols and the keypad has larger legends. Rings identify both coil terminals on an energised DPDT relay.
- Added a recessed multimeter dial and sockets, clearer display bezels and inactive segments, visible breadboard contacts and larger row and column markings. Updated the optical ranging sensor, PIR lens, microphone, trimmers and buzzer openings.

- Fixed gate outlines and input connections through eight inputs. Moved breakout traces and frames clear of the pin labels and added the MAX30102 optical window.
- Addressable pixels now cast fading halos. Standalone 5 mm, RGB and addressable LED images include margins for light in every state. Use the updated manifest or `imageArtwork` for image coordinates. Inline part sizes and pins are unchanged.
- Refined motor shafts, mounting hardware, wire routing and contrast, the pump outlet, the solenoid spring, joystick travel and breadboard recesses. Added gallery examples for multi-input gates, quarter turns and lit arrays.

- The local gallery can search aliases, preview each downloadable variation, locate a pin by name or click, zoom, copy the matching generator call and save an SVG offline. Offscreen previews load as you approach them.
- Fixed the preview grid so dots line up with pins at any scale. Gallery drawings and the README picture now have separate gradient IDs.
- Refined the Uno and Mega reset buttons, USB bridge chips, fuses and power jacks, and the Uno crystal. The axial resistor now has curved shoulders, a heat overlay that follows the body and one black band at zero ohms.

## 0.1.2 — 2026-11-25

- Exported `@deepcircuits/parts-kit/cards` (`CARDS`, typed with `GeneratorCard` and `CardKit`) so host sites and galleries can load the generator preview cards directly from the npm package.
- Synced `docs/api.md`, `CONTRIBUTING.md` and `project/README.md` with the current catalog parts, options and checks.

## 0.1.1 — 2026-11-25

- Updated `README.md` and the gallery install snippets to `npm install @deepcircuits/parts-kit` and normalized `bin.parts-kit-tokens` in `package.json`.
- Updated generator cards, the brand book and `project/tokens.json` to document `data-hook="..."` hooks consistently and use host-agnostic wording throughout.

## 0.1.0 — 2026-11-25

The first public release.

### Parts

- 144 library parts in ten families, each drawn at real-world scale, aligned to a 0.1-inch (2.54 mm) breadboard grid with its pins: boards, displays, sensors, inputs, outputs, modules, chips, passives, breadboards and logic symbols.
- The templates behind them (`devBoardTemplate`, `moduleTemplate`, `sensorModuleTemplate`, `chipTemplate` and others, in `@deepcircuits/parts-kit/templates`) for parts of your own.
- The Blue Pill, the ESP32-DevKitC V4 and the character LCDs checked against photographs and data sheets: the Blue Pill's rows and parts as the real board has them, the DevKitC V4 at its real length with the module over the rows, the LCD's mount holes and header where the module has them.
- Every catalog part checked against photographs and data sheets for its pin order, which pins face each other, where its parts sit, its size, its holes and its pin-1 offset. Corrected:
  - Boards: the Mega, the ESP32-DevKitM-1 and DevKitC-1 boards (C3, C6, H2, S2, S3) at their true sizes, the Nucleo-64 and the Nucleo-32's width, and the Franzininho DIY at true size with its parts where the real board has them. The Nano RP2040 Connect at its true 17.78 × 43.18 mm from Arduino's drawing, with the radio module between the first pins, corner holes in line with the rows and the D13 LED (the `user-led` hook) beside the USB.
  - Displays: the 20×4 LCD's header and bezel (Raystar RC2004A); the 2.4 inch TFT as the red ILI9341 SPI module from its size drawing, and the capacitive-touch TFT as the 2.8 inch MSP2834 with SDA in J2's twelfth place; the TM1637 clock at 42 × 24 mm; the four-matrix FC-16 chain at true size; the 2.9 inch e-paper as Waveshare's 89.5 × 38 mm blue module, its pins at the connector's end with BUSY at the top; the 1.5 inch SH1107 at 34.3 × 45.5 mm with its pins GND, VCC, SCL, SDA from the left, as the module prints them.
  - Sensors: the LM393 comparator boards at 32 × 14 mm (the KY-037 at 34 × 15); the KY-013 and KY-022 at 15 × 18.5 mm; the GY-521 MPU6050 at 21 × 16 mm; both BMP180 boards redrawn from photographs, the five-pin module at 15 × 13 mm with its header down the left edge (VCC, GND, SCL, SDA, 3.3V) and the GY-68 at 10 × 12.5 mm; the KY-013's pins S, +, − from the left; the HC-SR501 PIR from the dome side with GND, OUT, VCC from the left and without the trimmers and jumper, which are on its back.
  - Inputs: the rotary encoder as the KY-040 (26.2 × 18.63 mm, CLK to GND down the right edge); the joystick as the KY-023 seen from above: the 34 × 26 mm board nearly covered by the mushroom cap (24 mm skirt, 18 mm thumb pad), the right-angle header's pins standing past the short edge with the board's own print (GND, +5V, VRx, VRy, SW) beside them.
  - Modules: the RC522 reader with SDA at the top of its header, as the board has it; the microSD module's pins in the module's order (CS, SCK, DI, DO, VCC, GND), with the catalog's CD pad below them; the logic analyzer at its true 54.7 × 27.4 mm, its pins on the 2 × 5 header as the label maps it instead of legs along one edge.
  - Breadboards: the mini's body at its true 46 × 34.5 mm, its holes unchanged.
  - Outputs: the DPDT relay's coil pins three pitches past the commons, as the data sheet's PCB layout has them.
- Every part then compared side by side with photographs of the real one seen from above. Redrawn:
  - The small boards sold with a right-angle header carry it (the LM393 boards, the KY-013, KY-022, KY-023 and KY-040, the MQ module, the DHT11 module and the HC-SR04): the black spacer at the board's edge and the pins standing past it, each pin's position at its tip. `labels` sets the print where a board prints other names than its pins (DO and AO on the flame board).
  - The KY-037's capsule lies on its side past the board's end, beside the tall 3296 trimmer; the KY-013's bead lies past the end on its long legs; the KY-022's receiver stands at the far end, its dome facing out.
  - The KY-040 as it is sold, without a knob: the metal body, the threaded bushing and the D shaft, which turns by detent.
  - The HC-SR04 has its own generator, `ultrasonicRanger`: the transducers' woven mesh, the crystal at the top, no chip on the front (the drivers are on the back), the header behind the board.
  - The DHT22 with its tab, hole and square vents; the DHT11 module as the black carrier with GND, DATA, VCC on its header; the GY-68's pins SDA, SCL, GND, VCC from the left as its front shows them, unnamed, since the names are printed on the back.
  - The keypad's number keys blue and its letter and symbol keys red, the DIP switch red and the KS2E relay amber, with the new tokens `plastic-red` and `plastic-amber`.
- State options with the same names on every part (`on`, `indicators`, `levels`, `colors`, `value`, `pressed`, `position`, `contact`, `angle`, `energised`, `live` and others), and `data-hook` attributes on the moving parts for changing state in place. Hooks are attributes, not ids, so two parts on one page never clash; the gradient ids are `pk-` ids whose content is the same wherever one repeats.
- Every catalog part's pin names follow its data sheet or silk print, and a name that repeats is bare once and `.2`, `.3` after.
- The DS18B20 has its own generator, `ds18b20Sensor`, with the data sheet's pin names GND, DQ, VDD.
- `ds3231Module`, the DS3231 clock module in the ZS-042 layout (`precision-real-time-clock`): the six main pins (32K, SQW, SCL, SDA, VCC, GND) on the right-angle header past the right edge, the pass-through pads drawn on the left but not pins, the DS3231 and the 24C32 EEPROM, the resistor pack and a power LED (`indicators.power`). The `real-time-clock` row no longer carries the DS3231 tag.
- `bme280Module`, `vl53l0xModule` and `max30102Module`, three I²C sensor breakouts in the sensor family: the four-pin GY-BME280 (`environment-sensor`, VCC GND SCL SDA; `chip: 'BMP280'` prints the pressure-only chip), the GY-530 time-of-flight board (`time-of-flight-sensor`, VCC GND SCL SDA GPIO1 XSHUT) and the MAX30102 pulse oximeter (`pulse-oximeter`, VCC GND SCL SDA INT).
- `transistor`, a transistor standing in its package in the chip family: TO-92 (`transistor-to-92`, PN2222A by default) with the TO-92 body the DS18B20 uses, or TO-220 (`transistor-to-220`, IRLZ44N by default) with its tab, hole and shouldered legs. Both draw in one 4 × 8 pitch box with the legs at the same three places, so a host can change the package without moving a pin; `label` prints the part number, `pins` names the legs from the left, and `live.heat` warms the body.
- `batteryHolder`, a battery holder from above with its red and black leads (`battery-holder`): 2, 4 or 6 AA cells, two 18650 cells or a CR2032 coin cell (`cells`), the leads ending at the same two pins whatever the holder. `transistor` also draws the L7805CV regulator in TO-220 (`voltage-regulator-to-220`, legs IN, GND, OUT).
- `ams1117Module`, the AMS1117-3.3 regulator module (`regulator-module-3-3-v`: VIN, GND, VOUT), and `mb102Module`, the MB102 breadboard power module (`breadboard-power-module`): its rail pins sit on a breadboard's rails, its output header over the centre channel, and `topRail`, `bottomRail` and `power` place its jumpers and switch.
- The comparator boards take four more elements: `ir-pair` (the FC-51's infrared LED and photodiode), `tcrt5000` (the line tracker's reflective sensor), and `fork-probe` and `rain-plate`, the soil and rain probes drawn beside the board with their two jumper wires to its + and - pins. They make `soilMoistureSensor` (`soil-moisture-sensor`), `rainSensor` (`rain-sensor`), `obstacleSensor` (`ir-obstacle-sensor`: OUT, GND, VCC) and `lineTracker` (`line-tracking-sensor`).
- `waterLevelSensor` (`water-level-sensor`: S, +, -), `capacitiveSoilSensor` (`capacitive-soil-moisture-sensor`: GND, VCC, AOUT), `voltageSensorModule` (`voltage-divider-sensor`: the VCC and GND terminal, the S, +, - header) and `acs712Module` (`acs712-current-sensor`: the IP+ and IP- terminal, the VCC, OUT, GND header; `range` prints the 5 A, 20 A or 30 A grade on the chip). `lm35Sensor` and `tmp36Sensor` draw the LM35 and TMP36 in TO-92 (+VS, VOUT, GND). `gasSensor` takes `label` for the MQ-3, MQ-7 and MQ-135 prints.
- `multiRelayModule`, the 2-, 4- and 8-channel relay modules (`relay-module-2-channel`, `relay-module-4-channel`, `relay-module-8-channel`): a relay, screw terminal (NO, COM, NC), optocoupler and status LED a channel, the input header (GND, IN1 … INn, VCC) and the JD-VCC jumper block; `jumper` draws the cap, `status` lights the channel LEDs. `buzzer` takes `sealed` for the active buzzer (`active-buzzer`), its sound hole under its white seal.
- The comparator boards take `hall` (the 49E), `sw420` (the vibration switch) and `ntc` (the KY-028's thermistor on the KY-037 board), and the KY boards take `hall` (the KY-003's A3144 and its LED), `slot` (the KY-010's opto-interrupter), `spring` (the KY-031's spring switch) and `touch` (the TTP223 module's pad, chip and LED). They make `linearHallSensor` (`linear-hall-sensor`: VCC, GND, DO, AO), `vibrationSensor` (`vibration-sensor`: VCC, GND, DO), `digitalTemperatureSensor` (`digital-temperature-sensor`: AO, GND, VCC, DO, printed A0, G, +, D0), `hallSensor` (`hall-sensor`), `photoInterrupter` (`photo-interrupter`), `knockSensor` (`knock-sensor`) and `touchSensor` (`touch-sensor`), each SIG, VCC, GND. `reedSwitch` (`reed-switch`: 1, 2) draws a glass reed switch, its reeds touching while `closed`.
- `dcMotor` draws a brushed DC motor: the 130-size can end on (`dc-motor`) or the yellow TT gear motor lying flat (`dc-gear-motor`, `variant: 'tt-gear'`), its fan or output shaft turned by `angle` (M+, M-). `waterPump` (`water-pump`: M+, M-) draws the mini submersible pump, the water leaving its outlet while `running`, and `solenoid` (`solenoid`: 1, 2) the open-frame push-pull solenoid, its plunger drawn in by `position` and its coil rating printed from `volts`.
- `muxBreakout`, the CD74HC4067 16-channel analog multiplexer breakout (`analog-multiplexer-16-channel`): the channel pins C0 … C15 along the top edge and the SIG, S3, S2, S1, S0, EN, VCC, GND header six pitches below them, so the board straddles a breadboard's centre channel, with the chip in SOIC-24 between the rows.
- `l298nModule`, the L298N dual H-bridge motor driver module (`l298n-motor-driver`: ENA, IN1 … IN4, ENB, 12V, GND, 5V, OUT1 … OUT4): the heatsink and the L298N, the flyback diodes, the 78M05, the motor and power terminals and the logic header; `enableJumpers` draws the ENA and ENB caps and `regulatorJumper` the 5V-EN cap.
- `gearedStepper`, the 28BYJ-48 geared unipolar stepper (`geared-stepper`: ORANGE, YELLOW, PINK, BLUE, RED, the leads in the plug's order BLUE, PINK, YELLOW, ORANGE, RED), its output shaft turned by `angle`; and `uln2003Board`, the ULN2003 stepper driver board (`stepper-driver-board`: IN1 … IN4, VCC, GND, A … D, COM) with its motor connector, channel LEDs lit by `status`, input header, supply pins and ON/OFF jumper.
- `functionGenerator`, the function generator symbol (`function-generator`: OUT, GND): a box with the wave it makes, `wave` sine (the default), triangle or square, captioned FG.
- `multimeter`, a pocket digital multimeter (`multimeter`: mA, COM, V), drawn at about half size: the amber holster, the LCD showing `reading` and its `unit`, the rotary switch turned by `mode` (voltage or current) and the three jacks, mA marked 400mA MAX and V 600V MAX.
- The multimeter's leads are plugged in: black in COM, red in `redJack` (V by default, or mA), each plug seen end on with its grip ring; every jack and plug carries a hook (`jack-V`, `plug-red`).
- `lightBulb`, a miniature incandescent bulb, the kind a flashlight takes (`light-bulb`: 1, 2): a 10 mm clear glass globe with the stem, support wires and coiled filament inside, a threaded metal base, its insulator and two leads two pitches apart. Lit by `on` at a `brightness`, the filament runs from a dull red to a white-yellow, the glass fills with warm light and a halo widens round the globe, all inside the drawing's box.
- Lights that dim (the 5 mm LED, the RGB LED, the addressable pixels and strips, the bar graph, the seven-segment digits, the boards' ON and user LEDs and the modules' indicators) are drawn at every level on a scale that follows the eye: a barely lit lens stays dark with only its die glowing, the glow and its halo grow with each step, and from about two thirds up the middle turns white and a bloom of the colour spreads past the part. The halos and blooms are gradients, never filters, and never take the pointer.
- `stepper` and `gearedStepper` take `pointer` to draw a visible shaft pointer needle, and `dcMotor` takes `blur` (0 to 1) to blend in spin motion blur while running fast.

### API

- `CATALOG`, the catalog: every part's id, name, family, generator, preset, the options it takes as data (type, range, choices, default, whether it is state) and the names people search for it by. `FAMILIES` and their titles (`FAMILY_TITLES`), `findPart`, `searchParts`, `checkOptions`, `optionApplies` and `exampleValue` beside it.
- `drawPart(id, options)`, which draws any catalog part and throws for an unknown id or option, naming the nearest; `partPins(id, options)`, a part's pins without its SVG; `loadPart(id)`, which loads only the part's family.
- TypeScript types generated from the options: `PartId`, `PartOptions<Id>`, `PartCall`, and a `drawPart` that rejects a misspelt id or option.
- `rotateArtwork`, `flipArtwork`, `scopeIds` and `toDataUrl`, which turn, mirror, scope or encode a drawing.
- `patchSvg`, `syncSvg` and `findHook` from `@deepcircuits/parts-kit/dom`, which change a drawn part in place in a page.
- Entry points for the catalog, the templates, the primitives, the checks, the preview mount, the page helpers and each family, so a bundle keeps only what it imports.
- Catalog sensor and module boards take `finish` (their board colour); catalog chips take `package` (`dip`, `soic` or `tssop`).
- `setTokenMode('values' | 'vars' | 'live', { prefix })`, design tokens with light and dark values, and `tokens.css`. `'values'` is the default, so a page's own custom properties never recolour a part.
- `tokensCss(tokens, options)` from `@deepcircuits/parts-kit/tokens-css`, which runs in a browser, and the `parts-kit-tokens` command, which writes a tokens stylesheet with your prefix and theme selectors.
- `espDevKitTemplate({ layout: 'devkitc' })`, the ESP32-DevKitC V4's own layout.
- `espDevKitTemplate({ layout: 'devkit-1' })`, the DevKitM-1 and DevKitC-1 layout.
- `moduleTemplate({ width, height })`, a breakout's board at its true size in millimetres.
- `chipTemplate({ labels })` prints other text than the pin names, one per pin (a CD4511's segment outputs `SEG_A` ... printed `a` ... `g`).
- `bmp180Board({ variant })` takes `'five-pin'` (the default) or `'gy68'`.
- `tftModule({ pins })` takes `null` for a header place with no pin, drawn as a bare pad.
- `nanoConnectTemplate({ indicators: { rgb } })` lights the Connect's RGB LED (the `rgb-led` hook).
- `check(artwork)` and `pinsOnPitch(pins)` from `@deepcircuits/parts-kit/check`, the kit's own overlap and pitch checks.
- `shine(level)`, the light the dimming parts are drawn with: for a level from 0 to 1 it gives the opacities and sizes of the lens, its dark shade, the coloured core, the white-hot middle, the bloom and the halo, so a part of your own dims as the kit's do.
- `bundle.js`, the same kit as one classic script that defines `window.PartsKit` and, in a page, `<parts-kit-part>`.
- `<parts-kit-part>` from `@deepcircuits/parts-kit/element`: a catalog part as an HTML element (`<parts-kit-part type="led-5-mm" color="green" on>`). Its attributes are the part's options, it redraws in place when one changes, `scale` sizes it, `options` takes lists and objects from code, and an error shows where the part would be. `definePartElement` and `optionsFromAttributes` beside it.
- The element's input parts work by pointer and keyboard: a pushbutton presses while it is held, the potentiometers turn and slide as they are dragged, the slide switch and the DIP switch's levers flip when clicked, the encoder turns a detent at a time and presses, the joystick moves and springs back, the keypad's and the remote's keys press and the dialer dials. What a person changes is written to the element's attributes, and the element fires `input`, `change`, `press`, `release`, `turn` and `dial`. It takes focus, tells assistive technology its role and state, and `static` turns the controls off.
- The rotary dialer's `angle` runs to 324°, where the 0's hole meets the finger stop.
- `@deepcircuits/parts-kit/controls`: the geometry the element's input parts are operated by, for a host that handles the pointer itself. `knobPosition` turns a point round the potentiometer's knob into its position, `detentsTurned` counts the encoder's detents a drag has passed, and `dialGeometry`, `dialDigitAt` and `dialTravel` find the dialer's finger hole under a point and how far the wheel winds from it.
- `testLead`, `leadCable` and `probeTip` in `/primitives` draw a test lead from its plug to its probe tip at any two points, touching or at rest, with the cable as path data; `multimeterLeadRests` and `multimeterLeadVia` give the meter's rest places and the cable's route around it.
- `hookRect`, `lcdLattice` and `matrixLayout` read overlay rectangles and LED/dot lattices from drawn displays, LCDs, MAX7219 matrices and the RFID reader without parsing SVG markup by hand.
- `withTokenMode(mode, options?, fn)` switches the token mode for a single call and restores the previous mode afterwards.
- `patchSvg`, `syncSvg` and `findHook` in `/dom` take optional `{ hookAttribute }` for hosts that copy `data-hook` onto another attribute.
- `@deepcircuits/parts-kit/controls` also exports `slidePosition`, `sliderKeyStep`, `JOYSTICK_FULL_DRAG`, `joystickPosition`, `joystickGeometry`, `KEYPAD_KEYS`, `keypadKeyOf`, `keypadHookOf`, `dipLeverIndex` and `remoteKeyForKeyboard`.

### Project

- The gallery (`index.html`), the brand book, a card for every generator, and the checks that run on every build (`npm test`).
- `images/`: every catalog part as SVG files, at rest, in its states, with its examples and in each colour it comes in, with `manifest.json` (sizes, pins, hooks and the options of each picture) and a README that shows them all.
- The README's three ways to use the kit (pictures, the element, `drawPart`) and recipes for each: a part in a document, a state shown by swapping pictures and a part's pins read from the manifest; an LED lit by a button, an LED dimmed by a knob, a keypad that types, a servo sweep and a clock on an LCD; a wire between two parts' pins and parts saved as files.
