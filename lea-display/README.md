# lea-display

Drive an I2C panel through one driver per panel, arrange labelled readings in pages, and
plot real curves.

for PXT/microbit

## Blocks

- Write group: **write text** puts a line of text on a numbered line, and **write number**
  puts a rounded number there. Both draw at once and need no widget or refresh block.
  Lines count from 1; an OLED has eight and a 16x2 LCD has two.
- Setup opens a 128x64 OLED or a 16x2 LCD at its I2C address.
- A layout arranges widgets in rows, columns or a grid, and a widget that does not fit is
  refused rather than clipped.
- Four text sizes spend one, two, three or four cells.
- Widget blocks build a reading with a label, a value, a unit and a size; **label** and
  **value** change the text and the number, then **refresh** draws the page.
- Plots draw bars or lines from a windowed history, so a hundred points make a curve.
  A plot leaves a full character-row gap under its label. Lines scale between
  their lowest and highest point and center a flat series, so a flat
  temperature line does not touch its C or F unit.
- Paging turns the page on a dwell, and long labels scroll.

For a quick title or one sensor value, use the Write group. Use widgets when the
reading needs a unit, a layout, a plot or several pages. A direct write covers its
row, so it can sit above a page; a later page turn keeps it there.

A panel whose driver never answers on the bus reports `unavailable`, so a program can say
which address went quiet.

## License

This package is released under the MIT License. See `LICENSE.txt` for the full text.

The LEA logo and wordmark in `icon.png` are copyright Latimer Enterprises LLC and are not
covered by the MIT License.
