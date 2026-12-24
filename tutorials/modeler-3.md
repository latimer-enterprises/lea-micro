# Log your device on the Modeler path

### @diffs true
### @explicitHints true

## Log your device @showdialog

In this tutorial, you'll build a loop that adds up your device's energy each minute. Then you'll predict when your device's total reaches 1 Wh, or watt-hour, and 1 kWh, or kilowatt-hour. The starter already does three things:

- It starts the live meter.
- It changes the meter's screen when you press **A**.
- It checks your predictions when you press **A+B**.

## Start at zero

Under the setup block, add ``||leaPowerMeter:set total to||`` **0**. Then make a variable named **minute** and set it to **0** in ``||basic:on start||``.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
// @highlight
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
```

## Wait one minute

Add a ``||basic:forever||`` block. Inside it, add ``||leaPowerMeter:wait 1 minute||``, then change **minute** by **1**.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    // @highlight
    leaPowerMeter.waitOneMinute()
    minute += 1
})
```

## Calculate the minute energy

Under ``||basic:change minute by 1||``, add ``||leaPowerMeter:set minute energy to||``. The minute energy is the Wh, or watt-hours, your device uses in one minute. Build its value from these blocks:

- ``||leaPowerMeter:power in W||``, your device's power in watts.
- A divide block.
- The number **60**, because an hour has 60 minutes.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    leaPowerMeter.waitOneMinute()
    minute += 1
    // @highlight
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0)
})
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0 / 0)
```

## Add to the total

Add ``||leaPowerMeter:change total by||``, and use ``||leaPowerMeter:minute energy||`` as its value.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    leaPowerMeter.waitOneMinute()
    minute += 1
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0)
    // @highlight
    leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 0)
})
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, leaPowerMeter.result(leaPowerMeter.LessonResult.Total))
```

## Log the row

Add ``||leaPowerMeter:log row for minute||``, and use the **minute** variable.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    leaPowerMeter.waitOneMinute()
    minute += 1
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0)
    leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 0)
    // @highlight
    leaPowerMeter.logRow(minute)
})
```

## Calculate the minute of 1 Wh

Add ``||leaPowerMeter:set minute of 1 Wh to||``. First, use ``||leaPowerMeter:total||`` and the **minute** variable to calculate the Wh your device uses each minute. Then calculate how many minutes your device takes to use **1** Wh.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    leaPowerMeter.waitOneMinute()
    minute += 1
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0)
    leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 0)
    leaPowerMeter.logRow(minute)
    // @highlight
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteOf1Wh, 0)
})
```

```ghost
let minute = 0
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteOf1Wh, leaPowerMeter.result(leaPowerMeter.LessonResult.Energy))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteOf1Wh, 0 / 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteOf1Wh, minute)
```

## Calculate the days to 1 kWh

Add ``||leaPowerMeter:set days to 1 kWh to||``. First, use these blocks to calculate the Wh your device uses each day:

- ``||leaPowerMeter:total||``.
- The **minute** variable.
- The number **60**.
- ``||leaPowerMeter:setting hours on||``.

Then calculate how many days your device takes to use **1000** Wh, which is 1 kWh.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    leaPowerMeter.waitOneMinute()
    minute += 1
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0)
    leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 0)
    leaPowerMeter.logRow(minute)
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteOf1Wh, 0)
    // @highlight
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, 0)
})
```

```ghost
let minute = 0
leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, leaPowerMeter.result(leaPowerMeter.LessonResult.Energy))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, 0 / 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, minute)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, leaPowerMeter.setting(leaPowerMeter.LessonSetting.Price))
```

## Check your predictions

Download your code to the micro:bit and press **A+B**.

- A **Right** screen means your predictions are correct.
- A **Clue** screen shows what to fix. Change your blocks, download your code again, and check again.

## Your partner's logger

Your partner's micro:bit runs the **partner logger** program, which your teacher gives you as a `.hex` file. Set your partner's micro:bit about 30 cm (1 foot) in front of the device you're measuring. The partner logger records one reading a minute for ten minutes, while your meter logs its rows.

- Press **A** on your partner's micro:bit to log the temperature.
- Press **B** on your partner's micro:bit to log the light level.

```package
lea-smart-meter=github:latimer-enterprises/lea-micro/lea-smart-meter#v0.4.0
```

```template
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
```
