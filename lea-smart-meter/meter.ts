/** The meter turns a device reading into power, accumulated energy and cost, keeps the tariff and the temperature scale, and chooses which of four views the matrix draws. */
//% color="#007bff" weight=99 icon="\uf0e7" block="LEA Smart Meter"
//% groups=['Basics', 'Setup', 'Meter', 'Views']
// eslint-disable-next-line no-unused-vars -- a PXT block namespace is consumed by annotations, not calls
namespace leaSmartMeter {
    /** The tariff a new meter uses when a program sets none. */
    const defaultTariffPerKwh = 0.15;
    /** The tariff limits the setup block holds. */
    const minTariffPerKwh = 0.01, maxTariffPerKwh = 10;
    /** The board matrix holds five columns, so the bar fills at most five. */
    const matrixColumns = 5;
    /** Which amount the matrix draws or a panel shows. */
    export enum LeaDisplayView {
        /** The power bar, which is where a meter starts. */
        Graph,
        /** The energy total in watt-hours. */
        Energy,
        /** The cost in dollars. */
        Cost,
        /** The temperature in Fahrenheit. */
        Temperature,
    }

    /** How the temperature prints: Celsius for the sensor, Fahrenheit for a familiar scale. */
    export enum LeaTemperatureUnit {
        /** Degrees Celsius, which the board's thermometer reports. */
        //% block="C"
        Celsius,
        /** Degrees Fahrenheit, which some classrooms read. */
        //% block="F"
        Fahrenheit,
    }

    /** Where a program shows its readings: the LED matrix or a 128x64 OLED. */
    export enum LeaMeterSurface {
        /** The five by five LED matrix, which needs no extra part. */
        //% block="LED matrix"
        LedMatrix,
        /** A 128x64 OLED on the I2C bus. */
        //% block="OLED"
        Oled,
    }

    /** How the energy prints: watt-hours for small loads, kilowatt-hours for large ones. */
    export enum LeaMeterEnergyUnit {
        /** Watt-hours, which suit a bulb for a few hours. */
        //% block="Wh"
        WattHour,
        /** Kilowatt-hours, which suit a whole room or a day. */
        //% block="kWh"
        KilowattHour,
    }

    /** The meter holds the tariff, the currency, the latest reading, the energy total and the view. */
    export class LeaMeter {
        /** What one kilowatt-hour costs, in the chosen currency. */
        tariffPerKwh: number;
        /** The currency a panel prints the cost in. */
        currency: leaBase.LeaCurrency;
        /** The load this meter follows. */
        device: LeaDevice;
        /** The power of the latest reading, in watts. */
        powerW: number;
        /** The room temperature of the latest reading, in Celsius. */
        temperatureC: number;
        /** The scale the temperature prints in, Celsius until a program changes it. */
        temperatureUnit: LeaTemperatureUnit;
        /** Where the program shows its readings: the matrix or a panel. */
        surface: LeaMeterSurface;
        /** The unit the energy prints in: Wh for small loads or kWh for large ones. */
        energyUnit: LeaMeterEnergyUnit;
        /** The one energy accumulator, in watt-seconds. */
        totalWattSeconds: number;
        /** The measured log the meter writes one row to per interval. */
        logTable: leaBase.LeaLogTable;
        /** Which amount the matrix or a panel shows. */
        view: LeaDisplayView;
        /** When the previous reading arrived, in milliseconds. */
        previousReadingAt: number;
        /** When the log last wrote a row, in milliseconds. */
        lastLogAt: number;

        /** Build a meter at rest, stamped now so the first reading adds no spike. */
        constructor(device: LeaDevice, tariffPerKwh: number, currency: leaBase.LeaCurrency) {
            this.device = device;
            this.tariffPerKwh = tariffPerKwh;
            this.currency = currency;
            this.powerW = 0;
            this.temperatureC = 0;
            this.temperatureUnit = LeaTemperatureUnit.Celsius;
            this.surface = LeaMeterSurface.LedMatrix;
            this.energyUnit = LeaMeterEnergyUnit.WattHour;
            this.totalWattSeconds = 0;
            this.logTable = new leaBase.LeaLogTable(240);
            this.view = LeaDisplayView.Graph;
            const now = input.runningTime();
            this.previousReadingAt = now;
            this.lastLogAt = now;
        }

