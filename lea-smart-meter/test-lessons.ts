/** Tests for the v4 lesson blocks: each setup block, the measure, work-out, show and log blocks, the pause while asking how sure, and each lesson's check. */
// Each message states what the check verifies.

/** Put the current lesson in the how-sure state, as the check does while it waits. */
function pauseLesson(): void {
    leaPowerMeter.currentLesson().status = leaPowerMeter.LessonStatus.AskingHowSure
}

/** Return the current lesson to ready after a pause test. */
function resumeLesson(): void {
    leaPowerMeter.currentLesson().status = leaPowerMeter.LessonStatus.Ready
}

/** True when two values differ, read as plain numbers so enum values compare. */
function differs(a: number, b: number): boolean {
    return a != b
}

/** True when two numbers match to a thousandth. */
function nearLesson(a: number, b: number): boolean {
    return Math.abs(a - b) < 0.001
}

/** Press A past each of the check's results, then the how-sure button, and run the check. */
function checkWith(button: string, results: number): void {
    let presses = ""
    for (let i = 1; i <= results; i++) presses += "A+" + (i * 500) + " "
    serial.writeLine("@sim press " + presses + button + "+" + (results * 500 + 1000))
    leaPowerMeter.checkMyAnswers()
}

// ---- Before any setup block: no lesson, so the blocks do nothing ----
leaPowerMeter.resetProgram()
serial.writeLine("@sim meter on volts=5 amps=1.2")
control.assert(leaPowerMeter.currentLesson() == null && leaPowerMeter.result(leaPowerMeter.LessonResult.Energy) == 0 && !leaPowerMeter.answersAreRight(),
    "the blocks act only on a lesson a setup block started")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 5)
control.assert(leaPowerMeter.currentLesson() == null, "no lesson, no stored result")

// ---- Counter ----
leaPowerMeter.setUpCounter(10, 3, 15)
let lesson = leaPowerMeter.currentLesson()
control.assert(lesson.kind == leaPowerMeter.LessonKind.Counter && lesson.path == leaPowerMeter.CodePath.Counter && lesson.status == leaPowerMeter.LessonStatus.Ready,
    "assertion failed")
control.assert(lesson.deviceWatts == 10 && lesson.hoursOn == 3 && lesson.price == 15,
    "assertion failed")
control.assert(lesson.kind != leaPowerMeter.LessonKind.Converter && leaPowerMeter.LessonKind.Counter == leaPowerMeter.LessonKind.Counter, "assertion failed")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Stopped, "a Counter lesson needs no meter")
control.assert(lesson.sample == -1, "no sample device until next sample device")
control.assert(leaPowerMeter.lastShown().join("|") == "Counter|10 W for 3 hours|15 cents per kWh|Ready",
    "the OLED shows the lesson and Ready before any press")

// Results: the first set creates one, a second set replaces it, change adds to it.
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 20)
control.assert(lesson.result(leaPowerMeter.LessonResult.Energy) == 20, "assertion failed")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 30)
control.assert(lesson.result(leaPowerMeter.LessonResult.Energy) == 30 && lesson.results.length == 19,
    "a second set replaces the one result")
control.assert(differs(leaPowerMeter.LessonResult.Energy, leaPowerMeter.LessonResult.Cost) && leaPowerMeter.LessonResult.Total == leaPowerMeter.LessonResult.Total, "assertion failed")
leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 4)
control.assert(lesson.result(leaPowerMeter.LessonResult.Total) == 4, "an unset result starts at 0")
leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 6)
control.assert(lesson.result(leaPowerMeter.LessonResult.Total) == 10, "assertion failed")
control.assert(lesson.result(leaPowerMeter.LessonResult.Cost) != lesson.result(leaPowerMeter.LessonResult.Cost) && leaPowerMeter.result(leaPowerMeter.LessonResult.Cost) == 0,
    "an unset result is not stored and reads 0")

