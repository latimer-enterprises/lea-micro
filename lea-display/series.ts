/** series.ts keeps the newest values a plot draws, so a program that runs for an hour still shows a readable window of points instead of every reading. */
// One series belongs to one page and draws as bars or as a joined line.
namespace leaDisplay {

    /** The two ways a series draws its points on a panel. */
    export enum LeaSeriesKind {
        /** One bar per point, scaled to the tallest value in the window. */
        //% block="bars"
        Bars,
        /** A line that joins each point to the next, so a curve reads as a curve. */
        //% block="line"
        Line,
    }

    /** One plotted value, numbered so a plot can keep its points in order. */
    export class LeaPoint {
        /** The number of the point in its series, counting from one. */
        position: number;
        /** The value the plot draws. */
        value: number;

        /** Build a point at a position with the value it plots. */
        constructor(position: number, value: number) {
            this.position = position;
            this.value = value;
        }
    }

    /** A series of points on one page, keeping only its newest window. */
    export class LeaSeries {
        /** The page that shows this series, counting from zero. */
        page: number;
        /** The label above the plot, such as POWER. */
        label: string;
        /** Whether the plot draws bars or a line. */
        kind: LeaSeriesKind;
        /** The unit the plotted readings carry, such as W. */
        unit: leaBase.LeaUnit;
        /** How many of the newest points the plot keeps. */
        window: number;
        /** The position of the newest point, which rises with every plot. */
        lastPosition: number;

        private history: LeaPoint[];

        /** Build a series that keeps the newest points of a window. */
        constructor(page: number, label: string, kind: LeaSeriesKind, window: number,
            unit: leaBase.LeaUnit = leaBase.LeaUnit.Watt) {
            this.page = page;
            this.label = label;
            this.kind = kind;
            this.unit = unit;
            this.window = Math.max(2, Math.round(window));
            this.lastPosition = 0;
            this.history = [];
        }

        /** Add the newest value and drop the oldest once the window is full. */
        plot(value: number): void {
            this.lastPosition = this.lastPosition + 1;
            const kept: LeaPoint[] = [];
            const first = Math.max(0, this.history.length - this.window + 1);
            for (let i = first; i < this.history.length; i++) kept.push(this.history[i]);
            kept.push(new LeaPoint(this.lastPosition, value));
            this.history = kept;
        }

        /** The points the plot draws, oldest first. */
        points(): LeaPoint[] {
            return this.history;
        }

        /** The values the plot draws, oldest first, ready for a driver. */
        values(): number[] {
            const out: number[] = [];
            for (let i = 0; i < this.history.length; i++) out.push(this.history[i].value);
            return out;
        }

        /** Drop every point and restart the positions. */
        clear(): void {
            this.history = [];
            this.lastPosition = 0;
        }
    }

    /** Draw values as bars between two pixel rows, calling plot for each pixel. */
    //% hidden
    export function drawBars(values: number[], top: number, bottom: number,
        plot: (x: number, y: number) => void): void {
        const count = Math.min(values.length, 25);
        const tallest = highest(values);
        const height = bottom - top + 1;
        for (let i = 0; i < count; i++) {
            const value = values[values.length - count + i];
            const bar = Math.round(Math.max(0, value) / tallest * height);
            for (let y = 0; y < bar; y++) {
                const row = bottom - y;
                plot(i * 5, row);
                plot(i * 5 + 1, row);
                plot(i * 5 + 2, row);
            }
        }
    }

    /** Draw values as a joined line between two pixel rows. Slots fix how many points span the width, so a short line grows; fromZero puts zero at the bottom. */
    //% hidden
    export function drawLine(values: number[], top: number, bottom: number,
        plot: (x: number, y: number) => void, slots: number = 0, fromZero: boolean = false): void {
        const count = Math.min(values.length, 128);
        const first = values.length - count;
        const height = bottom - top;
        const span = Math.max(count, Math.min(slots, 128));
        let lowest = count > 0 ? values[first] : 0;
        let tallest = lowest;
        for (let i = 1; i < count; i++) {
            const value = values[first + i];
            if (value < lowest) lowest = value;
            if (value > tallest) tallest = value;
        }
        if (fromZero && lowest > 0) lowest = 0;
        // A flat series sits in the middle, so its line reads as a plot instead
        // of a rule pinned to the top of the band.
        if (tallest === lowest) {
            const middle = Math.round((top + bottom) / 2);
            let lastX = -1;
            for (let i = 0; i < count; i++) {
                const x = span <= 1 ? 0 : Math.round(i * 127 / (span - 1));
                if (lastX >= 0) segment(lastX, middle, x, middle, plot);
                lastX = x;
            }
            return;
        }
        let lastX = -1;
        let lastY = 0;
        for (let i = 0; i < count; i++) {
            const value = values[first + i];
            const x = span <= 1 ? 0 : Math.round(i * 127 / (span - 1));
            const y = bottom - Math.round((value - lowest) / (tallest - lowest) * height);
            if (lastX >= 0) segment(lastX, lastY, x, y, plot);
            lastX = x;
            lastY = y;
        }
    }

    /** The largest value in the window, or one when every value is zero. */
    function highest(values: number[]): number {
        let most = 0;
        for (let i = 0; i < values.length; i++) {
            if (values[i] > most) most = values[i];
        }
        return most > 0 ? most : 1;
    }

    /** Join two points with a straight run of pixels. */
    function segment(x0: number, y0: number, x1: number, y1: number,
        plot: (x: number, y: number) => void): void {
        const dx = Math.abs(x1 - x0);
        const dy = Math.abs(y1 - y0);
        const stepX = x0 < x1 ? 1 : -1;
        const stepY = y0 < y1 ? 1 : -1;
        let error = dx - dy;
        let x = x0;
        let y = y0;
        while (true) {
            plot(x, y);
            if (x === x1 && y === y1) return;
            const twice = error * 2;
            if (twice > -dy) { error -= dy; x += stepX; }
            if (twice < dx) { error += dx; y += stepY; }
        }
    }
}
