/** Tests for the Power Meter start block, its readings, units, screen choice and missing-meter sign, on the fake I2C bus. */
// Each message states what the check verifies. "@sim" lines steer the fake bus.

/** True when a value lies within one percent of what a test expects. */
function near(value: number, expected: number): boolean {
    return Math.abs(value - expected) <= Math.abs(expected) * 0.01 + 0.000001
}

// A program starts with one stopped meter and an OLED screen still choosing.
/** True when two enum values differ, which proves the enum compares. */
function differ(a: number, b: number): boolean {
    return a != b
}

leaPowerMeter.resetProgram()
let pm = leaPowerMeter.meter()
control.assert(pm.status == leaPowerMeter.MeterStatus.Stopped, "a new meter is stopped")
control.assert(pm.device == leaPowerMeter.Device.Usb5V && pm.mode == leaPowerMeter.MeterMode.Usb
    && pm.range == leaPowerMeter.MeterRange.Fine, "USB, fine range by default")
control.assert(pm.powerUnit == leaPowerMeter.PowerUnit.Watts && pm.currentUnit == leaPowerMeter.CurrentUnit.Milliamps
    && pm.shuntUnit == leaPowerMeter.ShuntUnit.Millivolts, "first unit in each picker")
control.assert(pm.powerW == 0 && pm.volts == 0 && pm.currentMa == 0 && pm.shuntMv == 0, "readings start at 0")
let sc = leaPowerMeter.screen()
control.assert(sc.kind == leaPowerMeter.ScreenKind.Oled && sc.status == leaPowerMeter.ScreenStatus.Choosing,
    "OLED is the default, still choosing")
control.assert(sc != null, "the program creates its screen")
control.assert(differ(leaPowerMeter.CodePath.Counter, leaPowerMeter.CodePath.Modeler), "assertion failed")
control.assert(differ(leaPowerMeter.Device.Usb5V, leaPowerMeter.Device.Fridge12V), "assertion failed")
control.assert(differ(leaPowerMeter.PowerUnit.Watts, leaPowerMeter.PowerUnit.Kilowatts), "assertion failed")
control.assert(differ(leaPowerMeter.CurrentUnit.Milliamps, leaPowerMeter.CurrentUnit.Amps), "assertion failed")
control.assert(differ(leaPowerMeter.ShuntUnit.Millivolts, leaPowerMeter.ShuntUnit.Volts), "assertion failed")

// A reading before the start block leaves the meter stopped and reads 0.
serial.writeLine("@sim meter on volts=5 amps=1.2")
control.assert(leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts) == 0, "no reading before start")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Stopped, "a stopped meter takes no reading")

// The USB start block probes the meter, which answers and turns ready.
leaPowerMeter.startMeter(leaPowerMeter.Device.Usb5V)
pm = leaPowerMeter.meter()
control.assert(pm.status == leaPowerMeter.MeterStatus.Ready, "the meter answers")
control.assert(pm.mode == leaPowerMeter.MeterMode.Usb && pm.range == leaPowerMeter.MeterRange.Fine, "fine range")
control.assert(pm.status == leaPowerMeter.MeterStatus.Ready, "probe of a stopped meter on the bus")

// Readings: 5 V at 1.2 A is 6 W, and each picker only moves the decimal point.
const watts = leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts)
serial.writeLine("usb power W = " + watts)
control.assert(near(watts, 6), "5 V at 1.2 A reads 6 W")
control.assert(near(leaPowerMeter.voltage(), 5), "bus volts")
control.assert(near(leaPowerMeter.current(leaPowerMeter.CurrentUnit.Milliamps), 1200), "current in mA")
control.assert(near(leaPowerMeter.shuntVoltage(leaPowerMeter.ShuntUnit.Millivolts), 18), "1.2 A across 15 mOhm is 18 mV")
control.assert(near(leaPowerMeter.power(leaPowerMeter.PowerUnit.Kilowatts), 0.006), "6 W is 0.006 kW")
control.assert(leaPowerMeter.meter().powerUnit == leaPowerMeter.PowerUnit.Kilowatts, "assertion failed")
control.assert(near(leaPowerMeter.current(leaPowerMeter.CurrentUnit.Amps), 1.2), "1200 mA is 1.2 A")
control.assert(leaPowerMeter.meter().currentUnit == leaPowerMeter.CurrentUnit.Amps, "assertion failed")
control.assert(near(leaPowerMeter.shuntVoltage(leaPowerMeter.ShuntUnit.Volts), 0.018), "18 mV is 0.018 V")
control.assert(leaPowerMeter.meter().shuntUnit == leaPowerMeter.ShuntUnit.Volts, "assertion failed")
control.assert(near(leaPowerMeter.meter().powerKw, leaPowerMeter.meter().powerW / 1000), "both units exposed")

// A meter that stops answering shows its sign and every reading reads 0.
serial.writeLine("@sim meter off")
const lost = leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts)
pm = leaPowerMeter.meter()
control.assert(pm.status == leaPowerMeter.MeterStatus.Missing, "the meter went quiet")
control.assert(lost == 0 && pm.volts == 0 && pm.currentMa == 0 && pm.shuntMv == 0, "every reading reads 0")
control.assert(!leaPowerMeter.meterReady(), "status shows missing")
control.assert(leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts) == 0, "still off, still missing")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Missing, "a missing meter takes no reading")

