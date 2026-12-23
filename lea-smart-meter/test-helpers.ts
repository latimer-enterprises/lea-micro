/** Tests for the classroom helpers: the digit-wheel number entry, the confidence question and the button lock while a helper waits. */
// "@sim press A+50" presses a button 50 ms from now on the simulator clock, so a
// blocking helper receives its presses while it waits.

/** True when two enum values differ, which proves the enum compares. */
function differ(a: number, b: number): boolean {
    return a != b
}

leaPowerMeter.resetProgram()
control.assert(differ(leaPowerMeter.MeterButton.A, leaPowerMeter.MeterButton.AB), "assertion failed")
control.assert(differ(leaPowerMeter.Confidence.Sure, leaPowerMeter.Confidence.Guess), "assertion failed")

// A student handler runs on its own button while no helper waits.
let handlerRuns = 0
leaPowerMeter.onButton(leaPowerMeter.MeterButton.A, () => {
    handlerRuns += 1
})
serial.writeLine("@sim press A+50")
basic.pause(300)
control.assert(handlerRuns == 1, "a student A handler runs when no helper waits")

// Typing 10: A turns the wheel to 1, B keeps it, A+B keeps the 0 and finishes.
serial.writeLine("@sim press A+50 B+150 AB+250")
const ten = leaPowerMeter.enterNumber("Watts?")
let typed = leaPowerMeter.lastNumber()
serial.writeLine("typed = " + ten)
control.assert(ten == 10, "A, B, A+B types 10")
control.assert(typed.prompt == "Watts?" && typed.value == 10, "prompt and value")
control.assert(typed.status == leaPowerMeter.NumberStatus.Entered, "assertion failed")
control.assert(typed != null, "assertion failed")
control.assert(handlerRuns == 1, "the helper owns A while it waits")

// The decimal point is the stop after 9 on the wheel: 4, point, 5 types 4.5.
serial.writeLine("@sim press A+50 A+100 A+150 A+200 B+300 A+400 A+450 A+500 A+550 A+600 A+650 A+700 A+750 A+800 A+850 B+950 A+1050 A+1100 A+1150 A+1200 A+1250 AB+1350")
const decimal = leaPowerMeter.enterNumber("Price?")
serial.writeLine("typed = " + decimal)
control.assert(Math.abs(decimal - 4.5) < 0.0001, "the wheel types 4.5")
control.assert(handlerRuns == 1, "student handlers stay quiet while a number waits")

// An entered number never changes again.
typed = leaPowerMeter.lastNumber()
leaPowerMeter.confirmNumber(typed, 99)
control.assert(typed.value == 4.5, "an entered number keeps its value")
control.assert(typed.status == leaPowerMeter.NumberStatus.Entered, "assertion failed")

// Confidence: A is sure, B is think so, A+B is guessing.
serial.writeLine("@sim press A+50")
control.assert(leaPowerMeter.askConfidence() == leaPowerMeter.Confidence.Sure, "A is sure")
serial.writeLine("@sim press B+50")
control.assert(leaPowerMeter.askConfidence() == leaPowerMeter.Confidence.Think, "B is think so")
serial.writeLine("@sim press AB+50")
control.assert(leaPowerMeter.askConfidence() == leaPowerMeter.Confidence.Guess, "A+B is guessing")
control.assert(handlerRuns == 1, "pressing A for sure never runs the student's A handler")

// The lock lifts once the helper returns.
serial.writeLine("@sim press A+50")
basic.pause(300)
control.assert(handlerRuns == 2, "the student's handler runs again after the helper")
serial.writeLine("helper tests done")
