/** livelog.ts runs the Lesson 3 live meter: from setup on, the OLED shows live watts, volts, amps, energy and cost each second, and A turns to the graphs. */
// The meter keeps its own running energy here, apart from the student's total,
// and runs with no end, as a plug-in meter does.
namespace leaPowerMeter {
    /** The three screens show next meter screen turns through while the log runs. */
    export enum LiveView { Readings, EnergyGraph, CostGraph }

    /** How often the live screen takes a reading and redraws, in milliseconds. */
    const LIVE_STEP_MS = 1000;
    /** Milliseconds in one hour, which turn watts into watt-hours. */
    const MS_PER_HOUR = 3600000;
    /** Milliseconds in one minute, which the minute count uses. */
    const MS_PER_MINUTE = 60000;
    /** How many points fill a graph's width, the live point included. */
    const GRAPH_SLOTS = 120;
    /** Characters across one OLED row, so the numbers line up on the right. */
    const LIVE_COLUMNS = 21;

    /** The meter's own running numbers, which the log's live screens show. */
    export class LiveScreen {
        /** The pair's code path, which picks Wh or kWh. */
        path: CodePath;
        /** The price per kWh, in the chosen currency. */
        price: number;
        /** The money the price is in. */
        currency: leaBase.LeaCurrency;
        /** The screen the program has turned to. */
        view: LiveView;
        /** True until the program shows a result, checks its answers or sets up again. */
        showing: boolean;
        /** The energy so far, in watt-hours, from a reading each second. */
        energyWh: number;
        /** Whole minutes since the setup block, with no end. */
        minute: number;
        /** The energy at each graph step since setup, starting at zero, for the graphs. */
        history: number[];
        /** Seconds between graph points, doubled each time the graph fills its width. */
        historyStep: number;
        /** Seconds since the last graph point. */
        sinceHistory: number;
        /** When the setup block ran, in program milliseconds. */
        startedAt: number;
        /** When the last reading was taken, in program milliseconds. */
        lastSampleAt: number;

        /** Start the live screens on the readings, with no energy yet. */
        constructor(path: CodePath, price: number, currency: leaBase.LeaCurrency) {
            this.path = path;
            this.price = price;
            this.currency = currency;
            this.view = LiveView.Readings;
            this.showing = true;
            this.energyWh = 0;
            this.minute = 0;
            this.history = [0];
            this.historyStep = 1;
            this.sinceHistory = 0;
            this.startedAt = control.millis();
            this.lastSampleAt = this.startedAt;
        }
    }

    let live: LiveScreen = null;

    /** The live screens this program runs, or null before a log starts. */
    //% blockHidden=true
    export function liveScreen(): LiveScreen {
        return live;
    }

    /** Start the live meter for a log, and take a reading each second until a new setup block. */
    //% blockHidden=true
    export function startLiveScreen(path: CodePath, price: number, currency: leaBase.LeaCurrency): void {
        const mine = new LiveScreen(path, price, currency);
        live = mine;
        control.inBackground(() => {
            while (live == mine) {
                basic.pause(LIVE_STEP_MS);
                if (live == mine) tickLive();
            }
        });
    }

    /** Stop the live screens, so a result, a check or a new setup block keeps the OLED. */
    //% blockHidden=true
    export function stopLiveScreen(): void {
        if (live) live.showing = false;
    }

    /** Forget the live meter, so its background reading stops, as a new program does. */
    //% blockHidden=true
    export function endLiveScreen(): void {
        stopLiveScreen();
        live = null;
    }

    /** Show the meter's next screen: the live readings, then the energy graph, then the cost graph. After a result or a check, it brings the readings back. */
    //% blockId=lea_show_next_screen block="show next meter screen"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Show" weight=96
    export function showNextMeterScreen(): void {
        if (!live || lessonPaused()) return;
        if (live.showing) live.view = (live.view + 1) % 3;
        else {
            live.showing = true;
            live.view = LiveView.Readings;
        }
        drawLive();
    }

