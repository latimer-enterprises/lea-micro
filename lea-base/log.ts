/** The measured log keeps one row per interval as text, stops when it reaches its limit, and prints the whole table as CSV for a teacher to export. */
namespace leaBase {
    /** One row of the measured table, holding the values a program records. */
    export class LeaLogRow {
        /** Seconds since the program started, which orders the rows. */
        atSeconds: number;
        /** The temperature in Fahrenheit, a unit students read on the panel. */
        temperatureF: number;
        /** The power in watts at that moment. */
        powerW: number;
        /** The energy in watt-hours so far. */
        energyWh: number;
        /** The energy in kilowatt-hours, the unit a tariff prices. */
        energyKwh: number;
        /** The cost in the chosen currency so far. */
        cost: number;
        /** The currency the cost is priced in. */
        currency: LeaCurrency;

        /** Build a rounded row from the values the meter reports. */
        constructor(atSeconds: number, temperatureF: number, powerW: number,
            energyWh: number, energyKwh: number, cost: number,
            currency: LeaCurrency = LeaCurrency.Usd) {
            this.atSeconds = roundTo(atSeconds, 0);
            this.temperatureF = roundTo(temperatureF, 0);
            this.powerW = roundTo(powerW, 1);
            this.energyWh = roundTo(energyWh, 2);
            this.energyKwh = roundTo(energyKwh, 4);
            this.cost = roundTo(cost, 2);
            this.currency = currency;
        }

        /** The row as CSV, using the rounded values the row holds. */
        toCsv(): string {
            return this.atSeconds + "," + this.temperatureF + "," +
                this.powerW + "," + this.energyWh + "," + this.energyKwh + "," +
                this.cost + "," + currencySymbol(this.currency);
        }
    }

    /** A table of measured rows with a fixed limit, because storage is finite. */
    export class LeaLogTable {
        /** The column headings, which the first CSV line carries. */
        headings: string;
        /** How many rows the table accepts before it stops. */
        maxRows: number;

        private rows: LeaLogRow[];

        /** A new table holds no rows and knows its limit. */
        constructor(maxRows: number) {
            this.headings = "seconds,f,power_w,energy_wh,energy_kwh,cost,currency";
            this.maxRows = Math.max(1, Math.round(maxRows));
            this.rows = [];
        }

        /** Add a row, or refuse it when the table is full. */
        add(row: LeaLogRow): boolean {
            if (this.isFull()) return false;
            this.rows.push(row);
            return true;
        }

        /** Whether the table holds as many rows as it accepts. */
        isFull(): boolean {
            return this.rows.length >= this.maxRows;
        }

        /** How many rows the table holds now. */
        rowCount(): number {
            return this.rows.length;
        }

        /** The latest row, or a blank row while the table is still empty. */
        latest(): LeaLogRow {
            if (this.rows.length === 0) return new LeaLogRow(0, 0, 0, 0, 0, 0);
            return this.rows[this.rows.length - 1];
        }

        /** Whether the table holds at least one row. */
        hasRows(): boolean {
            return this.rows.length > 0;
        }

        /** Every row as CSV under the heading line. */
        toCsv(): string {
            let out = this.headings;
            for (let i = 0; i < this.rows.length; i++) {
                out += "\n" + this.rows[i].toCsv();
            }
            return out;
        }

        /** Drop every row, so the next program starts empty. */
        clear(): void {
            this.rows = [];
        }
    }
}
