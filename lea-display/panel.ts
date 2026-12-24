/** panel.ts is the LEA Display surface: the layout and state enums, the direct write blocks, and the blocks that open a panel, place widgets and plots, and refresh it. */
//% color="#004080" weight=97 icon="\uf26c" block="LEA Display"
//% groups=['Write', 'Setup', 'Layout', 'Widgets', 'Plots', 'Pages']
// eslint-disable-next-line no-unused-vars -- a MakeCode namespace is called from other files
namespace leaDisplay {

    /** How a panel arranges the widgets on a page. */
    export enum LeaLayout {
        /** Each widget gets a full-width band from the top. */
        //% block="rows"
        Rows,
        /** Each widget gets a full-height band from the left. */
        //% block="columns"
        Columns,
        /** Equal cells fill in reading order, two across and two down. */
        //% block="grid"
        Grid,
    }

    /** What a panel is doing now. */
    export enum LeaPanelState {
        /** The panel holds nothing to show. */
        //% block="cleared"
        Cleared,
        /** The panel has content and answers on the bus. */
        //% block="showing"
        Showing,
        /** A write failed, so the panel reports itself and takes no more. */
        //% block="unavailable"
        Unavailable,
    }

    /** Open a 128x64 OLED screen with an SSD1306 chip. The screen's I2C address must be 0x3C. */
    //% blockId=lea_display_open_oled_panel
    //% help=github:lea-display/docs/reference/lea-display
    //% block="open OLED panel"
    //% group="Setup"
    export function openOledPanel(): LeaPanel {
        return new LeaPanel(oledDriver());
    }

    /** Open a 16x2 LCD screen, which shows 2 lines of 16 characters. The screen's I2C address must be 0x27. */
    //% blockId=lea_display_open_lcd_panel
    //% help=github:lea-display/docs/reference/lea-display
    //% block="open LCD panel"
    //% group="Setup"
    export function openLcdPanel(): LeaPanel {
        return new LeaPanel(lcdDriver());
    }

    /** Write text on a line of the screen. Line 1 is the top line. Write empty text to clear the line. */
    //% blockId=lea_display_write_text
    //% help=github:lea-display/docs/reference/lea-display
    //% block="write text $text on line $line of $panel"
    //% text.defl="Hello"
    //% line.min=1 line.max=8 line.defl=1
    //% group="Write"
    //% weight=100
    export function writeText(panel: LeaPanel, line: number, text: string): void {
        if (panel) panel.writeLine(line, text);
    }

    /** Write a number on a line of the screen, rounded to two decimals. Line 1 is the top line. */
    //% blockId=lea_display_write_number
    //% help=github:lea-display/docs/reference/lea-display
    //% block="write number $value on line $line of $panel"
    //% value.defl=0
    //% line.min=1 line.max=8 line.defl=1
    //% group="Write"
    //% weight=98
    export function writeNumber(panel: LeaPanel, line: number, value: number): void {
        if (!panel) return;
        const text = isNaN(value) ? "?" : "" + leaBase.roundTo(value, 2);
        panel.writeLine(line, text);
    }

    /** Check whether the screen responded the last time the program drew on it. If not, check its wires and address, then restart the program. */
    //% blockId=lea_display_panel_ready
    //% help=github:lea-display/docs/reference/lea-display
    //% block="panel $panel is ready"
    //% group="Setup"
    export function panelReady(panel: LeaPanel): boolean {
        if (!panel) return false;
        return panel.ready();
    }

    /** Get the panel's state: cleared (nothing to show), showing, or unavailable (the screen didn't respond). */
    //% blockId=lea_display_panel_state
    //% help=github:lea-display/docs/reference/lea-display
    //% block="state of panel $panel"
    //% group="Setup"
    export function panelState(panel: LeaPanel): LeaPanelState {
        if (!panel) return LeaPanelState.Unavailable;
        return panel.state;
    }

    /** Choose rows, columns or a grid for the widgets on a panel. */
    //% blockId=lea_display_set_layout
    //% help=github:lea-display/docs/reference/lea-display
    //% block="arrange panel $panel in $layout"
    //% group="Layout"
    export function setLayout(panel: LeaPanel, layout: LeaLayout): void {
        if (panel) panel.layout = layout;
    }

