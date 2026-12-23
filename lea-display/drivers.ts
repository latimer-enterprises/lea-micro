/** drivers.ts turns a page of text, and one plot, into the signals a panel understands: an SSD1306 128x64 OLED, or an HD44780 16x2 LCD on a PCF8574 backpack. */
// A driver that cannot finish an I2C write reports the failure, so the panel can
// say it is unavailable instead of drawing into nothing.
namespace leaDisplay {
    /** The panels a LEA program can open on the I2C bus. */
    export enum LeaDriver {
        /** A 128 by 64 pixel OLED, usually at address 0x3C. */
        //% block="128x64 OLED"
        Oled128x64,
        /** A 16 by 2 character LCD behind a backpack, usually at address 0x27. */
        //% block="16x2 LCD"
        Lcd16x2,
    }
    /** What a panel needs from a driver: its size, its address and its drawing. */
    export interface LeaPanelDriver {
        /** The driver and panel name a program reports. */
        name: string;
        /** The smallest character cells across the panel. */
        columns: number;
        /** The smallest character cells down the panel. */
        rows: number;
        /** The 7-bit I2C address the panel answers on. */
        address: number;
        // Every argument is required: on the board, an interface call does not fill in a default.
        /** Draw a page's text lines, and report false when a write fails. With send false, a pixel panel waits for the next draw to send. */
        drawFrame(lines: string[], send: boolean): boolean;
        /** Draw one series in a band of text rows, and report false on failure. Slots and fromZero fix a line's width and floor; 0 and false keep the old fit. */
        drawSeries(label: string, kind: LeaSeriesKind, values: number[], firstRow: number, lastRow: number, slots: number, fromZero: boolean): boolean;
    }
    /** Report a bus failure once, so a teacher sees which address went quiet. */
    function reportFault(name: string, address: number, error: any): void {
        serial.writeLine(name + "@" + address + ": " + error);
    }

    /** Pixels left between a plot label and its plot, so a flat line clears the unit. */
    const seriesLabelGap = 8;

    /** The first pixel row a plot may use, below its eight-pixel label and the gap. */
    //% hidden
    export function seriesPlotStart(labelTop: number): number {
        return labelTop + 8 + seriesLabelGap;
    }

    /** An SSD1306 128x64 OLED that draws text and plots from a frame buffer. */
    export class LeaSsd1306Driver implements LeaPanelDriver {
        /** The name a program reports for this panel. */
        name: string;
        /** Six-pixel characters leave twenty-one cells across. */
        columns: number;
        /** Eight-pixel rows leave eight cells down. */
        rows: number;
        /** The 7-bit I2C address, which is 0x3C unless the module says otherwise. */
        address: number;

        private frame: Buffer;
        /** The pixels the panel already shows, so a flush sends only the rows that changed. */
        private sent: Buffer;
        private faulty: boolean;

        /** Start the panel and prepare the frame buffer it draws into. */
        constructor(address: number) {
            this.name = "OLED";
            this.columns = 21;
            this.rows = 8;
            this.address = address;
            this.frame = control.createBuffer(1024);
            this.sent = null;
            this.faulty = !this.start();
        }

        /** Draw a page's text lines, one line per eight-pixel row. With send false, the next draw sends them. */
        drawFrame(lines: string[], send: boolean): boolean {
            if (this.faulty) return false;
            this.frame.fill(0);
            const count = Math.min(lines.length, this.rows);
            for (let i = 0; i < count; i++) this.text(0, i * 8, lines[i]);
            return send ? this.flush() : true;
        }

        /** Draw a series under its label, as bars or a line, inside a row band. */
        drawSeries(label: string, kind: LeaSeriesKind, values: number[], firstRow: number, lastRow: number, slots: number, fromZero: boolean): boolean {
            if (this.faulty) return false;
            const top = Math.max(0, firstRow) * 8;
            const bottom = Math.min(this.rows - 1, lastRow) * 8 + 7;
            const plotTop = seriesPlotStart(top);
            this.text(0, top, label);
            if (bottom - plotTop >= 2) {
                /** Light one pixel of the band, so a series draws through it. */
                const plot = (x: number, y: number) => this.pixel(x, y, true);
                if (kind === LeaSeriesKind.Line) drawLine(values, plotTop, bottom, plot, slots, fromZero);
                else drawBars(values, plotTop, bottom, plot);
            }
            return this.flush();
        }

