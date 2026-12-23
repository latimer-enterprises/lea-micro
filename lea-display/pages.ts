/** pages.ts holds the panel itself: its driver, layout, pages, direct text lines, widgets and series, with the checks that keep a page inside the panel. */
namespace leaDisplay {

    /** One I2C panel with its pages, widgets and series. */
    export class LeaPanel {
        /** The driver that knows the panel's size and draws for it. */
        driver: LeaPanelDriver;
        /** How the panel arranges the widgets on a page. */
        layout: LeaLayout;
        /** What the panel is doing now. */
        state: LeaPanelState;
        /** The page the panel shows, counting from zero. */
        page: number;
        /** How many pages the panel holds. */
        pages: number;
        /** Whether the panel turns its pages on its own. */
        scrolling: boolean;
        /** The milliseconds a page stays before the panel turns it. */
        dwell: number;
        /** The milliseconds when the current page appeared. */
        pageSince: number;
        /** The widgets a page may show, in the order they were added. */
        widgets: LeaWidget[];
        /** The series a page may plot, in the order they were added. */
        series: LeaSeries[];

        /** Text written straight to a row, shown above the page widgets. */
        private directLines: string[];
        /** Which direct rows hold text, because an empty string clears one. */
        private directSet: boolean[];

        /** The step a long label has scrolled to, advanced by every refresh. */
        private textStep: number;

        /** Open a panel on one page, in rows, waiting for content. */
        constructor(driver: LeaPanelDriver) {
            this.driver = driver;
            this.layout = LeaLayout.Rows;
            this.state = LeaPanelState.Cleared;
            this.page = 0;
            this.pages = 1;
            this.scrolling = false;
            this.dwell = 5000;
            this.pageSince = control.millis();
            this.widgets = [];
            this.series = [];
            this.directLines = [];
            this.directSet = [];
            this.resetDirectLines();
            this.textStep = 0;
        }

        /** Whether the panel answers, so drawing is worth the bus time. */
        ready(): boolean {
            return this.state !== LeaPanelState.Unavailable;
        }

        /** The widget at a cell on the current page, or null when none sits there. */
        widgetAt(position: number): LeaWidget {
            for (let i = 0; i < this.widgets.length; i++) {
                const widget = this.widgets[i];
                if (widget.page === this.page && widget.position === position) return widget;
            }
            return null;
        }

        /** The widget at a position on a named page, whether or not it shows. */
        widgetOnPage(page: number, position: number): LeaWidget {
            for (let i = 0; i < this.widgets.length; i++) {
                const widget = this.widgets[i];
                if (widget.page === page && widget.position === position) return widget;
            }
            return null;
        }

        /** The series at an index, or null when the index is out of range. */
        seriesAt(index: number): LeaSeries {
            if (index < 0 || index >= this.series.length) return null;
            return this.series[index];
        }

        /** The line a panel prints for a widget, scrolled when it is wider. */
        lineFor(widget: LeaWidget): string {
            const width = lineWidth(this.layout, this.driver.columns, widget.size);
            const text = widget.text();
            if (!widget.scrolls || text.length <= width) return text;
            const start = this.textStep % text.length;
            const tail = text.slice(start, start + width);
            return tail + text.slice(0, width - tail.length);
        }

        /** Whether the panel leaves room for a widget of this size at a position. */
        fits(position: number, size: LeaTextSize): boolean {
            return layoutFits(this.layout, this.driver.columns, this.driver.rows, position, size);
        }

        /** Write one row directly, then draw; an empty text clears the row. */
        writeLine(line: number, text: string): void {
            if (!this.ready()) return;
            const row = Math.round(line) - 1;
            if (row < 0 || row >= this.driver.rows) return;
            this.directLines[row] = text;
            this.directSet[row] = text != null && text.length > 0;
            this.state = LeaPanelState.Showing;
            this.refresh();
        }

        /** Remove direct text from every row. */
        private resetDirectLines(): void {
            this.directLines = [];
            this.directSet = [];
            for (let row = 0; row < this.driver.rows; row++) {
                this.directLines.push("");
                this.directSet.push(false);
            }
        }

        /** Draw the current page, turn a due page, and report a silent panel. */
        refresh(): void {
            if (!this.ready()) return;
            if (this.scrolling && control.millis() >= this.pageSince + this.dwell) this.turnPage();
            const lines = composeLines(this, this.page);
            for (let row = 0; row < this.driver.rows; row++) {
                if (this.directSet[row]) lines[row] = this.directLines[row];
            }
            if (!this.driver.drawFrame(lines, true)) {
                this.state = LeaPanelState.Unavailable;
                return;
            }
            let textRows = 0;
            for (let i = 0; i < this.widgets.length; i++) {
                const widget = this.widgets[i];
                if (widget.page !== this.page) continue;
                textRows = Math.max(textRows,
                    widget.position + textCells(widget.size));
            }
            const plotTop = Math.min(this.driver.rows, textRows);
            const plotRows = this.driver.rows - plotTop;
            let count = 0;
            for (let i = 0; i < this.series.length; i++) {
                if (this.series[i].page === this.page) count++;
            }
            let drawn = 0;
            for (let i = 0; i < this.series.length && plotRows > 1; i++) {
                const series = this.series[i];
                if (series.page !== this.page) continue;
                const first = plotTop + Math.floor(drawn * plotRows / count);
                const last = plotTop +
                    Math.floor((drawn + 1) * plotRows / count) - 1;
                drawn++;
                if (!this.driver.drawSeries(series.label, series.kind, series.values(), first, last, 0, false)) {
                    this.state = LeaPanelState.Unavailable;
                    return;
                }
            }
            this.textStep = (this.textStep + 1) % 1000;
        }

        /** Add a widget, and report false when its text or size has no room. */
        addWidget(page: number, position: number, label: string, size: LeaTextSize): boolean {
            if (!this.ready() || page < 0 || page >= this.pages) return false;
            for (let i = 0; i < this.widgets.length; i++) {
                const widget = this.widgets[i];
                if (widget.page === page && widget.position === position) return false;
            }
            if (!this.fits(position, size)) return false;
            if (!textFits(this.layout, this.driver.columns, this.driver.rows, label, size)) return false;
            this.widgets.push(new LeaWidget(page, position, label, size));
            this.state = LeaPanelState.Showing;
            return true;
        }

        /** Add a series and return its index, or -1 when the page cannot hold it. */
        addSeries(page: number, label: string, kind: LeaSeriesKind, window: number,
            unit: leaBase.LeaUnit = leaBase.LeaUnit.Watt): number {
            if (!this.ready() || page < 0 || page >= this.pages || window < 2) return -1;
            this.series.push(new LeaSeries(page, label, kind, window, unit));
            this.state = LeaPanelState.Showing;
            return this.series.length - 1;
        }

        /** Drop every widget and series, so the next program starts clean. */
        clear(): void {
            this.widgets = [];
            this.series = [];
            this.resetDirectLines();
            this.textStep = 0;
            this.state = LeaPanelState.Cleared;
        }

        /** Show the next page, wrapping back to the first after the last. */
        turnPage(): void {
            this.page = (this.page + 1) % this.pages;
            this.pageSince = control.millis();
        }
    }
}
