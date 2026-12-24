// Run this file in the MakeCode simulator. The test passes when the serial console prints "lea-micro test passed" and no error shows.
control.assert(leaBase.roundTo(1.2345, 2) == 1.23, "lea-base rounds to two decimals")
let lamp = leaSmartMeter.createDirectDevice("lamp", 10)
let meter = leaSmartMeter.createMeter(lamp, 0.15)
leaSmartMeter.measureDirect(meter, 10, 21)
control.assert(leaSmartMeter.powerWatts(meter) == 10, "lea-smart-meter keeps a 10 W reading")
serial.writeLine("lea-micro test passed")