        /** Send the start sequence, and report whether every command arrived. */
        private start(): boolean {
            return this.command(0xae) && this.commandPair(0xd5, 0x80)
                && this.commandPair(0xa8, 0x3f) && this.commandPair(0xd3, 0x00)
                && this.command(0x40) && this.commandPair(0x8d, 0x14)
                && this.commandPair(0x20, 0x00) && this.command(0xa1)
                && this.command(0xc8) && this.commandPair(0xda, 0x12)
                && this.commandPair(0x81, 0xcf) && this.commandPair(0xd9, 0xf1)
                && this.commandPair(0xdb, 0x40) && this.command(0xa4)
                && this.command(0xa6) && this.command(0xaf);
        }

        /** Print a line with the 6x8 font, stopping at the panel edge. */
        private text(x: number, y: number, line: string): void {
            drawOledText(x, y, line, this.columns, (px: number, py: number) => this.pixel(px, py, true));
        }

        /** Set or clear one pixel in the frame buffer, ignoring the outside. */
        private pixel(x: number, y: number, on: boolean): void {
            if (x < 0 || x > 127 || y < 0 || y > 63) return;
            const index = x + (y >> 3) * 128;
            const bit = 1 << (y & 7);
            const value = this.frame.getUint8(index);
            this.frame.setUint8(index, on ? value | bit : value & (255 - bit));
        }

        /** Send the frame buffer to the panel, eight pixel rows at a time, skipping the rows it already shows. */
        private flush(): boolean {
            for (let page = 0; page < 8; page++) {
                if (this.sent && this.pageShown(page)) continue;
                // The panel runs in horizontal addressing mode, so each row needs its own window.
                if (!this.commandTriple(0x21, 0, 127) || !this.commandTriple(0x22, page, page)) return false;
                const packet = control.createBuffer(129);
                packet.setUint8(0, 0x40);
                for (let i = 0; i < 128; i++) packet.setUint8(i + 1, this.frame.getUint8(page * 128 + i));
                if (!this.send(packet)) return false;
            }
            if (!this.sent) this.sent = control.createBuffer(1024);
            this.sent.write(0, this.frame);
            return true;
        }

        /** Whether one eight-pixel row of the frame matches what the panel shows. */
        private pageShown(page: number): boolean {
            for (let i = page * 128; i < page * 128 + 128; i++) {
                if (this.frame.getUint8(i) != this.sent.getUint8(i)) return false;
            }
            return true;
        }

        /** Send one command byte. */
        private command(value: number): boolean {
            const packet = control.createBuffer(2);
            packet.setUint8(0, 0x00);
            packet.setUint8(1, value);
            return this.send(packet);
        }

        /** Send a command byte with its argument. */
        private commandPair(first: number, second: number): boolean {
            const packet = control.createBuffer(3);
            packet.setUint8(0, 0x00);
            packet.setUint8(1, first);
            packet.setUint8(2, second);
            return this.send(packet);
        }

        /** Send a command byte with its two arguments. */
        private commandTriple(first: number, second: number, third: number): boolean {
            const packet = control.createBuffer(4);
            packet.setUint8(0, 0x00);
            packet.setUint8(1, first);
            packet.setUint8(2, second);
            packet.setUint8(3, third);
            return this.send(packet);
        }

        /** Write a packet, and remember a failure so the panel reports itself. */
        private send(packet: Buffer): boolean {
            if (this.faulty) return false;
            try {
                if (pins.i2cWriteBuffer(this.address, packet) !== 0) this.faulty = true;
            } catch (error) {
                this.faulty = true;
                reportFault(this.name, this.address, error);
            }
            return !this.faulty;
        }
    }

