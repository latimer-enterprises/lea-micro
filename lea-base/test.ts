/** Tests for lea-base: the units, the stopwatch, the timer and the log. */
// Each case prints the value it checked, so a failure names its number in the
// console.

// A unit prints the suffix a student reads on a panel.
const suffixes = [leaBase.unitSuffix(leaBase.LeaUnit.Watt), leaBase.unitSuffix(leaBase.LeaUnit.Kilowatt),
leaBase.unitSuffix(leaBase.LeaUnit.WattHour), leaBase.unitSuffix(leaBase.LeaUnit.KilowattHour)]
control.assert(suffixes[0] == "W", "watt suffix")
control.assert(suffixes[1] == "kW", "kilowatt suffix")
control.assert(suffixes[2] == "Wh", "watt hour suffix")
control.assert(suffixes[3] == "kWh", "kilowatt hour suffix")

// Rounding keeps the digits a screen shows and drops the rest.
serial.writeLine("round 2.345 to 2 = " + leaBase.roundTo(2.345, 2))
control.assert(Math.abs(leaBase.roundTo(2.345, 2) - 2.35) < 0.000001, "round to two places")
control.assert(Math.abs(leaBase.roundTo(-1.5, 0) + 2) < 0.000001, "round to whole")

// A thousand watts make one kilowatt, and the same thousand applies to hours.
control.assert(Math.abs(leaBase.asKilowatts(2500) - 2.5) < 0.000001, "kilowatts")
control.assert(Math.abs(leaBase.asKilowattHours(1500) - 1.5) < 0.000001, "kilowatt hours")

// The stopwatch holds its total once it stops.
leaBase.startStopwatch()
control.assert(leaBase.stopwatch.isRunning(), "watch runs after start")
leaBase.stopStopwatch()
const held = leaBase.stopwatchSeconds()
serial.writeLine("held seconds = " + held)
control.assert(!leaBase.stopwatch.isRunning(), "watch holds after stop")
control.assert(held >= 0, "held is not negative")
leaBase.resetStopwatch()
control.assert(leaBase.stopwatchSeconds() == 0, "reset returns to zero")

// The timer counts down from the seconds a student sets and fires once.
leaBase.startTimer(60)
control.assert(leaBase.timerSecondsLeft() > 55, "a minute is nearly full")
control.assert(leaBase.timerRunning(), "a fresh timer runs")
leaBase.cancelTimer()
control.assert(!leaBase.timerRunning(), "a cancelled timer stops")

// A currency prints the symbol its country writes.
control.assert(leaBase.currencySymbol(leaBase.LeaCurrency.Usd) == "$", "dollar symbol")
control.assert(leaBase.currencySymbol(leaBase.LeaCurrency.Zar) == "R", "rand symbol")
control.assert(leaBase.formatMoney(1.5, leaBase.LeaCurrency.Zar) == "R 1.50", "money format")
control.assert(leaBase.formatMoney(0.0025, leaBase.LeaCurrency.Eur) == "€ 0.0025", "small money format")

// A log stops at its limit instead of dropping rows it holds.
const log = leaBase.createLog(2)
control.assert(leaBase.logRow(log, 72, 24.5, 0.25, 0.004), "first row accepted")
control.assert(leaBase.logRow(log, 73, 26, 0.5, 0.008), "second row accepted")
control.assert(!leaBase.logRow(log, 74, 27, 0.75, 0.012), "third row refused")
control.assert(leaBase.logIsFull(log), "log reports full")
control.assert(leaBase.logRowCount(log) == 2, "log holds two rows")
serial.writeLine(leaBase.logCsv(log))
leaBase.clearLog(log)
control.assert(leaBase.logRowCount(log) == 0, "clear empties the log")
serial.writeLine("lea-base test passed")
