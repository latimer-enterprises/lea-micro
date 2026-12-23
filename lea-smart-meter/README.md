# lea-smart-meter

Estimate energy and cost from the micro:bit's light sensor, or measure volts, current and
power with an INA238 sensor board, and show the results on the micro:bit matrix or on a
panel.

for PXT/microbit

## Blocks

Basics runs a lesson from three numbers, and the setup block chooses the display:

- Set up meter with ... on the LED matrix needs no panel and never opens the I2C bus.
- Set up meter with ... on the OLED lays out four reading pages on a 128x64 panel:
  energy, cost, the combined readings, and temperature, plus a title page. The panel
  opens on the title page.
- Show text opens the title page with the message, or scrolls it on the matrix; a reading
  block clears the title before showing a reading page.
- Measure lights reads the light sensor and thermometer, adds a column to the strip
  chart, and logs the measurement.
- Show energy scrolls the energy on the matrix, or turns to the energy page with its value
  and plot; show cost does the same for the cost page; show energy and cost opens the
  combined page; show temperature scrolls it or turns to page four.
- Reset meter clears the totals without adding a spike.

Advanced keeps every part visible for a class that outgrows the simple blocks: a device, a
meter, the views, and the panel widgets.

Costs print in US dollars by default, such as `$ 0.15`; the price cost block picks
another currency when a class needs one. The matrix
keeps a five-column strip chart, so the level rises and falls as time runs across, and the
data logging pane fills with one row per measurement.

Energy accumulates in watt-seconds, so one unit of time never mixes with another: divide by
3,600 for watt-hours and by 3,600,000 for kilowatt-hours.

## LEA Power Meter blocks

The LEA Power Meter blocks measure a USB device or a 12 V fridge with an INA238 sensor board.
They use these groups in the MakeCode toolbox:

- **Set up** starts the meter for a USB device or the 12 V fridge and chooses the OLED screen.
- **Measure** reads power, voltage, current and shunt voltage from the INA238 board.
- **Work out** stores results, adds amounts and tracks a steady rate.
- **Show** puts results, savings, messages and graphs on the OLED screen.
- **Log** waits one minute and writes a data log row with the minute, power, voltage and current.
- **Check** checks each stored result, shows a clue for a wrong answer and asks how sure the student is.
- **Calibration** starts the Lesson 1 calibration questions and shows the sensor values.

## License

This package is released under the MIT License. See `LICENSE.txt` for the full text.

The LEA logo and wordmark in `icon.png` are copyright Latimer Enterprises LLC and are not
covered by the MIT License.