// Show: each show block draws its line with a unit.
leaPowerMeter.showResult(leaPowerMeter.LessonResult.Energy)
control.assert(leaPowerMeter.lastShown()[0] == "energy" && leaPowerMeter.lastShown()[1] == "30 Wh", "energy shows in Wh")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 0.45)
leaPowerMeter.showResult(leaPowerMeter.LessonResult.Cost)
control.assert(leaPowerMeter.lastShown()[1] == "0.45 cents", "Counter cost shows in cents")
leaPowerMeter.showValue(5, leaPowerMeter.ShowUnit.V)
control.assert(leaPowerMeter.lastShown()[0] == "5 V", "assertion failed")
leaPowerMeter.showYear(2)
control.assert(leaPowerMeter.lastShown()[0] == "Year 2", "assertion failed")
leaPowerMeter.showMessage("UNDER 1 CENT")
control.assert(leaPowerMeter.lastShown()[0] == "UNDER 1 CENT", "assertion failed")

// While the check asks how sure, every lesson block does nothing.
pauseLesson()
control.assert(leaPowerMeter.lessonPaused(), "asking how sure pauses the lesson")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 99)
leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Total, 99)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, 1)
leaPowerMeter.changeResult(leaPowerMeter.LessonResult.Rate, 1)
control.assert(lesson.result(leaPowerMeter.LessonResult.Energy) == 30 && lesson.result(leaPowerMeter.LessonResult.Total) == 10 && isNaN(lesson.result(leaPowerMeter.LessonResult.Kwh)) && isNaN(lesson.result(leaPowerMeter.LessonResult.Rate)),
    "assertion failed")
leaPowerMeter.showResult(leaPowerMeter.LessonResult.Energy)
leaPowerMeter.showValue(1, leaPowerMeter.ShowUnit.W)
leaPowerMeter.showYear(9)
leaPowerMeter.showSavingsBreakdown()
leaPowerMeter.showMessage("PAUSED")
control.assert(leaPowerMeter.lastShown()[0] == "UNDER 1 CENT",
    "assertion failed")
leaPowerMeter.markNotSteady()
control.assert(lesson.steady, "a paused lesson stays steady")
const timesBefore = lesson.timesChecked
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == timesBefore && lesson.status == leaPowerMeter.LessonStatus.AskingHowSure,
    "no second check while asking")
resumeLesson()
control.assert(!leaPowerMeter.lessonPaused(), "a ready lesson is not paused")

// The Counter check grades energy, then cost, on the setup numbers; each result waits for A.
let resultScreen: string[] = []
let waitedForA = false
control.inBackground(function () {
    basic.pause(250)
    resultScreen = leaPowerMeter.lastShown()
    waitedForA = leaPowerMeter.currentLesson().status == leaPowerMeter.LessonStatus.AskingHowSure
})
checkWith("A", 2)
control.assert(resultScreen.length == 4 && resultScreen[0] == "Right:" && resultScreen[1] == "energy" && resultScreen[2] == "30 Wh" && resultScreen[3] == "A    next" && waitedForA,
    "a result names itself on its own row, shows its unit and waits for A")
control.assert(lesson.status == leaPowerMeter.LessonStatus.Checked && lesson.timesChecked == 1,
    "assertion failed")
control.assert(lesson.checks.length == 2 && lesson.checks[0].step == leaPowerMeter.CheckStep.Energy && lesson.checks[1].step == leaPowerMeter.CheckStep.Cost,
    "a Counter lesson grades energy and cost")
control.assert(lesson.checks[0].status == leaPowerMeter.CheckStatus.Right && lesson.checks[1].status == leaPowerMeter.CheckStatus.Right && leaPowerMeter.answersAreRight(),
    "both answers right")
control.assert(lesson.checks[0].confidence == leaPowerMeter.Confidence.Sure, "A answers I'm sure")
serial.writeLine("@sim press B+0")
basic.pause(500)
control.assert(lesson.checks[0].confidence == leaPowerMeter.Confidence.Sure, "a press after the check changes no confidence")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Energy, 300)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Cost, 4.5)
checkWith("B", 2)
control.assert(lesson.timesChecked == 2 && lesson.status == leaPowerMeter.LessonStatus.Checked && lesson.checks[0].confidence == leaPowerMeter.Confidence.Think,
    "a checked lesson checks again")