        /** The temperature in Fahrenheit, which is what a panel shows. */
        get temperatureF(): number { return this.temperatureC * 1.8 + 32; }

        /** The energy total in watt-hours: watt-seconds divided by 3,600. */
        get totalWattHours(): number { return this.totalWattSeconds / 3600; }

        /** The energy total in kilowatt-hours: watt-seconds divided by 3,600,000. */
        get energyKwh(): number { return this.totalWattSeconds / 3600000; }

        /** The cost so far: kilowatt-hours times the tariff, with units counted once. */
        get cost(): number { return this.energyKwh * this.tariffPerKwh; }

        /** The cost written with its currency symbol, such as $ 0.0015. */
        get costText(): string { return leaBase.formatMoney(this.cost, this.currency); }

        /** The latest power in kilowatts. */
        get powerKw(): number { return this.powerW / 1000; }

        /** The share of the rated load the meter carries, between zero and one. */
        get barFraction(): number {
            const rated = this.device.ratedPowerW;
            if (rated <= 0) return 0;
            return Math.max(0, Math.min(1, this.powerW / rated));
        }

        /** How many of the five columns the bar lights, rounded to the nearest. */
        get barColumns(): number { return Math.round(this.barFraction * matrixColumns); }

        /** The short label of the current view. */
        get viewLabel(): string { return viewLabelOf(this.view); }

        /** Whether the interval has passed since the log last wrote a row. */
        isLogDue(intervalMs: number): boolean {
            return input.runningTime() >= this.lastLogAt + Math.max(0, intervalMs);
        }

        /** The energy in the unit the setup chose. */
        get energyReading(): number {
            return this.energyUnit === LeaMeterEnergyUnit.KilowattHour
                ? this.energyKwh : this.totalWattHours;
        }

        /** Write one measured row when the interval is due, or refuse it. */
        logMeasurement(intervalMs: number): boolean {
            if (!this.isLogDue(intervalMs) || this.logTable.isFull()) return false;
            const row = new leaBase.LeaLogRow(input.runningTime() / 1000,
                this.temperatureF, this.powerW, this.totalWattHours,
                this.energyKwh, this.cost, this.currency);
            if (!this.logTable.add(row)) return false;
            this.lastLogAt = input.runningTime();
            return true;
        }

        /** Add the previous power's energy, then record a fraction reading and temperature. */
        measureFraction(reading: number, temperatureC: number): void {
            this.addEnergySincePreviousReading();
            this.device.setFractionReading(reading);
            this.powerW = this.device.powerW;
            this.temperatureC = temperatureC;
        }

        /** Add the previous power's energy, then record watts and temperature. */
        measureDirect(watts: number, temperatureC: number): void {
            this.addEnergySincePreviousReading();
            this.device.setDirectReading(watts);
            this.powerW = this.device.powerW;
            this.temperatureC = temperatureC;
        }

        /** Add the watt-seconds the previous power delivered and stamp the clock. */
        private addEnergySincePreviousReading(): void {
            const now = input.runningTime();
            const elapsedMs = Math.max(0, now - this.previousReadingAt);
            this.totalWattSeconds += this.powerW * elapsedMs / 1000;
            this.previousReadingAt = now;
        }
    }

    /** Create a device that a sensor measures, such as a light. Enter the sensor's highest reading, the watts of one unit and the number of units. */
    //% blockId=lea_meter_create_device block="create device $name full scale $fullScale unit watts $unitPowerW units $unitCount" group="Setup"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% name.defl="light" fullScale.min=1 fullScale.defl=255 unitPowerW.min=10 unitPowerW.max=60 unitPowerW.defl=25 unitCount.min=1 unitCount.max=1000 unitCount.defl=1
    export function createDevice(name: string, fullScale: number, unitPowerW: number, unitCount: number): LeaDevice {
        const device = new LeaDevice(name, LeaDeviceMode.Fraction, fullScale, unitPowerW, unitCount);
        device.setUnitPower(unitPowerW);
        device.setUnitCount(unitCount);
        return device;
    }