    /** An HD44780 16x2 LCD behind a PCF8574 backpack, driven four bits at a time. */
    export class LeaHd44780Driver implements LeaPanelDriver {
        /** The name a program reports for this panel. */
        name: string;
        /** Sixteen characters sit across the panel. */
        columns: number;
        /** Two character rows sit down the panel. */
        rows: number;
        /** The 7-bit I2C address, which is 0x27 unless the backpack says otherwise. */
        address: number;

        private faulty: boolean;

        /** Start the controller in four-bit mode with the backlight on. */
        constructor(address: number) {
            this.name = "LCD";
            this.columns = 16;
            this.rows = 2;
            this.address = address;
            this.faulty = !this.start();
        }

        /** Draw a page's two rows, blanking the rest of each row. */
        drawFrame(lines: string[], _send: boolean): boolean {
            if (this.faulty) return false;
            for (let row = 0; row < this.rows; row++) {
                const line = row < lines.length ? lines[row] : "";
                if (!this.row(row, line)) return false;
            }
            return true;
        }

        /** Print a label and its newest value, because this panel has no pixels. */
        drawSeries(label: string, _kind: LeaSeriesKind, values: number[], firstRow: number, lastRow: number, _slots: number, _fromZero: boolean): boolean {
            if (this.faulty) return false;
            const newest = values.length > 0 ? values[values.length - 1] : 0;
            const reading = "" + leaBase.roundTo(newest, 1);
            const top = Math.max(0, Math.min(this.rows - 1, firstRow));
            const bottom = Math.max(top, Math.min(this.rows - 1, lastRow));
            if (bottom === top) return this.row(top, label + " " + reading);
            if (!this.row(top, label)) return false;
            return this.row(bottom, reading);
        }

        /** Send the start sequence, which the controller expects in four-bit steps. */
        private start(): boolean {
            basic.pause(50);
            if (!this.nibble(0x03, false) || !this.nibble(0x03, false)) return false;
            if (!this.nibble(0x03, false) || !this.nibble(0x02, false)) return false;
            if (!this.command(0x28) || !this.command(0x08)) return false;
            if (!this.command(0x01)) return false;
            basic.pause(2);
            return this.command(0x06) && this.command(0x0c);
        }

        /** Send one instruction as an instruction nibble pair. */
        private command(value: number): boolean {
            return this.nibble(value >> 4, false) && this.nibble(value & 0x0f, false);
        }

        /** Write one row of text, padded to the panel width. */
        private row(row: number, text: string): boolean {
            if (!this.command(row === 0 ? 0x80 : 0xc0)) return false;
            for (let i = 0; i < this.columns; i++) {
                const code = i < text.length ? text.toUpperCase().charCodeAt(i) : 32;
                if (!this.nibble((code < 32 || code > 95 ? 63 : code) >> 4, true)) return false;
                if (!this.nibble(code & 0x0f, true)) return false;
            }
            return true;
        }

        /** Send one nibble with an enable pulse and the backlight left on. */
        private nibble(value: number, data: boolean): boolean {
            const high = 0x08 | (data ? 0x01 : 0x00) | (value << 4);
            if (!this.write(high | 0x04)) return false;
            basic.pause(1);
            return this.write(high);
        }

        /** Write one byte to the backpack, and remember a failure. */
        private write(value: number): boolean {
            if (this.faulty) return false;
            const packet = control.createBuffer(1);
            packet.setUint8(0, value);
            try {
                if (pins.i2cWriteBuffer(this.address, packet) !== 0) this.faulty = true;
            } catch (error) {
                this.faulty = true;
                reportFault(this.name, this.address, error);
            }
            return !this.faulty;
        }
    }

    /** The 128x64 OLED driver, at the address its module usually answers on. */
    //% hidden
    export function oledDriver(): LeaPanelDriver {
        return new LeaSsd1306Driver(0x3c);
    }

    /** The 16x2 LCD driver, at the address its backpack usually answers on. */
    //% hidden
    export function lcdDriver(): LeaPanelDriver {
        return new LeaHd44780Driver(0x27);
    }
}
