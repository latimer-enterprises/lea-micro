/** Send each measurement to the micro:bit data logger, so the editor fills its pane and a student can export the rows as a CSV file. */
// The logger keeps its columns, so a program states them once and then writes one
// row per measurement.
// eslint-disable-next-line no-unused-vars -- a MakeCode namespace is called from other files
namespace leaSmartMeter {
    /** Whether the column titles are already in the log. */
    let dataLogStarted = false;

    /** Declare the columns a measurement row carries, once per program. */
    export function startDataLog(): void {
        if (dataLogStarted) return;
        dataLogStarted = true;
        datalogger.setColumnTitles("Time (ms)", "Temp (C)", "Temp (F)",
            "Power (W)", "Energy (Wh)", "Cost", "Currency");
    }

    /** Add one measurement when the interval is due, priced in the chosen currency. */
    export function logMeasurement(meter: LeaMeter): boolean {
        startDataLog();
        if (!meter.logMeasurement(5000)) return false;
        datalogger.log(
            datalogger.createCV("Time (ms)", input.runningTime()),
            datalogger.createCV("Temp (C)", leaBase.roundTo(meter.temperatureC, 0)),
            datalogger.createCV("Temp (F)", leaBase.roundTo(meter.temperatureF, 0)),
            datalogger.createCV("Power (W)", leaBase.roundTo(meter.powerW, 2)),
            datalogger.createCV("Energy (Wh)", leaBase.roundTo(meter.totalWattHours, 4)),
            datalogger.createCV("Cost", leaBase.roundTo(meter.cost, 4)),
            datalogger.createCV("Currency", leaBase.currencySymbol(meter.currency)));
        return true;
    }
}
