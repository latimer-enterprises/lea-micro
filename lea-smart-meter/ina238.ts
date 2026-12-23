/** ina238.ts reads a TI INA238 power monitor over I2C: it probes the chip, sets its fine or wide range, and returns volts, amps, shunt volts and watts. */
// The Adafruit 6349 board carries a 15 milliohm shunt. The fine range spans
// about 2.73 A for USB kits, and the wide range about 10.9 A for the fridge.
namespace leaPowerMeter {
    /** The INA238's address with both address pins tied low, as the Adafruit board ships. */
    export const INA238_ADDRESS = 0x40;
    /** The shunt resistance on the Adafruit 6349 board, in ohms. */
    const SHUNT_OHMS = 0.015;
    /** The full-scale shunt voltage of the fine range (ADCRANGE = 1), in volts. */
    const FINE_SHUNT_VOLTS = 0.04096;
    /** The full-scale shunt voltage of the wide range (ADCRANGE = 0), in volts. */
    const WIDE_SHUNT_VOLTS = 0.16384;
    /** The manufacturer ID register reads "TI" in ASCII. */
    const TEXAS_INSTRUMENTS = 0x5449;

    /** Register addresses from the INA238 datasheet. */
    const REG_CONFIG = 0x00;
    const REG_ADC_CONFIG = 0x01;
    const REG_SHUNT_CAL = 0x02;
    const REG_VSHUNT = 0x04;
    const REG_VBUS = 0x05;
    const REG_CURRENT = 0x07;
    const REG_POWER = 0x08;
    const REG_MANUFACTURER = 0x3e;

    /** Continuous bus, shunt and temperature conversions, 1052 us each, averaging 64 samples. */
    const ADC_CONTINUOUS = 0xfb6b;

    /** One INA238 on the bus, with the current step its range sets. */
    export class Ina238 {
        /** The 7-bit I2C address the chip answers on. */
        address: number;
        /** True for the fine range, false for the wide range. */
        fine: boolean;
        /** Amps per count of the CURRENT register, set by the range. */
        currentLsb: number;

        /** Make a driver for the chip at an address, in the fine range until configured. */
        constructor(address: number) {
            this.address = address;
            this.fine = true;
            this.currentLsb = FINE_SHUNT_VOLTS / SHUNT_OHMS / 32768;
        }

        /** True when the chip acknowledges and reports the Texas Instruments ID. */
        probe(): boolean {
            const pointer = pins.createBuffer(1);
            pointer[0] = REG_MANUFACTURER;
            if (pins.i2cWriteBuffer(this.address, pointer, true) != 0) return false;
            const reply = pins.i2cReadBuffer(this.address, 2, false);
            return ((reply[0] << 8) | reply[1]) == TEXAS_INSTRUMENTS;
        }

        /** Set the range and calibration; false when a write fails. */
        configure(fine: boolean): boolean {
            this.fine = fine;
            const fullScale = fine ? FINE_SHUNT_VOLTS : WIDE_SHUNT_VOLTS;
            this.currentLsb = fullScale / SHUNT_OHMS / 32768;
            const calibration = Math.round(819.2e6 * this.currentLsb * SHUNT_OHMS * (fine ? 4 : 1));
            return this.write16(REG_CONFIG, fine ? 0x0010 : 0x0000)
                && this.write16(REG_ADC_CONFIG, ADC_CONTINUOUS)
                && this.write16(REG_SHUNT_CAL, calibration);
        }

        /** The bus voltage in volts, at 3.125 mV a count. */
        busVolts(): number {
            return this.signed16(REG_VBUS) * 0.003125;
        }

        /** The shunt voltage in volts, at 1.25 uV a count on the fine range and 5 uV on the wide. */
        shuntVolts(): number {
            return this.signed16(REG_VSHUNT) * (this.fine ? 1.25e-6 : 5e-6);
        }

        /** The current in amps, from the calibrated CURRENT register. */
        currentAmps(): number {
            return this.signed16(REG_CURRENT) * this.currentLsb;
        }

        /** The power in watts, from the 24-bit POWER register at 0.2 current steps a count. */
        powerWatts(): number {
            const raw = this.readBytes(REG_POWER, 3);
            if (!raw) return 0;
            return ((raw[0] << 16) | (raw[1] << 8) | raw[2]) * 0.2 * this.currentLsb;
        }

        /** True when a read still reaches the chip, so a reading can tell a lost meter. */
        answers(): boolean {
            return this.probe();
        }

        /** Write one 16-bit register, most significant byte first; false on failure. */
        private write16(register: number, value: number): boolean {
            const packet = pins.createBuffer(3);
            packet[0] = register;
            packet[1] = (value >> 8) & 0xff;
            packet[2] = value & 0xff;
            return pins.i2cWriteBuffer(this.address, packet, false) == 0;
        }

        /** Read a register's bytes after pointing at it, or null when the chip does not answer. */
        private readBytes(register: number, size: number): Buffer {
            const pointer = pins.createBuffer(1);
            pointer[0] = register;
            if (pins.i2cWriteBuffer(this.address, pointer, true) != 0) return null;
            return pins.i2cReadBuffer(this.address, size, false);
        }

        /** Read a signed 16-bit register, or 0 when the chip does not answer. */
        private signed16(register: number): number {
            const raw = this.readBytes(register, 2);
            if (!raw) return 0;
            const value = (raw[0] << 8) | raw[1];
            return value >= 0x8000 ? value - 0x10000 : value;
        }
    }
}
