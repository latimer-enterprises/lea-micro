# Compare two bulbs with a light meter

### @diffs true
### @explicitHints true

## Compare two bulbs @showdialog

In this Latimer Energy Academy tutorial, you'll build a meter that estimates a bulb's energy and cost from light. You'll compare an incandescent bulb with an LED bulb, running each for ten minutes. You need a micro:bit V2, and your starter is an empty program.

## Set up the meter

Add a ``||leaSmartMeter:set up meter||`` block. Set 1 bulb with 60 W for the incandescent bulb, 10 per kWh, LED matrix and Wh. Choose OLED instead of LED matrix if you use an OLED screen.

```blocks
leaSmartMeter.setUpMeter(1, 60, 10,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
```

## Measure the light

Add a ``||basic:forever||`` block under the setup block. Inside it, add ``||leaSmartMeter:measure lights||`` and ``||basic:pause||`` set to **1000**. The forever block repeats while the micro:bit has power, and the pause waits one second.

```blocks
leaSmartMeter.setUpMeter(1, 60, 10,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
basic.forever(function () {
    leaSmartMeter.measureLights()
    basic.pause(1000)
})
```

## Show the energy on A

Add ``||input:on button A pressed||`` and put ``||leaSmartMeter:show energy||`` inside it. Press A to scroll the energy in Wh across the LED matrix; a reading takes a few seconds. The forever block keeps measuring while it scrolls, so the total keeps growing and the chart returns after.

```blocks
leaSmartMeter.setUpMeter(1, 60, 10,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
basic.forever(function () {
    leaSmartMeter.measureLights()
    basic.pause(1000)
})
input.onButtonPressed(Button.A, function () {
    leaSmartMeter.showEnergy()
})
```

## Show the cost on B

Add ``||input:on button B pressed||`` and put ``||leaSmartMeter:show cost||`` inside it. Press B to scroll the cost; 10 per kWh is far above a real price of about 0.15, so the cost shows in cents. The cost is an estimate from the light and the watts you entered, not a bill.

```blocks
leaSmartMeter.setUpMeter(1, 60, 10,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
basic.forever(function () {
    leaSmartMeter.measureLights()
    basic.pause(1000)
})
input.onButtonPressed(Button.A, function () {
    leaSmartMeter.showEnergy()
})
input.onButtonPressed(Button.B, function () {
    leaSmartMeter.showCost()
})
```

## Show the temperature on A+B

Add ``||input:on button A+B pressed||`` and put ``||leaSmartMeter:show temperature in F||`` inside it. The micro:bit reads its own temperature in °F by default, not the bulb's. To show °C, choose C in the block's dropdown.

```blocks
leaSmartMeter.setUpMeter(1, 60, 10,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
basic.forever(function () {
    leaSmartMeter.measureLights()
    basic.pause(1000)
})
input.onButtonPressed(Button.A, function () {
    leaSmartMeter.showEnergy()
})
input.onButtonPressed(Button.B, function () {
    leaSmartMeter.showCost()
})
input.onButtonPressed(Button.AB, function () {
    leaSmartMeter.showTemperature(leaSmartMeter.LeaTemperatureUnit.Fahrenheit)
})
```

## Place the micro:bit

Place the micro:bit near the bulb so its light sensor faces the bulb, and keep the light the same for both bulbs. Do not rest the micro:bit against the bulb or touch a hot bulb; ask an adult to move a hot bulb. Keep the micro:bit in the same place for both bulbs.

## Run the incandescent bulb

Download your program to the micro:bit. Run the incandescent bulb for ten minutes, then press A, B and A+B. Write down the three readings.

## Change to the LED bulb

In ``||leaSmartMeter:set up meter||``, change 60 W to 10 W to match the LED bulb in front of you. Download the program again; the download starts the energy and cost totals at zero. The block accepts 10 to 60 W.

```blocks
leaSmartMeter.setUpMeter(1, 10, 10,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour)
basic.forever(function () {
    leaSmartMeter.measureLights()
    basic.pause(1000)
})
input.onButtonPressed(Button.A, function () {
    leaSmartMeter.showEnergy()
})
input.onButtonPressed(Button.B, function () {
    leaSmartMeter.showCost()
})
input.onButtonPressed(Button.AB, function () {
    leaSmartMeter.showTemperature(leaSmartMeter.LeaTemperatureUnit.Fahrenheit)
})
```

## Run the LED bulb

Run the LED bulb for ten minutes, then press A, B and A+B. Write down the three readings.

## Compare energy and cost

In full light, the incandescent bulb should show about 10 Wh and $ 0.100 after ten minutes. The LED bulb should show about 1.67 Wh and $ 0.017. Dimmer light gives less energy and cost.

## Compare temperature

The micro:bit reads its own temperature, not the bulb's own temperature. An incandescent bulb gives off more heat, so the reading may climb higher when the micro:bit is close.

## What the meter measures

The meter estimates energy and cost from the light it sees and the watts you entered; it does not measure the bulb. Energy and cost keep growing while the meter runs.

```package
lea-smart-meter=github:latimer-enterprises/lea-micro/lea-smart-meter#v0.5.0
```

```template
// Add your meter code in the tutorial steps.
```
