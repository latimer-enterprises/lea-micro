# lea-smart-meter

LEA Smart Meter gives students two sets of blocks for power, energy and cost:

- The light blocks estimate energy and cost from the micro:bit's light sensor. They show results on the LED matrix or an OLED screen.
- The LEA Power Meter blocks measure voltage, current and power with an INA238 sensor board. They show results on an OLED screen.

for PXT/microbit

This extension needs a micro:bit V2.

## Light blocks

The light blocks are in the **LEA Smart Meter** category of the MakeCode toolbox. The **Basics** group has everything a first lesson needs:

- `set up meter` asks for the number of bulbs, the watts of each bulb and the price per kilowatt-hour (kWh). It also asks where to show the results and which energy unit to use.
- `measure lights` reads the light sensor and the thermometer, then updates the display and the data log.
- `show energy`, `show cost`, `show energy and cost` and `show temperature` each show one result.
- `show text` shows a title or a message.
- `show power bar` clears the chart on the LED matrix, or opens the energy page on the OLED.
- `reset meter` sets the energy and the cost back to zero and clears the charts.
- `price cost in` chooses the currency. The cost shows in US dollars, such as `$ 0.150`, until you choose another currency.

### On the LED matrix

The LED matrix shows a chart of the last five measurements. Each column is one measurement, and a taller column means more power. The `show` blocks scroll their result across the matrix, and then the chart comes back.

### On the OLED

The OLED opens with a title page. Four more pages show the energy, the cost, both together and the temperature. Each of the four pages has a graph, and each `show` block opens its page.

### In the data log

`measure lights` saves a row to the micro:bit data log every 5 seconds at most, up to 240 rows. Each row has the time, temperature, power, energy, cost and currency.

### More control

The **Setup**, **Meter** and **Views** groups let a class build its own meter. Students create a device and a meter, record readings and choose what the LED matrix shows.

The meter counts energy in watt-seconds and changes it to larger units. A watt-hour (Wh) is 3,600 watt-seconds, and a kilowatt-hour is 3,600,000 watt-seconds.

## Hardware

We don't currently sell our own accessories. The extensions support standard boards that all micro:bit users can buy:

- Adafruit 6349 INA238 DC Current Voltage Power Monitor: https://www.adafruit.com/product/6349
- Hosyond 0.96 inch I2C OLED display module, 128x64, white: https://link.amazon/B0dic2fh5. Latimer Energy Academy may earn a commission from purchases made through this link.

Both boards connect to the micro:bit over I2C, a connection that lets them share the same four pins:

- 3V to 3V
- GND to GND
- SCL to pin 19
- SDA to pin 20

Other 128x64 I2C screens with an SSD1306 chip also work when they use address 0x3C. The address is a number that the micro:bit uses to find the screen.

The two sets of blocks need different hardware:

- The light blocks need no extra hardware. They use the micro:bit's own light sensor and LED matrix, and they can also use the OLED screen.
- The LEA Power Meter blocks always need the OLED screen, and their measuring blocks also need the INA238 board.

## LEA Power Meter blocks

The LEA Power Meter blocks measure a USB device or a 12 V fridge with an INA238 sensor board. The **LEA Power Meter** category of the MakeCode toolbox has these groups:

- **Set up** starts the meter or a lesson and waits for the OLED screen.
- **Measure** reads power, voltage, current and shunt voltage from the INA238 board. The shunt is a small resistor on the board that the current flows through.
- **Work out** stores results, adds amounts and marks whether a rate is steady.
- **Show** puts results, savings, messages and graphs on the OLED screen.
- **Log** waits one minute and saves a data log row with the minute, power, voltage and current.
- **Check** checks each stored result and shows a clue for a wrong answer. Then it asks how sure the student is.
- **Calibration** asks the three Lesson 1 questions and shows the temperature and the light level.

## Reference

See the [LEA Smart Meter blocks reference](docs/reference/lea-smart-meter.md).

## Examples

### Light example

This program estimates energy and cost from the light sensor. It needs no extra board.

