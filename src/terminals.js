/** Conservative defaults for schematic signal classes. A part's explicit wiring takes precedence. */
export function pinSignal(name) {
  if (/^(GND|VSS)(\.\d+)?$/.test(name)) return 'ground';
  if (/^(VCC|VDD|V\+|3V3|3\.3V|5V|VBUS|VSYS|VBAT)(\.\d+)?$/.test(name)) return 'power';
  if (/^(SDA|SCL)$/.test(name)) return 'i2c';
  return 'passive';
}

/** Keep the printed name, physical number and optional electrical meaning separate. */
export function terminal(pin) {
  // An unused header position can still be printed with a + on the PCB.
  if (pin.role === 'not connected') return { ...pin, signal: 'passive' };
  const signal = pinSignal(pin.name);
  return {
    ...(signal !== 'passive' && { signal }),
    ...pin,
    ...(pin.name === 'GND' && { aliases: pin.aliases ?? ['Ground'] }),
    ...(pin.name === '+' && { polarity: 'positive' }),
    ...(pin.name === '-' && { polarity: 'negative' }),
  };
}