    /** Take one reading, count the minutes, add a graph point when one is due and redraw. */
    function tickLive(): void {
        sampleLive();
        live.minute = Math.floor((live.lastSampleAt - live.startedAt) / MS_PER_MINUTE);
        live.sinceHistory += 1;
        if (live.sinceHistory >= live.historyStep) {
            live.sinceHistory = 0;
            live.history.push(live.energyWh);
            // A full graph keeps every other point and steps twice as far, so it always shows the whole run.
            if (live.history.length >= GRAPH_SLOTS) {
                const kept: number[] = [];
                for (let i = 0; i < live.history.length; i += 2) kept.push(live.history[i]);
                live.history = kept;
                live.historyStep *= 2;
            }
        }
        if (live.showing && !lessonPaused()) drawLive();
    }

    /** Add the energy since the last reading, at the power the meter reads now. */
    function sampleLive(): void {
        requestReading();
        const now = control.millis();
        const m = meter();
        if (m.status == MeterStatus.Ready) live.energyWh += m.powerW * (now - live.lastSampleAt) / MS_PER_HOUR;
        live.lastSampleAt = now;
    }

    /** A number with a fixed count of decimal places, so its width holds still as it changes. */
    function fixedText(value: number, places: number): string {
        let scale = 1;
        for (let i = 0; i < places; i++) scale *= 10;
        const whole = Math.round(Math.max(0, value) * scale);
        let fraction = "" + (whole % scale);
        while (fraction.length < places) fraction = "0" + fraction;
        return Math.floor(whole / scale) + "." + fraction;
    }

    /** The energy as text, in kWh for the Converter path and in Wh for the others. */
    function liveEnergyText(wattHours: number): string {
        if (live.path == CodePath.Converter) return fixedText(wattHours / 1000, 6) + " kWh";
        return fixedText(wattHours, 4) + " Wh";
    }

    /** A cost as text with six decimal places, because a few minutes of a small device costs a fraction of a cent. */
    function liveMoneyText(amount: number): string {
        return leaBase.currencySymbol(live.currency) + fixedText(amount, 6);
    }

    /** A row with its label on the left and its value against the right edge. */
    function liveRow(label: string, value: string): string {
        let row = label;
        while (row.length + value.length < LIVE_COLUMNS) row += " ";
        return row + value;
    }

    /** The time since setup as m:ss, or h:mm:ss after an hour. */
    function liveClock(): string {
        const seconds = Math.floor((live.lastSampleAt - live.startedAt) / 1000);
        const ss = seconds % 60;
        const minutes = Math.floor(seconds / 60);
        const tail = ":" + (ss < 10 ? "0" : "") + ss;
        if (minutes < 60) return minutes + tail;
        const mm = minutes % 60;
        return Math.floor(minutes / 60) + ":" + (mm < 10 ? "0" : "") + mm + tail;
    }

    /** What an amount of energy costs at the log's price. */
    function liveCost(wattHours: number): number {
        return wattHours / 1000 * live.price;
    }

    /** Draw the meter screen the program has turned to, with a last line naming the next one. */
    function drawLive(): void {
        if (live.view == LiveView.Readings) {
            const m = meter();
            showRows([
                liveRow("Live meter", liveClock()),
                liveRow("Power", fixedText(m.powerW, 2) + " W"),
                liveRow("Volts", fixedText(m.volts, 2) + " V"),
                liveRow("Current", fixedText(m.currentMa / 1000, 3) + " A"),
                liveRow("Energy", liveEnergyText(live.energyWh)),
                liveRow("Cost", liveMoneyText(liveCost(live.energyWh))),
                "",
                "A: energy graph"]);
            return;
        }
        const points = graphPoints();
        if (live.view == LiveView.EnergyGraph) {
            showGraph("Energy " + liveEnergyText(live.energyWh), points, GRAPH_SLOTS, "A: cost graph");
            return;
        }
        const costs: number[] = [];
        for (const wh of points) costs.push(liveCost(wh));
        showGraph("Cost " + liveMoneyText(liveCost(live.energyWh)), costs, GRAPH_SLOTS, "A: live readings");
    }

    /** Every graph point since setup, then the live energy, so the line's tip moves each second. */
    function graphPoints(): number[] {
        const points: number[] = [];
        for (const wh of live.history) points.push(wh);
        if (live.sinceHistory > 0) points.push(live.energyWh);
        return points;
    }

    /** How many points fill a graph's width. */
    //% blockHidden=true
    export function graphWindow(): number {
        return GRAPH_SLOTS;
    }
}