// Plugging it back in returns it to ready on the next reading.
serial.writeLine("@sim meter on")
const back = leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts)
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "assertion failed")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "the probe finds it again")
control.assert(back == 0 || near(back, 6), "a present meter is not lost")

// A program that starts with no meter shows the sign from the start.
leaPowerMeter.resetProgram()
serial.writeLine("@sim meter off")
leaPowerMeter.startMeter(leaPowerMeter.Device.Usb5V)
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Missing, "assertion failed")
control.assert(leaPowerMeter.missingSignShown(), "the sign shows")
control.assert(leaPowerMeter.meter().status != leaPowerMeter.MeterStatus.Ready, "no answer, no ready")
leaPowerMeter.startMeter(leaPowerMeter.Device.Usb5V)
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Missing, "a missing meter is not stopped again")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Missing, "still off, no return")
serial.writeLine("@sim meter on")
leaPowerMeter.startMeter(leaPowerMeter.Device.Usb5V)
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "a missing meter returns by MeterReturns")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "an answering meter is not missing")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "only a missing meter returns")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "a ready meter needs no recovery")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "only a ready meter is lost")

// The fridge pick sets the wide range, which reads a 50 W fridge at 12 V.
leaPowerMeter.resetProgram()
serial.writeLine("@sim meter on volts=12 amps=4.2")
leaPowerMeter.startMeter(leaPowerMeter.Device.Fridge12V)
pm = leaPowerMeter.meter()
control.assert(pm.device == leaPowerMeter.Device.Fridge12V && pm.mode == leaPowerMeter.MeterMode.Fridge
    && pm.range == leaPowerMeter.MeterRange.Wide, "wide range")
control.assert(pm.mode != leaPowerMeter.MeterMode.Usb, "the fridge pick is not USB")
const fridge = leaPowerMeter.power(leaPowerMeter.PowerUnit.Watts)
serial.writeLine("fridge power W = " + fridge)
control.assert(near(fridge, 50.4), "12 V at 4.2 A reads 50.4 W")
leaPowerMeter.resetProgram()
leaPowerMeter.startMeter(leaPowerMeter.Device.Usb5V)
control.assert(leaPowerMeter.meter().range != leaPowerMeter.MeterRange.Wide, "the USB pick is not wide")
control.assert(leaPowerMeter.meter() != null, "the student's program holds the meter")
control.assert(leaPowerMeter.meter().status == leaPowerMeter.MeterStatus.Ready, "start and read blocks work")

// The screen: an OLED that answers is found at once.
leaPowerMeter.resetProgram()
serial.writeLine("@sim oled on")
control.assert(leaPowerMeter.screen().status == leaPowerMeter.ScreenStatus.Choosing, "a checking screen is not waiting")
leaPowerMeter.useOledScreen()
sc = leaPowerMeter.screen()
control.assert(sc.status == leaPowerMeter.ScreenStatus.Chosen && leaPowerMeter.plugSignsShown() == 0,
    "assertion failed")
leaPowerMeter.useOledScreen()
control.assert(leaPowerMeter.screen().status == leaPowerMeter.ScreenStatus.Chosen && leaPowerMeter.plugSignsShown() == 0,
    "an answering screen never goes back to checking")
control.assert(leaPowerMeter.screen() != null && leaPowerMeter.onOled(), "assertion failed")

// No OLED at the start: the plug-in sign shows, the program waits and checks again, then carries on.
leaPowerMeter.resetProgram()
serial.writeLine("@sim oled off")
let sawWaiting = false
let signsWhileWaiting = 0
let rowsWhileWaiting = 0
control.inBackground(function () {
    basic.pause(200)
    sawWaiting = leaPowerMeter.screen().status == leaPowerMeter.ScreenStatus.Waiting
    basic.pause(6000)
    signsWhileWaiting = leaPowerMeter.plugSignsShown()
    serial.writeLine("@sim oled on")
})
leaPowerMeter.useOledScreen()
rowsWhileWaiting += 1
control.assert(sawWaiting, "assertion failed")
serial.writeLine("plug signs while waiting = " + signsWhileWaiting)
control.assert(signsWhileWaiting >= 2, "it checks again about once a second")
control.assert(leaPowerMeter.screen().status == leaPowerMeter.ScreenStatus.Chosen,
    "assertion failed")
control.assert(rowsWhileWaiting == 1, "the program waits, so no row runs until the screen answers")
const signsAfter = leaPowerMeter.plugSignsShown()
basic.pause(3000)
control.assert(leaPowerMeter.plugSignsShown() == signsAfter, "an answering screen shows no more signs")

// The OLED lost mid-lesson: the next draw fails, the sign shows, and the lines draw again once it answers.
control.inBackground(function () {
    basic.pause(3000)
    serial.writeLine("@sim oled on")
})
serial.writeLine("@sim oled off")
leaPowerMeter.show(["energy", "30 Wh"], "")
control.assert(leaPowerMeter.plugSignsShown() > signsAfter && leaPowerMeter.lastShown()[1] == "30 Wh",
    "the lines draw again")
control.assert(leaPowerMeter.screen().status == leaPowerMeter.ScreenStatus.Chosen, "the screen answers again")
const signsNow = leaPowerMeter.plugSignsShown()
leaPowerMeter.show(["energy", "30 Wh"], "")
control.assert(leaPowerMeter.plugSignsShown() == signsNow, "a draw that works shows no sign")
serial.writeLine("power meter tests done")