control.assert(!leaPowerMeter.answersAreRight(), "a clue makes it false")
control.assert(lesson.checks[1].status == leaPowerMeter.CheckStatus.Right, "the cost is graded on the student's own energy")

// ---- Converter ----
leaPowerMeter.setUpConverter(120, 0.1505, leaBase.LeaCurrency.Usd)
lesson = leaPowerMeter.currentLesson()
control.assert(lesson.kind == leaPowerMeter.LessonKind.Converter && lesson.myDeviceWh == 120 && lesson.price == 0.1505 && leaPowerMeter.deviceWattHours() == 120,
    "assertion failed")
control.assert(lesson.currency == leaBase.LeaCurrency.Usd && differs(lesson.currency, leaBase.LeaCurrency.Eur), "assertion failed")
control.assert(leaPowerMeter.lastShown()[2] == "Price/kWh: $0.1505" && leaPowerMeter.lastShown()[2].length <= 21,
    "the OLED price line shows 0.1505 in full and fits 21 columns")
leaPowerMeter.nextSampleDevice()
control.assert(lesson.sample == 0 && leaPowerMeter.deviceWattHours() == 15, "assertion failed")
leaPowerMeter.nextSampleDevice()
control.assert(lesson.sample == 1 && leaPowerMeter.deviceWattHours() == 240 && differs(lesson.sample, 0), "assertion failed")
leaPowerMeter.nextSampleDevice()
control.assert(leaPowerMeter.deviceWattHours() == 7300, "assertion failed")
pauseLesson()
leaPowerMeter.nextSampleDevice()
leaPowerMeter.useMyDevice()
control.assert(lesson.sample == 2, "a paused lesson keeps its device")
resumeLesson()
leaPowerMeter.useMyDevice()
control.assert(lesson.sample == -1 && leaPowerMeter.deviceWattHours() == 120, "assertion failed")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Kwh, 0.12)
leaPowerMeter.showResult(leaPowerMeter.LessonResult.Kwh)
control.assert(leaPowerMeter.lastShown()[1] == "0.12 kWh", "kWh shows in kWh")
pauseLesson()
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0, "no check while asking")
resumeLesson()
checkWith("AB", 2)
control.assert(lesson.checks.length == 2 && lesson.checks[0].status == leaPowerMeter.CheckStatus.Right && lesson.checks[1].step == leaPowerMeter.CheckStep.Cost,
    "kWh, then cost")
control.assert(lesson.checks[0].confidence == leaPowerMeter.Confidence.Guess, "A+B answers I'm guessing")

// ---- Modeler ----
leaPowerMeter.setUpModeler(10, 3)
lesson = leaPowerMeter.currentLesson()
control.assert(lesson.kind == leaPowerMeter.LessonKind.Modeler && lesson.deviceWatts == 10 && lesson.readingsWanted == 3 && leaPowerMeter.setting(leaPowerMeter.LessonSetting.NumberOfReadings) == 3,
    "assertion failed")
control.assert(leaPowerMeter.reading(1) == 0, "no reading before take next reading")
checkWith("A", 0)
control.assert(lesson.checks.length == 0 && !leaPowerMeter.answersAreRight(), "no check is posed before two readings")
leaPowerMeter.setUpModeler(10, 3)
lesson = leaPowerMeter.currentLesson()
leaPowerMeter.takeNextReading()
control.assert(leaPowerMeter.reading(1) == 12, "10 W for 1 hour plus 2 Wh")
pauseLesson()
leaPowerMeter.takeNextReading()
control.assert(leaPowerMeter.reading(2) == 0, "a paused lesson takes no reading")
leaPowerMeter.markSteady()
resumeLesson()
leaPowerMeter.takeNextReading()
leaPowerMeter.takeNextReading()
control.assert(leaPowerMeter.reading(3) == 32, "hour 3 reads 32 Wh")
leaPowerMeter.markNotSteady()
control.assert(!leaPowerMeter.rateIsSteady(), "assertion failed")
pauseLesson()
leaPowerMeter.markSteady()
control.assert(!lesson.steady, "a paused lesson stays not steady")
resumeLesson()
leaPowerMeter.markSteady()
control.assert(leaPowerMeter.rateIsSteady(), "assertion failed")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Rate, 10)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.StartEnergy, 2)
pauseLesson()
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0, "no check while asking")
resumeLesson()
checkWith("A", 2)
control.assert(lesson.checks.length == 2 && lesson.checks[0].status == leaPowerMeter.CheckStatus.Right && lesson.checks[1].step == leaPowerMeter.CheckStep.Start,
    "rate, then start energy")