    /** Create a device that reports its own power, such as a smart plug. Enter the highest power it can use, in watts. */
    //% blockId=lea_meter_create_direct_device block="create direct device $name rated $ratedPowerW W" group="Setup"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% name.defl="plug" ratedPowerW.min=1 ratedPowerW.max=100000 ratedPowerW.defl=60
    export function createDirectDevice(name: string, ratedPowerW: number): LeaDevice {
        return new LeaDevice(name, LeaDeviceMode.Direct, ratedPowerW, Math.max(1, ratedPowerW), 1);
    }

    /** Change how many watts one unit uses. Enter 10 to 60 watts. */
    //% blockId=lea_meter_set_unit_power block="set $device unit power to $watts W" group="Setup"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% watts.min=10 watts.max=60 watts.defl=25
    export function setUnitPower(device: LeaDevice, watts: number): void {
        device.setUnitPower(watts);
    }

    /** Change how many units the device has, such as the number of bulbs. Enter 1 to 1,000. */
    //% blockId=lea_meter_set_unit_count block="set $device unit count to $count" group="Setup"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% count.min=1 count.max=1000 count.defl=1
    export function setUnitCount(device: LeaDevice, count: number): void {
        device.setUnitCount(count);
    }

    /** Create a meter for a device and set the price per kWh. If you enter 0, the meter uses 0.15 dollars. */
    //% blockId=lea_meter_create_meter block="create meter for $device at $tariffPerKwh dollars per kWh" group="Setup"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% tariffPerKwh.min=0 tariffPerKwh.max=10 tariffPerKwh.defl=0.15
    export function createMeter(device: LeaDevice, tariffPerKwh: number): LeaMeter {
        const perKwh = tariffPerKwh > 0 ? tariffPerKwh : defaultTariffPerKwh;
        return new LeaMeter(device, perKwh, leaBase.LeaCurrency.Usd);
    }

    /** Set the price per kWh, from 0.01 to 10 dollars. */
    //% blockId=lea_meter_set_tariff block="set $meter tariff to $perKwh dollars per kWh" group="Setup"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% perKwh.min=0.01 perKwh.max=10 perKwh.defl=0.15
    export function setTariff(meter: LeaMeter, perKwh: number): void {
        meter.tariffPerKwh = Math.max(minTariffPerKwh, Math.min(maxTariffPerKwh, perKwh));
    }

