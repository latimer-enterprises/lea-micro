/** powerlog.ts keeps the first Lesson 3 log, hidden so older programs still load: a row every 10 seconds for ten minutes, a minute tick, then the pair's Meter Check. */
// The log never hands a program an energy total: the minute block passes the
// latest watts, and students add up the energy themselves. The log keeps its
// own total only to pose the pair's Meter Check.
namespace leaPowerMeter {
    /** Logging for ten minutes, then finished. */
    export enum LogStatus { Logging, Finished }
    /** What the screen shows while logging: watts by default, A for volts, B for current. */
    export enum LogView { Watts, Volts, Current }

    /** One row every 10 seconds. */
    const LOG_INTERVAL_MS = 10000;
    /** One tick every minute. */
    const MINUTE_MS = 60000;
    /** A log covers ten minutes. */
    const LOG_MINUTES = 10;

    /** The time between log rows, in milliseconds. */
    //% blockHidden=true
    export function logInterval(): number { return LOG_INTERVAL_MS; }
    /** The time between minute ticks, in milliseconds. */
    //% blockHidden=true
    export function minuteTick(): number { return MINUTE_MS; }
    /** How many minutes a log covers. */
    //% blockHidden=true
    export function logMinutes(): number { return LOG_MINUTES; }

    /** A Lesson 3 log: ten minutes of readings on screen and in the data log. */
    export class LessonLog {
        /** The pair's code path, which sets the pair's Meter Check. */
        path: CodePath;
        /** What the screen shows now. */
        view: LogView;
        /** Minutes ticked so far, from 0 to 10. */
        elapsedMinutes: number;
        /** Rows written to the data log. */
        rowsLogged: number;
        /** When the next row is due, in program milliseconds. */
        nextLogAt: number;
        /** When the next minute tick is due, in program milliseconds. */
        nextTickAt: number;
        /** Logging until the tick that reaches minute 10. */
        status: LogStatus;
        /** The energy so far, kept only to pose the pair's check. */
        energyWh: number;
        /** The energy at minute 5, for the Modeler pair's first reading. */
        halfwayWh: number;
        /** The watts summed over every logged row, for the Counter pair's average. */
        wattSum: number;

        /** Start logging now, on the watts view. */
        constructor(path: CodePath, now: number) {
            this.path = path;
            this.view = LogView.Watts;
            this.elapsedMinutes = 0;
            this.rowsLogged = 0;
            this.nextLogAt = now;
            this.nextTickAt = now + MINUTE_MS;
            this.status = LogStatus.Logging;
            this.energyWh = 0;
            this.halfwayWh = 0;
            this.wattSum = 0;
        }
    }

    let running: LessonLog = null;
    let tickHandler: (minute: number, watts: number) => void = null;

    /** The log this program runs, or null before the start block. */
    //% blockHidden=true
    export function lessonLog(): LessonLog {
        return running;
    }

    /** Stop following the old log, as a new program does. */
    //% blockHidden=true
    export function resetLog(): void {
        running = null;
        tickHandler = null;
    }

    /** Put your energy math in this block. Your code runs once a minute and gets the minute number and the latest power in watts. */
    //% blockId=lea_power_on_minute blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="every minute of the log $minute $watts"
    //% draggableParameters="reporter"
    //% group="Log" weight=80
    export function onMinuteTick(handler: (minute: number, watts: number) => void): void {
        tickHandler = handler;
    }

    /** Start the meter and log a reading every 10 seconds for ten minutes. Then the Meter Check for your path starts. */
    //% blockId=lea_power_start_log blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="start 10 minute log for $path on $device"
    //% group="Log" weight=90
    export function startLog(path: CodePath, device: Device): void {
        startMeter(device);
        const log = new LessonLog(path, control.millis());
        running = log;
        onButton(MeterButton.A, () => {
            if (log.status == LogStatus.Logging) log.view = LogView.Volts;
        });
        onButton(MeterButton.B, () => {
            if (log.status == LogStatus.Logging) log.view = LogView.Current;
        });
        datalogger.setColumnTitles("Time (s)", "Power (W)", "Volts (V)", "Current (mA)");
        control.inBackground(() => runLog(log));
    }

    /** Write rows and ticks on time until minute 10, then pose the pair's check. */
    function runLog(log: LessonLog): void {
        const start = log.nextLogAt;
        while (log.status == LogStatus.Logging && log == running) {
            const now = control.millis();
            if (now >= log.nextLogAt) {
                writeLogRow(log, now - start);
                log.nextLogAt += LOG_INTERVAL_MS;
            }
            if (now >= log.nextTickAt) {
                log.elapsedMinutes += 1;
                log.nextTickAt += MINUTE_MS;
                if (log.elapsedMinutes == 5) log.halfwayWh = log.energyWh;
                if (log.elapsedMinutes >= LOG_MINUTES) log.status = LogStatus.Finished;
                if (tickHandler) tickHandler(log.elapsedMinutes, meter().powerW);
            }
            const wake = Math.min(log.nextLogAt, log.nextTickAt);
            if (log.status == LogStatus.Logging) basic.pause(Math.max(1, wake - control.millis()));
        }
        if (log == running && log.status == LogStatus.Finished) {
            pairCheck(log);
        }
    }

    /** Write one row while the meter answers; a missing meter skips the row and keeps the schedule. */
    function writeLogRow(log: LessonLog, elapsedMs: number): void {
        requestReading();
        const m = meter();
        if (m.status != MeterStatus.Ready) return;
        log.rowsLogged += 1;
        if (log.rowsLogged > 1) log.energyWh += m.powerW * LOG_INTERVAL_MS / 3600000;
        log.wattSum += m.powerW;
        datalogger.log(
            datalogger.createCV("Time (s)", elapsedMs / 1000),
            datalogger.createCV("Power (W)", leaBase.roundTo(m.powerW, 3)),
            datalogger.createCV("Volts (V)", leaBase.roundTo(m.volts, 3)),
            datalogger.createCV("Current (mA)", leaBase.roundTo(m.currentMa, 1)));
        drawLog(log, m);
    }

    /** Show the minute and the reading the view picks. */
    function drawLog(log: LessonLog, m: PowerMeter): void {
        if (!onOled()) return;
        let reading = leaBase.roundTo(m.powerW, 2) + " W";
        if (log.view == LogView.Volts) reading = leaBase.roundTo(m.volts, 2) + " V";
        if (log.view == LogView.Current) reading = leaBase.roundTo(m.currentMa, 0) + " mA";
        show(["LOG  minute " + log.elapsedMinutes + " of " + LOG_MINUTES, reading, "rows " + log.rowsLogged, "A volts  B current"], "");
    }

    /** Run the pair's Meter Check on the log's own numbers. */
    function pairCheck(log: LessonLog): void {
        const sixth = LOG_MINUTES / 60;
        if (log.path == CodePath.Counter) {
            const average = log.rowsLogged > 0 ? log.wattSum / log.rowsLogged : 0;
            runCheck(counterNumbers(leaBase.roundTo(average, 2), sixth));
        } else if (log.path == CodePath.Converter) {
            runCheck(converterNumbers(leaBase.roundTo(log.energyWh, 3)));
        } else {
            runCheck(modelerNumbers(sixth / 2, leaBase.roundTo(log.halfwayWh, 3), sixth, leaBase.roundTo(log.energyWh, 3)));
        }
    }
}