control.assert(leaPowerMeter.answersAreRight(), "rate and start right")

// ---- Savings ----
leaPowerMeter.setUpSavings(16, leaBase.LeaCurrency.Usd, 500, 5)
control.assert(leaPowerMeter.lastShown()[0] == "Check the price:", "a price above 1 looks like cents")
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 31)
control.assert(leaPowerMeter.lastShown().join("|") == "Check the years:|type a number|from 1 to 30.", "31 years shows the years warning")
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 0)
control.assert(leaPowerMeter.lastShown()[0] == "Check the years:", "0 years shows the years warning")
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500, 30)
control.assert(leaPowerMeter.lastShown()[0] == "Savings" && leaPowerMeter.setting(leaPowerMeter.LessonSetting.Years) == 30, "30 years shows no warning")
leaPowerMeter.showMessage("OK")
leaPowerMeter.setUpSavings(0.16, leaBase.LeaCurrency.Usd, 500)
lesson = leaPowerMeter.currentLesson()
control.assert(leaPowerMeter.lastShown().join("|") == "Savings|Price/kWh: $0.16|Plan costs $500|Over 5 years|Ready" && lesson.price == 0.16 && lesson.planCost == 500 && leaPowerMeter.setting(leaPowerMeter.LessonSetting.PlanCost) == 500,
    "assertion failed")
control.assert(lesson.years == 5 && leaPowerMeter.setting(leaPowerMeter.LessonSetting.Years) == 5, "the payback runs 5 years by default")
leaPowerMeter.savingsPlan(50, 8, 180, 30)
control.assert(leaPowerMeter.wattsSaved() == 50 && leaPowerMeter.hoursADay() == 8 && leaPowerMeter.daysAYear() == 180 && leaPowerMeter.deviceCount() == 30,
    "assertion failed")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 345.6)
leaPowerMeter.showResult(leaPowerMeter.LessonResult.WholeSchool)
control.assert(leaPowerMeter.lastShown()[0] == "school savings a year" && leaPowerMeter.lastShown()[1].indexOf("345.6") >= 0, "money shows in the lesson's currency")
checkWith("A", 1)
control.assert(lesson.checks.length == 1 && lesson.checks[0].result == leaPowerMeter.LessonResult.WholeSchool, "before any year is shown, only the yearly savings is graded")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhSavedADay, 400)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 72)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlySavings, 11.52)
leaPowerMeter.showSavingsBreakdown()
let rows = leaPowerMeter.lastShown()
/** Whether a breakdown row holds its label on the left and its value against the right edge. */
function breakdownRow(row: string, label: string, value: string): boolean {
    return row.length == 21 && row.indexOf(label) == 0 && row.substr(21 - value.length) == value
}
control.assert(rows.length == 6 && rows[0] == "Savings breakdown" && breakdownRow(rows[1], "Energy a day", "400 Wh") && breakdownRow(rows[2], "Energy a year", "72 kWh")
    && breakdownRow(rows[3], "Device a year", "$11.52") && breakdownRow(rows[4], "School a year", "$345.60") && breakdownRow(rows[5], "Plan cost", "$500.00"),
    "the breakdown labels each savings number")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 12345.6)
leaPowerMeter.showSavingsBreakdown()
control.assert(breakdownRow(leaPowerMeter.lastShown()[4], "School a year", "$12346"), "amounts from 1000 up drop the cents to fit")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 345.6)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, -154.4)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 2160)
leaPowerMeter.showYear(1)
control.assert(leaPowerMeter.lastShown().join("|") == "Year 1|Saved so far:|-$154.40|kWh so far:|2160 kWh|B: next year" && lesson.yearShown == 1 && leaPowerMeter.yearShown() == 1,
    "a year shows the money and energy saved so far, then the next year's button")
