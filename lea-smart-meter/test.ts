/** Tests for lea-smart-meter: clamping, the one watt-second accumulator, cost, the strip chart, the view labels and the reset. */
// Most cases use pure logic; the chart case reads the simulated LED matrix.

// A fraction device clamps a reading into its sensor range.
const sampleLight = leaSmartMeter.createDevice("light", 255, 25, 2);
control.assert(Math.abs(sampleLight.ratedPowerW - 50) < 0.000001, "two 25 W units rate 50 W");
control.assert(sampleLight.mode == leaSmartMeter.LeaDeviceMode.Fraction, "fraction device mode");
sampleLight.setFractionReading(-10);
serial.writeLine("clamped low reading = " + sampleLight.reading + " power = " + sampleLight.powerW);
control.assert(sampleLight.reading == 0 && sampleLight.powerW == 0, "reading below range clamps to zero");
sampleLight.setFractionReading(300);
serial.writeLine("clamped high reading = " + sampleLight.reading + " power = " + sampleLight.powerW);
control.assert(sampleLight.reading == 255, "reading above range clamps to full scale");
control.assert(Math.abs(sampleLight.powerW - 50) < 0.000001, "full reading draws the whole load");
control.assert(Math.abs(sampleLight.fraction - 1) < 0.000001, "full reading is the whole range");
control.assert(Math.abs(sampleLight.powerFraction - 1) < 0.000001, "full reading is the whole load share");

// A direct device clamps watts into its own rated load.
const samplePlug = leaSmartMeter.createDirectDevice("plug", 1200);
control.assert(samplePlug.mode == leaSmartMeter.LeaDeviceMode.Direct, "direct device mode");
control.assert(Math.abs(samplePlug.ratedPowerW - 1200) < 0.000001, "a plug rates its own load");
samplePlug.setDirectReading(1500);
control.assert(samplePlug.reading == 1200 && samplePlug.powerW == 1200, "watts above the load clamp to the load");
samplePlug.setDirectReading(-5);
control.assert(samplePlug.reading == 0 && samplePlug.powerW == 0, "negative watts clamp to zero");

// A new meter defaults a zero tariff and starts on the graph.
const sampleMeter = leaSmartMeter.createMeter(sampleLight, 0);
control.assert(Math.abs(sampleMeter.tariffPerKwh - 0.15) < 0.000001, "zero tariff defaults to 0.15");
control.assert(sampleMeter.currency == leaBase.LeaCurrency.Usd, "a new meter prices in USD");
control.assert(sampleMeter.view == leaSmartMeter.LeaDisplayView.Graph, "a meter starts on the graph");

// One accumulator holds watt-seconds, and the derived units divide it.
sampleMeter.totalWattSeconds = 3600;
control.assert(Math.abs(sampleMeter.totalWattHours - 1) < 0.000001, "3600 watt-seconds make one watt-hour");
control.assert(Math.abs(sampleMeter.energyKwh - 0.001) < 0.000001, "3600 watt-seconds make 0.001 kWh");
control.assert(Math.abs(sampleMeter.cost - 0.00015) < 0.000001, "cost is kWh times 0.15");
sampleMeter.totalWattSeconds = 3600000;
control.assert(Math.abs(sampleMeter.energyKwh - 1) < 0.000001, "3,600,000 watt-seconds make one kWh");
control.assert(Math.abs(sampleMeter.cost - 0.15) < 0.000001, "one kWh costs the tariff");

// The device already counts the bulbs, so the cost never multiplies again.
const sampleBulbs = leaSmartMeter.createDevice("bulbs", 255, 60, 4);
const sampleBulbMeter = leaSmartMeter.createMeter(sampleBulbs, 0.15);
sampleBulbMeter.totalWattSeconds = 3600000;
control.assert(Math.abs(sampleBulbMeter.cost - 0.15) < 0.000001, "four bulbs do not multiply the cost");

// The bar fills up to five columns, rounded to the nearest column.
const sampleBarMeter = leaSmartMeter.createMeter(sampleBulbs, 0.15);
control.assert(sampleBarMeter.barColumns == 0, "no power lights no column");
sampleBarMeter.powerW = 120;
control.assert(Math.abs(sampleBarMeter.barFraction - 0.5) < 0.000001, "half the load is half the bar");
control.assert(sampleBarMeter.barColumns == 3, "half a five-column bar rounds to three");
sampleBarMeter.powerW = 240;
control.assert(sampleBarMeter.barColumns == 5, "the whole load fills the bar");
sampleBarMeter.powerW = 480;
control.assert(sampleBarMeter.barColumns == 5, "more than the load still fills five columns");
control.assert(leaSmartMeter.barColumns(sampleBarMeter) == 5, "the bar columns block reads the meter");

