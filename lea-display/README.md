# lea-display

LEA Display shows text, readings and graphs on a small screen that you connect to the micro:bit. It works with a 128x64 OLED screen or a 16x2 LCD screen. The blocks call the screen a panel.

for PXT/microbit

## Blocks

For a quick title or one sensor value, use the **Write** blocks. Use widgets when you want a unit, a layout, a graph or several pages. A widget shows a label and a value together, such as `POWER 24.5 W`.

### Setup

- `open OLED panel` opens a 128x64 OLED screen, and `open LCD panel` opens a 16x2 LCD screen.
- Save the panel in a variable, because the other blocks ask for it.

### Write

- `write text` puts text on a line, and `write number` puts a number there, rounded to two decimals.
- Line 1 is the top line. The OLED has eight lines, and the LCD has two.
- Both blocks draw right away, so you don't need `refresh`.
- The text covers anything else on its line and stays there when the page turns. To clear the line, write empty text to it.

### Layout and Widgets

- `arrange panel` places widgets in rows, columns or a grid.
- The `add` block in the Widgets group puts a widget on a page. If the widget doesn't fit, the page stays the same.
- In rows or a grid, a widget's size sets how many lines its text can fill, from one (small) to four (extra large). The letters stay the same height.
- The `label`, `value`, `unit` and `size` blocks change a widget. Run `refresh` to draw the change.
- The `scroll` block moves text that is too long for its line. The text moves one character each time `refresh` runs.

### Plots

- The `plot` block adds a graph to a page of the OLED, and the `add` block in the Plots group adds a value to the graph.
- You choose how many of the newest values the graph shows. A line graph shows up to 100, and a bar graph shows up to 25.
- A line graph stretches to fit its lowest and highest values. If every value is the same, the line runs across the middle.

### Pages

- `give panel pages` sets the number of pages, and `show page` chooses one. The first page is page 0.
- `turn panel pages` turns the pages after the number of seconds you choose. The pages turn only when your program runs `refresh`.

### If the screen doesn't respond

If the screen doesn't respond when the program draws on it, the panel's state is `unavailable`. The `state of panel` block gives you this state, and `panel is ready` becomes false. Check the four wires and the screen's I2C address, then restart the program.

## Hardware

LEA Display works with the white Hosyond 0.96 inch OLED display module: https://link.amazon/B0dic2fh5. Latimer Energy Academy may earn a commission from purchases made through this link.

Connect the screen to the micro:bit with four wires:

- 3V to 3V
- GND to GND
- SCL to pin 19
- SDA to pin 20

The screen uses I2C, a connection that sends data over the SCL and SDA wires. Each I2C screen has an address, which is a number that the micro:bit uses to find it.

- Other 128x64 I2C screens with an SSD1306 chip also work when they use address 0x3C.
- The 16x2 character LCD at I2C address 0x27 also works.

## Reference

See the [LEA Display blocks reference](docs/reference/lea-display.md).

## Example

This program shows a title on line 1 of the OLED. It updates the light level on line 3 every second.

1. Connect the screen to the micro:bit, as [Hardware](#hardware) shows.
2. Follow steps 1 to 3 under [Test](#test) to add the extension and open JavaScript.
3. Replace all the code in the editor with this program.
4. Choose **Download** and run the program on the micro:bit, because the MakeCode simulator doesn't show the screen.

```typescript
// Open the 128x64 OLED at I2C address 0x3C.
let panel = leaDisplay.openOledPanel()
// Line 1 is the title. The light level updates on line 3 every second.
leaDisplay.writeText(panel, 1, "Light level")
basic.forever(function () {
    leaDisplay.writeNumber(panel, 3, input.lightLevel())
    basic.pause(1000)
})
```

## Test

1. Open [MakeCode for micro:bit](https://makecode.microbit.org), choose **New Project**, then choose **Create**.
2. Choose **Extensions**, paste `github:latimer-enterprises/lea-micro/lea-display#v0.4.1` into the search box, and select the `lea-micro-lea-display` card.
3. Switch from **Blocks** to **JavaScript**.
4. Select all the code in the editor and replace it with the contents of [test.ts](https://github.com/latimer-enterprises/lea-micro/blob/v0.4.1/lea-display/test.ts).
5. Wait for the simulator to start. If it doesn't start, press the **Start simulator** button (the play triangle).
6. Choose **Show data** below the simulator. The data pane opens with the serial console, which shows the text that the program prints.
7. Look for `lea-display test passed` in the console. The test passes when this line appears and no error shows.

## Learn more

- [Latimer Energy Academy](https://latimerenergyacademy.com)
- [Latimer Energy Academy learning site](https://learn.latimerenergyacademy.com). You need an account to use the learning site.
- [Smart Meter Power Investigation project page](https://www.latimerenergyacademy.com/projects/smart-meter-power-investigation)

## License

This package is released under the MIT License. See `LICENSE.txt` for the full text.

The LEA logo and wordmark in `icon.png` are copyright Latimer Enterprises LLC and are not
covered by the MIT License.