checkWith("A", 3)
control.assert(lesson.checks.length == 3 && nearLesson(lesson.checks[1].key, -154.4) && nearLesson(lesson.checks[2].key, 2160) && leaPowerMeter.answersAreRight(),
    "the totals are graded at the latest year shown")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.SavedSoFar, 1228)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedSoFar, 10800)
leaPowerMeter.showYear(5)
control.assert(leaPowerMeter.lastShown()[5] == "Last year", "the setup block's last year says so")
const checkedBefore = lesson.timesChecked
pauseLesson()
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == checkedBefore, "no check while asking")
leaPowerMeter.showYear(6)
control.assert(leaPowerMeter.yearShown() == 5 && leaPowerMeter.lastShown()[0] != "Year 6", "year shown stays put while a check asks")
resumeLesson()
checkWith("A", 3)
control.assert(lesson.checks.length == 3 && lesson.checks[0].step == leaPowerMeter.CheckStep.Savings && nearLesson(lesson.checks[0].key, 345.6),
    "assertion failed")
control.assert(lesson.checks[1].step == leaPowerMeter.CheckStep.Savings && nearLesson(lesson.checks[1].key, 1228) && lesson.checks[2].step == leaPowerMeter.CheckStep.Projection && nearLesson(lesson.checks[2].key, 10800),
    "5 years save 1228 dollars and 10800 kWh")
control.assert(leaPowerMeter.answersAreRight(), "the three savings steps are graded, and all are right")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WholeSchool, 300)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhSavedAYear, 60)
checkWith("A", 3)
control.assert(nearLesson(lesson.checks[1].key, 1000) && nearLesson(lesson.checks[2].key, 9000),
    "each total is graded on the student's own yearly answer")

// ---- Log ----
/** Whether a live screen row holds its label on the left and its value against the right edge. */
function rowIs(row: string, label: string, value: string): boolean {
    return row.length == 21 && row.indexOf(label) == 0 && row.substr(21 - value.length) == value
}
leaPowerMeter.setUpCounter(10, 3, 15)
leaPowerMeter.logRow(1)
control.assert(leaPowerMeter.currentLesson().rowsLogged == 0, "a Counter lesson logs no row")
control.assert(leaPowerMeter.liveScreen() == null, "a Counter lesson runs no live meter")
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Counter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd)
lesson = leaPowerMeter.currentLesson()
control.assert(lesson.kind == leaPowerMeter.LessonKind.Log && lesson.path == leaPowerMeter.CodePath.Counter && leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready,
    "the log starts the meter")
control.assert(lesson.hoursOn == 8 && leaPowerMeter.setting(leaPowerMeter.LessonSetting.HoursOn) == 8,
    "the hours a day default to 8, and setting (hours on) reads them")
control.assert(leaPowerMeter.lastShown().join("|") == "Log|Counter path|USB device (5 V)|8 hours a day|Price/kWh: $0.15|Ready" && lesson.price == 0.15,
    "the OLED shows the log, its path, device, hours and price, and Ready")
let live = leaPowerMeter.liveScreen()
control.assert(live != null && live.view == leaPowerMeter.LiveView.Readings && live.showing && live.energyWh == 0,
    "the live screen starts on the readings")
basic.pause(60500)
control.assert(live.minute == 1 && nearLesson(live.energyWh, 0.1) && rowIs(leaPowerMeter.lastShown()[0], "Live meter", "1:00") && rowIs(leaPowerMeter.lastShown()[1], "Power", "6.00 W")
    && rowIs(leaPowerMeter.lastShown()[4], "Energy", " Wh") && leaPowerMeter.lastShown()[4].indexOf(" 0.10") > 0
    && rowIs(leaPowerMeter.lastShown()[5], "Cost", "$0.000015") && leaPowerMeter.lastShown()[7] == "A: energy graph"
    && live.history.length > 30 && live.history[0] == 0,
    "a minute at 6 W shows the live readings and adds 0.1 Wh, which costs $0.000015")
