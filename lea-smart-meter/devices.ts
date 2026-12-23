/** A device is the load a meter measures, either a sensor read as a fraction of full scale or a plug that reports watts. */
// A reading outside the range is clamped, so a flaky sensor produces a plausible
// number instead of a wrong total.
namespace leaSmartMeter {
    /** The setup limits for one unit's power and for the number of units. */
    const minUnitPowerW = 10;
    const maxUnitPowerW = 60;
    const maxUnitCount = 1000;

    /** How a device turns its reading into power. */
    export enum LeaDeviceMode {
        /** A sensor reading between zero and full scale, scaled onto rated power. */
        //% block="fraction sensor"
        Fraction,
        /** A plug that reports watts itself. */
        //% block="direct watts"
        Direct,
    }

    /** Hold a value between a low and a high bound rather than refusing it. */
    function clampTo(value: number, low: number, high: number): number {
        if (value < low) return low;
        if (value > high) return high;
        return value;
    }

    /** A load the meter follows, holding its rating, its reading and its power. */
    export class LeaDevice {
        /** The name a student reads, such as light or plug. */
        name: string;
        /** Whether the device reads a fraction or reports watts. */
        mode: LeaDeviceMode;
        /** The largest reading the sensor reports, such as 255 for light. */
        fullScale: number;
        /** The latest reading in the device's own units, already clamped. */
        reading: number;
        /** The watts the latest reading represents. */
        powerW: number;
        /** The watts one unit draws at full scale. */
        unitPowerW: number;
        /** How many units the load holds, such as bulbs in a building. */
        unitCount: number;

        /** Build a device at rest with a safe range, so nothing divides by zero. */
        constructor(name: string, mode: LeaDeviceMode, fullScale: number, unitPowerW: number, unitCount: number) {
            this.name = name;
            this.mode = mode;
            this.fullScale = fullScale > 0 ? fullScale : 1;
            this.unitPowerW = unitPowerW > 0 ? unitPowerW : 0;
            this.unitCount = Math.max(1, Math.round(unitCount));
            this.reading = 0;
            this.powerW = 0;
        }

        /** The watts the whole load draws, which is one unit times the count. */
        get ratedPowerW(): number {
            return this.unitPowerW * this.unitCount;
        }

        /** How far the reading reaches across the sensor range, from zero to one. */
        get fraction(): number {
            return clampTo(this.reading / this.fullScale, 0, 1);
        }

        /** The share of the load the power represents, from zero to one. */
        get powerFraction(): number {
            const rated = this.ratedPowerW;
            if (rated <= 0) return 0;
            return clampTo(this.powerW / rated, 0, 1);
        }

        /** Change the watts one unit draws, held inside the meter limits. */
        setUnitPower(watts: number): void {
            this.unitPowerW = clampTo(watts, minUnitPowerW, maxUnitPowerW);
        }

        /** Change how many units the load holds, held inside the meter limits. */
        setUnitCount(count: number): void {
            this.unitCount = clampTo(Math.round(count), 1, maxUnitCount);
        }

        /** Record a fraction reading, clamped to the sensor range, and its power. */
        setFractionReading(reading: number): void {
            this.reading = clampTo(reading, 0, this.fullScale);
            this.powerW = this.reading / this.fullScale * this.ratedPowerW;
        }

        /** Record a plug reading in watts, clamped to the load's rated power. */
        setDirectReading(watts: number): void {
            this.reading = clampTo(watts, 0, this.ratedPowerW);
            this.powerW = this.reading;
        }

        /** Forget the latest reading and the power it carried. */
        clearReading(): void {
            this.reading = 0;
            this.powerW = 0;
        }
    }
}