// The strip chart puts the newest column at the right, its height the level.
leaSmartMeter.resetChart();
leaSmartMeter.pushChart(1);
control.assert(led.point(4, 4), "a full reading lights the bottom of the newest column");
control.assert(led.point(4, 0), "a full reading reaches the top of its column");
control.assert(!led.point(0, 0), "older columns stay empty until they arrive");
leaSmartMeter.pushChart(0);
control.assert(!led.point(4, 0) && !led.point(4, 4), "a zero reading adds an empty column");
control.assert(led.point(3, 4) && led.point(3, 0), "the full column shifts one place left");
leaSmartMeter.resetChart();
control.assert(!led.point(4, 4), "a reset empties the chart");

// Every view prints its short label.
const sampleViews = leaSmartMeter.createMeter(sampleBulbs, 0.15);
control.assert(leaSmartMeter.viewLabel(sampleViews) == "", "the graph has no label");
leaSmartMeter.showMeterEnergy(sampleViews);
control.assert(leaSmartMeter.viewLabel(sampleViews) == "Wh", "the energy view prints Wh");
leaSmartMeter.showMeterCost(sampleViews);
control.assert(leaSmartMeter.viewLabel(sampleViews) == "USD", "the cost view prints USD");
leaSmartMeter.showMeterTemperature(sampleViews);
control.assert(leaSmartMeter.viewLabel(sampleViews) == "F", "the temperature view prints F");
leaSmartMeter.dismissMeterView(sampleViews);
control.assert(leaSmartMeter.viewLabel(sampleViews) == "", "dismiss returns to the graph");
leaSmartMeter.showMeterCost(sampleViews);
leaSmartMeter.showMeterGraph(sampleViews);
control.assert(sampleViews.view == leaSmartMeter.LeaDisplayView.Graph, "show graph sets the graph");

// The widget strings a panel prints carry their units.
control.assert(leaSmartMeter.energyText(1.234) == "1.23 Wh", "energy text");
control.assert(leaSmartMeter.moneyText(0.156, leaBase.LeaCurrency.Usd) == "$ 0.156", "cost text");
control.assert(leaSmartMeter.moneyText(0.156, leaBase.LeaCurrency.Zar) == "R 0.156", "rand text");
control.assert(leaSmartMeter.temperatureText(72.56) == "72.6 F", "temperature text");
control.assert(leaSmartMeter.powerText(24.54) == "24.5 W", "power text");

// Measuring adds the previous power over the elapsed milliseconds, never mixing units.
const sampleMeasured = leaSmartMeter.createMeter(sampleBulbs, 0.15);
leaSmartMeter.measure(sampleMeasured, 255, 21);
control.assert(Math.abs(sampleMeasured.powerW - 240) < 0.000001, "a full reading draws the whole load");
control.assert(Math.abs(leaSmartMeter.powerWatts(sampleMeasured) - 240) < 0.000001, "the power block reads watts");
control.assert(Math.abs(leaSmartMeter.powerKilowatts(sampleMeasured) - 0.24) < 0.000001, "power in kilowatts");
control.assert(Math.abs(sampleMeasured.temperatureF - 69.8) < 0.000001, "temperature in Fahrenheit");
control.assert(Math.abs(leaSmartMeter.energyWattHours(sampleMeasured)) < 0.000001, "a fresh reading adds no energy");
control.assert(Math.abs(leaSmartMeter.energyKilowattHours(sampleMeasured)) < 0.000001, "a fresh reading adds no kWh");
control.assert(Math.abs(leaSmartMeter.costDollars(sampleMeasured)) < 0.000001, "a fresh reading costs nothing");

// The log waits for its interval.
control.assert(!sampleMeasured.isLogDue(60000), "a fresh meter has no log row due");
control.assert(sampleMeasured.isLogDue(0), "a zero interval is always due");

