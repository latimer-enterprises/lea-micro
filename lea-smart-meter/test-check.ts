/** Tests for the Meter Check: its answer keys, the cost step, each named mistake and its Grid Simulator label, and the confidence question after a result. */
// Each message states what the check verifies.

/** True when two enum values differ, which proves the enum compares. */
function differ(a: number, b: number): boolean {
    return a != b
}

leaPowerMeter.resetProgram()
control.assert(differ(leaPowerMeter.CheckStep.Energy, leaPowerMeter.CheckStep.Cost), "assertion failed")
control.assert(differ(leaPowerMeter.Mistake.PowerEnergy, leaPowerMeter.Mistake.CentsDollars), "assertion failed")
control.assert(Math.abs(leaPowerMeter.answerTolerance() - 0.01) < 0.000001, "one percent")

// Counter: 10 W for 3 h is 30 Wh.
let check = leaPowerMeter.poseCheck(leaPowerMeter.counterNumbers(10, 3), 30)
control.assert(check.status == leaPowerMeter.CheckStatus.Right, "assertion failed")
control.assert(check.path == leaPowerMeter.CodePath.Counter && check.powerW == 10 && check.hours == 3, "assertion failed")
control.assert(check.confidence == null && check.pressed == null, "assertion failed")
control.assert(check.namedMistake == leaPowerMeter.Mistake.None, "absent unless named")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.counterNumbers(10, 3), 29.8).status == leaPowerMeter.CheckStatus.Right,
    "a rounded answer within 1% is right")
control.assert(check != null, "assertion failed")

check = leaPowerMeter.poseCheck(leaPowerMeter.counterNumbers(10, 3), 10)
control.assert(check.status == leaPowerMeter.CheckStatus.Named && check.namedMistake == leaPowerMeter.Mistake.PowerEnergy,
    "the power alone mixes up power and energy")
control.assert(leaPowerMeter.mistakeLabel(check.namedMistake) == "Mixed up power and energy", "catalog label")
check = leaPowerMeter.poseCheck(leaPowerMeter.counterNumbers(10, 3), 13)
control.assert(check.namedMistake == leaPowerMeter.Mistake.AddedFactors, "power plus hours adds the factors")
control.assert(leaPowerMeter.mistakeLabel(check.namedMistake) == "Added the factors instead of multiplying", "added-factors label")

// The label stays the same when the numbers change: 6 W for 2 h, answered 6.
check = leaPowerMeter.poseCheck(leaPowerMeter.counterNumbers(6, 2), 6)
control.assert(check.namedMistake == leaPowerMeter.Mistake.PowerEnergy, "the same mistake on new numbers")

check = leaPowerMeter.poseCheck(leaPowerMeter.counterNumbers(10, 3), 41)
control.assert(check.status == leaPowerMeter.CheckStatus.Unnamed && check.namedMistake == leaPowerMeter.Mistake.None,
    "a wrong answer no formula explains")

// Converter: 7,300 Wh is 7.3 kWh, and at $0.1505 it costs about $1.10.
check = leaPowerMeter.poseCheck(leaPowerMeter.converterNumbers(7300), 7.3)
control.assert(check.status == leaPowerMeter.CheckStatus.Right, "7,300 Wh is 7.3 kWh")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.converterNumbers(7300), 73).namedMistake == leaPowerMeter.Mistake.DecimalPlace,
    "dividing by 100 misplaces the decimal point")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.converterNumbers(7300), 7300000).namedMistake == leaPowerMeter.Mistake.ScaleDirection,
    "multiplying by 1000 scales the wrong way")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.converterNumbers(7300), 7300).namedMistake == leaPowerMeter.Mistake.ScaleDirection,
    "7,300 kWh leaves the watt-hours unscaled, as the Grid Simulator names it")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.converterNumbers(30), 0.3).namedMistake == leaPowerMeter.Mistake.DecimalPlace,
    "0.3 kWh for 30 Wh moves the decimal one place instead of three")
check = leaPowerMeter.poseCheck(leaPowerMeter.costNumbers(7300, 0.1505), 1.10)
control.assert(check.status == leaPowerMeter.CheckStatus.Right && check.step == leaPowerMeter.CheckStep.Cost,
    "the cost step's $1.10 is right")
check = leaPowerMeter.poseCheck(leaPowerMeter.costNumbers(7300, 0.1505), 109.865)
control.assert(check.namedMistake == leaPowerMeter.Mistake.CentsDollars, "a cost 100 times too big is in cents")
control.assert(leaPowerMeter.mistakeLabel(check.namedMistake) == "Left the answer in cents", "cents label")
control.assert(leaPowerMeter.mistakeLabel(leaPowerMeter.Mistake.DecimalPlace) == "Put the decimal point in the wrong place", "decimal label")
control.assert(leaPowerMeter.mistakeLabel(leaPowerMeter.Mistake.ScaleDirection) == "Scaled the wrong way", "scale label")

