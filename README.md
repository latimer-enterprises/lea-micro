# Latimer Energy Academy micro:bit extensions

This repository has three MakeCode extensions and nine tutorials for Latimer Energy Academy projects. With the extensions, students can do four things:

- Time events with a stopwatch and a timer.
- Show readings on a screen.
- Estimate energy and cost from light.
- Measure power with a sensor board.

LEA Smart Meter needs a micro:bit V2, so the `lea-micro` package also needs one. LEA Base and LEA Display also compile for micro:bit V1, but we haven't tested them on a V1 board.

The [changelog](CHANGELOG.md) lists what each release includes.

## The packages

- `lea-micro` installs the three extensions and the nine tutorials in one step.
- `lea-base` adds a stopwatch, a timer, units for readings and a log.
- `lea-display` shows text, readings and graphs on an OLED or LCD screen.
- `lea-smart-meter` gives students two ways to work with power, energy and cost:
  - The light blocks estimate energy and cost from the micro:bit's own light sensor. Students enter how many bulbs they have, the watts of each and the price of electricity.
  - The LEA Power Meter blocks measure voltage, current and power with the INA238 sensor board. They also check student answers.

## Install a package

1. Open [MakeCode for micro:bit](https://makecode.microbit.org), choose **New Project**, then choose **Create**.
2. Choose **Extensions** and paste one of these GitHub references into the search box.
3. Select the card that appears.

```
github:latimer-enterprises/lea-micro#v0.5.0
github:latimer-enterprises/lea-micro/lea-base#v0.5.0
github:latimer-enterprises/lea-micro/lea-display#v0.5.0
github:latimer-enterprises/lea-micro/lea-smart-meter#v0.5.0
```

Each reference installs these packages:

- The `lea-micro` reference installs every extension and all nine tutorials.
- The `lea-base` reference installs only LEA Base.
- The `lea-display` reference installs LEA Display and LEA Base.
- The `lea-smart-meter` reference installs all three extensions.

The older `v0.3.0` install references still work.

## Hardware

We don't currently sell our own accessories. The extensions support standard boards that all micro:bit users can buy:

- Adafruit 6349 INA238 DC Current Voltage Power Monitor: https://www.adafruit.com/product/6349
- Hosyond 0.96 inch I2C OLED display module, 128x64, white: https://link.amazon/B0dic2fh5. Latimer Energy Academy may earn a commission from purchases made through this link.

Students use these boards in Latimer Energy Academy projects to measure voltage, current and power, and to show their results.

Both boards connect to the micro:bit over I2C, a connection that lets them share the same four pins:

- 3V to 3V
- GND to GND
- SCL to pin 19
- SDA to pin 20

Other 128x64 I2C screens with an SSD1306 chip also work when they use address 0x3C. The address is a number that the micro:bit uses to find the screen.

The two sets of blocks need different hardware:

- The light blocks need no extra hardware. They use the micro:bit's own light sensor and LED matrix, and they can also use the OLED screen.
- The LEA Power Meter blocks always need the OLED screen, and their measuring blocks also need the INA238 board.

## Block reference

- [LEA Base blocks](lea-base/docs/reference/lea-base.md)
- [LEA Display blocks](lea-display/docs/reference/lea-display.md)
- [LEA Smart Meter blocks](lea-smart-meter/docs/reference/lea-smart-meter.md)

## Example

This program uses all three extensions. It shows a title on the OLED screen and starts a 10-second timer. It also estimates energy from light and draws a chart on the LED matrix.

1. Connect the OLED screen to the micro:bit, as [Hardware](#hardware) shows.
2. Follow steps 1 to 3 under [Test](#test) to add the extensions and open JavaScript.
3. Replace all the code in the editor with this program.
4. Choose **Download** and run the program on the micro:bit.

```typescript
// Show a title on the OLED while the light meter estimates energy.
let panel = leaDisplay.openOledPanel()
leaDisplay.writeText(panel, 1, "LEA energy")
leaBase.startTimer(10)
leaSmartMeter.setUpMeter(1, 10, 0.15,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
basic.forever(function () {
    leaSmartMeter.measureLights()
    basic.pause(1000)
})
```

## Test

1. Open [MakeCode for micro:bit](https://makecode.microbit.org), choose **New Project**, then choose **Create**.
2. Choose **Extensions**, paste `github:latimer-enterprises/lea-micro#v0.5.0` into the search box, and select the `lea-micro` card.
3. Switch from **Blocks** to **JavaScript**.
4. Select all the code in the editor and replace it with the contents of [test.ts](https://github.com/latimer-enterprises/lea-micro/blob/v0.5.0/test.ts).
5. Wait for the simulator to start. If it doesn't start, press the **Start simulator** button (the play triangle).
6. Choose **Show data** below the simulator. The data pane opens with the serial console, which shows the text that the program prints.
7. Look for `lea-micro test passed` in the console. The test passes when this line appears and no red error card shows.

## Learn more

- [Latimer Energy Academy](https://latimerenergyacademy.com)
- [Latimer Energy Academy learning site](https://learn.latimerenergyacademy.com). You need an account to use the learning site.
- [Smart Meter Power Investigation project page](https://www.latimerenergyacademy.com/projects/smart-meter-power-investigation)

## Tutorials

Each tutorial guides a student through one program, step by step. In the calibration tutorial, students explore a finished program. In the other eight, students add blocks to a starter program.

| Lesson | Tutorial | Link |
| --- | --- | --- |
| 1 | Take a tour of the calibration program | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/calibration) |
| 2 | Calculate the cost on the Counter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/counter-2) |
| 2 | Calculate your device's cost on the Converter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/converter-2) |
| 2 | Calculate the start energy on the Modeler path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/modeler-2) |
| 3 | Log your device on the Counter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/counter-3) |
| 3 | Log your device on the Converter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/converter-3) |
| 3 | Log your device on the Modeler path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/modeler-3) |
| 5 | Pay back the savings plan | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/savings) |
| — | Compare two bulbs with a light meter | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/light-to-energy) |

## License

The code in this repository uses the [MIT License](LICENSE). The MIT License doesn't cover the Latimer Energy Academy logo and name in each package's `icon.png`. See [NOTICE.md](NOTICE.md).
