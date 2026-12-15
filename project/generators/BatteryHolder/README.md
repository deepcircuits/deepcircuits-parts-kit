# BatteryHolder

A battery holder seen from above at its true size, with a red and a black lead leaving its top edge. The leads end one pitch (+) and two pitches (-) from the left at the top edge whatever the holder, so a host can change the cells without moving a pin.

The standard four-AA tray is 63 × 58 mm with 3.81 mm of exposed leads. The six-AA tray uses the 93 × 57 mm [DFRobot FIT0141](https://www.dfrobot.com/product-500.html) outline. Set `frame: 'legacy'` when opening a version 0.2 layout.

Choose `2xAA`, `4xAA` (the default), `6xAA`, the same sizes with the `-NiMH` suffix, `2x18650`, `CR2032` or `CR2025` through `cells`.

The cylindrical cells lie in series, each turned against its neighbour: a flat plate at the + end, a spring at the - end, and the tray's print along its bottom wall. No maker's name is printed on a cell.

The positive end of each cell has a brass band and a raised contact. Both polarities are marked. The CR2032 leads bend into the two strain reliefs while their pin coordinates match the AA tray.