// Modeler: from 12 Wh at 1 h to 32 Wh at 3 h is 10 Wh per hour.
check = leaPowerMeter.poseCheck(leaPowerMeter.modelerNumbers(1, 12, 3, 32), 10)
control.assert(check.status == leaPowerMeter.CheckStatus.Right, "the rate is 10 Wh per hour")
check = leaPowerMeter.poseCheck(leaPowerMeter.modelerNumbers(1, 12, 3, 32), 0.1)
control.assert(check.namedMistake == leaPowerMeter.Mistake.RunOverRise, "time over energy")
control.assert(leaPowerMeter.mistakeLabel(check.namedMistake) == "Divided time by energy", "run-over-rise label")
check = leaPowerMeter.poseCheck(leaPowerMeter.modelerNumbers(1, 12, 3, 32), 32 / 3)
control.assert(check.namedMistake == leaPowerMeter.Mistake.ReadingNotChange, "a reading over its hour")
control.assert(leaPowerMeter.mistakeLabel(check.namedMistake) == "Used a reading instead of the change", "reading label")

// A Modeler question with no time between readings is never posed.
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.modelerNumbers(2, 10, 2, 20), 5) == null, "no zero time span")

// A graded check stays graded; confidence comes after the result, never before.
check = leaPowerMeter.poseCheck(leaPowerMeter.counterNumbers(10, 3), 30)
leaPowerMeter.answerConfidence(check, leaPowerMeter.MeterButton.B)
control.assert(check.confidence == leaPowerMeter.Confidence.Think && check.pressed == leaPowerMeter.MeterButton.B,
    "confidence after a result")
control.assert(check.status == leaPowerMeter.CheckStatus.Right, "assertion failed")
const asking = leaPowerMeter.newAskingCheck(leaPowerMeter.counterNumbers(10, 3))
leaPowerMeter.answerConfidence(asking, leaPowerMeter.MeterButton.A)
control.assert(asking.confidence == null, "no confidence while asking")
control.assert(asking.status == leaPowerMeter.CheckStatus.Asking, "an ungraded check stays asking")

// The whole flow: the block asks the student's handler, grades, then asks confidence.
leaPowerMeter.onCounterCheck(function (power: number, hours: number) {
    leaPowerMeter.answerMeterCheck(power * hours)
})
serial.writeLine("@sim press A+3000")
leaPowerMeter.startMeterCheck(leaPowerMeter.CodePath.Counter)
check = leaPowerMeter.lastCheck()
control.assert(check.status == leaPowerMeter.CheckStatus.Right, "the student's handler answers")
control.assert(check.confidence == leaPowerMeter.Confidence.Sure, "confidence recorded")
leaPowerMeter.onConverterCheck(function (wattHours: number) {
    leaPowerMeter.answerMeterCheck(wattHours / 100)
})
leaPowerMeter.onConverterCostCheck(function (wattHours: number, price: number) {
    leaPowerMeter.answerMeterCheck(wattHours / 1000 * price * 100)
})
serial.writeLine("@sim press B+3000 AB+9000")
leaPowerMeter.startMeterCheck(leaPowerMeter.CodePath.Converter)
check = leaPowerMeter.lastCheck()
control.assert(check.step == leaPowerMeter.CheckStep.Cost && check.namedMistake == leaPowerMeter.Mistake.CentsDollars,
    "the Converter check runs its cost step")
// The lesson blocks' extra steps: the Modeler start, and a log's energy added minute by minute.
const startCheck = leaPowerMeter.poseCheck(leaPowerMeter.startNumbers(1, 12, 3, 32), 2)
control.assert(startCheck.status == leaPowerMeter.CheckStatus.Right && startCheck.key == 2, "12 Wh at 1 h and 32 Wh at 3 h start at 2 Wh")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.startNumbers(1, 12, 3, 32), 12).status == leaPowerMeter.CheckStatus.Unnamed, "a reading is not the start")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.minuteNumbers(leaPowerMeter.CodePath.Counter, 1, 60), 1).status == leaPowerMeter.CheckStatus.Right, "ten minutes of 6 W add to 1 Wh")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.minuteNumbers(leaPowerMeter.CodePath.Counter, 1, 60), 60).namedMistake == leaPowerMeter.Mistake.PowerEnergy, "adding up watts mixes power and energy")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.minuteNumbers(leaPowerMeter.CodePath.Converter, 0.001, 60), 1).namedMistake == leaPowerMeter.Mistake.ScaleDirection, "Wh for kWh scales the wrong way")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.minuteNumbers(leaPowerMeter.CodePath.Converter, 0.001, 60), 0).status == leaPowerMeter.CheckStatus.Unnamed, "an empty slot names no mistake")
control.assert(leaPowerMeter.poseCheck(leaPowerMeter.minuteNumbers(leaPowerMeter.CodePath.Modeler, 1, 60), 1) != null, "a Modeler log check needs no reading hours")
serial.writeLine("meter check tests done")