// A reset zeroes the totals, keeps the tariff and the device, and adds no spike.
sampleMeasured.totalWattSeconds = 7200;
sampleMeasured.temperatureC = 25;
sampleMeasured.temperatureUnit = leaSmartMeter.LeaTemperatureUnit.Fahrenheit;
leaSmartMeter.showMeterCost(sampleMeasured);
leaSmartMeter.resetMeter(sampleMeasured);
control.assert(sampleMeasured.temperatureUnit == leaSmartMeter.LeaTemperatureUnit.Fahrenheit,
    "reset keeps the chosen temperature scale");
control.assert(sampleMeasured.totalWattSeconds == 0, "reset zeroes the accumulator");
control.assert(sampleMeasured.powerW == 0 && sampleMeasured.temperatureC == 0, "reset zeroes power and temperature");
control.assert(sampleMeasured.device == sampleBulbs, "reset keeps the device");
control.assert(Math.abs(sampleMeasured.tariffPerKwh - 0.15) < 0.000001, "reset keeps the tariff");
control.assert(sampleMeasured.view == leaSmartMeter.LeaDisplayView.Graph, "reset returns to the graph");
control.assert(sampleBulbs.reading == 0 && sampleBulbs.powerW == 0, "reset clears the device reading");
control.assert(Math.abs(sampleMeasured.temperatureF - 32) < 0.000001, "zero Celsius is 32 Fahrenheit");

// The setup fields carry the chosen surface and energy unit into the meter.
const sampleSetup = leaSmartMeter.createMeter(sampleBulbs, 0.15);
sampleSetup.surface = leaSmartMeter.LeaMeterSurface.Oled;
sampleSetup.energyUnit = leaSmartMeter.LeaMeterEnergyUnit.KilowattHour;
control.assert(leaSmartMeter.surfaceOf(sampleSetup) == leaSmartMeter.LeaMeterSurface.Oled,
    "the meter keeps its surface");
control.assert(leaSmartMeter.energyUnitOf(sampleSetup) == leaSmartMeter.LeaMeterEnergyUnit.KilowattHour,
    "the meter keeps its energy unit");
control.assert(Math.abs(sampleSetup.energyReading - sampleSetup.energyKwh) < 0.000001,
    "the chosen unit reads the same total");

// A plot reading updates the device without changing the accumulated total.
const plotDevice = leaSmartMeter.createDevice("plot", 255, 25, 1);
const plotMeter = leaSmartMeter.createMeter(plotDevice, 0.15);
plotMeter.totalWattSeconds = 600;
leaSmartMeter.plotFractionDevice(plotDevice, 128);
control.assert(Math.abs(plotDevice.powerW - (128 / 255 * 25)) < 0.000001,
    "a plot reading becomes power");
control.assert(plotMeter.totalWattSeconds == 600, "a plot reading leaves energy alone");

// The meter logs one rounded row per interval, and the reset block clears it.
const timed = leaSmartMeter.createMeter(sampleBulbs, 0.15);
timed.lastLogAt = input.runningTime() - 6000;
timed.powerW = 24.5;
timed.totalWattSeconds = 3600;
timed.temperatureC = 21;
control.assert(timed.logMeasurement(5000), "a due interval writes a row");
control.assert(timed.logTable.rowCount() == 1, "one row is written");
serial.writeLine(timed.logTable.toCsv());
leaSmartMeter.resetProgram(timed, timed.logTable);
control.assert(timed.logTable.rowCount() == 0, "reset program clears the measured log");
control.assert(timed.totalWattSeconds == 0, "reset program clears the meter");

// The Basics group sets up the matrix meter, measures, and returns to the bar.
leaSmartMeter.setUpMeter(1, 10, 0.15,
    leaSmartMeter.LeaMeterSurface.LedMatrix,
    leaSmartMeter.LeaMeterEnergyUnit.WattHour);
leaSmartMeter.measureLights();
control.assert(leaSmartMeter.energyUnitOf(leaSmartMeter.createMeter(sampleBulbs, 0.15))
    == leaSmartMeter.LeaMeterEnergyUnit.WattHour, "the setup leaves the energy unit in Wh");
control.assert(led.point(4, 4), "the matrix draws the measured chart");
leaSmartMeter.resetBasicMeter();
control.assert(!led.point(4, 4), "the reset empties the matrix chart");
serial.writeLine("lea-smart-meter test passed")
