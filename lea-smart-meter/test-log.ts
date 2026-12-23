/** Tests for the Lesson 3 log: rows every 10 seconds for ten minutes, minute ticks, skipped rows, the A and B views and the pair check. */
// Each message states what the check verifies.

leaPowerMeter.resetProgram()
serial.writeLine("@sim meter on volts=5 amps=1.2")
let ticks = 0
let lastWatts = 0
leaPowerMeter.onMinuteTick(function (minute: number, watts: number) {
    ticks = minute
    lastWatts = watts
})
let pairChecks = 0
leaPowerMeter.onCounterCheck(function (power: number, hours: number) {
    pairChecks += 1
    leaPowerMeter.answerMeterCheck(power * hours)
})
leaPowerMeter.startLog(leaPowerMeter.CodePath.Counter, leaPowerMeter.Device.Usb5V)
let log = leaPowerMeter.lessonLog()
control.assert(log.status == leaPowerMeter.LogStatus.Logging && log.elapsedMinutes == 0 && log.rowsLogged == 0,
    "assertion failed")
control.assert(log.view == leaPowerMeter.LogView.Watts && log.path == leaPowerMeter.CodePath.Counter, "assertion failed")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready && leaPowerMeter.meter().mode == leaPowerMeter.MeterMode.Usb,
    "a USB kit starts the meter on USB")
control.assert(leaPowerMeter.meter().range == leaPowerMeter.MeterRange.Fine, "a USB kit is not the fridge")
control.assert(leaPowerMeter.logInterval() == 10000 && leaPowerMeter.minuteTick() == 60000 && leaPowerMeter.logMinutes() == 10,
    "assertion failed")

// A and B switch the view while the log runs.
serial.writeLine("@sim press A+100")
basic.pause(500)
control.assert(lessonView() == leaPowerMeter.LogView.Volts, "A shows volts")
serial.writeLine("@sim press B+100")
basic.pause(500)
control.assert(lessonView() == leaPowerMeter.LogView.Current, "B shows current")
control.assert(lessonView() != leaPowerMeter.LogView.Volts, "B is not the volts button")

// Five minutes in: a row every 10 seconds and a tick every minute.
basic.pause(5 * 60000 - 1000 + 500)
log = leaPowerMeter.lessonLog()
serial.writeLine("after 5 min rows=" + log.rowsLogged + " minutes=" + log.elapsedMinutes)
control.assert(log.rowsLogged == 31, "rows at 0 to 300 s")
control.assert(log.elapsedMinutes == 5 && ticks == 5, "five ticks")
control.assert(Math.abs(lastWatts - 6) < 0.1, "each tick hands over the watts")

// A missing meter skips its rows but keeps the schedule.
serial.writeLine("@sim meter off")
basic.pause(30000)
log = leaPowerMeter.lessonLog()
control.assert(log.rowsLogged == 31, "no rows while missing")
serial.writeLine("@sim meter on")
basic.pause(10000)
log = leaPowerMeter.lessonLog()
control.assert(log.rowsLogged == 32, "rows resume once the meter answers")

// The tick that reaches minute 10 ends the log: ten minutes, never eleven.
basic.pause(5 * 60000)
log = leaPowerMeter.lessonLog()
serial.writeLine("after 10 min rows=" + log.rowsLogged + " minutes=" + log.elapsedMinutes)
control.assert(log.status == leaPowerMeter.LogStatus.Finished, "assertion failed")
control.assert(log.elapsedMinutes == 10, "the log stops at minute 10")
control.assert(log.rowsLogged <= 61, "at most 61 rows")
const finalRows = log.rowsLogged
basic.pause(120000)
log = leaPowerMeter.lessonLog()
control.assert(log.rowsLogged == finalRows && log.elapsedMinutes == 10, "a finished log stays quiet")
control.assert(log.status == leaPowerMeter.LogStatus.Finished, "assertion failed")
control.assert(ticks == 10, "no tick after minute 10")
serial.writeLine("@sim press A+100")
basic.pause(500)
control.assert(lessonView() == leaPowerMeter.LogView.Current, "views stop with the log")

// The pair's Meter Check runs once, on the log's own numbers.
control.assert(pairChecks == 1, "one pair check")
const pair = leaPowerMeter.lastCheck()
control.assert(pair.path == leaPowerMeter.CodePath.Counter && Math.abs(pair.hours - 1 / 6) < 0.0001,
    "a sixth of an hour")
control.assert(pair.status == leaPowerMeter.CheckStatus.Right, "the pair's handler answers")
control.assert(leaPowerMeter.lessonLog() != null, "the log belongs to the pair's program")
control.assert(log.view == leaPowerMeter.LogView.Current, "A does not show current")

// A fridge team's log starts the meter on the wide range.
leaPowerMeter.resetProgram()
serial.writeLine("@sim meter on volts=12 amps=4.2")
leaPowerMeter.startLog(leaPowerMeter.CodePath.Converter, leaPowerMeter.Device.Fridge12V)
control.assert(leaPowerMeter.meter().mode == leaPowerMeter.MeterMode.Fridge && leaPowerMeter.meter().range == leaPowerMeter.MeterRange.Wide,
    "the fridge station picks the wide range")
control.assert(leaPowerMeter.meter().mode != leaPowerMeter.MeterMode.Usb, "a fridge team is not USB")
control.assert(leaPowerMeter.currentLesson() == null, "the older log block runs no slot, so no lesson is graded")
serial.writeLine("log tests done")

/** The view the running log shows now. */
function lessonView(): leaPowerMeter.LogView {
    return leaPowerMeter.lessonLog().view
}