    /** Record the device's reading and the temperature in °C. The meter also adds the energy used since the last reading. */
    //% blockId=lea_meter_measure block="measure $meter reading $reading temperature $temperatureC C" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function measure(meter: LeaMeter, reading: number, temperatureC: number): void {
        if (meter.device.mode === LeaDeviceMode.Direct) {
            meter.measureDirect(reading, temperatureC);
        } else {
            meter.measureFraction(reading, temperatureC);
        }
    }

    /** Record the device's power in watts and the temperature in °C. The meter also adds the energy used since the last reading. */
    //% blockId=lea_meter_measure_direct block="measure $meter direct $watts W temperature $temperatureC C" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function measureDirect(meter: LeaMeter, watts: number, temperatureC: number): void {
        meter.measureDirect(watts, temperatureC);
    }

    /** Get the power from the latest reading in watts (W). */
    //% blockId=lea_meter_power_watts block="$meter power in W" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function powerWatts(meter: LeaMeter): number { return meter.powerW; }

    /** Get the power from the latest reading in kilowatts (kW). */
    //% blockId=lea_meter_power_kilowatts block="$meter power in kW" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function powerKilowatts(meter: LeaMeter): number { return meter.powerKw; }

    /** Get the total energy so far in watt-hours (Wh). */
    //% blockId=lea_meter_energy_watt_hours block="$meter energy in Wh" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function energyWattHours(meter: LeaMeter): number { return meter.totalWattHours; }

    /** Get the total energy so far in kilowatt-hours (kWh). */
    //% blockId=lea_meter_energy_kilowatt_hours block="$meter energy in kWh" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function energyKilowattHours(meter: LeaMeter): number { return meter.energyKwh; }

    /** Get the cost so far as a number in the chosen currency. */
    //% blockId=lea_meter_cost block="$meter cost" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function costDollars(meter: LeaMeter): number { return meter.cost; }

    /** Get the cost so far as text with its currency symbol. */
    //% blockId=lea_meter_cost_text block="$meter cost with symbol" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function costText(meter: LeaMeter): string { return meter.costText; }

    /** Choose the currency for the meter's cost. */
    //% blockId=lea_meter_set_currency block="price $meter in $currency" group="Setup"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function setMeterCurrency(meter: LeaMeter, currency: leaBase.LeaCurrency): void {
        meter.currency = currency;
    }

    /** Set the energy, the cost and the latest reading back to zero. The meter keeps its device and its price. */
    //% blockId=lea_meter_reset block="reset $meter" group="Meter"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function resetMeter(meter: LeaMeter): void {
        const now = input.runningTime();
        meter.totalWattSeconds = 0;
        meter.powerW = 0;
        meter.temperatureC = 0;
        meter.view = LeaDisplayView.Graph;
        meter.previousReadingAt = now;
        meter.lastLogAt = now;
        meter.device.clearReading();
    }

    /** Get the unit that the meter uses for energy: Wh or kWh. */
    //% blockId=lea_meter_energy_unit
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="the energy unit of $meter"
    //% group="Meter"
    export function energyUnitOf(meter: LeaMeter): LeaMeterEnergyUnit {
        return meter.energyUnit;
    }

    /** Get the display that the meter uses: the LED matrix or the OLED. */
    //% blockId=lea_meter_surface
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="the display surface of $meter"
    //% group="Meter"
    export function surfaceOf(meter: LeaMeter): LeaMeterSurface {
        return meter.surface;
    }

    /** Update a device's power from a sensor reading without adding energy. Use this block with a device from the "create device" block. */
    //% blockId=lea_meter_plot_fraction
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="plot $device reading $reading"
    //% reading.min=0 reading.max=255 reading.defl=0
    //% group="Meter"
    export function plotFractionDevice(device: LeaDevice, reading: number): void {
        if (device.mode === LeaDeviceMode.Fraction) device.setFractionReading(reading);
    }

    /** Reset the meter and delete every row in the log. */
    //% blockId=lea_meter_reset_program
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="reset program meter $meter log $log"
    //% group="Meter"
    export function resetProgram(meter: LeaMeter, log: leaBase.LeaLogTable): void {
        resetMeter(meter);
        leaBase.clearLog(log);
    }

    /** Get the meter's log as CSV, which is text that a spreadsheet can open. */
    //% blockId=lea_meter_log_csv
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="log of $meter as CSV"
    //% group="Meter"
    export function meterLogCsv(meter: LeaMeter): string {
        return meter.logTable.toCsv();
    }

    /** Switch the meter to its energy view. */
    //% blockId=lea_meter_show_energy block="show $meter energy" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function showMeterEnergy(meter: LeaMeter): void { meter.view = LeaDisplayView.Energy; }

    /** Switch the meter to its cost view. */
    //% blockId=lea_meter_show_cost block="show $meter cost" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function showMeterCost(meter: LeaMeter): void { meter.view = LeaDisplayView.Cost; }

    /** Switch the meter to its temperature view. */
    //% blockId=lea_meter_show_temperature block="show $meter temperature" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function showMeterTemperature(meter: LeaMeter): void { meter.view = LeaDisplayView.Temperature; }

    /** Switch the meter to its power view. */
    //% blockId=lea_meter_show_graph block="show $meter bar graph" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function showMeterGraph(meter: LeaMeter): void { meter.view = LeaDisplayView.Graph; }

    /** Switch the meter back to its power view from any other view. */
    //% blockId=lea_meter_dismiss_view block="dismiss $meter view" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function dismissMeterView(meter: LeaMeter): void { meter.view = LeaDisplayView.Graph; }

    /** Draw the current view on the LED matrix. The power view adds a column to the chart, and the other views scroll their label. */
    //% blockId=lea_meter_draw_view block="draw $meter view on matrix" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function drawView(meter: LeaMeter): void {
        if (meter.view === LeaDisplayView.Graph) {
            pushChart(meter.barFraction);
        } else {
            drawLabel(meter.viewLabel);
        }
    }

    /** Get the power as a number from 0 to 5, where 5 is the device's full power. */
    //% blockId=lea_meter_bar_columns block="$meter bar columns" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function barColumns(meter: LeaMeter): number { return meter.barColumns; }

    /** Get the short label of the current view: Wh, USD or F. The power view has no label. */
    //% blockId=lea_meter_view_label block="$meter view label" group="Views"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    export function viewLabel(meter: LeaMeter): string { return meter.viewLabel; }
}
