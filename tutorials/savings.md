# Pay back the savings plan

### @diffs true
### @explicitHints true

## Pay back the plan @showdialog

In this tutorial, you'll calculate how much money your plan saves. Then you'll calculate how much money the school has saved after each year. The setup blocks already set these numbers:

- Your area's price for 1 kWh, or kilowatt-hour.
- Your plan's cost.
- The number of payback years.
- The number of devices in your plan.
- The watts each device saves.
- The hours a day each device runs.

## Calculate the Wh saved a day

Under the setup blocks, add ``||leaPowerMeter:set Wh saved a day to||``. This block stores the energy, in Wh, or watt-hours, that one device saves each day. Build its value from these blocks:

- ``||leaPowerMeter:watts saved||``.
- A multiply block.
- ``||leaPowerMeter:hours a day||``.

```blocks
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
// @highlight
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, leaPowerMeter.wattsSaved())
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, leaPowerMeter.hoursADay())
```

## Calculate the kWh saved a year

Add ``||leaPowerMeter:set kWh saved a year to||``. Build its value from these blocks:

- ``||leaPowerMeter:Wh saved a day||``.
- ``||leaPowerMeter:days a year||``.
- Multiply and divide blocks.
- The number **1000**, because 1000 Wh make 1 kWh.

```blocks
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
// @highlight
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, leaPowerMeter.result(leaPowerMeter.LessonResult.Total))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, leaPowerMeter.daysAYear())
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0 / 0)
```

## Calculate the device savings a year

Add ``||leaPowerMeter:set device savings a year to||``. Build its value from these blocks:

- ``||leaPowerMeter:kWh saved a year||``.
- A multiply block.
- ``||leaPowerMeter:setting price||``.

```blocks
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0)
// @highlight
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 0)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, leaPowerMeter.result(leaPowerMeter.LessonResult.Total))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, leaPowerMeter.setting(leaPowerMeter.LessonSetting.Years))
```

## Calculate the school savings a year

Add ``||leaPowerMeter:set school savings a year to||``. Build its value from these blocks:

- ``||leaPowerMeter:device savings a year||``.
- A multiply block.
- ``||leaPowerMeter:device count||``.

```blocks
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 0)
// @highlight
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 0)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, leaPowerMeter.result(leaPowerMeter.LessonResult.Total))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, leaPowerMeter.deviceCount())
```

## Start the payback

The school pays for your plan first, so the money saved so far starts below 0. Add ``||leaPowerMeter:set saved so far to||``, and build its value from these blocks:

- The number **0**.
- A subtract block.
- ``||leaPowerMeter:setting plan cost||``.

Then set ``||leaPowerMeter:kWh saved so far||`` to **0**.

```blocks
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 0)
// @highlight
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 0)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, 0 - 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, leaPowerMeter.setting(leaPowerMeter.LessonSetting.Years))
```

## Show the breakdown

Add ``||input:on button A pressed||``, and put ``||leaPowerMeter:show savings breakdown||`` inside it.

```blocks
input.onButtonPressed(Button.A, function () {
    // @highlight
    leaPowerMeter.showSavingsBreakdown()
})
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 0)
```

## Show each year

Add ``||input:on button B pressed||``. Your code adds one year each time you press **B**, until it reaches the last payback year.

- Add an ``||logic:if||`` block that checks whether ``||leaPowerMeter:year shown||`` is less than ``||leaPowerMeter:setting years||``.
- Inside the ``||logic:if||`` block, change ``||leaPowerMeter:saved so far||`` by one year of school savings.
- Change ``||leaPowerMeter:kWh saved so far||`` by the kWh that all the devices save in one year.
- Run ``||leaPowerMeter:show year||`` with one more than ``||leaPowerMeter:year shown||``.
- Show a check mark once ``||leaPowerMeter:saved so far||`` reaches 0.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showSavingsBreakdown()
})
input.onButtonPressed(Button.B, function () {
    // @highlight
    if (leaPowerMeter.yearShown() < leaPowerMeter.setting(leaPowerMeter.LessonSetting.Years)) {
        leaPowerMeter.changeResult(leaPowerMeter.LessonResult.SavedSoFar, 0)
        leaPowerMeter.changeResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 0)
        leaPowerMeter.showYear(leaPowerMeter.yearShown() + 1)
        if (leaPowerMeter.result(leaPowerMeter.LessonResult.SavedSoFar) >= 0) {
            basic.showIcon(IconNames.Yes)
        } else {
            basic.showIcon(IconNames.No)
        }
    }
})
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 0)
```

```ghost
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, leaPowerMeter.result(leaPowerMeter.LessonResult.Total))
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0 * 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, leaPowerMeter.deviceCount())
```

## Check your answers

Add ``||input:on button A+B pressed||`` with ``||leaPowerMeter:check my answers||``. Show a check mark when ``||leaPowerMeter:answers are right||``, and an X when they aren't.

```blocks
input.onButtonPressed(Button.A, function () {
    leaPowerMeter.showSavingsBreakdown()
})
input.onButtonPressed(Button.B, function () {
    if (leaPowerMeter.yearShown() < leaPowerMeter.setting(leaPowerMeter.LessonSetting.Years)) {
        leaPowerMeter.changeResult(leaPowerMeter.LessonResult.SavedSoFar, 0)
        leaPowerMeter.changeResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 0)
        leaPowerMeter.showYear(leaPowerMeter.yearShown() + 1)
        if (leaPowerMeter.result(leaPowerMeter.LessonResult.SavedSoFar) >= 0) {
            basic.showIcon(IconNames.Yes)
        } else {
            basic.showIcon(IconNames.No)
        }
    }
})
input.onButtonPressed(Button.AB, function () {
    // @highlight
    leaPowerMeter.checkMyAnswers()
    if (leaPowerMeter.answersAreRight()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, 0)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 0)
```

## Try it

Download your code to the micro:bit. Press **A** to see the breakdown, **B** once for each year, then **A+B**.

- A **Right** screen means your answers are correct.
- A **Clue** screen shows what to fix.

```package
lea-smart-meter=github:latimer-enterprises/lea-micro/lea-smart-meter#v0.4.1
```

```template
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 5)
leaPowerMeter.savingsPlan(50, 8, 180, 30)
```
