/** Chips the catalog draws from chipTemplate, each with its real pins in order from pin 1: DIP, SOIC or TSSOP. */
import { chipTemplate } from './core.js';

/** The chip package the caller picked, else the part's own. */
function packageOf(props, own) {
  return (props && props.package) || own;
}

// Chips, pin 1 first.

/** The NE555 timer, DIP-8. */
export function ne555Timer(props) {
  return chipTemplate({
    label: 'NE555',
    activeLow: ['RESET'],
    aliases: { TRIG: ['Trigger'], THR: ['Threshold'], DIS: ['Discharge'], CTRL: ['Control voltage'] },
    roles: { TRIG: 'input', OUT: 'output', RESET: 'input', CTRL: 'input', THR: 'input', DIS: 'open collector' },
    package: packageOf(props, 'dip'),
    pins: ['GND', 'TRIG', 'OUT', 'RESET', 'CTRL', 'THR', 'DIS', 'VCC'],
  });
}
/** The 74HC595 shift register, DIP-16. */
export function shiftRegister595(props) {
  return chipTemplate({
    label: '74HC595',
    activeLow: ['MR', 'OE'],
    aliases: { MR: ['SRCLR'], SHCP: ['SRCLK'], STCP: ['RCLK'], DS: ['SER'], OE: ['Output enable'] },
    roles: { MR: 'input', OE: 'input', SHCP: 'clock', STCP: 'clock', DS: 'input', Q7S: 'output' },
    package: packageOf(props, 'dip'),
    pins: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'GND', 'Q7S', 'MR', 'SHCP', 'STCP', 'OE', 'DS', 'Q0', 'VCC'],
  });
}
/** The 74HC165 shift register, DIP-16. */
export function shiftRegister165(props) {
  return chipTemplate({
    label: '74HC165',
    activeLow: ['PL', 'CE'],
    package: packageOf(props, 'dip'),
    pins: ['PL', 'CP', 'D4', 'D5', 'D6', 'D7', 'Q7_N', 'GND', 'Q7', 'DS', 'D0', 'D1', 'D2', 'D3', 'CE', 'VCC'],
  });
}
/** The NLSF595 LED driver, TSSOP-16; pin 13 is OE (active low). */
export function ledDriver595(props) {
  return chipTemplate({
    label: 'NLSF595',
    activeLow: ['OE', 'SCLR'],
    package: packageOf(props, 'tssop'),
    pins: ['QB', 'QC', 'QD', 'QE', 'QF', 'QG', 'QH', 'GND', 'SQH', 'SCLR', 'SCK', 'RCK', 'OE', 'SI', 'QA', 'VCC'],
  });
}
/** The ATtiny85, DIP-8, its pins by port name. */
export function attiny85(props) {
  return chipTemplate({
    label: 'ATtiny85',
    package: packageOf(props, 'dip'),
    pins: ['PB5', 'PB3', 'PB4', 'GND', 'PB0', 'PB1', 'PB2', 'VCC'],
  });
}