leaPowerMeter.showNextMeterScreen()
control.assert(live.view == leaPowerMeter.LiveView.EnergyGraph && leaPowerMeter.lastShown()[1] == "graph" && leaPowerMeter.lastShown()[0].indexOf("Energy ") == 0 && leaPowerMeter.lastShown()[3] == "A: cost graph",
    "show next meter screen turns to the energy graph")
leaPowerMeter.showNextMeterScreen()
control.assert(live.view == leaPowerMeter.LiveView.CostGraph && leaPowerMeter.lastShown()[0].indexOf("Cost $") == 0 && leaPowerMeter.lastShown()[3] == "A: live readings",
    "show next meter screen turns to the cost graph")
leaPowerMeter.showNextMeterScreen()
control.assert(live.view == leaPowerMeter.LiveView.Readings, "show next meter screen turns back to the readings")
pauseLesson()
leaPowerMeter.showNextMeterScreen()
control.assert(live.view == leaPowerMeter.LiveView.Readings && live.showing, "a paused lesson keeps its live screen")
resumeLesson()
lesson.rowsLogged = 0
lesson.keyTotal = 0
lesson.wattSum = 0
control.assert(leaPowerMeter.meter() != null, "a log lesson always has its meter")
leaPowerMeter.logRow(1)
control.assert(lesson.rowsLogged == 1 && nearLesson(lesson.keyTotal, 0.1) && nearLesson(lesson.wattSum, 6),
    "6 W for a minute is 0.1 Wh")
serial.writeLine("@sim meter off")
leaPowerMeter.logRow(2)
control.assert(lesson.rowsLogged == 1, "a missing meter skips the row")
serial.writeLine("@sim meter on volts=5 amps=1.2")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.Total, 0.1)
leaPowerMeter.saveHalfwayTotal()
control.assert(lesson.halfwayTotal == 0.1 && leaPowerMeter.halfwayMinute() == 5, "assertion failed")
pauseLesson()
let shownBefore = leaPowerMeter.lastShown().join("|")
basic.pause(2000)
control.assert(leaPowerMeter.lastShown().join("|") == shownBefore && live.energyWh > 0.1, "a paused lesson's meter keeps reading but leaves the screen alone")
lesson.results[leaPowerMeter.LessonResult.Total] = 0.5
leaPowerMeter.saveHalfwayTotal()
control.assert(lesson.halfwayTotal == 0.1, "a paused lesson keeps its halfway total")
leaPowerMeter.logRow(3)
control.assert(lesson.rowsLogged == 1 && nearLesson(lesson.wattSum, 6), "a paused lesson logs no row while the meter answers")
serial.writeLine("@sim meter off")
leaPowerMeter.logRow(3)
control.assert(lesson.rowsLogged == 1, "a paused lesson asks for no reading and logs no row")
serial.writeLine("@sim meter on volts=5 amps=1.2")
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0, "no check while asking")
resumeLesson()

// One minute is too early to grade a prediction.
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0 && lesson.status == leaPowerMeter.LessonStatus.Ready && leaPowerMeter.lastShown()[0] == "Log 2 minutes first" && !lesson.canProject,
    "one logged minute is too early")
leaPowerMeter.logRow(2)
control.assert(lesson.canProject && nearLesson(lesson.whAnHourKey, 6), "two minutes at 6 W give 6 Wh an hour")

// Counter predicts the Wh in an hour, then in a day of use.
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhAnHour, 6)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhADay, 48)
let energyAtCheck = live.energyWh
checkWith("A", 2)
control.assert(lesson.checks.length == 2 && lesson.checks[0].step == leaPowerMeter.CheckStep.Projection && nearLesson(lesson.checks[0].key, 6) && nearLesson(lesson.checks[1].key, 48)
    && lesson.checks[0].status == leaPowerMeter.CheckStatus.Right && lesson.checks[1].status == leaPowerMeter.CheckStatus.Right,
    "6 Wh an hour and 48 Wh in 8 hours")
control.assert(lesson.rowsLogged == 2 && lesson.status == leaPowerMeter.LessonStatus.Checked && lesson.price == 0.15 && lesson.planCost == 0,
    "the lesson's rows, status and settings stay readable")
