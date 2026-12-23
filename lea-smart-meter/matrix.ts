/** The LED matrix draws the meter as a strip chart: each reading adds a column, its height the power, and the newest column sits at the right. */
// The chart remembers five columns, so a class sees the level rise and fall
// rather than one number that jumps.
namespace leaSmartMeter {
    /** The board matrix is five columns wide and five rows high. */
    const matrixColumnCount = 5;
    const matrixRowCount = 5;
    /** The milliseconds each column of a reading stays, slow enough for a young reader. */
    const scrollIntervalMs = 150;
    /** How long the matrix waits after a reading before the chart returns. */
    const readingHoldMs = 1000;
    /** A short blank beat so the chart is gone before the first letters arrive. */
    const clearPauseMs = 100;

    /** The heights of the columns on screen, oldest first. */
    let chart: number[] = [];
    /** Whether a reading is on screen, so measurements leave the matrix alone. */
    let readingActive = false;

    /** Empty the chart, so a new program starts from a blank matrix. */
    export function resetChart(): void {
        chart = [];
        readingActive = false;
        basic.clearScreen();
    }

    /** Add one reading as the newest column, then draw the chart. */
    export function pushChart(fraction: number): void {
        const level = Math.max(0, Math.min(1, fraction));
        chart.push(Math.round(level * matrixRowCount));
        while (chart.length > matrixColumnCount) chart.shift();
        drawChart();
    }

    /** Draw the chart, newest at the right and empty columns at the left. */
    export function drawChart(): void {
        if (readingActive) return;
        basic.clearScreen();
        const firstColumn = matrixColumnCount - chart.length;
        for (let column = 0; column < chart.length; column++) {
            const height = chart[column];
            for (let row = 0; row < height; row++) {
                led.plot(firstColumn + column, matrixRowCount - 1 - row);
            }
        }
    }

    /** Scroll a reading slowly, hold it, then draw the chart again. */
    export function scrollReading(text: string): void {
        if (text.length === 0) return;
        readingActive = true;
        // Clear the chart first, and leave a short blank beat. Otherwise the
        // first letters arrive on top of the old columns and the two images
        // blend together at the start of the scroll.
        basic.clearScreen();
        basic.pause(clearPauseMs);
        const startedAt = control.millis();
        basic.showString(text, scrollIntervalMs);
        // showString starts a background scroll and returns at once. Its image
        // is five columns per character plus one gap, so wait out that scroll
        // before holding the reading; the chart then draws again.
        const columns = 6 * (text.length + 1);
        const scrollWait = startedAt + (columns + 2) * scrollIntervalMs
            - control.millis();
        if (scrollWait > 0) basic.pause(scrollWait);
        basic.pause(readingHoldMs);
        readingActive = false;
        drawChart();
    }

    /** Scroll a view label, pause, then draw the chart again. */
    export function drawLabel(label: string): void {
        scrollReading(label);
    }
}
