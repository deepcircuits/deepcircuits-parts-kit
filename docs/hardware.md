# Hardware references and drawing measurements

This audit covers the 183 stock catalog drawings at their default settings. All sizes are in millimeters. A measurement is the tagged PCB or body in the drawing, including the border on inset boards. It can exclude mounting ears, leads, antennas, knobs and cables. The SVG frame includes clearance. Do not use these drawings as fabrication footprints.

- **Design** (85) links to a board design, product data sheet or package drawing for the hardware represented. The notes identify the features compared. Some leads bend to the grid, and some connectors have fewer active contacts.
- **Example** (74) links to one comparable commercial part. Clone dimensions, case details and connector order can differ. The pocket meter, for example, uses a reference case size with its own jack layout.
- **Function** (5) documents a connection or operating principle. The carrier or enclosure is an illustration. Its measured size is a regression target only.
- **Virtual** (19) covers the pixel readout and circuit symbols. Only their terminals, orientation and labels have meaning at this scale.

One breadboard pitch equals 9.6 SVG units or 2.54 mm. The [contact table](../checks/contacts.txt) records the frame in SVG units and each named wire endpoint in API order as `name@x,y`. Positions refer to the unrotated drawing. An index can differ from visual order. For example, the touch sensor keeps the signal first in the API and in the middle on the PCB. Breadboards expose their sockets through the hole pattern.

Run `npm test` to check catalog coverage, frame and contact coordinates, socket geometry, polarity and the specific engineering targets in [dimensions.mjs](../checks/dimensions.mjs). Run `node checks/gallery.mjs` after the build with Chromium installed to measure every physical drawing. The tests guard against drift. They cannot establish that a different supplier ships the same board.

## Reading the drawings

Narrow DIP packages use 7.62 between rows and 2.54 between pins. The wide SRAM uses 15.24 between rows. Pin numbers increase counterclockwise from the dot in top view. Package bodies are representative within each family. The chip links document the pin functions. The optional SOIC and TSSOP views put the native leads on a carrier for breadboard use.

