# Log your device on the Converter path

### @diffs true
### @explicitHints true

## Log your device @showdialog

In this tutorial, you'll build a loop that adds up your device's energy in kWh, or kilowatt-hours, each minute. Then you'll predict how much energy your device uses in a year and what that energy costs. The starter already does three things:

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
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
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
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    // @highlight
    leaPowerMeter.waitOneMinute()
    minute += 1
})
```

## Calculate the minute energy

Under ``||basic:change minute by 1||``, add ``||leaPowerMeter:set minute energy to||``. The minute energy is the kWh, or kilowatt-hours, your device uses in one minute. Build its value from these blocks:

- ``||leaPowerMeter:power in W||``, your device's power in watts.
- Divide blocks.
- The number **60**, because an hour has 60 minutes.
- The number **1000**, because 1000 Wh, or watt-hours, make 1 kWh.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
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
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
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
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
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

## Calculate the kWh a year

Add ``||leaPowerMeter:set kWh a year to||``. Build its value from these blocks:

- ``||leaPowerMeter:total||``, the kWh your device has used so far.
- The **minute** variable.
- ``||leaPowerMeter:setting hours on||``, the hours a day your device runs.
- Divide and multiply blocks.
- The number **60**, for the minutes in an hour.
- The number **365**, for the days in a year.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    leaPowerMeter.waitOneMinute()
    minute += 1
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0)
    leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 0)
    leaPowerMeter.logRow(minute)
    // @highlight
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, 0)
})
```

```ghost
let minute = 0
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, leaPowerMeter.result(leaPowerMeter.LessonResult.Energy))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, 0 / 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, minute)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, leaPowerMeter.setting(leaPowerMeter.LessonSetting.Price))
```

## Calculate the yearly cost

Add ``||leaPowerMeter:set yearly cost to||``. Build its value from these blocks:

- ``||leaPowerMeter:kWh a year||``.
- A multiply block.
- ``||leaPowerMeter:setting price||``, the price of 1 kWh.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showNextMeterScreen()
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
})
let minute = 0
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0)
basic.forever(function () {
    leaPowerMeter.waitOneMinute()
    minute += 1
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteEnergy, 0)
    leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 0)
    leaPowerMeter.logRow(minute)
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, 0)
    // @highlight
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlyCost, 0)
})
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlyCost, leaPowerMeter.result(leaPowerMeter.LessonResult.Energy))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlyCost, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlyCost, leaPowerMeter.setting(leaPowerMeter.LessonSetting.HoursOn))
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
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
```