const HC_QUAD_PINS = ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'];
const HC_HEX_PINS = ['1A', '1Y', '2A', '2Y', '3A', '3Y', 'GND', '4Y', '4A', '5Y', '5A', '6Y', '6A', 'VCC'];
export function cd4017() {
  return chipTemplate({
    label: 'CD4017',
    pins: ['Q5', 'Q1', 'Q0', 'Q2', 'Q6', 'Q7', 'Q3', 'VSS', 'Q8', 'Q4', 'Q9', 'CO', 'INH', 'CLK', 'RST', 'VDD'],
  });
}
export function cd4011() {
  return chipTemplate({
    label: 'CD4011',
    pins: ['1A', '1B', '1Y', '2Y', '2A', '2B', 'VSS', '3A', '3B', '3Y', '4Y', '4A', '4B', 'VDD'],
  });
}
export function cd4013() {
  return chipTemplate({
    label: 'CD4013',
    pins: ['Q1', 'Q1_N', 'CLK1', 'R1', 'D1', 'S1', 'VSS', 'S2', 'D2', 'R2', 'CLK2', 'Q2_N', 'Q2', 'VDD'],
  });
}
export function cd4511() {
  return chipTemplate({
    label: 'CD4511',
    pins: [
      'B',
      'C',
      'LT',
      'BI',
      'LE',
      'D',
      'A',
      'VSS',
      'SEG_E',
      'SEG_D',
      'SEG_C',
      'SEG_B',
      'SEG_A',
      'SEG_G',
      'SEG_F',
      'VDD',
    ],
    labels: ['B', 'C', 'LT', 'BI', 'LE', 'D', 'A', 'VSS', 'e', 'd', 'c', 'b', 'a', 'g', 'f', 'VDD'],
  });
}
export function hc00() {
  return chipTemplate({ label: '74HC00', pins: HC_QUAD_PINS });
}
export function hc02() {
  return chipTemplate({
    label: '74HC02',
    pins: ['1Y', '1A', '1B', '2Y', '2A', '2B', 'GND', '3A', '3B', '3Y', '4A', '4B', '4Y', 'VCC'],
  });
}
export function hc04() {
  return chipTemplate({ label: '74HC04', pins: HC_HEX_PINS });
}
export function hc08() {
  return chipTemplate({ label: '74HC08', pins: HC_QUAD_PINS });
}
export function hc14() {
  return chipTemplate({ label: '74HC14', pins: HC_HEX_PINS });
}
export function hc32() {
  return chipTemplate({ label: '74HC32', pins: HC_QUAD_PINS });
}
export function hc86() {
  return chipTemplate({ label: '74HC86', pins: HC_QUAD_PINS });
}
export function hc283() {
  return chipTemplate({
    label: '74HC283',
    pins: ['S2', 'B2', 'A2', 'S1', 'A1', 'B1', 'CIN', 'GND', 'COUT', 'S4', 'B4', 'A4', 'S3', 'A3', 'B3', 'VCC'],
  });
}
export function hc161() {
  return chipTemplate({
    label: '74HC161',
    activeLow: ['MR', 'PE'],
    pins: ['MR', 'CP', 'D0', 'D1', 'D2', 'D3', 'CEP', 'GND', 'PE', 'CET', 'Q3', 'Q2', 'Q1', 'Q0', 'TC', 'VCC'],
  });
}
export function hc173() {
  return chipTemplate({
    label: '74HC173',
    activeLow: ['OE1', 'OE2', 'E1', 'E2'],
    pins: ['OE1', 'OE2', 'Q0', 'Q1', 'Q2', 'Q3', 'CP', 'GND', 'E1', 'E2', 'D3', 'D2', 'D1', 'D0', 'MR', 'VCC'],
  });
}
export function hc138() {
  return chipTemplate({
    label: '74HC138',
    activeLow: ['E1', 'E2', 'Y0', 'Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7'],
    pins: ['A0', 'A1', 'A2', 'E1', 'E2', 'E3', 'Y7', 'GND', 'Y6', 'Y5', 'Y4', 'Y3', 'Y2', 'Y1', 'Y0', 'VCC'],
  });
}
export function as6c62256() {
  return chipTemplate({
    label: 'AS6C62256',
    wide: true,
    activeLow: ['CE', 'OE', 'WE'],
    pins: [
      'A14',
      'A12',
      'A7',
      'A6',
      'A5',
      'A4',
      'A3',
      'A2',
      'A1',
      'A0',
      'DQ0',
      'DQ1',
      'DQ2',
      'VSS',
      'DQ3',
      'DQ4',
      'DQ5',
      'DQ6',
      'DQ7',
      'CE',
      'A10',
      'OE',
      'A11',
      'A9',
      'A8',
      'A13',
      'WE',
      'VCC',
    ],
  });
}
export function hc4051() {
  return chipTemplate({
    label: '74HC4051',
    pins: ['Y4', 'Y6', 'Z', 'Y7', 'Y5', 'E', 'VEE', 'GND', 'S2', 'S1', 'S0', 'Y3', 'Y0', 'Y1', 'Y2', 'VCC'],
  });
}
export function l293d() {
  return chipTemplate({
    label: 'L293D',
    pins: [
      'EN12',
      '1A',
      '1Y',
      'GND',
      'GND.2',
      '2Y',
      '2A',
      'VCC2',
      'EN34',
      '3A',
      '3Y',
      'GND.3',
      'GND.4',
      '4Y',
      '4A',
      'VCC1',
    ],
    labels: [
      '1,2EN',
      '1A',
      '1Y',
      'GND',
      'GND',
      '2Y',
      '2A',
      'VCC2',
      '3,4EN',
      '3A',
      '3Y',
      'GND',
      'GND',
      '4Y',
      '4A',
      'VCC1',
    ],
  });
}

/** Both sections with their common supplies, in package order. */
function dualAnalog(label, negative, positive) {
  return chipTemplate({
    label,
    pins: ['1OUT', '1IN−', '1IN+', negative, '2IN+', '2IN−', '2OUT', positive],
    roles: {
      '1OUT': 'output',
      '2OUT': 'output',
      '1IN−': 'inverting input',
      '2IN−': 'inverting input',
      '1IN+': 'non-inverting input',
      '2IN+': 'non-inverting input',
      [negative]: 'negative supply',
      [positive]: 'positive supply',
    },
  });
}
export function lm358Dip() {
  return dualAnalog('LM358', 'V−', 'V+');
}
export function lm393Dip() {
  return dualAnalog('LM393', 'GND', 'VCC');
}
