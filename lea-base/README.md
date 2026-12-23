# lea-base

The clock, the units and the log that every Latimer Energy Academy lesson shares.

for PXT/microbit

## Blocks

- A stopwatch counts up, holds its total when it stops, and a reset returns it to zero.
  Every block works on the same stopwatch, so a lesson never names a variable.
- A timer counts down from the seconds a student sets and fires once; an `on timer ends`
  block runs when it reaches zero.
- A reading prints with its unit, so a panel can show `24.5 W` or `1.5 kWh`.
- A cost prints in the currency a student picks, such as `$ 0.15` or `€ 0.02`.
- The measured log keeps one row per interval, stops when it is full, and prints CSV.

## License

This package is released under the MIT License. See `LICENSE.txt` for the full text.

The LEA logo and wordmark in `icon.png` are copyright Latimer Enterprises LLC and are not
covered by the MIT License.
