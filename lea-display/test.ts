/** test.ts checks the lea-display logic that needs no I2C bus. */
// The assertions stay few and short because the test program shares the
// micro:bit flash with the library, and a bigger suite refuses to compile.

/** A driver with fixed cells and no bus, so a test can watch the panel logic. */
class FakeDriver {
    name = "fake";
    address = 0x3c;
    columns: number;
    rows: number;
    silent: boolean;
    frame: string[];

    constructor(columns: number, rows: number, silent: boolean) {
        this.columns = columns;
        this.rows = rows;
        this.silent = silent;
    }

    drawFrame(lines: string[]): boolean {
        this.frame = lines;
        return !this.silent;
    }

    drawSeries(_label: string, _kind: leaDisplay.LeaSeriesKind, _values: number[],
        _first: number, _last: number): boolean { return !this.silent; }
}


// A widget prints its label, its value and the unit the value carries.
const panel = new leaDisplay.LeaPanel(new FakeDriver(21, 8, false));
control.assert(panel.addWidget(0, 0, "POWER", leaDisplay.LeaTextSize.Small), "fits");
leaDisplay.setWidgetValue(panel, 0, 24.5);
leaDisplay.setWidgetUnit(panel, 0, leaBase.LeaUnit.Watt);
control.assert(panel.widgetAt(0).text() === "POWER 24.5 W", "unit");

// The direct write blocks put text and a rounded number on a line.
const writerDriver = new FakeDriver(16, 2, false);
const writer = new leaDisplay.LeaPanel(writerDriver);
leaDisplay.writeText(writer, 1, "HELLO");
control.assert(writerDriver.frame[0] === "HELLO", "text");
leaDisplay.writeNumber(writer, 2, 12.345);
control.assert(writerDriver.frame[1] === "12.35", "number");

// Clearing a direct line uncovers the page widget underneath it.
control.assert(writer.addWidget(0, 0, "P", leaDisplay.LeaTextSize.Small), "cover fits");
leaDisplay.writeText(writer, 1, "TITLE");
leaDisplay.writeText(writer, 1, "");
control.assert(writerDriver.frame[0].charAt(0) === "P", "clear reveals page");

// A widget too tall for the panel is refused, never clipped.
const lcd = new leaDisplay.LeaPanel(new FakeDriver(16, 2, false));
control.assert(!lcd.addWidget(0, 0, "POWER", leaDisplay.LeaTextSize.ExtraLarge), "tall");

// Pages wrap from the last back to the first.
leaDisplay.setPages(lcd, 3);
leaDisplay.showPage(lcd, 2);
leaDisplay.turnPage(lcd);
control.assert(lcd.page === 0, "wrap");

// A plot starts a full character row below its label, and a flat line centers.
control.assert(leaDisplay.seriesPlotStart(16) === 32, "plot gap");
let flatY = 0;
leaDisplay.drawLine([1, 1], 16, 63, function (_x: number, y: number) {
    flatY = y;
});
control.assert(flatY === 40, "flat line centers");

// Slots keep a short line on the left so it grows, and fromZero starts the scale at zero.
let widest = 0;
let lowestY = 0;
leaDisplay.drawLine([5, 6], 16, 63, function (x: number, y: number) {
    if (x > widest) widest = x;
    if (y > lowestY) lowestY = y;
}, 120, true);
control.assert(widest <= 2 && lowestY < 63, "a two-point line grows from the left and sits above zero");

// A series keeps the newest window and counts every position.
const plotter = new leaDisplay.LeaPanel(new FakeDriver(21, 8, false));
const index = leaDisplay.addSeries(plotter, 0, "POWER", leaDisplay.LeaSeriesKind.Line, 3);
for (let i = 1; i <= 5; i++) leaDisplay.plotPoint(plotter, index, i * 10);
control.assert(plotter.seriesAt(index).points()[0].value === 30, "oldest");

// Clearing removes the widget and reports the cleared state.
leaDisplay.clearPanel(plotter);
control.assert(plotter.widgetAt(0) === null, "clear");

// A panel whose frame fails stops accepting writes.
const quiet = new leaDisplay.LeaPanel(new FakeDriver(21, 8, true));
leaDisplay.addWidget(quiet, 0, 0, "P", leaDisplay.LeaTextSize.Small);
leaDisplay.refresh(quiet);
control.assert(!leaDisplay.panelReady(quiet), "down");

// A series keeps the unit its plot names, and a reset can empty one plot.
const unitPlot = new leaDisplay.LeaPanel(new FakeDriver(21, 8, false));
const unitIndex = leaDisplay.addSeries(unitPlot, 0, "ENERGY",
    leaDisplay.LeaSeriesKind.Line, 4, leaBase.LeaUnit.KilowattHour);
control.assert(unitPlot.seriesAt(unitIndex).unit == leaBase.LeaUnit.KilowattHour,
    "a plot keeps its unit");
leaDisplay.plotPoint(unitPlot, unitIndex, 12);
leaDisplay.clearSeries(unitPlot, unitIndex);
control.assert(unitPlot.seriesAt(unitIndex).points().length == 0,
    "a cleared plot has no points");
serial.writeLine("lea-display test passed")
