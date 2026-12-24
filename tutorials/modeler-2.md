# Calculate the start energy on the Modeler path

### @diffs true
### @explicitHints true

## Calculate the start energy @showdialog

In this tutorial, you'll calculate the start energy, which is the meter reading at hour 0. Your code for **A** already calculates the rate, which is the Wh, or watt-hours, your device uses each hour. Your code for **B** already checks that the rate stays steady. Now you'll add blocks to **B** to calculate the start energy. Then you'll press **A+B** to check your answers.

## Set the start energy

At the bottom of ``||input:on button B pressed||``, add ``||leaPowerMeter:set start energy to||``. Build its value from these blocks:

- ``||leaPowerMeter:reading 1||``, the meter reading after the first hour.
- A subtract block and ``||leaPowerMeter:rate||``, the Wh your device uses each hour.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Rate, (leaPowerMeter.reading(3) - leaPowerMeter.reading(1)) / 2)
    leaPowerMeter.showResult(leaPowerMeter.LessonResult.Rate)
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.markSteady()
    for (let index = 0; index <= 1; index++) {
        if (leaPowerMeter.reading(index + 2) - leaPowerMeter.reading(index + 1) != leaPowerMeter.result(leaPowerMeter.LessonResult.Rate)) {
            leaPowerMeter.markNotSteady()
        }
    }
    if (leaPowerMeter.rateIsSteady()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
    // @highlight
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.StartEnergy, 0)
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
    if (leaPowerMeter.answersAreRight()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
leaPowerMeter.setUpModeler(10, 3)
for (let index = 0; index < leaPowerMeter.setting(leaPowerMeter.LessonSetting.NumberOfReadings); index++) {
    leaPowerMeter.takeNextReading()
}
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.StartEnergy, leaPowerMeter.reading(0))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.StartEnergy, 0 - 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.StartEnergy, leaPowerMeter.result(leaPowerMeter.LessonResult.Total))
```

## Show the start energy

Under ``||leaPowerMeter:set start energy to||``, add ``||leaPowerMeter:show start energy||``.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Rate, (leaPowerMeter.reading(3) - leaPowerMeter.reading(1)) / 2)
    leaPowerMeter.showResult(leaPowerMeter.LessonResult.Rate)
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.markSteady()
    for (let index = 0; index <= 1; index++) {
        if (leaPowerMeter.reading(index + 2) - leaPowerMeter.reading(index + 1) != leaPowerMeter.result(leaPowerMeter.LessonResult.Rate)) {
            leaPowerMeter.markNotSteady()
        }
    }
    if (leaPowerMeter.rateIsSteady()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.StartEnergy, 0)
    // @highlight
    leaPowerMeter.showResult(leaPowerMeter.LessonResult.StartEnergy)
})
input.onButtonPressed(Button.AB, function () {
    leaPowerMeter.checkMyAnswers()
    if (leaPowerMeter.answersAreRight()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
leaPowerMeter.setUpModeler(10, 3)
for (let index = 0; index < leaPowerMeter.setting(leaPowerMeter.LessonSetting.NumberOfReadings); index++) {
    leaPowerMeter.takeNextReading()
}
```

## Check your answers

Download your code to the micro:bit. Press **A**, then **B**, then **A+B**.

- A **Right** screen means your answers are correct.
- A **Clue** screen shows what to fix. Change your blocks, download your code again, and check again.

```package
lea-smart-meter=github:latimer-enterprises/lea-micro/lea-smart-meter#v0.4.0
```

```template
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.setResult(leaPowerMeter.LessonResult.Rate, (leaPowerMeter.reading(3) - leaPowerMeter.reading(1)) / 2)
    leaPowerMeter.showResult(leaPowerMeter.LessonResult.Rate)
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.markSteady()
    for (let index = 0; index <= 1; index++) {
        if (leaPowerMeter.reading(index + 2) - leaPowerMeter.reading(index + 1) != leaPowerMeter.result(leaPowerMeter.LessonResult.Rate)) {
            leaPowerMeter.markNotSteady()
        }
    }
    if (leaPowerMeter.rateIsSteady()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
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
leaPowerMeter.setUpModeler(10, 3)
for (let index = 0; index < leaPowerMeter.setting(leaPowerMeter.LessonSetting.NumberOfReadings); index++) {
    leaPowerMeter.takeNextReading()
}
```