    /** Set how many pages the panel has, and go back to the first page. */
    //% blockId=lea_display_set_pages
    //% help=github:lea-display/docs/reference/lea-display
    //% block="give panel $panel $pages pages"
    //% pages.min=1 pages.max=9 pages.defl=2
    //% group="Pages"
    export function setPages(panel: LeaPanel, pages: number): void {
        if (!panel) return;
        panel.pages = Math.max(1, Math.round(pages));
        panel.page = 0;
        panel.pageSince = control.millis();
    }

    /** Choose whether the pages turn on their own, and how many seconds each page stays. Pages turn only when your program runs "refresh." */
    //% blockId=lea_display_set_page_scroll
    //% help=github:lea-display/docs/reference/lea-display
    //% block="turn panel $panel pages $scrolls every $seconds s"
    //% scrolls.shadow="toggleOnOff"
    //% seconds.min=1 seconds.max=60 seconds.defl=5
    //% group="Pages"
    export function setPageScroll(panel: LeaPanel, scrolls: boolean, seconds: number): void {
        if (!panel) return;
        panel.scrolling = scrolls;
        panel.dwell = Math.max(1000, Math.round(seconds * 1000));
        panel.pageSince = control.millis();
    }

    /** Choose the page to show. The first page is page 0. Run "refresh" to draw the page. */
    //% blockId=lea_display_show_page
    //% help=github:lea-display/docs/reference/lea-display
    //% block="show page $page on $panel"
    //% page.min=0 page.max=8 page.defl=0
    //% group="Pages"
    export function showPage(panel: LeaPanel, page: number): void {
        if (!panel || page < 0 || page >= panel.pages) return;
        panel.page = page;
        panel.pageSince = control.millis();
    }

    /** Go to the next page, or go back to the first page after the last one. Run "refresh" to draw the page. */
    //% blockId=lea_display_turn_page
    //% help=github:lea-display/docs/reference/lea-display
    //% block="turn to the next page of $panel"
    //% group="Pages"
    export function turnPage(panel: LeaPanel): void {
        if (panel && panel.ready()) panel.turnPage();
    }

    /** Add a widget, which shows a label and a value. Pages and positions count from 0. If the widget doesn't fit, the page stays the same. */
    //% blockId=lea_display_add_widget
    //% help=github:lea-display/docs/reference/lea-display
    //% block="add $label at $position on page $page of $panel in $size text"
    //% label.defl="POWER"
    //% group="Widgets"
    export function addWidget(panel: LeaPanel, page: number, position: number,
        label: string, size: LeaTextSize): void {
        if (panel) panel.addWidget(page, position, label, size);
    }

    /** Change the label of the widget at this position on the current page. */
    //% blockId=lea_display_set_widget_label
    //% help=github:lea-display/docs/reference/lea-display
    //% block="label $position on $panel is $text"
    //% group="Widgets"
    export function setWidgetLabel(panel: LeaPanel, position: number, text: string): void {
        const widget = panel ? panel.widgetAt(position) : null;
        if (!widget || !panel.ready()) return;
        widget.label = text;
        panel.state = LeaPanelState.Showing;
    }

    /** Set the value of the widget at this position on the current page. Run "refresh" to draw the value. */
    //% blockId=lea_display_set_widget_value
    //% help=github:lea-display/docs/reference/lea-display
    //% block="value $position on $panel is $value"
    //% value.defl=24.5
    //% group="Widgets"
    export function setWidgetValue(panel: LeaPanel, position: number, value: number): void {
        const widget = panel ? panel.widgetAt(position) : null;
        if (!widget) return;
        widget.value = value;
        widget.hasValue = true;
    }

    /** Write a value into a widget on a page that is not showing. */
    //% hidden
    export function setValueOnPage(panel: LeaPanel, page: number, position: number,
        value: number): void {
        const widget = panel ? panel.widgetOnPage(page, position) : null;
        if (!widget) return;
        widget.value = value;
        widget.hasValue = true;
    }

    /** Write a label into a widget on a page that is not showing. */
    //% hidden
    export function setLabelOnPage(panel: LeaPanel, page: number, position: number,
        text: string): void {
        const widget = panel ? panel.widgetOnPage(page, position) : null;
        if (!widget) return;
        widget.label = text;
    }

    /** Choose the unit for a widget on a page that is not showing. */
    //% hidden
    export function setUnitOnPage(panel: LeaPanel, page: number, position: number,
        unit: leaBase.LeaUnit): void {
        const widget = panel ? panel.widgetOnPage(page, position) : null;
        if (widget) widget.unit = unit;
    }

