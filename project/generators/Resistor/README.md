# Resistor

A quarter-watt axial resistor with rounded shoulders and four colour bands. Provide `ohms` (default 1,000), `tolerance` (5 or 10 percent) and `span` (lead spacing in pitches, at least 3, default 4). At zero ohms the jumper has a single black band at the centre.

- The body is `resistor-body` with a `resistor-body-edge` stroke; the end caps are 1.3 mm wide and 2.5 mm tall, the middle 2.1 mm tall. The legs are tinned wire.
- The 6.3 mm body and the `data-hook="heat"` wash share one outline. Light follows the upper shoulders and shade follows the lower ones. Set `live.heat` between 0 and 1 to show the resistor warming up.
- The colours use `band-*` tokens. White, yellow, silver and gold have a `stroke-fine` edge.
- No value text on the part: the host draws the `value-caption` under it.
- Use Resistor for every through-hole resistor. A resistor on a module is a small `resistor-smd` chip drawn by Module.
- The bands read left to right as the code is read: first digit, second digit, multiplier, then the tolerance band after a wider gap (`data-band` 1 to 4 in that order).
