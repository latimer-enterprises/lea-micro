/** widgets.ts holds one labelled reading on a panel: the label a reader sees, the value it names, the unit it prints and the text size it spends. */
// A size of one cell leaves room for more widgets, and four cells makes one
// reading the point of the page.
namespace leaDisplay {

    /** The four text sizes, counted in the character cells a widget spends. */
    export enum LeaTextSize {
        /** One cell, so small carries the most readings. */
        //% block="small"
        Small,
        /** Two cells, for a label and a value that still share a page. */
        //% block="medium"
        Medium,
        /** Three cells, which makes a number easy to read across a room. */
        //% block="large"
        Large,
        /** Four cells, for the one number a class watches. */
        //% block="extra large"
        ExtraLarge,
    }

    /** The cells a text size spends, from one at small to four at extra large. */
    //% hidden
    export function textCells(size: LeaTextSize): number {
        switch (size) {
            case LeaTextSize.Medium: return 2;
            case LeaTextSize.Large: return 3;
            case LeaTextSize.ExtraLarge: return 4;
            default: return 1;
        }
    }

    /** One labelled reading: a label, an optional value, its unit and a size. */
    export class LeaWidget {
        /** The page that shows this widget, counting from zero. */
        page: number;
        /** The cell the widget starts at along the layout's axis. */
        position: number;
        /** The label a reader sees, such as POWER. */
        label: string;
        /** The reading the label names, which prints once a value arrives. */
        value: number;
        /** The unit the reading prints, such as W or kWh. */
        unit: leaBase.LeaUnit;
        /** The text size, which sets how many cells the widget spends. */
        size: LeaTextSize;
        /** Whether a label wider than its line scrolls instead of being cut. */
        scrolls: boolean;
        /** Whether a value has arrived, because a real reading may be zero. */
        hasValue: boolean;

        /** Build a widget that shows its label alone until a value arrives. */
        constructor(page: number, position: number, label: string, size: LeaTextSize) {
            this.page = page;
            this.position = position;
            this.label = label;
            this.value = 0;
            this.unit = leaBase.LeaUnit.Watt;
            this.size = size;
            this.scrolls = false;
            this.hasValue = false;
        }

        /** The line a panel prints: the label, then the value with its unit. */
        text(): string {
            if (!this.hasValue) return this.label || "";
            const reading = leaBase.formatReading(this.value, this.unit);
            if (!this.label) return reading;
            return this.label + " " + reading;
        }
    }

    /** Whether a layout leaves room for a widget of this size at a position. */
    //% hidden
    export function layoutFits(layout: LeaLayout, columns: number, rows: number,
        position: number, size: LeaTextSize): boolean {
        const cells = textCells(size);
        if (position < 0) return false;
        if (layout === LeaLayout.Columns) return position + cells <= columns;
        if (layout === LeaLayout.Grid) return position < 4 && cells <= gridHeight(rows);
        return position + cells <= rows;
    }

    /** Whether a text fits the cells a widget of this size leaves for it. */
    //% hidden
    export function textFits(layout: LeaLayout, columns: number, rows: number,
        text: string, size: LeaTextSize): boolean {
        const width = lineWidth(layout, columns, size);
        const lines = layout === LeaLayout.Columns ? rows : textCells(size);
        return text.length <= width * lines;
    }

    /** The characters one printed line holds for a widget of this size. */
    //% hidden
    export function lineWidth(layout: LeaLayout, columns: number, size: LeaTextSize): number {
        if (layout === LeaLayout.Columns) return textCells(size);
        if (layout === LeaLayout.Grid) return gridWidth(columns);
        return columns;
    }

    /** Sixty-four spaces, so any line can be padded to the panel width. */
    const blank =
        "                                                                ";

    /** Turn the widgets of one page into the text lines a panel prints, one per row. */
    //% hidden
    export function composeLines(panel: LeaPanel, page: number): string[] {
        const lines: string[] = [];
        for (let row = 0; row < panel.driver.rows; row++) {
            lines.push(blank.slice(0, panel.driver.columns));
        }
        for (let i = 0; i < panel.widgets.length; i++) {
            const widget = panel.widgets[i];
            if (widget.page !== page) continue;
            place(lines, panel.layout, panel.driver.columns, panel.lineFor(widget), widget);
        }
        return lines;
    }

    /** The columns one cell of the two-by-two grid holds. */
    function gridWidth(columns: number): number {
        return Math.ceil(columns / 2);
    }

    /** The rows one cell of the two-by-two grid holds. */
    function gridHeight(rows: number): number {
        return Math.ceil(rows / 2);
    }

    /** The left column of the cell at a grid position. */
    function gridLeft(columns: number, position: number): number {
        return (position % 2) * gridWidth(columns);
    }

    /** The top row of the cell at a grid position. */
    function gridTop(rows: number, position: number): number {
        return Math.floor(position / 2) * gridHeight(rows);
    }

    /** Write one widget's text into the page lines at its position and size. */
    function place(lines: string[], layout: LeaLayout, columns: number, text: string, widget: LeaWidget): void {
        const cells = textCells(widget.size);
        if (layout === LeaLayout.Columns) {
            for (let row = 0; row < lines.length; row++) {
                const start = row * cells;
                if (start >= text.length) return;
                const part = text.slice(start, start + cells);
                lines[row] = overlay(lines[row], part, widget.position);
            }
            return;
        }
        const width = layout === LeaLayout.Grid ? gridWidth(columns) : columns;
        const left = layout === LeaLayout.Grid ? gridLeft(columns, widget.position) : 0;
        const top = layout === LeaLayout.Grid ? gridTop(lines.length, widget.position) : widget.position;
        for (let row = 0; row < cells; row++) {
            const start = row * width;
            const target = top + row;
            if (start >= text.length || target >= lines.length) return;
            const part = text.slice(start, start + width);
            lines[target] = overlay(lines[target], part, left);
        }
    }

    /** Put a text into a line at a column, keeping the rest of the line. */
    function overlay(line: string, text: string, column: number): string {
        return line.slice(0, column) + text + line.slice(column + text.length);
    }
}