The AA tray options use [Keystone two- and four-cell](<https://beta.keyelco.com/userAssets/file/M65p28-29.pdf#page=1>) outlines of 32.9 × 59.5 and 63 × 58. The [DFRobot six-cell](<https://www.dfrobot.com/product-500.html/>) tray is 93 × 57. Add 3.81 for the visible leads. NiMH changes the cells and the voltage, keeping the tray. The [two-cell 18650 example](<https://digipurk.ee/en/product/battery-holder-2-x18650>) measures 41 × 76.12. The CR2025 and CR2032 options use a [20 mm coin cell](<https://www.mouser.com/pdfdocs/74dfd24f2d22aeb1e9b188a8ca6cd6ff638307d2.pdf#page=9>) with a representative holder.

The [saved frame options](api.md) retain earlier coordinates. The table covers new placements.

## Boards

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `uno-class-board` | [Design](<https://store.arduino.cc/collections/audio-sound/products/arduino-uno-rev3>) | board | 68.58 × 53.34 | Uno R3, 68.6 × 53.4. The D7–D8 gap is rounded to two pitches. A4/A5 have SDA/SCL duplicates. |
| `nano-class-board` | [Design](<https://store.arduino.cc/products/arduino-nano>) | board | 18.29 × 45 | Classic Nano, 18 × 45. Two 15-way rows and a separate six-pad ICSP block. USB overhang excluded. |
| `mega-class-board` | [Design](<https://store.arduino.cc/products/arduino-mega-2560-rev3>) | board | 101.6 × 53.34 | Mega 2560 R3, 101.52 × 53.3. D22–D53 form the end block. The offset shield header snaps to the grid. |
| `rp2040-nano-class-board` | [Design](<https://docs.arduino.cc/resources/datasheets/ABX00053-datasheet.pdf#page=16>) | board | 17.78 × 43.18 | Nano RP2040 Connect ABX00053, 17.78 × 43.18 PCB. Two 15-way rows. USB adds to length. |
| `pico-class-board` | [Design](<https://pip-assets.raspberrypi.com/categories/610-raspberry-pi-pico/documents/RP-008308-DS-1-pico-product-brief.pdf#page=4>) | board | 21 × 50.8 | Pico, 21 × 51. Header rows 17.78 apart, end span 48.26. Mounting centers 11.4 apart. Three centered SWD pads are decorative on the stock part. |
| `esp32-dev-board-30-pin` | [Example](<https://www.theengineeringprojects.com/uc-board/esp32-devkit-v1/reference-tables>) | board | 28.45 × 54.61 | DOIT 30-pin family. EN/VP/VN start the left row. Rows 25.4 apart. Clones differ in length, antenna and USB projection. |
| `esp32-dev-board-38-pin` | [Design](<https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html>) | board | 27.94 × 48.26 | DevKitC V4, 27.94 × 48.26 excluding antenna. J2/J3 rows 25.4 apart. Flash pins retained. [Drawing](https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_dimensions.pdf). |
| `esp32-c3-dev-board` | [Design](<https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html>) | board | 25.4 × 38.91 | C3 DevKitM-1, 25.4 × 38.9. MINI module, dual 15-way headers. Check EN and boot pins by name. |
| `esp32-c5-dev-board` | [Design](<https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c5/esp32-c5-devkitc-1/user_guide.html>) | board | 25.4 × 53.6 | C5 DevKitC-1 v1.2, 25.4 × 53.6. IO15 depends on strap selection. TX/RX on 11/12. |
| `esp32-c6-dev-board` | [Design](<https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c6/esp32-c6-devkitc-1/user_guide.html>) | board | 25.4 × 51.8 | C6 DevKitC-1 v1.2, 25.4 × 51.8. Two unconnected positions have no simulated terminal. |
| `esp32-h2-dev-board` | [Design](<https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32h2/esp32-h2-devkitm-1/user_guide.html>) | board | 25.4 × 48.26 | H2 DevKitM-1, 25.4 × 48.26. GPIO13/14 depend on board straps. Two 15-way rows. |
| `esp32-s2-dev-board` | [Design](<https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s2/esp32-s2-devkitm-1/user_guide.html>) | board | 25.4 × 54 | S2 DevKitM-1, 25.4 × 54. Both 21-way rows exposed, including GPIO46 and reset. |
| `esp32-s3-dev-board` | [Design](<https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html>) | board | 25.4 × 62.74 | S3 DevKitC-1 v1.1, 25.4 × 62.7. Both 22-way rows. TX/RX on 43/44. |
| `stm32-board-32-pin` | [Design](<https://www.st.com/content/ccc/resource/technical/document/user_manual/e3/0e/88/05/e8/74/43/a0/DM00231744.pdf/files/DM00231744.pdf/jcr%3Acontent/translations/en.DM00231744.pdf#page=14>) | board | 18.5 × 50.8 | Nucleo-32 MB1180. Nano headers, 15 contacts per side. VCP_TX and VCP_RX are virtual additions. |
| `stm32-board-64-pin` | [Design](<https://www.st.com/resource/en/user_manual/um2953-stm32-nucleo64-board-mb1717-stmicroelectronics.pdf#page=3>) | board | 70 × 82.5 | Nucleo-C031C6 MB1717, 70 × 82.5. Arduino and Morpho connectors, including repeated PD2 and PB12. |
| `stm32-blue-pill` | [Example](<https://stm32-base.org/boards/STM32F103C8T6-Blue-Pill>) | board | 53.34 × 22.86 | F103 Blue Pill, 53 × 23. Two 20-way rows 15.24 apart. End programming pads excluded from the simulated rows. |
| `franzininho-diy` | [Design](<https://github.com/Franzininho/franzininho-diy-board>) | board | 51.18 × 30.03 | Franzininho DIY board file, 51.07 × 30.03 before USB tongue. PB0–5 and repeated power pads. Grid-rounded edges. |

## Displays and matrices

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `character-lcd-16x2` | [Design](<https://www.winstar.com.tw/uploads/files/cce99cb4f21c2bd9362dfadcc10c188a.pdf#page=2>) | board | 80 × 36 | WH1602B, 80 × 36. Header 1–16 from VSS to backlight K. A is positive. |
| `character-lcd-20x4` | [Design](<https://www.winstar.com.tw/uploads/files/6e5109c5ba979085d164c6b48a5bb66d.pdf#page=2>) | board | 98 × 60 | WH2004A, 98 × 60. Header 1–16 from VSS to backlight K. A is positive. |
| `oled-0-96in-i2c` | [Example](<https://www.lcdwiki.com/0.96inch_OLED_Module_SKU%3AMC096GX>) | board | 26.92 × 26.92 | MC096GX comparison, 27.3 × 27.8. Four-wire GND-first variant. Check VCC order on clones. |
| `oled-0-96in-spi` | [Function](<https://datasheet.octopart.com/326-Adafruit-Industries-datasheet-62119053.pdf#page=1>) | board | 26.92 × 27.94 | Original 326-style SPI breakout. Eight signals including 3V3 and VIN. Revision and carrier outline vary. |
| `oled-1-5in` | [Example](<https://manuals.plus/m/97f242bfd83245c124e572ac7a41fa802eba0136fef4c563aaa918939cca7186>) | board | 34.3 × 45.5 | MC01506 SH1107, 34.3 × 45.5. GND, VCC, SCL, SDA along one edge. |
| `tft-display-2-4in` | [Design](<https://www.lcdwiki.com/res/MSP2402/MSP2401_Size_QD.pdf#page=1>) | board | 42.72 × 77.18 | MSP2401, 42.72 × 77.18. Window 36.72 × 48.96. Nine display contacts, unused header positions left bare. |
| `tft-display-2-8in-touch` | [Design](<https://www.lcdwiki.com/res/MSP2833_MSP2834/2.8inch_SPI_Module_MSP2834_Size.pdf#page=1>) | board | 50 × 86 | MSP2834, 50 × 86. Window 43.2 × 57.6. Touch SCL/SDA occupy slots 10/12. Reset, interrupt and SD select omitted. |
| `graphic-lcd-84x48` | [Example](<https://roboticsdna.in/product/nokia-5110-display-red-lcd/>) | board | 45.72 × 45.72 | Nokia 5110 breakout, nominal 45 square. Eight contacts, backlight separate from VCC. Border rounded to grid. |
| `e-paper-display-2-9in` | [Design](<https://www.waveshare.com/2.9inch-e-Paper-Module.htm>) | board | 89.5 × 38 | Waveshare 2.9-inch module, 89.5 × 38. Eight-way BUSY to VCC header. Excludes cable. |
| `seven-segment-display-1-digit` | [Design](<https://www.kingbrightusa.com/webimages/2013/catalog/2014-2015%20Kingbright%20Catalog.pdf#page=36>) | body | 12.49 × 19.05 | SC56-11EWA, 12.7 × 19.05. Two common pins, DP at lower right. Side inset accounts for the edge. |
| `seven-segment-display-4-digits` | [Example](<https://www.kingbrightusa.com/images/catalog/spec/CC56-12EWA.pdf#page=1>) | body | 50.59 × 19 | CC56-12EWA, 50.3 × 19. Kit adds CLN and COM to the 12 display contacts for the optional colon. |
| `clock-display` | [Example](<https://olerast.com/en/tools/pinout/tm1637-4digit>) | board | 42 × 24 | TM1637 clock, 42 × 24. CLK, DIO, VCC, GND. Header side varies by supplier. |
| `led-matrix-8x8` | [Example](<https://chiptronicx.com/product/max7219-8x8-led-dot-matrix-module/>) | board | 32 × 50 | MAX7219 single PCB, 32 × 50. Opposite DIN/DOUT headers share CS, CLK and power. |
| `led-matrix-chain-of-4` | [Example](<https://www.tekparts.in/product/max7219-dot-matrix-4-in-1-display-module/>) | board | 128 × 32 | FC-16 four-tile chain, 128 × 32. One data input and one output across four tiles. |
| `rgb-led-matrix-8x8` | [Design](<https://www.adafruit.com/product/1487>) | board | 71.12 × 71.12 | Adafruit NeoMatrix, 71.1 square. Separate DIN/DOUT, duplicate supply pads collapsed. |
| `led-ring-16-leds` | [Example](<https://learn.adafruit.com/adafruit-neopixel-uberguide/neopixel-rings>) | board | 44.5 × 44.5 | 16-pixel NeoPixel ring, 44.5 outside diameter. Kit groups power and data on a grid tab. |

## Sensors

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `ultrasonic-ranger` | [Example](<https://robu-prod-media.s3.ap-south-1.amazonaws.com/uploads/2014/08/edited_HC-SR04-User-Manual-1.pdf#page=5>) | board | 45 × 20 | HC-SR04, 45 × 20. Twin transducers above VCC, TRIG, ECHO, GND. |
| `temperature-and-humidity-sensor` | [Design](<https://images-na.ssl-images-amazon.com/images/I/D1Z25gUvJSS.pdf#page=4>) | housing | 15.1 × 25.1 | AM2302, 15.1 × 25.1. Supply, data, NC, ground. Leads spread to breadboard pitch. |
| `temperature-and-humidity-module` | [Example](<https://www.handsontec.com/dataspecs/sensor/DHT11%20Humidity%20Temp%20Sensor.pdf#page=2>) | board | 14 × 28 | DHT11 carrier, 14 × 28. Three-pin GND, DATA, VCC variant. Check other carriers before wiring. |
| `pressure-sensor-4-pin` | [Example](<https://electropeak.com/bosch-bmp180-pressure-barometric-sensor-module>) | board | 10 × 12.5 | GY-68, 10 × 13 nominal. Four-pin SDA-first version. Header projects past board. |
| `pressure-sensor-5-pin` | [Example](<https://projects-raspberry.com/bmp180-i2c-digital-barometric-pressure-sensor/>) | board | 15 × 13 | BMP180, 15 × 13. Separate regulated 3.3 V contact at the end opposite VCC. |
| `photoresistor` | [Example](<https://file2.dzsc.com/product/21/12/25/1069061_145730509.pdf#page=1>) | body | 5.29 × 5.29 | GL5528 photosensitive disc, 5.1 ± 0.2 diameter. Two interchangeable leads on the grid. |
| `thermistor` | [Example](<https://www.digikey.com/en/products/detail/tdk/B57164K0103J052/3500225>) | body | 5.29 × 5.29 | 10 kΩ disc NTC comparison, 5.5 diameter. Interchangeable leads. Kit abstracts coating and lead bends. |
| `light-sensor` | [Example](<https://circuitdukaan.com/products/ldr-light-sensor-module-lm393/>) | board | 14 × 32 | LM393 photocell board, 14 × 32. DO and AO are separate, after supply and ground. |
| `flame-sensor` | [Example](<https://findmychips.com/part/flame-sensor-module-arduino-fire-detector-016430>) | board | 14 × 32 | LM393 flame board, 14 × 32. Detector at opposite end to VCC, GND, DOUT, AOUT. |
| `sound-sensor` | [Example](<https://support.envistiamall.com/kb/ky-037-microphone-audio-sound-detection-sensor-module/>) | board | 15 × 34 | KY-037, 15 × 34. Microphone opposite AOUT, GND, VCC, DOUT. |
| `tilt-switch` | [Example](<https://einstronic.com/product/sw-520d-tilt-switch-sensor-module/>) | board | 14 × 32 | SW-520D module, 14 × 32. Three-way ground-first header. |
| `gas-sensor` | [Example](<https://docs.sunfounder.com/projects/umsk/en/latest/01_components_basic/04-component_gas.html>) | board | 20 × 32 | MQ-2 carrier, 20 × 32. 18 diameter base. VCC, GND, DOUT, AOUT at header edge. |
| `ir-receiver` | [Example](<https://robotpishop.com/products/ky-022-ir-infrared-sensor-receiver-module>) | board | 15 × 18.5 | KY-022. Carrier shared with other three-pin modules. Receiver leads differ from the board header GND, VCC, DAT. 15 × 18.5. [Contact reference](<https://www.sensorkit.joy-it.net/en/sensors/ky-022>). |
| `ntc-thermistor` | [Example](<https://makerselectronics.com/product/ky-013-ntc-thermistor-temperature-se/>) | board | 15 × 18.5 | KY-013. Divider output, supply, ground. Three-pin carrier size is representative. 15 × 18.5. [Contact reference](<https://www.sensorkit.joy-it.net/en/sensors/ky-013>). |
| `pir-motion-sensor` | [Example](<https://docs.sunfounder.com/projects/umsk/en/latest/01_components_basic/12-component_pir_motion.html>) | board | 31.75 × 25.4 | HC-SR501, approx. 32 × 24. GND, OUT, VCC. Grid-rounded end margins and dome. |
| `accelerometer-and-gyro` | [Example](<https://www.ece.ucf.edu/seniordesign/su2024fa2024/g08/HelmetIQ_Group8_SD1_Final.pdf#page=38>) | board | 21 × 16 | GY-521, 21.2 × 16.4. Eight pins including auxiliary bus, AD0 and interrupt. Rounded board edges. |
| `pulse-sensor` | [Design](<https://pulsesensor.com/pages/open-hardware>) | board | 16 × 16 | Pulse Sensor, 16 diameter. GND, positive and analog output represented as lead ends. |
| `ds18b20-temperature-sensor` | [Design](<https://www.analog.com/media/en/technical-documentation/data-sheets/ds18b20.pdf.#page=1>) | body | 4.7 × 4.6 | DS18B20 TO-92. Flat face GND, DQ, VDD. Leads spread from 1.27 to 2.54. |
| `environment-sensor` | [Example](<https://www.open-electronics.org/product/bme280-pressure-humidity-and-temperature-sensor/>) | board | 13 × 11 | BME280 I²C board, 13.3 × 10.6. Four contacts, power pair then clock/data. Rounded edges. |
| `time-of-flight-sensor` | [Example](<https://makerhub.my/shop/sensor/vl53l0x-time-of-flight-distance-sensor-module-i2c-range-finder-laser-ranging-module-2m-detection/>) | board | 25 × 10.7 | Six-pin GY-530. Power pair, SCL, SDA, GPIO1, XSHUT. Optical apertures face up. Other carriers reverse clock and data. |
| `pulse-oximeter` | [Example](<https://www.nowraelectronics.com.au/product_details/XC3740>) | board | 20 × 15 | XC3740 comparison, 20 × 15. Five-contact abstraction with interrupt. Bare MAX30102 pads differ from breakout contacts. [IC](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX30102.pdf). |
| `lm35-temperature-sensor` | [Design](<https://www.ti.com/lit/ds/symlink/lm35.pdf#page=3>) | body | 4.7 × 4.6 | LM35 TO-92. Flat face +VS, VOUT, GND. Leads spread to 2.54. |
| `tmp36-temperature-sensor` | [Design](<https://www.analog.com/media/en/technical-documentation/data-sheets/TMP35_36_37.pdf#page=1>) | body | 4.7 × 4.6 | TMP36 TO-92. Flat face +VS, VOUT, GND. Leads spread to 2.54. |
| `soil-moisture-sensor` | [Example](<https://botrix.tech/products/components/soil-moisture-sensor-module-yl-69-fc-28>) | board | 19 × 59 | FC-28 pair. Approx. 20 × 60 fork only. Companion comparator carries VCC, GND, DO and AO. |
| `capacitive-soil-moisture-sensor` | [Design](<https://wiki.dfrobot.com/sen0193>) | board | 22.79 × 97.79 | SEN0193, nominal 23 × 98. Probe extends away from GND, VCC and analog output. Connector mapped to grid. |
| `water-level-sensor` | [Design](<https://cdn-shop.adafruit.com/product-files/4965/Datasheet.pdf#page=1>) | board | 20 × 62 | Resistive water board, 20 × 62. Signal, positive and negative at the dry end. |
| `rain-sensor` | [Example](<https://www.botrix.tech/products/components/rain-detection-sensor-module-yl-83-fc-37>) | board | 40 × 54 | YL-83, 40 × 54 sensing plate. Power and two outputs on separate comparator. |
| `ir-obstacle-sensor` | [Example](<https://p5030.phpnet.org/portail_sii/books/bts_si_materiels/02_acquerir_Capteur_Capteur%20de%20proximit%C3%A9%20FC51/Capteur%20de%20proximit%C3%A9%20FC51.pdf#page=3>) | board | 14 × 32 | FC-51, 14 wide. Twin optics face away from OUT, GND, VCC. Board lengths vary. |
| `line-tracking-sensor` | [Example](<https://olerast.com/en/tools/pinout/tcrt5000-module>) | board | 14 × 32 | Four-pin TCRT5000 breakout, 14 × 32. VCC, GND, DO and AO at opposite end to optical pair. |
| `voltage-divider-sensor` | [Example](<https://synacorp.my/v3/en/sensors/2038-voltage-sensor-module-up-to-25v.html>) | board | 27.94 × 14.22 | 25 V divider carrier, 28 × 14. Screw pair and three header positions. The header + is unused. |
| `acs712-current-sensor` | [Example](<https://www.ravidantech.com/wp-content/uploads/2024/11/current-sensor-module-acs712-20a.pdf#page=1>) | board | 30.48 × 14.22 | ACS712 module, 31 × 13 example. IP+ to IP− screw path separate from VCC, OUT, GND. Clones vary. |
| `hall-sensor` | [Example](<https://docs.keyestudio.com/projects/KT0193F/en/latest/docs/12.html>) | board | 15 × 18.5 | KY-003 switch. Signal, supply, ground. Carrier outline shared with KY-013. 15 × 18.5. [Contact reference](<https://sensorkit.joy-it.net/en/sensors/ky-003>). |
| `linear-hall-sensor` | [Example](<https://www.robotics.org.za/KY-024>) | board | 14 × 32 | KY-024. Hall sensor and trimmer at opposite end from VCC, GND, DO, AO. Generic comparator PCB. The 15 × 36 example uses a larger carrier than the 14 × 32 LM393 layout here. [Contact reference](<https://sensorkit.joy-it.net/en/sensors/ky-024>). |
| `touch-sensor` | [Example](<https://www.electronicoscaldas.com/datasheet/TTP223B-SMOD-RED.pdf#page=2>) | board | 11 × 14.7 | Red TTP223B, 11 × 14.7. Component side facing up, header below, GND, I/O, VCC. Electrode on reverse. |
| `vibration-sensor` | [Example](<https://robu-prod-media.s3.ap-south-1.amazonaws.com/uploads/2016/03/Vibration-sensor-module-alarm-Motion-sensor-module-vibration-switch-SW-420.pdf#page=1>) | board | 14 × 32 | SW-420 comparator, 14 × 32. Spring sensor opposite VCC, GND, DO. |
| `reed-switch` | [Design](<https://www.littelfuse.com/assetdocs/sensing-products-selection-guide?assetguid=b0bc578a-36f1-481c-8fdd-af39ac3b567f#page=10>) | element | 14 × 2.5 | MDSR-7 comparison, 14 glass length. Interchangeable leads. Glass diameter illustrated. |
| `digital-temperature-sensor` | [Example](<https://ecelabs.njit.edu/fed101/resources/appendix_b.pdf#page=1>) | board | 15 × 34 | KY-028. AO, ground, positive, DO. Uses the long comparator board. The 15 × 36 example has a 2 mm longer board. [Contact reference](<https://sensorkit.joy-it.net/en/sensors/ky-028>). |
| `photo-interrupter` | [Example](<https://ebits.dk/en/products/photo-interrupt-modul>) | board | 15 × 18.5 | KY-010. Fork opposite signal, supply and ground. Generic three-pin board. 15 × 18.5. [Contact reference](<https://www.sensorkit.joy-it.net/en/sensors/ky-010>). |
| `knock-sensor` | [Example](<https://roboracter.in/products/tap-knock-sensor-module-ky-031>) | board | 15 × 18.5 | KY-031. Spring opposite signal, supply and ground. Generic three-pin board. 15 × 18.5. [Contact reference](<https://www.sensorkit.joy-it.net/en/sensors/ky-031>). |

## Controls

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `panel-pushbutton` | [Example](<https://www.switchelectronics.co.uk/products/black-on-off-momentary-round-push-button-switch-12mm-spst>) | body | 14.92 × 14.92 | SPST panel button. 12 mounting hole, approx. 15 bezel. Two interchangeable lugs. |
| `panel-potentiometer` | [Example](<https://eip.taiwanalpha.com/downloads?id=98&target=products#page=3>) | body | 14.71 × 14.71 | Alpha 16 mm family. View measures the knob. Center contact W is the wiper. Body and knob vary separately. |
| `toggle-switch` | [Example](<https://robu-prod-media.s3.ap-south-1.amazonaws.com/uploads/2024/05/MTS_Toggle_Switch_Series.pdf#page=6>) | body | 13.65 × 13.23 | MTS-102 SPDT. COM is the middle lug. Kit measures the projected toggle and bezel. 13.2 case width. Terminal spacing 4.7 rounded to 5.08. [Contact reference](<https://olerast.com/en/tools/pinout/toggle-switch-mts102>). |
| `pushbutton` | [Design](<https://omronfs.omron.com/en_US/ecb/products/pdf/en-b3f.pdf#page=6>) | body | 12 × 12 | Omron B3F 12 square. 12.5 × 5 contact rectangle snapped to 12.7 × 5.08. Paired terminals. |
| `pushbutton-6-mm` | [Design](<https://components.omron.com/us-en/datasheet_pdf/A070-E1.pdf#page=4>) | body | 6 × 6 | Omron B3F 6 square. 6.5 × 4.5 contact rectangle snapped to 7.62 × 5.08. Paired terminals. |
| `potentiometer` | [Design](<https://www.bourns.com/docs/product-datasheets/3386.pdf#page=2>) | body | 9.53 × 9.53 | Bourns 3386 square body, 9.53 per side. Center wiper. Legs shown in line. |
| `slide-potentiometer` | [Example](<https://www.electrokit.com/en/skjutpotentiometer-60mm-pa-kort>) | board | 91.44 × 20.32 | Slide module, 90.8 × 21.3 example. 60 travel. End terminals flank the wiper. Board edges snapped. |
| `slide-switch` | [Design](<https://akizukidenshi.com/goodsaffix/SS-12D00.pdf#page=1>) | body | 8.5 × 3.5 | SS12D07, 8.5 × 3.5. Middle common. 2.5 pitch snapped to 2.54. |
| `rotary-encoder` | [Example](<https://mkpochtoi.narod.ru/KY040_sxema_arduino32.pdf#page=2>) | board | 26.2 × 18.63 | KY-040, 26.2 × 18.63. Encoder CLK, DT, switch, positive, ground. |
| `joystick` | [Example](<https://wiki.hshl.de/wiki/index.php/Joystick_KY-023>) | board | 34 × 26 | KY-023, 34 × 26. Ground and supply followed by horizontal, vertical and switch. |
| `keypad-4x4` | [Design](<https://robu-prod-media.s3.ap-south-1.amazonaws.com/uploads/2017/04/27899-4x4-Matrix-Membrane-Keypad-v1.2-1.pdf.pdf#page=1>) | body | 69.34 × 76 | Parallax 27899, 69 × 76 face. Four rows then four columns. Flexible tail shortened. |
| `dip-switch-8-way` | [Design](<https://components.omron.com/us-en/system/files/2023-01/datasheet_pdf/A052-E1.pdf#page=2>) | body | 22.4 × 6.6 | Omron A6D eight poles, 22.4 × 6.6. Facing pairs at 2.54 pitch, rows 7.62 apart. |
| `ir-remote` | [Example](<https://manuals.plus/asin/B0C65CNCKT.pdf#page=4>) | body | 40.64 × 83.82 | HX1838 set, 40 × 86 remote example. Grid-rounded case. Handset has no wired contacts. |
| `rotary-dialer` | [Function](<https://mokxi.com/docs/parts/rotarydialer>) | body | 68.58 × 76.2 | Telephone dial. Pulse and off-normal switches share ground. Case dimensions illustrative. |

## Lights, sound and motion

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `led-5-mm` | [Design](<https://www.kingbrightusa.com/webimages/2021/catalog/Kingbright%202022-2023%20Catalog.pdf#page=28>) | body | 5 × 7.6 | WP7113 family, 5 lens diameter. A and K at 2.54. Flat and lead frame indicate K. |
| `rgb-led` | [Design](<https://www.kingbrightusa.com/images/catalog/SPEC/WP154A4SEJ3VBDZGW-CA.pdf#page=1>) | body | 5 × 7.6 | WP154A4 family, 5 lens diameter. Long common is second, between red and green. Fanned leads on grid. Polarity selectable. |
| `led-bar-graph` | [Design](<https://www.kingbrightusa.com/images/catalog/spec/DC10EGWA.pdf#page=1>) | body | 25.4 × 10.2 | DC10 family, 25.4 × 10.2. Ten paired segments. Color and polarity depend on part option. |
| `addressable-led` | [Design](<https://cdn.sparkfun.com/datasheets/BreakoutBoards/WS2812B.pdf#page=2>) | body | 5 × 5 | WS2812B, 5 square. VDD and DOUT on left, DIN and VSS on right. Land centers routed to grid. |
| `addressable-led-strip` | [Function](<https://learn.adafruit.com/adafruit-neopixel-uberguide/neopixel-strips>) | board | 73.66 × 10.16 | NeoPixel strip. Nominal 10 width. Kit uses a 7.62 pixel step. DIN to DOUT with paired supply rails. Length depends on count. |
| `piezo-buzzer` | [Design](<https://www.farnell.com/cad/1662182.pdf#page=1>) | body | 12 × 12 | Piezo sounder, 12 diameter. Marked positive. Nominal 7.6 spacing snapped to 7.62. |
| `active-buzzer` | [Example](<https://www.soberton.com/wp-content/uploads/2022/03/WST-1210T.pdf#page=1>) | body | 12 × 12 | WST-1210T example, 12 diameter. Positive marked. 7.6 lead pitch, integrated oscillator. |
| `servo` | [Design](<https://towerpro.com.tw/product/sg90-analog/>) | body | 32 × 12.2 | SG90, 23 × 12.2 case, approx. 32 over tabs. Ground, positive, PWM on flying lead. |
| `stepper-motor` | [Design](<https://www.pololu.com/product/2267/specs>) | body | 42.3 × 42.3 | NEMA 17 bipolar example, 42.3 square. Two isolated winding pairs. Lead order varies by harness. |
| `biaxial-stepper` | [Function](<https://cdck-file-uploads-europe1.s3.dualstack.eu-west-1.amazonaws.com/arduino/original/3X/b/0/b0aa1434329fd55ba59f10d853612d71be1a5b07.pdf#page=4>) | body | 42.3 × 42.3 | Dual concentric shafts and two sets of windings. Kit uses a NEMA 17 face for clarity. No matching enclosure identified. [Face reference](https://www.pololu.com/product/2267/specs). |
| `dpdt-relay` | [Design](<https://pellisonblog.wordpress.com/wp-content/uploads/2020/05/prc3a1tica_relc3aa.pdf#page=2>) | body | 20.5 × 10 | KEST KS2E-M-DC5, 21 × 10 maximum. Top view. From coil to common 7.62, then NC and NO at 5.08 intervals. |
| `dc-motor` | [Design](<https://www.mabuchi-motor.co.jp/motorize/branch/motor/pdf/fa_130ra.pdf#page=1>) | body | 20.1 × 15.1 | FA-130RA end view, 20.1 × 15.1. Two brush leads. Propeller is an accessory. |
| `dc-gear-motor` | [Example](<https://www.adafruit.com/product/3777>) | body | 69 × 22 | TT 1:48, overall 70 × 22 including tab. 69 body, 1 projection. Shaft and leads excluded. |
| `water-pump` | [Example](<https://www.adafruit.com/product/4547>) | body | 35.2 × 33 | Submersible pump, roughly 34 long with 23.5 housing. Measurement includes outlet. Two motor leads. |
| `solenoid` | [Example](<https://www.adafruit.com/product/3992>) | body | 27 × 14 | Push-pull solenoid, 27 length. Plunger travel excluded from body. Two winding leads. |
| `geared-stepper` | [Example](<https://robotix.ah-oui.org/user_docs/dos08/28BYJ-48.pdf#page=1>) | body | 41.81 × 28 | 28BYJ-48, 28 diameter plus mounting ears. Red common with four switched phases. |
| `light-bulb` | [Example](<https://www.spahn.de/data/media/images/cms/Special_and_Householdlamps.pdf#page=17>) | body | 10 × 14.6 | E10 base, 10 thread diameter. Center and shell contacts. Bulb envelope varies by lamp. |

## Modules and instruments

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `relay-module` | [Example](<https://www.nznelectronics.co.nz/apps/nzn/doc/1-channel-5v-relay-module-with-high-low-trigger/46653259874400#page=1>) | board | 49.53 × 25.4 | One-channel example, approx. 51 × 25.5. VCC, GND, IN opposite NO, COM, NC. Perimeter rounded to grid. |
| `relay-module-2-channel` | [Example](<https://partco.shop/product/relay-module-2-ch-opto-isolated-5vdc-5285>) | board | 41 × 50 | Two-channel example, 41 × 50. NO, COM, NC per channel at 5.08. JD-VCC jumper separate. |
| `relay-module-4-channel` | [Example](<https://shop.controllerstech.com/products/5v-4-channel-relay-module-with-optocoupler>) | board | 75 × 55 | Four-channel example, 75 × 55. Four terminal groups and four control inputs. Separate JD-VCC. |
| `relay-module-8-channel` | [Example](<https://www.handsontec.com/dataspecs/module/8Ch-relay.pdf#page=1>) | board | 138 × 56 | Eight-channel board, 138 × 56. Eight groups, common centered. Control header opposite load terminals. |
| `load-cell-amplifier` | [Design](<https://github.com/sparkfun/HX711-Load-Cell-Amplifier>) | board | 31.75 × 24.13 | SparkFun HX711 board file, 1.25 × 0.95 inches. Bridge colors opposite power, clock and data. VDD separate from VCC. |
| `microsd-card-module` | [Example](<https://cdn.ozdisan.com/ETicaret_Dosya/525772_6812555.PDF#page=1>) | board | 41.91 × 24.13 | SD adapter, 42 × 24. SPI and power. Kit exposes card detect as an extra contact. |
| `regulator-module-3-3-v` | [Example](<https://www.loging.mk/Print.aspx?c=37&co=417&l=54&p=200127&r=6>) | board | 25.4 × 11.68 | 3.3 V regulator carrier, approx. 25 × 11. VIN, GND, VOUT. Board outline varies. |
| `breadboard-power-module` | [Example](<https://www.nznelectronics.co.nz/apps/nzn/doc/mb102-breadboard-power-supply-module-black/46537179234400#page=1>) | board | 33.02 × 53.34 | MB102. Paired positive and negative contacts on both breadboard rails. Selector headers simplified. |
| `l298n-motor-driver` | [Example](<https://handsontec.com/dataspecs/module/L298N%20Motor%20Driver.pdf#page=3>) | board | 43.18 × 43.18 | L298N, 43 square. Motor outputs on sides. Supply block ordered 12V, GND, 5V. |
| `stepper-driver-board` | [Example](<https://www.nznelectronics.co.nz/apps/nzn/doc/28byj-48-stepper-motor-kit/46628889886816#page=3>) | board | 35.56 × 33.02 | ULN2003 module, 35 × 32 example. IN1–4 drive four phases, plus motor common. Five-way socket mapped to grid. |
| `real-time-clock` | [Example](<https://vctec.co.kr/web/product/BAE/img/Arduinodocumentation.pdf#page=158>) | board | 38.1 × 22.1 | Tiny RTC family. One five-contact DS1307 header with SQW. Redundant pads omitted. Board outline varies. |
| `precision-real-time-clock` | [Example](<https://cdck-file-uploads-europe1.s3.dualstack.eu-west-1.amazonaws.com/arduino/original/4X/8/b/3/8b373074145ad6cd63d4d6f9cc78a9f05a0143a8.pdf#page=4>) | board | 38 × 22 | ZS-042, 38 × 22. 32K, SQW, SCL, SDA, VCC, GND. Duplicate bus header omitted. |
| `rfid-reader` | [Example](<https://olerast.com/en/tools/pinout/rc522-module>) | board | 59.69 × 40.64 | RC522, approx. 60 × 40. Eight-way header including SDA as SPI select and 3.3 V supply. |
| `logic-analyzer` | [Example](<https://www.mouser.com/pdfDocs/Product_Overview-SparkFun-USBLogicAnalyzer-24MH-z-8-Channel.pdf#page=1>) | body | 54.7 × 27.4 | 8-channel USB analyzer, 54.7 × 27.4. D0–7 and one shared ground. Duplicate ground omitted. |
| `multimeter` | [Example](<https://www.hioki.com/e/products/design/3dview/3244.html>) | body | 55 × 109 | Hioki 3244 comparison for 55 × 109 case only. Kit jacks, ranges and display are independent. |
| `pixel-meter` | Virtual | — | — | Virtual pixel readout. One DIN. No physical footprint. |
| `analog-multiplexer-16-channel` | [Function](<https://www.sparkfun.com/sparkfun-analog-digital-mux-breakout-cd74hc4067.html>) | board | 48.26 × 18.29 | 16:1 mux breakout. Sixteen channels, four address bits, enable and common signal. Kit carrier layout. |
| `a4988-stepper-driver` | [Design](<https://www.pololu.com/file/0J1082/a4988-stepper-motor-driver-carrier-dimension-diagram.pdf#page=1>) | body | 15.19 × 20.27 | A4988 carrier, 15.24 × 20.32. Rows 12.7 apart. Logic power and motor power have separate return pins. |

## Integrated circuits

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `dual-op-amp-lm358` | [Design](<https://www.ti.com/lit/ds/symlink/lm358.pdf>) | body | 6.35 × 9.81 | LM358. Dual amplifier, outputs 1/7, V− 4. |
| `dual-comparator-lm393` | [Design](<https://www.ti.com/lit/ds/symlink/lm393.pdf>) | body | 6.35 × 9.81 | LM393. Two open-collector outputs 1/7, ground 4. |
| `decade-counter-cd4017` | [Design](<https://www.ti.com/lit/ds/symlink/cd4017b.pdf>) | body | 6.35 × 19.3 | CD4017. Q0 on 3, carry 12, inhibit 13, reset 15. |
| `quad-nand-cd4011` | [Design](<https://www.ti.com/lit/ds/symlink/cd4011b.pdf>) | body | 6.35 × 18.29 | CD4011. NAND outputs 3, 4, 10, 11. Different ordering from HC00. |
| `dual-d-flip-flop-cd4013` | [Design](<https://www.ti.com/lit/ds/symlink/cd4013b.pdf>) | body | 6.35 × 18.29 | CD4013. Complementary Q pairs 1/2 and 13/12. Clocks 3/11. |
| `bcd-display-driver-cd4511` | [Design](<https://www.ti.com/lit/ds/symlink/cd4511b.pdf>) | body | 6.35 × 19.3 | CD4511. BCD input A at 7, latch at 5, active-high segment outputs. |
| `quad-nand-74hc00` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc00.pdf>) | body | 6.35 × 18.29 | 74HC00. NAND outputs 3, 6, 8, 11. |
| `quad-nor-74hc02` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc02.pdf>) | body | 6.35 × 18.29 | 74HC02. NOR outputs 1, 4, 10, 13. |
| `hex-inverter-74hc04` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc04.pdf>) | body | 6.35 × 18.29 | 74HC04. Inverter outputs 2, 4, 6, 8, 10, 12. |
| `quad-and-74hc08` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc08.pdf>) | body | 6.35 × 18.29 | 74HC08. AND outputs 3, 6, 8, 11. |
| `schmitt-inverter-74hc14` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc14.pdf>) | body | 6.35 × 18.29 | 74HC14. Schmitt inverter outputs 2, 4, 6, 8, 10, 12. |
| `quad-or-74hc32` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc32.pdf>) | body | 6.35 × 18.29 | 74HC32. OR outputs 3, 6, 8, 11. |
| `quad-xor-74hc86` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc86.pdf>) | body | 6.35 × 18.29 | 74HC86. XOR outputs 3, 6, 8, 11. |
| `four-bit-adder-74hc283` | [Design](<https://www.ti.com/lit/ds/symlink/cd74hc283.pdf>) | body | 6.35 × 19.3 | 74HC283. Carry in 7, carry out 9. Sum bits in order 4, 1, 13, 10. |
| `binary-counter-74hc161` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc161.pdf>) | body | 6.35 × 19.3 | 74HC161. Reset 1, clock 2, load 9, terminal count 15. |
| `four-bit-register-74hc173` | [Design](<https://www.ti.com/lit/ds/symlink/cd74hc173.pdf>) | body | 6.35 × 19.3 | 74HC173. Output enables 1/2, clock 7, load enables 9/10, clear 15. |
| `decoder-74hc138` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc138.pdf>) | body | 6.35 × 19.3 | 74HC138. Active-low enables 4/5, active-high 6, active-low outputs. |
| `sram-as6c62256` | [Design](<https://www.alliancememory.com/wp-content/uploads/AS6C62256-23-March-2016-rev1.2.pdf#page=9>) | body | 13.97 × 36.07 | AS6C62256. Wide DIP, rows 15.24 apart. A14 at 1, CE 20, OE 22 and WE 27. Body length under 36.32. |
| `analog-multiplexer-74hc4051` | [Design](<https://www.ti.com/lit/ds/symlink/cd74hc4051.pdf>) | body | 6.35 × 19.3 | 74HC4051. Common 3, inhibit 6, VEE 7. Address order 11, 10, 9. |
| `motor-driver-l293d` | [Design](<https://www.ti.com/lit/ds/symlink/l293d.pdf>) | body | 6.35 × 19.3 | L293D. Logic supply 16, motor supply 8. Ground pins 4/5/12/13. |
| `ne555-timer` | [Design](<https://www.ti.com/lit/ds/symlink/ne555.pdf>) | body | 6.35 × 9.81 | NE555. Ground 1, trigger 2, output 3, reset 4. Supply 8. |
| `shift-register-74hc595` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc595.pdf>) | body | 6.35 × 19.3 | 74HC595. Serial in 14, cascade 9, shift/latch clocks 11/12. |
| `shift-register-74hc165` | [Design](<https://www.ti.com/lit/ds/symlink/sn74hc165.pdf>) | body | 6.35 × 19.3 | 74HC165. Load 1, clock 2, complementary outputs 7/9, serial input 10. |
| `nlsf595-driver` | [Design](<https://www.onsemi.com/pdf/datasheet/nlsf595-d.pdf#page=2>) | body | 4.4 × 5 | NLSF595. TSSOP-16, 4.4 × 5 body. Native 0.65 pitch fanned to a 2.54 carrier. |
| `attiny85` | [Design](<https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-2586-AVR-8-bit-Microcontroller-ATtiny25-ATtiny45-ATtiny85_Datasheet-Summary.pdf#page=2>) | body | 6.35 × 9.81 | ATtiny85. Reset/PB5 at 1, ground 4, supply 8. |

## Discrete components, connectors and power

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `transistor-to-92` | [Design](<https://www.onsemi.com/pdf/datasheet/pn2222a-d.pdf#page=2>) | body | 4.7 × 4.6 | PN2222A TO-92. E, B, C viewed from the flat face. Legs fanned to 2.54. |
| `transistor-to-220` | [Design](<https://www.infineon.com/assets/row/public/documents/24/49/infineon-irlz44n-datasheet-en.pdf#page=2>) | body | 10 × 9 | IRLZ44N TO-220. G, D, S viewed from the front. Metal tab belongs to drain. Body excludes tab. |
| `voltage-regulator-to-220` | [Design](<https://www.st.com/resource/en/datasheet/l78.pdf>) | body | 10 × 9 | L7805CV TO-220. IN, GND, OUT viewed from the front. Ground tab excluded from body. |
| `film-capacitor` | [Example](<https://shop24.capcomp.de/media/pdf/e9/d2/e4/2-6-13-14-15-16-metallized-polyester-film-capacitors.pdf#page=4>) | body | 10.65 × 6.61 | Dipped film example. 7.5 lead spacing snapped to 7.62. Nonpolar. Coating varies. |
| `tantalum-capacitor` | [Design](<https://search.kemet.com/component-documentation/download/specsheet/T350D226K006AT#page=1>) | body | 4.99 × 8.11 | KEMET T350 case D. 5 × 8.6 maximum. Positive mark on left, 2.54 lead pitch. Value marking configurable. |
| `screw-terminal-block` | [Design](<https://www.phoenixcontact.com/en-pc/products/pcb-terminal-block-mkds-15-2-508-1715721>) | body | 10.12 × 9.57 | MKDS 1.5/2, 5.08 pitch. Each screw and wire entry represent a single pole. |
| `pin-header` | [Design](<https://suddendocs.samtec.com/catalog_english/htsw_th.pdf#page=1>) | body | 10.03 × 2.54 | Samtec TSW, 2.54 pitch. Four positions. Each post and solder tail share a contact. |
| `resistor` | [Design](<https://www.vishay.com/docs/28724/mrs16m25.pdf#page=3>) | body | 6.3 × 2.5 | MRS25 comparison, 6.5 × 2.5 envelope. Nonpolar. Leads bent to 10.16. |
| `battery-holder` | [Design](<https://beta.keyelco.com/userAssets/file/M65p28-29.pdf#page=1>) | body | 63 × 58 | Keystone 2478, 63 × 58 for four AA cells. Opposed adjacent cells, positive and negative flying leads. See other formats below. |
| `electrolytic-capacitor` | [Design](<https://www.nichicon.co.jp/english/_assets/images/products/catalog/corporate/digital/07_Miniature_Type_Aluminum_Electrolytic_Capacitors_E.pdf#page=56>) | body | 5 × 11 | Radial aluminum, 5 × 11 case. Negative stripe, positive lead opposite. Legs spread to 2.54. |
| `silicon-diode` | [Design](<https://www.vishay.com/docs/88503/1n4001.pdf#page=4>) | body | 5.1 × 2.6 | 1N4007 DO-41, 5.2 × 2.7 maximum. Band at K. |
| `zener-diode` | [Design](<https://www.vishay.com/docs/85604/bzx55.pdf#page=5>) | body | 3.85 × 1.65 | BZX55 DO-35, 3.9 × 1.7 maximum. Band at K. |
| `wire-wound-inductor` | [Example](<https://www.taitroncomponents.com/catalog/Datasheet/TIA0204.pdf#page=2>) | body | 8.47 × 4.02 | Axial 0410, nominal 10 × 4 envelope. Two interchangeable leads. Coating and winding vary. |
| `cartridge-fuse` | [Design](<https://www.littelfuse.com/assetdocs/littelfuse-fuse-217-datasheet?assetguid=af55be94-c42e-41b1-ad43-e070e09443fe#page=4>) | body | 20 × 4.82 | Littelfuse 217, nominal 5 × 20. Side view with both caps. Stroke fills remaining diameter. Nonpolar. |
| `snap-battery-9-v` | [Design](<https://energizer.com/apac/hongkong/wp-content/uploads/sites/26/2024/05/522_9V.pdf#page=1>) | body | 25.89 × 47.6 | Energizer 522. Overall frame 26.42 × 48.26. 12.7 between snaps (12.45–12.95). Small round positive, larger negative. |
| `ceramic-capacitor` | [Example](<https://www.rg-allen.com/images/stories/rg-allen/capacitors/ceramic-capacitors/rg-allen-CeramicDCF7-13opt.pdf#page=1>) | body | 5.2 × 4.78 | Ceramic disc, approx. 5 diameter. Nonpolar. Leads on grid. |

## Breadboards

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `mini-breadboard` | [Example](<https://www.nznelectronics.co.nz/apps/nzn/doc/solderless-breadboard-170-point/46276424138848#page=1>) | body | 46 × 34.5 | 170 ties, 17 columns and no power strips. Two banks of five separated by 7.62. Approx. 46 × 34 case. |
| `half-breadboard` | [Example](<https://www.adafruit.com/product/64>) | body | 83.82 × 53.34 | 400 ties, 30 columns and four 25-contact rails. Case rounded to grid. Center gap 7.62. |
| `full-breadboard` | [Example](<https://www.adafruit.com/product/239>) | body | 163 × 53.34 | 830 ties, nominal 163 × 53. 63 columns and four 50-contact rails. Center gap 7.62. Optional split at 25. |

## Symbols

| Catalog ID | Reference | Measured feature | Width × height | Hardware, contacts and departures |
| --- | --- | --- | --- | --- |
| `and-gate` | Virtual | — | — | A and B left, OUT right. |
| `nand-gate` | Virtual | — | — | A and B left, inverted output right. |
| `or-gate` | Virtual | — | — | A and B left, OR output right. |
| `nor-gate` | Virtual | — | — | A and B left, inverted OR output right. |
| `xor-gate` | Virtual | — | — | Two inputs, extra curved line, OUT right. |
| `xnor-gate` | Virtual | — | — | Two inputs, extra curved line and inversion bubble. |
| `not-gate` | Virtual | — | — | Single input and inverted output. |
| `buffer` | Virtual | — | — | Single input and noninverting output. |
| `multiplexer` | Virtual | — | — | SEL below chooses A at 0 and B at 1. Output right. |
| `d-flip-flop` | Virtual | — | — | D and clock on left. Q above its complement. |
| `d-flip-flop-with-set-and-reset` | Virtual | — | — | D and clock on left. Set above and reset below. |
| `clock-source` | Virtual | — | — | Clock output right, ground below. |
| `function-generator` | Virtual | — | — | Waveform output right, ground below. |
| `ground` | Virtual | — | — | Single ground contact above reference bars. |
| `dc-current-source` | Virtual | — | — | Arrow toward positive terminal. Negative below. |
| `lm358-op-amp-section` | Virtual | — | — | Noninverting input above inverting. Positive and negative rails. |
| `lm393-comparator-section` | Virtual | — | — | Noninverting input above inverting. VCC above, ground below. |
| `supply` | Virtual | — | — | Supply contact below VCC bar. |
