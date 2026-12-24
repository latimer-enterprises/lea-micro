/** leaBase holds the clock blocks, the units a reading prints, and the measured log a teacher exports after a class. */
//% color="#00cfff" weight=100 icon="\uf017"
//% block="LEA Base"
//% groups=['Stopwatch', 'Timer', 'Units', 'Log']
// eslint-disable-next-line no-unused-vars -- a MakeCode namespace is called from other files
namespace leaBase {
    /** The handlers waiting for the timer, and whether a listener already polls it. */
    let timerHandlers: (() => void)[] = [];
    let timerPolling = false;

    /** Start the stopwatch. If the stopwatch is already running, nothing changes. */
    //% blockId=lea_base_start_stopwatch
    //% help=github:lea-base/docs/reference/lea-base
    //% block="start stopwatch"
    //% group="Stopwatch"
    //% weight=100
    export function startStopwatch(): void {
        stopwatch.start();
    }

    /** Stop the stopwatch and keep the seconds it counted. */
    //% blockId=lea_base_stop_stopwatch
    //% help=github:lea-base/docs/reference/lea-base
    //% block="stop stopwatch"
    //% group="Stopwatch"
    //% weight=98
    export function stopStopwatch(): void {
        stopwatch.stop();
    }

    /** Get the seconds on the stopwatch, whether it is running or stopped. */
    //% blockId=lea_base_stopwatch_seconds
    //% help=github:lea-base/docs/reference/lea-base
    //% block="stopwatch reads (s)"
    //% group="Stopwatch"
    //% weight=96
    export function stopwatchSeconds(): number {
        return roundTo(stopwatch.elapsedMs() / 1000, 2);
    }

    /** Stop the stopwatch and set it back to zero. */
    //% blockId=lea_base_reset_stopwatch
    //% help=github:lea-base/docs/reference/lea-base
    //% block="reset stopwatch"
    //% group="Stopwatch"
    //% weight=94
    export function resetStopwatch(): void {
        stopwatch.reset();
    }

    /** Start a countdown from this many seconds. A new countdown replaces the old one. */
    //% blockId=lea_base_start_timer
    //% help=github:lea-base/docs/reference/lea-base
    //% block="start timer for $seconds seconds"
    //% seconds.min=1 seconds.max=3600 seconds.defl=60
    //% group="Timer"
    //% weight=98
    export function startTimer(seconds: number): void {
        timer.start(seconds);
    }

    /** Stop the timer and remove the code in every "on timer ends" block. That code won't run, even if you start the timer again. */
    //% blockId=lea_base_cancel_timer
    //% help=github:lea-base/docs/reference/lea-base
    //% block="cancel timer"
    //% group="Timer"
    //% weight=96
    export function cancelTimer(): void {
        timer.cancel();
        timerHandlers = [];
    }

    /** Run the code inside this block when the timer reaches zero. */
    //% blockId=lea_base_on_timer_ends
    //% help=github:lea-base/docs/reference/lea-base
    //% block="on timer ends"
    //% group="Timer"
    //% weight=94
    export function onTimerEnds(handler: () => void): void {
        timerHandlers.push(handler);
        if (timerPolling) return;
        timerPolling = true;
        control.inBackground(function () {
            while (timerHandlers.length > 0) {
                if (timer.expired()) {
                    for (let i = 0; i < timerHandlers.length; i++) timerHandlers[i]();
                }
                basic.pause(100);
            }
            timerPolling = false;
        });
    }

    /** Check whether the timer is still counting down. */
    //% blockId=lea_base_timer_running
    //% help=github:lea-base/docs/reference/lea-base
    //% block="timer is running"
    //% group="Timer"
    //% weight=92
    export function timerRunning(): boolean {
        return timer.isRunning();
    }

    /** Get the whole seconds left on the timer, or 0 when the timer isn't running. */
    //% blockId=lea_base_timer_seconds_left
    //% help=github:lea-base/docs/reference/lea-base
    //% block="timer has (s) left"
    //% group="Timer"
    //% weight=90
    export function timerSecondsLeft(): number {
        return timer.secondsLeft();
    }

    /** Round a number to this many decimal places. */
    //% blockId=lea_base_round
    //% help=github:lea-base/docs/reference/lea-base
    //% block="round $value to $places decimals"
    //% places.min=0 places.max=4 places.defl=2
    //% group="Units"
    //% weight=90
    export function roundValue(value: number, places: number): number {
        return roundTo(value, places);
    }

    /** Turn a value and its unit into text, such as 24.5 W. */
    //% blockId=lea_base_format_reading
    //% help=github:lea-base/docs/reference/lea-base
    //% block="reading $value as $unit"
    //% group="Units"
    //% weight=88
    export function formatValue(value: number, unit: LeaUnit): string {
        return formatReading(value, unit);
    }

    /** Make a log that holds up to this many rows. */
    //% blockId=lea_base_create_log
    //% help=github:lea-base/docs/reference/lea-base
    //% block="new log for $rows rows"
    //% rows.min=1 rows.max=5000 rows.defl=240
    //% group="Log"
    //% weight=100
    export function createLog(rows: number): LeaLogTable {
        return new LeaLogTable(rows);
    }

    /** Add one row to the log with the time and these values. When the log is full, this block adds nothing and gives false. */
    //% blockId=lea_base_log_row
    //% help=github:lea-base/docs/reference/lea-base
    //% block="log $table temperature $f F power $w W energy $wh Wh cost $cost"
    //% inlineInputMode=external
    //% group="Log"
    //% weight=98
    export function logRow(table: LeaLogTable, f: number, w: number, wh: number,
        cost: number, currency: LeaCurrency = LeaCurrency.Usd): boolean {
        const energyKwh = asKilowattHours(wh);
        return table.add(new LeaLogRow(input.runningTime() / 1000, f, w, wh,
            energyKwh, cost, currency));
    }

    /** Get the number of rows in the log. */
    //% blockId=lea_base_log_rows
    //% help=github:lea-base/docs/reference/lea-base
    //% block="number of rows in log $table"
    //% group="Log"
    //% weight=96
    export function logRowCount(table: LeaLogTable): number {
        return table.rowCount();
    }

    /** Check whether the log has reached its row limit. */
    //% blockId=lea_base_log_full
    //% help=github:lea-base/docs/reference/lea-base
    //% block="log $table is full"
    //% group="Log"
    //% weight=94
    export function logIsFull(table: LeaLogTable): boolean {
        return table.isFull();
    }

    /** Get the whole log as CSV, which is text that a spreadsheet can open. The first line names the columns. */
    //% blockId=lea_base_log_csv
    //% help=github:lea-base/docs/reference/lea-base
    //% block="log $table as CSV"
    //% group="Log"
    //% weight=92
    export function logCsv(table: LeaLogTable): string {
        return table.toCsv();
    }

    /** Delete every row in the log. */
    //% blockId=lea_base_clear_log
    //% help=github:lea-base/docs/reference/lea-base
    //% block="clear log $table"
    //% group="Log"
    //% weight=90
    export function clearLog(table: LeaLogTable): void {
        table.clear();
    }
}