control.assert(leaPowerMeter.answersAreRight(), "check my answers runs when ready, and how sure only while asking")
control.assert(!live.showing && live.energyWh > energyAtCheck, "the check stops the live screen, and the meter keeps counting")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhAnHour, 5)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhADay, 40)
checkWith("A", 2)
control.assert(lesson.checks[0].status != leaPowerMeter.CheckStatus.Right && lesson.checks[1].status == leaPowerMeter.CheckStatus.Right,
    "the day is graded on the student's own hour, so one mistake counts once")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhAnHour, 6000)
checkWith("A", 2)
control.assert(lesson.checks[0].status == leaPowerMeter.CheckStatus.Named && lesson.checks[0].namedMistake == leaPowerMeter.Mistake.ScaleDirection,
    "a prediction 1000 times too big names the scale mistake")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.WhAnHour, 5)
leaPowerMeter.showResult(leaPowerMeter.LessonResult.WhAnHour)
control.assert(leaPowerMeter.lastShown()[0] == "Wh an hour" && leaPowerMeter.lastShown()[1] == "5 Wh", "Wh an hour shows in Wh")
leaPowerMeter.showResult(leaPowerMeter.LessonResult.WhADay)
control.assert(leaPowerMeter.lastShown()[0] == "Wh a day" && leaPowerMeter.lastShown()[1] == "40 Wh", "Wh a day shows in Wh")

// After a result or a check, A brings the live readings back.
leaPowerMeter.showNextMeterScreen()
control.assert(live.showing && live.view == leaPowerMeter.LiveView.Readings && leaPowerMeter.lastShown()[0].indexOf("Live meter") == 0,
    "show next meter screen brings back the readings instead of turning, still counting")
leaPowerMeter.showNextMeterScreen()
control.assert(live.view == leaPowerMeter.LiveView.EnergyGraph, "a showing live screen turns instead")
leaPowerMeter.showResult(leaPowerMeter.LessonResult.WhADay)
pauseLesson()
leaPowerMeter.showNextMeterScreen()
control.assert(!live.showing, "a paused lesson leaves the live screen stopped")
resumeLesson()

// Hours outside 1 to 24 show a warning.
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Counter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 30)
control.assert(leaPowerMeter.lastShown()[0] == "Check the hours:" && leaPowerMeter.currentLesson().hoursOn == 30, "30 hours a day shows the warning")
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Counter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 0.5)
control.assert(leaPowerMeter.lastShown()[0] == "Check the hours:", "half an hour a day shows the warning")
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Counter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 24)
control.assert(leaPowerMeter.lastShown()[5] == "Ready" && leaPowerMeter.lastShown()[3] == "24 hours a day", "24 hours a day shows no warning")
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Counter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 1)
control.assert(leaPowerMeter.lastShown()[5] == "Ready", "1 hour a day shows no warning")

// Converter predicts the kWh in a year, then the yearly cost.
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
basic.pause(60500)
control.assert(leaPowerMeter.liveScreen() != live && leaPowerMeter.liveScreen().minute == 1 && rowIs(leaPowerMeter.lastShown()[4], "Energy", "0.000100 kWh"),
    "a new setup block starts a new live meter, which shows kWh for Converter")
lesson = leaPowerMeter.currentLesson()
leaPowerMeter.logRow(1)
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0 && leaPowerMeter.lastShown()[0] == "Log 2 minutes first", "one minute is too early")
leaPowerMeter.logRow(2)
pauseLesson()
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0, "no check while asking")
resumeLesson()
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, 17.52)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlyCost, 2.628)
checkWith("A", 2)
control.assert(lesson.checks.length == 2 && lesson.checks[0].step == leaPowerMeter.CheckStep.Projection && nearLesson(lesson.checks[0].key, 17.52)
    && lesson.checks[1].step == leaPowerMeter.CheckStep.Cost && nearLesson(lesson.checks[1].key, 2.628) && leaPowerMeter.answersAreRight(),
    "17.52 kWh and $2.628 a year at 8 hours a day")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.KwhAYear, 18)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.YearlyCost, 2.7)
