# Price your device on the Converter path

### @diffs true
### @explicitHints true

## Price your device @showdialog

In this tutorial, you'll find what your own device costs. Your code for **A** already finds the kWh, or kilowatt-hours, for three sample devices. Now you'll code **B** to do the same for your device and find its cost, then press **A+B** to check your answers.

## Use your device

In ``||input:on button B pressed||``, add ``||leaPowerMeter:use my device||``. Then set ``||leaPowerMeter:kWh||`` the same way your **A** code does, by dividing ``||leaPowerMeter:device watt-hours||`` by **1000**.

```blocks
input.onButtonPressed(Button.A, function () {
    for (let index = 0; index < 3; index++) {
        leaPowerMeter.nextSampleDevice()
        leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, leaPowerMeter.deviceWattHours() / 1000)
        if (leaPowerMeter.result(leaPowerMeter.LessonResult.Kwh) < 1) {
            leaPowerMeter.showValue(leaPowerMeter.deviceWattHours(), leaPowerMeter.ShowUnit.Wh)
        } else {
            leaPowerMeter.showResult(leaPowerMeter.LessonResult.Kwh)
        }
    }
})
input.onButtonPressed(Button.B, function () {
    // @highlight
    leaPowerMeter.useMyDevice()
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, leaPowerMeter.deviceWattHours() / 1000)
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
    if (leaPowerMeter.answersAreRight()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
leaPowerMeter.setUpConverter(120, 0.1505, leaBase.LeaCurrency.Usd)
```

## Set the cost

Under the kWh block, add ``||leaPowerMeter:set cost to||``. Build its value from these blocks:

- ``||leaPowerMeter:kWh||``, the energy your device uses.
- A multiply block and ``||leaPowerMeter:setting price||``, the price of 1 kWh.

```blocks
input.onButtonPressed(Button.A, function () {
    for (let index = 0; index < 3; index++) {
        leaPowerMeter.nextSampleDevice()
        leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, leaPowerMeter.deviceWattHours() / 1000)
        if (leaPowerMeter.result(leaPowerMeter.LessonResult.Kwh) < 1) {
            leaPowerMeter.showValue(leaPowerMeter.deviceWattHours(), leaPowerMeter.ShowUnit.Wh)
        } else {
            leaPowerMeter.showResult(leaPowerMeter.LessonResult.Kwh)
        }
    }
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.useMyDevice()
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, leaPowerMeter.deviceWattHours() / 1000)
    // @highlight
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 0)
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
    if (leaPowerMeter.answersAreRight()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
leaPowerMeter.setUpConverter(120, 0.1505, leaBase.LeaCurrency.Usd)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, leaPowerMeter.result(leaPowerMeter.LessonResult.Total))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, leaPowerMeter.setting(leaPowerMeter.LessonSetting.HoursOn))
```

## Show the cost

The micro:bit rounds a cost under 1 cent to 0, so your code shows a message instead. Add an ``||logic:if then else||`` block under ``||leaPowerMeter:set cost to||``.

- If ``||leaPowerMeter:cost||`` is less than **0.01**, show the text **UNDER 1 CENT**.
- Otherwise, ``||leaPowerMeter:show cost||``.

```blocks
input.onButtonPressed(Button.A, function () {
    for (let index = 0; index < 3; index++) {
        leaPowerMeter.nextSampleDevice()
        leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, leaPowerMeter.deviceWattHours() / 1000)
        if (leaPowerMeter.result(leaPowerMeter.LessonResult.Kwh) < 1) {
            leaPowerMeter.showValue(leaPowerMeter.deviceWattHours(), leaPowerMeter.ShowUnit.Wh)
        } else {
            leaPowerMeter.showResult(leaPowerMeter.LessonResult.Kwh)
        }
    }
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.useMyDevice()
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, leaPowerMeter.deviceWattHours() / 1000)
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 0)
    // @highlight
    if (leaPowerMeter.result(leaPowerMeter.LessonResult.Cost) < 0.01) {
        leaPowerMeter.showMessage("UNDER 1 CENT")
    } else {
        leaPowerMeter.showResult(leaPowerMeter.LessonResult.Cost)
    }
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
    if (leaPowerMeter.answersAreRight()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
leaPowerMeter.setUpConverter(120, 0.1505, leaBase.LeaCurrency.Usd)
```

## Check your answers

Download your code to the micro:bit. Press **B**, then **A+B**.

- A **Right** screen means your cost is correct.
- A **Clue** screen shows what to fix. Change your blocks, download your code again, and check again.

```package
lea-smart-meter=github:latimer-enterprises/lea-micro/lea-smart-meter#v0.3.0
```

```template
input.onButtonPressed(Button.A, function () {
    for (let index = 0; index < 3; index++) {
        leaPowerMeter.nextSampleDevice()
        leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, leaPowerMeter.deviceWattHours() / 1000)
        if (leaPowerMeter.result(leaPowerMeter.LessonResult.Kwh) < 1) {
            leaPowerMeter.showValue(leaPowerMeter.deviceWattHours(), leaPowerMeter.ShowUnit.Wh)
        } else {
            leaPowerMeter.showResult(leaPowerMeter.LessonResult.Kwh)
        }
    }
})
input.onButtonPressed(Button.B, function () {

})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
    if (leaPowerMeter.answersAreRight()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
leaPowerMeter.setUpConverter(120, 0.1505, leaBase.LeaCurrency.Usd)
```
