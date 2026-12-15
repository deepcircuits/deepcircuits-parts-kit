// The detail inventory: what each template must draw, from the brand book's "Measured from the real part" table.
import { leadArt, loadBundle } from './drawings.mjs';

const K = loadBundle();
const count = (svg, part) => (svg.match(new RegExp('data-part="' + part + '"', 'g')) || []).length;
const has = (svg, re) => re.test(svg);
const SPEC = [
  ['Cartridge fuse', K.cartridgeFuse(), {body: 1, leg: 2}, [/data-hook="fuse-wire" opacity="1"/, /data-hook="fuse-blown" opacity="0"/]],
  ['Open fuse', K.cartridgeFuse({blown: true}), {body: 1, leg: 2}, [/data-hook="fuse-wire" opacity="0"/, /data-hook="fuse-blown" opacity="1"/]],
  ['Battery', K.snapBattery(), {body: 1}, [/>9V</, />6LR61</]],
  ['A4988', K.a4988Carrier(), {body: 1}, [/>A4988</, />STEP</, />DIR</, />VMOT</]],
  ['Inductor', K.inductor(), {body: 1, leg: 2}, []],
  ['Diode', K.diode(), {body: 1, leg: 2}, []],
  ['Zener', K.zenerDiode(), {body: 1, leg: 2}, []],
  ['Photoresistor', K.photoresistor(), {body: 1, leg: 2}, []],
  ['Thermistor', K.thermistor(), {body: 1, leg: 2}, [/>NTC</]],
  ['LightBulb', K.lightBulb({ on: true }), { body: 1, leg: 2, glow: 2, flow: 2 }, [/data-hook="glass"/, /data-hook="filament"/, /data-hook="glow"/, /data-level="1"/, /aria-label="Light bulb, lit"/]],
  ['Led', K.led({ on: true }), { body: 1, flange: 0, glow: 1, flow: 2 }, [/data-hook="lens"/, /data-hook="glow"/, /Q[\d. -]+/ /* bond wire */, /data-part="body"/]],
  ['Resistor', K.resistor({ ohms: 220 }), { body: 1, flow: 2 }, [/data-band="1"/, /data-band="2"/, /data-band="3"/, /data-band="4"/, /data-hook="heat"/]],
  ['Pushbutton', K.pushbutton(), { body: 1, leg: 4 }, [/data-hook="cap"/, /data-axis="y"/]],
  ['Potentiometer', K.potentiometer(), { body: 1, tab: 3, knob: 1 }, [/data-hook="knob"/, /rotate\(/, /data-cx=/, /data-cy=/]],
  ['SlideSwitch', K.slideSwitch(), { body: 1, ear: 2, lever: 1 }, [/data-hook="lever"/]],
  ['Capacitor', K.capacitor(), { body: 1 }, [/cap-stripe|#d9d9d9/i, />\+</]],
  ['Buzzer', K.buzzer(), { body: 1 }, [/>\+</]],
  ['Chip DIP-16', K.chipTemplate({ pins: ['Q1','Q2','Q3','Q4','Q5','Q6','Q7','GND','Q7S','MR','SHCP','STCP','OE','DS','Q0','VCC'], label: '74HC595' }), { body: 1 }, [/74HC595/, /DC\d\d[A-Z]\d{3}/ /* lot code */, /currentColor/ /* pin names */, />16</ /* pin numbers */]],
  ['Module chip', K.moduleTemplate({ label: 'MPU6050', pins: ['VCC','GND','SCL','SDA','XDA','XCL','AD0','INT'], part: 'chip', ic: 'qfn', heightPitches: 5 }), { board: 1, pin: 8, chip: 1, crystal: 1, smd: 2, trace: 8, via: 2, mark: 1, hole: 2 }, [/MPU6050/]],
  ['Module dual-can', K.moduleTemplate({ label: 'HC-SR04', pins: ['VCC','TRIG','ECHO','GND'], part: 'dual-can', widthPitches: 18, heightPitches: 8, canPitches: 6, finish: 'blue' }), { can: 2, crystal: 1, chip: 1, smd: 1, pin: 4, trace: 4, via: 2, mark: 1, hole: 4 }, [/HC-SR04/, />T</, />R</]],
  ['Dht22Sensor', K.dht22Sensor(), { housing: 1 }, [/AM2302/]],
  ['Dht11Module', K.dht11Module({ indicators: { power: true } }), { board: 1, housing: 1, hole: 1, indicator: 1, smd: 2, leg: 3, header: 1 }, [/data-hook="power-led"/, />DATA</]],
  ['UltrasonicRanger', K.ultrasonicRanger(), { board: 1, hole: 4, can: 2, crystal: 1, pad: 4, leg: 4, header: 1 }, [/HC-SR04/, />Trig</, />Echo</]],
  ['Bmp180Board', K.bmp180Board(), { board: 1, hole: 1, chip: 1, smd: 6, pin: 5 }, [/662K/, />3.3V</, />VCC</]],
  ['Bmp180Board gy68', K.bmp180Board({ variant: 'gy68' }), { board: 1, hole: 1, chip: 1, smd: 4, pin: 4 }, [/BMP180/, /662K/]],
  ['PirModule', K.pirModule(), { board: 1, mark: 1, hole: 2, dome: 1, pin: 3, trace: 3 }, [/>GND</, />OUT</, />VCC</]],
  ['GasModule', K.gasModuleTemplate({ label: 'MQ-2' }), { board: 1, mark: 1, hole: 2, can: 1, leg: 4, header: 1, trace: 4 }, [/MQ-2/, />AO</]],
  ['GasModule indicators', K.gasModuleTemplate({ indicators: { power: true } }), { board: 1, hole: 2, can: 1, indicator: 2, glow: 1, leg: 4, header: 1 }, [/data-hook="power-led"/, /data-hook="out-led"/, />PWR</, />DO</]],
  ['DevBoard landscape', K.devBoardTemplate({ layout: 'landscape', label: 'UNO-CLASS', chipLabel: 'ATMEGA328P', top: [['7','6','5','4','3','2','1','0'], ['SCL','SDA','AREF','GND','13','12','11','10','9','8']], bottom: [['NC','IOREF','RESET','3V3','5V','GND','GND','VIN'], ['A0','A1','A2','A3','A4','A5']], groupNames: { top: ['DIGITAL (PWM ~)'], bottom: ['POWER', 'ANALOG IN'] }, pwm: ['3', '5', '6', '9', '10', '11'], indicators: { power: true, user: true } }),
    { board: 1, pin: 32, usb: 1, jack: 1, regulator: 1, chip: 2, crystal: 2, fuse: 1, reset: 1, icsp: 2, indicator: 4, cap: 2, via: 6, trace: 32, mark: 1, hole: 4, smd: 4 }, [/ATMEGA328P/, /DC\d\d[A-Z]\d{3}/, /RESET/, /USB/, /PWR/, /ICSP/, /DIGITAL \(PWM ~\)/, /POWER/, /ANALOG IN/, /data-hook="power-led"/, /data-hook="user-led"/, /data-hook="tx-led"/, /data-hook="rx-led"/, /data-hook="reset-button"/, /data-lit-state="power"/, /data-on-fill=/]],
  ['DevBoard portrait', K.devBoardTemplate({ finish: 'teal', label: 'NANO-CLASS', chipLabel: 'ATMEGA328P', pinKind: 'pad', widthPitches: 8, left: ['D13','3V3','REF','A0','A1','A2','A3','A4','A5','A6','A7','5V','RST','GND','VIN'], right: ['D12','D11','D10','D9','D8','D7','D6','D5','D4','D3','D2','GND','RST','RX0','TX1'], indicators: { power: true } }),
    { board: 1, pin: 30, usb: 1, chip: 1, crystal: 1, reset: 1, icsp: 1, indicator: 2, via: 2, trace: 30, mark: 1, hole: 4 }, [/ATMEGA/, /328P/, /NANO-CLASS/, /ICSP/, /data-hook="power-led"/, /data-hook="user-led"/]],
  ['DevBoard Nano ICSP', K.devBoardTemplate({ finish: 'teal', label: 'NANO-CLASS', chipLabel: 'ATMEGA328P', pinKind: 'pad', widthPitches: 7.2, labels: { '12': 'D12', '13': 'D13', '0': 'RX0', '1': 'TX1' }, icsp: ['12.2','5V.2','13.2','11.2','RESET.3','GND.3'], left: ['13','3V3','REF','A0','A1','A2','A3','A4','A5','A6','A7','5V','RST','GND.1','VIN'], right: ['12','11','10','9','8','7','6','5','4','3','2','GND.2','RST.2','0','1'], indicators: { power: true, user: 0.5 } }),
    { board: 1, pin: 36, usb: 1, chip: 1, crystal: 1, reset: 1, indicator: 2, glow: 2, via: 1, trace: 28, mark: 1, hole: 4 }, [/NANO-CLASS/, /ICSP/, />D12</, />TX1</, />RST</, /data-hook="reset-button"/, /data-hook="user-led"/]],
  ['DevBoard module', K.devBoardTemplate({ finish: 'black', label: 'ESP32-C3', chipLabel: 'ESP32-C3', controller: 'module', pinKind: 'pad', widthPitches: 8, left: ['GND','3V3','3V3','2','3','GND','RST','GND','0','1','10','GND','5V','5V','GND'], right: ['GND','TX','RX','GND','9','8','GND','7','6','5','4','GND','18','19','GND'], indicators: { power: true } }),
    { board: 1, pin: 24, module: 1, antenna: 1, button: 2, usb: 1, chip: 1, crystal: 1, indicator: 2, smd: 2, via: 2, trace: 24, mark: 1 }, [/ESP32-C3/, />EN</, />BOOT</, /data-hook="rgb-led"/, /data-hook="power-led"/]],
  ['CharacterLcd', K.characterLcd({ lines: ['Hello, world!'] }), { board: 1, pin: 16, body: 1, cob: 1, smd: 2, via: 3, trace: 16, mark: 1, hole: 4 }, [/data-hook="glass"/, /data-hook="matrix" data-cols="16" data-rows="2"/, /VSS/, />K</]],
  ['CharacterLcd backpack', K.characterLcd({ backpack: true }), { board: 1, pin: 4, solder: 16, 'backpack-header': 1, body: 1, cob: 1, smd: 2, via: 3, trace: 16, mark: 1, hole: 4 }, [/data-hook="glass"/, />GND</, />SCL</, />VSS</]],
  ['SevenSegment', K.sevenSegment({ value: '7' }), { body: 1 }, [/data-digit="1"/, /data-segment="0-7"/, /data-level="1"/, />COM</]],
  ['SevenSegment 4-digit levels', K.sevenSegment({ digits: 4, levels: [0.5], colon: 0.25 }), { body: 1 }, [/data-segment="3-7"/, /data-level="0.5"/, /data-colon="true"/, />DIG4</, />CLN</]],
  ['SevenSegment 3-digit', K.sevenSegment({ digits: 3, value: '' }), { body: 1 }, [/data-segment="2-6"/, />DIG3</]],
  ['LogicSymbol', K.logicSymbol({ gate: 'nand' }), {}, [/data-level-pin="2"/, /currentColor/]],
  ['RgbLed', K.rgbLed({ r: 1, b: 1 }), { glow: 1, body: 1 }, [/data-hook="lens"/, /data-r="1"/, /data-b="1"/, /data-hook="glow"/]],
  ['Pushbutton 6 mm', K.pushbutton({ size: 6 }), { leg: 4, body: 1 }, [/data-hook="cap"/]],
  ['SlidePotentiometer', K.slidePotentiometer(), { board: 1, mark: 1, hole: 4, body: 1, smd: 2, lever: 1, pin: 3, trace: 3 }, [/data-hook="lever"/, /data-position/, /data-travel/, />SIG</]],
  ['DipSwitch', K.dipSwitch(), { body: 1, lever: 8 }, [/data-hook="lever-1"/, /data-hook="lever-8"/, />ON</, /data-on="false"/]],
  ['RotaryEncoder', K.rotaryEncoder(), { board: 1, mark: 1, hole: 2, encoder: 1, knob: 1, leg: 5, header: 1 }, [/data-hook="knob"/, /data-hook="cap"/, /CLK/, /data-cx/]],
  ['Joystick', K.joystick(), { board: 1, pad: 5, leg: 5, header: 1, boot: 1, stick: 1, mark: 1, hole: 4 }, [/data-hook="stick"/, /data-hook="cap"/, /data-hook="boot"/, />VRx</, />SW</, />KY-023</]],
  ['Keypad', K.keypad(), { body: 1, key: 16, tail: 1 }, [/data-hook="key-1-1"/, /data-hook="key-4-4"/, /R1/, /C4/]],
  ['IrRemote', K.irRemote(), { body: 1, key: 21, led: 1 }, [/data-hook="key-power"/, /data-hook="key-9"/, /data-hook="key-st-rept"/]],
  ['RotaryDialer', K.rotaryDialer(), { body: 1, dial: 1, pin: 3 }, [/data-hook="dial"/, /PULSE/, /fill-rule="evenodd"/]],
  ['SensorModule comparator', K.sensorModuleTemplate({ element: 'ldr', comparator: true, pins: ['VCC','GND','DO','AO'], indicators: { power: true } }), {board: 1, hole: 3, mark: 1, pad: 2, element: 1, chip: 1, trimmer: 1, indicator: 2, smd: 6, leg: 4, header: 1, trace: 4}, [/LM393/, /data-hook="power-led"/, /data-hook="out-led"/, /data-lit-state="power"/]],
  ['SensorModule flame', K.sensorModuleTemplate({ element: 'flame', comparator: true, pins: ['VCC','GND','DOUT','AOUT'], indicators: { power: true } }), {board: 1, hole: 3, pad: 2, element: 1, chip: 1, trimmer: 1, indicator: 2, smd: 6, leg: 4, header: 1, trace: 4}, [/LM393/, />103</, /data-hook="power-led"/, /data-hook="out-led"/, /data-lit="true"/]],
  ['SensorModule ir', K.sensorModuleTemplate({ label: 'IR RX', element: 'ir', pins: ['GND','VCC','DAT'], indicators: { power: true } }), {board: 1, hole: 2, mark: 1, element: 1, pad: 3, smd: 1, indicator: 1, leg: 3, header: 1, trace: 3}, [/IR RX/, /data-hook="power-led"/, /data-lit="true"/]],
  ['SensorModule tilt', K.sensorModuleTemplate({ element: 'cylinder', pins: ['GND','VCC','OUT'], indicators: { power: true } }), {board: 1, hole: 3, mark: 1, element: 1, pad: 2, chip: 1, trimmer: 1, indicator: 2, smd: 6, leg: 3, header: 1, trace: 3}, [/LM393/, /OUT/]],
  ['PulseSensor', K.pulseSensor({ on: true }), {board: 1, indicator: 1, sensor: 1}, [/data-hook="pulse-led"/, /data-lit="true"/]],
  ['MicrosdModule', K.microsdModule(), {board: 1, hole: 4, mark: 1, slot: 1, chip: 2, smd: 7, pin: 7, trace: 7}, [/74LVC125/, /AMS1117/, />CS</, />CD</]],
  ['RtcModule', K.rtcModule(), {board: 1, hole: 4, mark: 1, cell: 1, chip: 1, crystal: 1, smd: 1, pin: 5, trace: 5}, [/DS1307/, /CR1220/, />SQW</]],
  ['Ds3231Module', K.ds3231Module({ indicators: { power: true } }), {board: 1, hole: 2, mark: 1, pin: 4, chip: 2, smd: 4, indicator: 1, leg: 6, header: 1}, [/DS3231/, /24C32/, /data-hook="power-led"/, />32K</, />SQW</]],
  ['Hx711Board', K.hx711Board(), {board: 1, hole: 4, mark: 1, pin: 10, chip: 1, cap: 2, smd: 9, trace: 10}, [/HX711/, />RED</, />YLW</, />VDD</, />DT</, />SCK</]],
  ['Neopixel', K.neopixel({ r: 1 }), {pin: 4, body: 1}, [/data-hook="pixel"/, /data-level="1"/]],
  ['LedRing', K.ledRing({ colors: ['#ff0000'] }), {board: 2, body: 16, pin: 4}, [/data-hook="px-1"/, /data-hook="px-16"/, /fill-rule="evenodd"/, /DOUT/, /rotate\(/]],
  ['Max7219Matrix chain', K.max7219Matrix({ chain: 4 }), {board: 1, leg: 10, body: 4}, [/data-hook="face-3"/, /data-led="3-7-7"/, /aria-label="4 x MAX7219/]],
  ['NeopixelMatrix', K.neopixelMatrix(), {board: 1, hole: 6, mark: 1, body: 64, smd: 64, pin: 4, pad: 2}, [/data-hook="px-1"/, /data-hook="px-64"/, />DIN</, />DOUT</]],
  ['LedBarGraph', K.ledBarGraph({ levels: [1] }), {body: 1, leg: 20}, [/data-hook="bar-1"/, /data-hook="bar-10"/, /data-level="1"/]],
  ['OledBreakout', K.oledBreakout(), {board: 1, hole: 4, mark: 1, body: 1, smd: 1, pin: 8}, [/data-hook="display"/, /data-width="128"/, /DATA/]],
  ['TftModule', K.tftModule(), {board: 1, hole: 4, mark: 1, body: 1, pin: 9, pad: 9, smd: 1}, [/data-hook="display"/, /data-width="240"/, /MISO/, />J2</, />J4</]],
  ['TftModule touch', K.tftModule({touch:true,pins:['VCC','GND','CS','RST','D/C','MOSI','SCK','LED','MISO','SCL',null,'SDA']}), {board: 1, hole: 4, mark: 1, body: 1, pin: 11, pad: 3, smd: 1}, [/data-hook="display"/, /data-width="240"/, />SCL</, />SDA</, />J2</]],
  ['Servo', K.servo({ angle: 30 }), {connector: 1, body: 1, horn: 1}, [/data-hook="horn"/, /data-angle="30"/, /data-cx=/, /rotate\(-30 /, /stroke="#c62828"/ /* the red lead */]],
  ['Stepper', K.stepper(), {body: 1, rotor: 1}, [/data-hook="rotor"/, /data-angle/, /data-cx=/, /A-/, /B\+/]],
  ['Stepper biaxial', K.stepper({ biaxial: true }), {body: 1, rotor: 2}, [/data-hook="rotor-2"/, /A1-/, /B2-/]],
  ['DcMotor', K.dcMotor({ angle: 30 }), {body: 1, leg: 2, rotor: 1}, [/data-hook="rotor"/, /data-angle="30"/, /rotate\(30 /, />M\+</, />M-</]],
  ['DcMotor TT', K.dcMotor({ variant: 'tt-gear' }), {body: 1, leg: 2, rotor: 1}, [/data-hook="rotor"/, />1:48</, />M\+</]],
  ['WaterPump', K.waterPump({ running: true }), {body: 1, leg: 2, flow: 1}, [/data-hook="pump"/, /data-running="true"/, /data-hook="flow"/, />M-</]],
  ['GearedStepper', K.gearedStepper({ angle: 30 }), {body: 1, cover: 1, rotor: 1}, [/data-hook="rotor"/, /data-angle="30"/, /28BYJ-48/, />ORANGE</, />RED</]],
  ['Uln2003Board', K.uln2003Board({ status: [true, false, false, false] }), {board: 1, chip: 1, connector: 1, indicator: 4, glow: 1, jumper: 1}, [/ULN2003A/, /data-hook="led-a"/, /data-hook="led-d"/, />IN1</, />ON\/OFF</]],
  ['Solenoid', K.solenoid({ position: 1 }), {body: 1, leg: 2, plunger: 1}, [/data-hook="plunger"/, /data-position="1"/, />1</, />2</]],
  ['MegaBoard', K.megaBoardTemplate({label:'MEGA-CLASS',chipLabel:'ATMEGA2560',top:[['SCL','SDA','AREF','GND','13','12','11','10','9','8'],['7','6','5','4','3','2','1','0'],['14','15','16','17','18','19','20','21']],block:{left:['5V','22','24','26','28','30','32','34','36','38','40','42','44','46','48','50','52','GND'],right:['5V','23','25','27','29','31','33','35','37','39','41','43','45','47','49','51','53','GND']},bottom:[['IOREF','RESET','3V3','5V','GND','GND','VIN'],['A0','A1','A2','A3','A4','A5','A6','A7'],['A8','A9','A10','A11','A12','A13','A14','A15']],groupNames:{top:['DIGITAL (PWM ~)','COMMUNICATION'],bottom:['POWER','ANALOG IN']},pwm:['2','3','4','5','6','7','8','9','10','11','12','13'],indicators:{power:true,user:true}}), {board: 1, hole: 6, via: 8, usb: 1, fuse: 1, reset: 1, icsp: 2, chip: 2, crystal: 2, smd: 6, indicator: 4, mark: 1, regulator: 1, cap: 2, jack: 1, pin: 85}, [/ATMEGA2560/, /DC\d\d[A-Z]\d{3}/, /RESET/, /USB/, /PWR/, /ICSP/, /DIGITAL \(PWM ~\)/, /COMMUNICATION/, /POWER/, /ANALOG IN/, /data-hook="power-led"/, /data-hook="user-led"/, /data-hook="tx-led"/, /data-hook="rx-led"/, /data-hook="reset-button"/, />53</, />A15</]],
  ['EspDevKit', K.espDevKitTemplate({label:'ESP32 DEVKIT V1',chipLabel:'ESP-WROOM-32',left:['EN','VP','VN','D34','D35','D32','D33','D25','D26','D27','D14','D12','D13','GND','VIN'],right:['D23','D22','TX0','RX0','D21','D19','D18','D5','TX2','RX2','D4','D2','D15','GND','3V3'],indicators:{power:true}}), {board: 1, mark: 1, via: 3, antenna: 1, module: 1, chip: 1, regulator: 1, indicator: 2, smd: 5, button: 2, usb: 1, pin: 30}, [/ESP-WROOM-32/, /CP2102/, />EN</, />BOOT</, />PWR</, /data-hook="power-led"/, /data-hook="user-led"/, /data-hook="boot-button"/, />D23</, />VIN</]],
  ['Franzininho', K.franzininho({label:'FRANZININHO DIY',indicators:{power:true,user:true}}), {board: 1, via: 3, smd: 8, chip: 1, button: 1, indicator: 2, mark: 1, pin: 11}, [/ATTINY85/, /DC\d\d[A-Z]\d{3}/, /RESET/, /data-hook="power-led"/, /data-hook="user-led"/, /data-hook="reset-button"/, />PB0</, />VIN</, /FRANZININHO DIY/]],
  ['NanoConnect', K.nanoConnectTemplate({label:'NANO RP2040',chipLabel:'RP2040',left:['TX','RX','RESET','GND.1','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12'],right:['VIN','GND.2','REC','5V','A7','A6','A5','A4','A3','A2','A1','A0','AREF','3.3V','D13'],indicators:{power:true}}), {board: 1, hole: 4, mark: 1, via: 3, antenna: 1, module: 1, smd: 6, crystal: 1, chip: 4, microphone: 1, indicator: 3, button: 1, usb: 1, pin: 30}, [/NINA-W102/, /RP2040/, /25SF128A/, /data-hook="power-led"/, /data-hook="rgb-led"/, /data-hook="user-led"/, /data-hook="reset-button"/, />RST</, />D12</, />VIN</, />AREF</]],
  ['Symbols mux', K.muxSymbol(), {}, [/data-level-pin="3"/, />0</, />1</]],
  ['Symbols flip-flop', K.flipFlopSymbol({set:true,reset:true}), {}, [/data-level-pin="4"/, /data-level-pin="5"/, />S</, />R</, />D</]],
  ['Symbols flip-flop plain', K.flipFlopSymbol({set:true,reset:true,srLast:true}), {}, [/data-level-pin="2"/, /data-level-pin="3"/, />S</, />R</]],
  ['EspDevKit V4', K.espDevKitTemplate({label:'ESP32 DEVKITC V4',chipLabel:'ESP32-WROOM-32D',layout:'devkitc',left:['3V3','EN','VP','VN','34','35','32','33','25','26','27','14','12','GND.1','13','D2','D3','CMD','5V'],right:['GND.2','23','22','TX','RX','21','GND.3','19','18','5','17','16','4','0','2','15','D1','D0','CLK'],indicators:{power:true}}), {board: 1, mark: 1, via: 3, antenna: 1, module: 1, chip: 1, regulator: 1, indicator: 1, smd: 5, button: 2, usb: 1, pin: 38}, [/ESP32-WROOM-32D/, />CMD</, />CLK</, /data-hook="boot-button"/]],
  ['BluePill', K.bluePillBoard({indicators:{power:true,user:true}}), {board: 1, mark: 1, pin: 40, pad: 4, chip: 1, crystal: 2, jumper: 2, button: 1, indicator: 2, usb: 1, smd: 4, via: 2, trace: 6}, [/STM32/, /data-hook="user-led"/, /data-hook="power-led"/, /data-hook="reset-button"/, />VBAT</, />PC13</, />C13</]],
  ['Symbols clock', K.clockGenerator(), {}, [/data-level-pin="0"/, />CLK</]],
  ['Symbols function generator', K.functionGenerator(), {}, [/>FG</]],
  ['Symbols supply', K.supplySymbol({voltage:5}), {}, [/>5V</]],
  ['To92', K.to92Template(), {leg: 3, body: 1}, [/>DS</, />18B20</]],
  ['Transistor TO-92', K.transistor({ live: { heat: 0.5 } }), {leg: 3, body: 1}, [/>PN</, />2222A</, /data-hook="heat"/]],
  ['Transistor TO-220', K.transistor({ package: 'to-220' }), {leg: 3, body: 1, tab: 1}, [/IRLZ44N/, /DC\d\d[A-Z]\d{3}/ /* lot code */, /data-hook="heat"/]],
  ['LedStrip', K.ledStrip({colors:['#ff0000','#00ff00','#0000ff']}), {board: 1, pad: 27, body: 8}, [/data-pixel="7"/, /data-hook="px-0"/, /data-level=/, />DIN</, />DOUT</]],
  ['NeopixelMeter', K.neopixelMeter({fps:60,pixels:16,amps:0.31,watts:1.55,peakAmps:0.42,limitAmps:0.5,status:'near'}), {body: 1}, [/data-status="near"/, /data-fps="60"/, /data-amps=/, />DIN</, />peak 420 mA of 0.5 A</]],
  ['RelayModule', K.relayModule({indicators:{power:true,status:true}}), {board: 1, mark: 1, hole: 4, body: 1, smd: 5, chip: 1, indicator: 2, terminal: 1, jumper: 1, pin: 3, trace: 3}, [/SRD-05VDC/, /data-lit-state="power-led"/, /data-lit-state="status-led"/, />NC</, />COM</, />NO</, />IN</]],
  ['Multimeter', K.multimeter({mode:'current',reading:'12.34',redJack:'mA'}), {body: 1, display: 1, dial: 1, socket: 3, plug: 2}, [/data-reading="12.34"/, /data-unit="mA"/, /data-mode="current"/, /data-jack="COM"/, />mA</, />AUTO</, /400mA MAX/, /data-part="plug" data-lead="red" data-jack="mA"/, /data-part="plug" data-lead="black" data-jack="COM"/, /data-hook="jack-V"/, /data-hook="plug-red"/, /red lead in mA/]],
  ['TestLead', leadArt(K, { width: 40, height: 34, at: { x: 4, y: 6 }, red: { x: 30, y: 3 } }), {}, [/data-hook="probe-tip"/, /data-pose="rest"/, /data-pose="touch"/, /data-hook="lead-cable"/, /data-lead="black"/, /data-lead="red"/]],
  ['LogicAnalyzer', K.logicAnalyzer({samples:12345,state:'recording',lit:[1,0,1,1,0,0,0,1]}), {body: 1, usb: 1, socket: 1, indicator: 8}, [/data-channel="7"/, /data-samples="12345"/, /data-state="recording"/, />D7</, />GND</, />REC</, />Analyzer</, /24MHz 8CH/]],
  ['RfidModule', K.rfidModule(), {board: 1, hole: 4, mark: 1, chip: 1, crystal: 1, smd: 19, indicator: 1, pin: 8, trace: 8}, [/data-hook="antenna"/, /data-hook="field"/, /RC522/, />SDA</, /RFID-RC522/, /HW-126/]],
  ['OledSquare', K.oledSquare({caption:'128x128'}), {board: 1, hole: 4, mark: 1, body: 1, smd: 1, pin: 4}, [/data-hook="display"/, /data-width="128"/, /data-height="128"/, /data-hook="glass"/]],
  ['OledBreakout 4-pin', K.oledBreakout({pins:['GND','VCC','SCL','SDA']}), {board: 1, hole: 4, mark: 1, body: 1, pin: 4}, [/data-hook="display"/, />SDA</]],
  ['Max7219Matrix', K.max7219Matrix({lit:[['00100100','00100100','00000000','10000001','01000010','00111100','00000000','00000000']]}), {board: 1, leg: 10, chip: 1, hole: 2, mark: 1, body: 1}, [/MAX7219/, /data-hook="face-0"/, /data-led="0-7-7"/, /data-lit="true"/, />DIN</, />DOUT</]],
  ['Tm1637Module', K.tm1637Module({value:'1234',colon:true}), {board: 1, mark: 1, hole: 2, leg: 4, body: 1, smd: 2, via: 1}, [/data-segment="3-6"/, /data-colon="true"/, /data-digit="4"/, />DIO</]],
  ['NokiaModule', K.nokiaModule({caption:'Hello'}), {board: 1, hole: 4, mark: 1, body: 1, pin: 8, pad: 8, smd: 4}, [/data-hook="glass"/, /data-hook="display"/, /data-width="84"/, />BL</]],
  ['EpaperModule', K.epaperModule({caption:'e-paper'}), {board: 1, hole: 4, mark: 1, smd: 1, body: 1, pin: 8}, [/data-hook="paper"/, /data-hook="display"/, /data-width="296"/, />BUSY</]],
  ['Breadboard', K.breadboard(), {body: 1}, [/>a</, />j</, />60</, />\+</]],
  ['Nucleo64Board', K.nucleo64BoardTemplate({label:'C031C6 BOARD',chipLabel:'STM32C031C6',left:[['PD0','PD1'],['PD2','PD2'],['VDD','E5V'],['PA14','GND'],[null,null],[null,'IOREF'],['PA13','NRST'],['PC6','3V3'],[null,'5V'],['GND','GND'],[null,'GND'],['PC13','VIN'],['PC14',null],[null,'PA0'],['PF0','PA1'],['PF1','PA4'],['PB11','PB0'],['PA2','PA11'],[null,'PA12']],right:[['PD3','PA3'],['PB8','PC15'],['PB9','PB12'],['AVDD','5V'],['GND',null],['PA5','PF3'],['PA6','PA8'],['PA7','PB12'],['PB0',null],['PC7','GND'],['PA9','PB2'],['PA15','PB1'],['PB5','PB15'],['PB4','PB14'],['PB10','PB13'],['PB3','AGND'],['PA10',null],['PB6',null],['PB7',null]],power:['IOREF','NRST','3V3','5V','GND','GND','VIN'],analog:['A0','A1','A2','A3','A4','A5'],digitalHigh:['D15','D14','AVDD','GND','D13','D12','D11','D10','D9','D8'],digitalLow:['D7','D6','D5','D4','D3','D2','D1','D0'],indicators:{power:true,user:true}}), {board: 1, mark: 1, hole: 3, via: 6, usb: 1, chip: 2, crystal: 2, smd: 8, indicator: 3, icsp: 2, button: 2, pin: 107}, [/data-hook="user-led"/, /data-lit-state="powered"/, /data-hook="reset-button"/, /data-hook="user-button"/, /DEBUGGER/, />STM</, />32C031C6</, />CN7</, />CN10</, />A5</, />D15</, />D0</, /C031C6 BOARD/]],
  ['Nucleo32Board', K.nucleo32BoardTemplate({label:'L031K6 BOARD',chipLabel:'STM32L031K6',left:['D1','D0','RST','GND','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12'],right:['VIN','GND','RST','5V','A7','A6','A5','A4','A3','A2','A1','A0','REF','3V3','D13'],indicators:{power:true}}), {board: 1, usb: 1, chip: 2, button: 1, indicator: 3, pin: 32, trace: 30, mark: 1}, [/DEBUGGER/, /VCP_TX/, /data-hook="reset-button"/, /data-hook="user-led"/, /data-lit-state="powered"/]],
  ['PicoBoard', K.picoBoardTemplate({label:'PICO-CLASS',chipLabel:'RP2040',left:['GP0','GP1','GND','GP2','GP3','GP4','GP5','GND','GP6','GP7','GP8','GP9','GND','GP10','GP11','GP12','GP13','GND','GP14','GP15'],right:['VBUS','VSYS','GND','3V3_EN','3V3','ADC_VREF','GP28','GND','GP27','GP26','RUN','GP22','GND','GP21','GP20','GP19','GP18','GND','GP17','GP16'],indicators:{user:true}}), {board: 1, hole: 4, usb: 1, button: 1, chip: 2, indicator: 1, pin: 43, trace: 40, mark: 1}, [/RP2040/, /data-hook="boot-button"/, /data-hook="user-led"/, />DEBUG</]],
  ['DevBoard DevKitC', K.devBoardTemplate({moduleSize:'wroom',usb:'dual-micro',buttons:['BOOT','RESET'],finish:'black',label:'DEVKITC-1',chipLabel:'ESP32-S3-WROOM-1',controller:'module',pinKind:'pad',widthPitches:10.6,left:['3V3','3V3','RST','4','5','6','7','15','16','17','18','8','3','46','9','10','11','12','13','14','5V','GND'],right:['GND','TX','RX','1','2','42','41','40','39','38','37','36','35','0','45','48','47','21','20','19','GND','GND'],indicators:{power:true}}), {board: 1, hole: 4, mark: 1, via: 1, antenna: 1, module: 1, smd: 2, indicator: 2, button: 2, usb: 1, chip: 1, crystal: 1, pin: 44}, [/ESP32-S3-WROOM-1/, />46</, /data-hook="rgb-led"/]],
  ['Relay', K.relay({ energised: true }), {body: 1}, [/data-hook="relay"/, /data-energised="true"/, /KS2E-M-DC5/, /DPDT 5V/, /DC\d\d[A-Z]\d{3}/, />NO2</, />COIL1</]],
];
let fails = 0;
// The DeepCircuits preview keeps each unoccupied board under 30k characters.
// Check CSS variables too, since the editor includes fallback colours.
for (const variant of ['breadboard', 'breadboard-half', 'breadboard-mini']) {
  const { svg } = K.withTokenMode('vars', { prefix: 'kit-' }, () => K.breadboard({ variant, splitRails: true }));
  const expected = { breadboard: 830, 'breadboard-half': 400, 'breadboard-mini': 170 }[variant];
  if ((svg.match(/M[\d.]+ [\d.]+h3v3h-3z/g) || []).length !== expected) {
    fails++;
    console.log(`${variant}: expected ${expected} explicit socket openings`);
  }
  if (svg.length >= 30_000) {
    fails++;
    console.log(`${variant}: preview SVG is ${svg.length} characters, expected under 30000`);
  }
}
const jumper = K.resistor({ohms: 0}).svg;
if ((jumper.match(/data-band=/g) || []).length !== 1 || !jumper.includes(`fill="${K.tokens()['band-black']}" data-band="1"`)) {
  fails++;
  console.log('MISSING zero-ohm jumper: one black band');
}
for (const span of [3, 4, 12]) {
  const hot = K.resistor({ span, live: { heat: 1 } }).svg;
  const body = /data-part="body"><path d="([^"]+)"/.exec(hot);
  const heat = /<path d="([^"]+)"[^>]+data-hook="heat"/.exec(hot);
  if (!body || heat?.[1] !== body[1]) {
    fails++;
    console.log(`Resistor at span ${span}: heat must follow the body outline`);
  }
}
for (const [name, art, counts, patterns] of SPEC) {
  const missing = [];
  for (const [part, n] of Object.entries(counts)) { const c = count(art.svg, part); if (c < n) missing.push(`${part} ${c}/${n}`); }
  for (const re of patterns) if (!has(art.svg, re)) missing.push('pattern ' + re);
  if (!/role="img" aria-label="[^"]+"/.test(art.svg)) missing.push('aria-label');
  if (/<style|style="|<animate|<image|<foreignObject/.test(art.svg)) missing.push('forbidden markup');
  if (missing.length) { fails++; console.log('MISSING', name + ':', missing.join(', ')); }
  else console.log('ok     ', name);
}
console.log(fails ? fails + ' templates short of their inventory' : 'every template carries its inventory');
process.exitCode = fails ? 1 : 0;
