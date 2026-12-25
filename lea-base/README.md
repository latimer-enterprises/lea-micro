# lea-base

LEA Base adds blocks for a stopwatch, a timer, units and a log to MakeCode. The other Latimer Energy Academy extensions need LEA Base, so MakeCode adds it when you install them.

for PXT/microbit

## Blocks

The MakeCode toolbox sorts the LEA Base blocks into four groups.

### Stopwatch

- `start stopwatch` counts up from zero, or from the time the stopwatch already holds.
- `stop stopwatch` keeps the time, and `reset stopwatch` sets it back to zero.
- Every block in this group uses the same stopwatch, so you don't need a variable for it.

### Timer

- `start timer` counts down from the number of seconds you choose.
- The code inside `on timer ends` runs once when the timer reaches zero.

### Units

- `reading` adds a unit to a value, such as `24.5 W` or `1.5 kWh`.
- `round` rounds a number to the decimal places you choose.
- In JavaScript, `leaBase.formatMoney` adds a currency symbol to a cost, such as `$ 0.150` or `€ 0.020`.

### Log

- `new log` makes a log and sets how many rows it can hold.
- The `log` block adds one row with the time, temperature, power, energy and cost. A full log takes no more rows.
- `log as CSV` gives you the whole log as CSV, which is text that a spreadsheet can open.

You don't need an extra board or a display to use these blocks.

## Reference

See the [LEA Base blocks reference](docs/reference/lea-base.md).

## Example

This program runs a stopwatch and a 10-second timer.

1. Follow steps 1 to 3 under [Test](#test) to add the extension and open JavaScript.
2. Replace all the code in the editor with this program.
3. If the simulator isn't running, press the **Start simulator** button (the play triangle).
4. Press **A** to start the stopwatch, then press **B** to stop it and see the seconds.
5. Watch for a check mark, which appears when the timer reaches zero.

```typescript
// Press A to start the stopwatch. Press B to stop it and show the seconds.
input.onButtonPressed(Button.A, function () {
    leaBase.resetStopwatch()
    leaBase.startStopwatch()
})
input.onButtonPressed(Button.B, function () {
    leaBase.stopStopwatch()
    basic.showNumber(leaBase.stopwatchSeconds())
})
// When the 10-second timer ends, show a tick.
leaBase.onTimerEnds(function () {
    basic.showIcon(IconNames.Yes)
})
leaBase.startTimer(10)
```

## Test

1. Open [MakeCode for micro:bit](https://makecode.microbit.org), choose **New Project**, then choose **Create**.
2. Choose **Extensions**, paste `github:latimer-enterprises/lea-micro/lea-base#v0.4.1` into the search box, and select the `lea-micro-lea-base` card.
3. Switch from **Blocks** to **JavaScript**.
4. Select all the code in the editor and replace it with the contents of [test.ts](https://github.com/latimer-enterprises/lea-micro/blob/v0.4.1/lea-base/test.ts).
5. Wait for the simulator to start. If it doesn't start, press the **Start simulator** button (the play triangle).
6. Choose **Show data** below the simulator. The data pane opens with the serial console, which shows the text that the program prints.
7. Look for `lea-base test passed` in the console. The test passes when this line appears and no error shows.

## Learn more

- [Latimer Energy Academy](https://latimerenergyacademy.com)
- [Latimer Energy Academy learning site](https://learn.latimerenergyacademy.com). You need an account to use the learning site.
- [Smart Meter Power Investigation project page](https://www.latimerenergyacademy.com/projects/smart-meter-power-investigation)

## License

This package is released under the MIT License. See `LICENSE.txt` for the full text.

The LEA logo and wordmark in `icon.png` are copyright Latimer Enterprises LLC and are not
covered by the MIT License.
