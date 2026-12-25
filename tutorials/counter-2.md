# Calculate the cost on the Counter path

### @diffs true
### @explicitHints true

## Calculate the cost @showdialog

In this tutorial, you'll calculate how much your device's energy costs. Your code for **A** already adds up the energy your device uses, one hour at a time. Now you'll code **B** to calculate the cost of that energy. Then you'll press **A+B** to check your answers.

## Set the cost

In ``||input:on button B pressed||``, add a ``||leaPowerMeter:set cost to||`` block. Build its value from these blocks:

- ``||leaPowerMeter:energy||``, the Wh, or watt-hours, that your **A** code added up.
- A divide block and the number **1000**, because 1000 Wh make 1 kWh, or kilowatt-hour.
- A multiply block and ``||leaPowerMeter:setting price||``, the price of 1 kWh.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 0)
    for (let index = 0; index < leaPowerMeter.setting(leaPowerMeter.LessonSetting.HoursOn); index++) {
        leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Energy, leaPowerMeter.deviceWatts())
        leaPowerMeter.showResult(leaPowerMeter.LessonResult.Energy)
    }
})
input.onButtonPressed(Button.B, function () {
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
leaPowerMeter.setUpCounter(10, 3, 15)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, leaPowerMeter.result(leaPowerMeter.LessonResult.Cost))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 0 / 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, leaPowerMeter.setting(leaPowerMeter.LessonSetting.HoursOn))
```

## Show the cost

When the cost is less than 1 cent, your code will show a message instead of a number. Under ``||leaPowerMeter:set cost to||``, add an ``||logic:if then else||`` block.

- If ``||leaPowerMeter:cost||`` is less than **1**, show the text **UNDER 1 CENT**.
- Otherwise, ``||leaPowerMeter:show cost||``.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 0)
    for (let index = 0; index < leaPowerMeter.setting(leaPowerMeter.LessonSetting.HoursOn); index++) {
        leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Energy, leaPowerMeter.deviceWatts())
        leaPowerMeter.showResult(leaPowerMeter.LessonResult.Energy)
    }
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 0)
    // @highlight
    if (leaPowerMeter.result(leaPowerMeter.LessonResult.Cost) < 1) {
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
leaPowerMeter.setUpCounter(10, 3, 15)
```

## Check your answers

Download your code to the micro:bit. Press **A**, then **B**, then **A+B**.

- A **Right** screen means your cost is correct.
- A **Clue** screen shows what to fix. Change your blocks, download your code again, and check again.

```package
lea-smart-meter=github:latimer-enterprises/lea-micro/lea-smart-meter#v0.4.1
```

```template
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 0)
    for (let index = 0; index < leaPowerMeter.setting(leaPowerMeter.LessonSetting.HoursOn); index++) {
        leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Energy, leaPowerMeter.deviceWatts())
        leaPowerMeter.showResult(leaPowerMeter.LessonResult.Energy)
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
leaPowerMeter.setUpCounter(10, 3, 15)
```