1. Follow steps 1 to 3 under [Test](#test) to add the extension and open JavaScript.
2. Replace all the code in the editor with this program.
3. If the simulator isn't running, press the **Start simulator** button (the play triangle).
4. Press **A** to see the energy and **B** to see the cost.

```typescript
// Estimate one 10 W bulb at $0.15 per kWh. No extra board is needed.
leaSmartMeter.setUpMeter(1, 10, 0.15,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
// Press A for the energy and B for the cost.
input.onButtonPressed(Button.A, function () {
    leaSmartMeter.showEnergy()
})
input.onButtonPressed(Button.B, function () {
    leaSmartMeter.showCost()
})
// Read the light sensor once a second. The log keeps a row every 5 seconds.
basic.forever(function () {
    leaSmartMeter.measureLights()
    basic.pause(1000)
})
```

### Power example

This program shows power, voltage and current on the OLED screen. It needs the OLED screen and the INA238 board.

1. Connect both boards to the micro:bit, as [Hardware](#hardware) shows.
2. Follow steps 1 to 3 under [Test](#test) to add the extension and open JavaScript.
3. Replace all the code in the editor with this program.
4. Choose **Download** and run the program on the micro:bit, because the MakeCode simulator can't read the INA238 board.

```typescript
// Needs an INA238 board and a 128x64 OLED on 3V, GND, pin 19 (SCL) and pin 20 (SDA).
leaPowerMeter.useOledScreen()
leaPowerMeter.startMeter(leaPowerMeter.Device.Usb5V)
// Show power, voltage and current one at a time while the meter answers.
basic.forever(function () {
    let watts = leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts)
    if (leaPowerMeter.meterReady()) {
        leaPowerMeter.showMessage("Power " + Math.round(watts * 10) / 10 + " W")
        basic.pause(1000)
        leaPowerMeter.showMessage("Voltage " + Math.round(leaPowerMeter.voltage() * 10) / 10 + " V")
        basic.pause(1000)
        leaPowerMeter.showMessage("Current " + Math.round(leaPowerMeter.current(leaPowerMeter.CurrentUnit.Amps) * 100) / 100 + " A")
        basic.pause(1000)
    } else {
        basic.pause(1000)
    }
})
```

## Test

1. Open [MakeCode for micro:bit](https://makecode.microbit.org), choose **New Project**, then choose **Create**.
2. Choose **Extensions**, paste `github:latimer-enterprises/lea-micro/lea-smart-meter#v0.4.0` into the search box, and select the `lea-micro-lea-smart-meter` card.
3. Switch from **Blocks** to **JavaScript**.
4. Select all the code in the editor and replace it with the contents of [test.ts](https://github.com/latimer-enterprises/lea-micro/blob/v0.4.0/lea-smart-meter/test.ts).
5. Wait for the simulator to start. If it doesn't start, press the **Start simulator** button (the play triangle).
6. Choose **Show data** below the simulator. The data pane opens with the serial console, which shows the text that the program prints.
7. Look for `lea-smart-meter test passed` in the console. The test passes when this line appears and no error shows.

The package has five more test files:

- `test-check.ts`
- `test-helpers.ts`
- `test-lessons.ts`
- `test-log.ts`
- `test-power.ts`

These five files are not listed in `pxt.json`, the file that tells MakeCode what is in the package. They need a simulated sensor, which the MakeCode simulator doesn't have. Our developers run them with a simulated sensor before each release.

## Hardware check

Do this check once with the real boards before a class uses the LEA Power Meter blocks.

1. Connect the white Hosyond OLED screen and the Adafruit 6349 INA238 board to the micro:bit, as [Hardware](#hardware) shows.
2. Open the [power example](#power-example) in MakeCode.
3. Connect a USB device whose current rating you know.
4. Choose **Download** and run the program on the micro:bit.
5. Watch the screen, which changes every second from power to voltage to current.
6. Check that the voltage is near 5 V and that the current isn't higher than the device's rating.

If a board doesn't respond, the micro:bit tells you which one to check:

- The OLED screen shows "NO METER" when the INA238 board doesn't respond.
- The LED matrix scrolls "PLUG IN SCREEN" when the OLED screen doesn't respond.

## Learn more

- [Latimer Energy Academy](https://latimerenergyacademy.com)
- [Latimer Energy Academy learning site](https://learn.latimerenergyacademy.com). You need an account to use the learning site.
- [Smart Meter Power Investigation project page](https://www.latimerenergyacademy.com/projects/smart-meter-power-investigation)

## License

This package is released under the MIT License. See `LICENSE.txt` for the full text.

The LEA logo and wordmark in `icon.png` are copyright Latimer Enterprises LLC and are not
covered by the MIT License.