checkWith("A", 2)
control.assert(lesson.checks[0].status != leaPowerMeter.CheckStatus.Right && lesson.checks[1].status == leaPowerMeter.CheckStatus.Right,
    "the cost is graded on the student's own kWh")
leaPowerMeter.showResult(leaPowerMeter.LessonResult.KwhAYear)
control.assert(leaPowerMeter.lastShown()[0] == "kWh a year" && leaPowerMeter.lastShown()[1] == "18 kWh", "kWh a year shows in kWh")
leaPowerMeter.showResult(leaPowerMeter.LessonResult.YearlyCost)
control.assert(leaPowerMeter.lastShown()[0] == "yearly cost" && leaPowerMeter.lastShown()[1].indexOf("$2.7") == 0, "the yearly cost shows in the currency")

// Modeler predicts the minute of 1 Wh, then the days of use to reach 1 kWh.
leaPowerMeter.setUpLog(leaPowerMeter.CodePath.Modeler, leaPowerMeter.Device.Usb5V, 0.15, leaBase.LeaCurrency.Usd, 8)
lesson = leaPowerMeter.currentLesson()
leaPowerMeter.logRow(1)
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0 && leaPowerMeter.lastShown()[0] == "Log 2 minutes first", "one minute is too early")
leaPowerMeter.logRow(2)
pauseLesson()
leaPowerMeter.checkMyAnswers()
control.assert(lesson.timesChecked == 0, "no check while asking")
resumeLesson()
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteOf1Wh, 10)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, 20.833)
checkWith("A", 2)
control.assert(lesson.checks.length == 2 && nearLesson(lesson.checks[0].key, 10) && Math.abs(lesson.checks[1].key - 20.8333) < 0.01 && leaPowerMeter.answersAreRight(),
    "1 Wh at minute 10 and 1 kWh in about 20.8 days")
leaPowerMeter.setResult(leaPowerMeter.LessonResult.MinuteOf1Wh, 12)
leaPowerMeter.setResult(leaPowerMeter.LessonResult.DaysTo1Kwh, 25)
checkWith("A", 2)
control.assert(lesson.checks[0].status != leaPowerMeter.CheckStatus.Right && lesson.checks[1].status == leaPowerMeter.CheckStatus.Right,
    "the days are graded on the student's own minute")
leaPowerMeter.showResult(leaPowerMeter.LessonResult.MinuteOf1Wh)
control.assert(leaPowerMeter.lastShown()[0] == "minute of 1 Wh" && leaPowerMeter.lastShown()[1] == "12 minutes", "the minute shows in minutes")
leaPowerMeter.showResult(leaPowerMeter.LessonResult.DaysTo1Kwh)
control.assert(leaPowerMeter.lastShown()[0] == "days to 1 kWh" && leaPowerMeter.lastShown()[1] == "25 days", "the days show in days")

// ---- Calibration: the start screen's buttons ----
leaPowerMeter.startCalibration()
leaPowerMeter.showSensorCheck(leaPowerMeter.TemperatureUnit.Celsius)
control.assert(leaPowerMeter.calibration().temperatureUnit == leaPowerMeter.TemperatureUnit.Celsius
    && differs(leaPowerMeter.calibration().temperatureUnit, leaPowerMeter.TemperatureUnit.Fahrenheit)
    && leaPowerMeter.lastShown()[2] == "Temperature " + Math.round(leaPowerMeter.calibration().lastTemperature) + " °C",
    "the °C pick shows degrees Celsius")
leaPowerMeter.startQuestions()
control.assert(leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Asking) && leaPowerMeter.calibration().question == 1, "assertion failed")
leaPowerMeter.startQuestions()
control.assert(leaPowerMeter.calibration().question == 1 && leaPowerMeter.calibration().choice == 0, "only the start screen starts the questions")
control.assert(!leaPowerMeter.calibration().choicesShown, "the question's text shows first")
leaPowerMeter.nextChoice()
leaPowerMeter.lockInAnswer()
control.assert(leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Confidence), "A+B on a question locks in, not the sensor check")
serial.writeLine("lesson block tests done")