    /** Choose the unit for the widget at this position on the current page, such as W or kWh. */
    //% blockId=lea_display_set_widget_unit
    //% help=github:lea-display/docs/reference/lea-display
    //% block="unit $position on $panel is $unit"
    //% group="Widgets"
    export function setWidgetUnit(panel: LeaPanel, position: number, unit: leaBase.LeaUnit): void {
        const widget = panel ? panel.widgetAt(position) : null;
        if (widget) widget.unit = unit;
    }

    /** Change how much room a widget gets, from small to extra large. The letters don't get bigger. If the new size doesn't fit, nothing changes. */
    //% blockId=lea_display_set_widget_size
    //% help=github:lea-display/docs/reference/lea-display
    //% block="size $position on $panel is $size"
    //% group="Widgets"
    export function setWidgetSize(panel: LeaPanel, position: number, size: LeaTextSize): void {
        const widget = panel ? panel.widgetAt(position) : null;
        if (!widget || !panel.ready() || !panel.fits(widget.position, size)) return;
        const text = widget.text();
        if (!textFits(panel.layout, panel.driver.columns, panel.driver.rows, text, size)) return;
        widget.size = size;
    }

    /** Choose whether text that is too long for its line scrolls. The text moves one character each time the program runs "refresh." */
    //% blockId=lea_display_set_widget_scroll
    //% help=github:lea-display/docs/reference/lea-display
    //% block="scroll $position on $panel $scrolls"
    //% scrolls.shadow="toggleOnOff"
    //% group="Widgets"
    export function setWidgetScroll(panel: LeaPanel, position: number, scrolls: boolean): void {
        const widget = panel ? panel.widgetAt(position) : null;
        if (widget) widget.scrolls = scrolls;
    }

    /** Add a plot to a page and get its number, which the other plot blocks use. The number is -1 if the panel can't add the plot. */
    //% blockId=lea_display_add_series
    //% help=github:lea-display/docs/reference/lea-display
    //% block="plot $label on page $page of $panel as $kind for $window points in $unit"
    //% label.defl="POWER"
    //% window.min=2 window.max=100 window.defl=20
    //% group="Plots"
    export function addSeries(panel: LeaPanel, page: number, label: string,
        kind: LeaSeriesKind, window: number,
        unit: leaBase.LeaUnit = leaBase.LeaUnit.Watt): number {
        if (!panel) return -1;
        return panel.addSeries(page, label, kind, window, unit);
    }

    /** Add a value to a plot. The plot shows only its newest points, up to the number you chose. */
    //% blockId=lea_display_plot_point
    //% help=github:lea-display/docs/reference/lea-display
    //% block="add $value to plot $seriesIndex on $panel"
    //% value.defl=24.5
    //% group="Plots"
    export function plotPoint(panel: LeaPanel, seriesIndex: number, value: number): void {
        const series = panel ? panel.seriesAt(seriesIndex) : null;
        if (series) series.plot(value);
    }

    /** Change the label above a plot, so a unit change shows on the next refresh. */
    //% hidden
    export function setSeriesLabel(panel: LeaPanel, index: number,
        label: string): void {
        const series = panel ? panel.seriesAt(index) : null;
        if (series) series.label = label;
    }

    /** Remove every point from a plot. Run "refresh" to update the screen. */
    //% blockId=lea_display_clear_series
    //% help=github:lea-display/docs/reference/lea-display
    //% block="clear plot $seriesIndex on $panel"
    //% group="Plots"
    export function clearSeries(panel: LeaPanel, seriesIndex: number): void {
        const series = panel ? panel.seriesAt(seriesIndex) : null;
        if (series) series.clear();
    }

    /** Remove all text, widgets and plots from the panel. The screen changes the next time the program draws on it. */
    //% blockId=lea_display_clear_panel
    //% help=github:lea-display/docs/reference/lea-display
    //% block="clear panel $panel"
    //% group="Setup"
    export function clearPanel(panel: LeaPanel): void {
        if (panel) panel.clear();
    }

    /** Draw the current page on the screen. Run this block again to show new values, turn pages on a timer and scroll long text. */
    //% blockId=lea_display_refresh
    //% help=github:lea-display/docs/reference/lea-display
    //% block="refresh $panel"
    //% group="Pages"
    export function refresh(panel: LeaPanel): void {
        if (panel) panel.refresh();
    }
}
