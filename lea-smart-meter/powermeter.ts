/** powermeter.ts adds the Power Meter blocks: one start block with a device picker, the required OLED screen, four readings with unit pickers, and the missing-meter sign. */
// No block here computes watt-hours, kilowatt-hours, cost or payback; students
// code that math themselves. The grades 3-5 lights blocks live in the
// leaSmartMeter namespace and stay as they are.

/** The Power Meter blocks read an INA238 power meter and help a student check their energy math. */
//% color="#ffb000" weight=85 icon="" block="LEA Power Meter"
//% groups='["Set up", "Measure", "Work out", "Show", "Log", "Check", "Calibration"]'
namespace leaPowerMeter {
    /** The devices the start block's picker offers, each named with its voltage. */
    export enum Device {
        /** A phone charger, fan or lamp on a 5 V USB supply. */
        //% block="USB device (5 V)"
        Usb5V,
        /** The fridge station on a 12 V supply. */
        //% block="12 V fridge"
        Fridge12V,
    }
    /** The units the power reading reports in. */
    export enum PowerUnit {
        //% block="W"
        Watts,
        //% block="kW"
        Kilowatts,
    }
    /** The units the current reading reports in. */
    export enum CurrentUnit {
        //% block="mA"
        Milliamps,
        //% block="A"
        Amps,
    }
    /** The units the shunt voltage reading reports in. */
    export enum ShuntUnit {
        //% block="mV"
        Millivolts,
        //% block="V"
        Volts,
    }
    /** The screens older programs could pick; every lesson now draws on the OLED. */
    export enum ScreenKind {
        //% block="OLED"
        Oled,
        //% block="LED matrix"
        Matrix,
    }
    /** Whether the meter has started, answers, or went missing. */
    export enum MeterStatus { Stopped, Ready, Missing }
    /** The kit the meter measures: a USB device or the fridge station. */
    export enum MeterMode { Usb, Fridge }
    /** The meter's current range: fine to about 2.7 A, wide to about 10.9 A. */
    export enum MeterRange { Fine, Wide }
    /** Choosing before the first draw, chosen once the OLED answers, or waiting for it to answer. */
    export enum ScreenStatus { Choosing, Chosen, Waiting }

    /** The meter a program holds, with its latest readings and its unit picks. */
    export class PowerMeter {
        /** Stopped until a start block runs, then ready or missing. */
        status: MeterStatus;
        /** The kit the start block picked. */
        mode: MeterMode;
        /** The current range that kit needs. */
        range: MeterRange;
        /** The device the picker names. */
        device: Device;
        /** The unit the power block last reported in. */
        powerUnit: PowerUnit;
        /** The unit the current block last reported in. */
        currentUnit: CurrentUnit;
        /** The unit the shunt block last reported in. */
        shuntUnit: ShuntUnit;
        /** The latest power, in watts. */
        powerW: number;
        /** The latest bus voltage, in volts. */
        volts: number;
        /** The latest current, in milliamps. */
        currentMa: number;
        /** The latest shunt voltage, in millivolts. */
        shuntMv: number;

        /** Start stopped, on USB and the fine range, with every reading at 0. */
        constructor() {
            this.status = MeterStatus.Stopped;
            this.mode = MeterMode.Usb;
            this.range = MeterRange.Fine;
            this.device = Device.Usb5V;
            this.powerUnit = PowerUnit.Watts;
            this.currentUnit = CurrentUnit.Milliamps;
            this.shuntUnit = ShuntUnit.Millivolts;
            this.clearReadings();
        }

        /** The power in kilowatts; a unit change only moves the decimal point. */
        get powerKw(): number { return this.powerW / 1000; }
        /** The current in amps. */
        get currentA(): number { return this.currentMa / 1000; }
        /** The shunt voltage in volts. */
        get shuntV(): number { return this.shuntMv / 1000; }

        /** Set every reading to 0, as a lost meter reads. */
        clearReadings(): void {
            this.powerW = 0;
            this.volts = 0;
            this.currentMa = 0;
            this.shuntMv = 0;
        }
    }

    /** Where readings and checks appear, chosen once per program. */
    export class Screen {
        /** The OLED, or the matrix it falls back to. */
        kind: ScreenKind;
        /** Choosing until the program picks or first draws. */
        status: ScreenStatus;

        /** Start on the OLED default, still choosing. */
        constructor() {
            this.kind = ScreenKind.Oled;
            this.status = ScreenStatus.Choosing;
        }
    }

    let theMeter: PowerMeter = null;
    let theScreen: Screen = null;
    let chip: Ina238 = null;
    let panel: leaDisplay.LeaPanel = null;
    let signShown = false;
    /** How many times the plug-in sign has shown in this program. */
    let plugSigns = 0;

    /** How many text rows the OLED holds. */
    const OLED_ROWS = 8;
    /** How many characters fit on one OLED row. */
    const OLED_CHARS = 21;
    /** How long the program waits between checks for the OLED, in milliseconds. */
    const SCREEN_RETRY_MS = 1000;

    /** Start a program afresh: one stopped meter and an OLED screen still choosing. */
    //% blockHidden=true
    export function resetProgram(): void {
        startProgram();
        resetHelpers();
        resetLog();
        endLiveScreen();
    }

    /** Make a stopped meter and a choosing screen, leaving the student's handlers alone. */
    function startProgram(): void {
        theMeter = new PowerMeter();
        theScreen = new Screen();
        chip = new Ina238(INA238_ADDRESS);
        panel = null;
        signShown = false;
        plugSigns = 0;
    }

    /** The program's meter, made on first use without clearing handlers set before it. */
    //% blockHidden=true
    export function meter(): PowerMeter {
        if (!theMeter) startProgram();
        return theMeter;
    }

    /** The program's screen, made on first use without clearing handlers set before it. */
    //% blockHidden=true
    export function screen(): Screen {
        if (!theScreen) startProgram();
        return theScreen;
    }

    /** True once the missing-meter sign has shown in this program. */
    //% blockHidden=true
    export function missingSignShown(): boolean {
        return signShown;
    }

    /** Start the meter for a 5-volt USB device or the 12-volt fridge. Your choice sets how much current the meter can measure. */
    //% blockId=lea_power_start_meter
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="start meter for $device"
    //% group="Set up" weight=100
    export function startMeter(device: Device): void {
        const m = meter();
        m.device = device;
        if (device == Device.Fridge12V) {
            m.mode = MeterMode.Fridge;
            m.range = MeterRange.Wide;
        } else {
            m.mode = MeterMode.Usb;
            m.range = MeterRange.Fine;
        }
        probe(m);
    }

    /** Ask the meter whether it answers, and show the sign when it does not. */
    function probe(m: PowerMeter): void {
        if (m.status == MeterStatus.Ready) return;
        if (chip.probe() && chip.configure(m.range == MeterRange.Fine)) {
            m.status = MeterStatus.Ready;
            signShown = false;
            return;
        }
        if (m.status == MeterStatus.Stopped || m.status == MeterStatus.Missing) {
            m.status = MeterStatus.Missing;
            m.clearReadings();
            showMissingSign();
        }
    }

    /** Read all four values from the meter, or show the sign when it went quiet. */
    function takeReading(): PowerMeter {
        const m = meter();
        if (m.status == MeterStatus.Stopped) return m;
        if (m.status == MeterStatus.Missing) {
            probe(m);
            if ((m.status as MeterStatus) != MeterStatus.Ready) return m;
        }
        if (!chip.answers()) {
            m.status = MeterStatus.Missing;
            m.clearReadings();
            showMissingSign();
            return m;
        }
        m.powerW = chip.powerWatts();
        m.volts = chip.busVolts();
        m.currentMa = chip.currentAmps() * 1000;
        m.shuntMv = chip.shuntVolts() * 1000;
        return m;
    }

    /** Request a reading; used by the logging blocks between readings. */
    //% blockHidden=true
    export function requestReading(): void {
        takeReading();
    }

    /** Read the power that the device uses now, in watts (W) or kilowatts (kW). */
    //% blockId=lea_power_power
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="power in $unit"
    //% group="Measure" weight=90
    export function power(unit: PowerUnit): number {
        const m = takeReading();
        m.powerUnit = unit;
        return unit == PowerUnit.Kilowatts ? m.powerKw : m.powerW;
    }

    /** Read the voltage across the device, in volts (V). */
    //% blockId=lea_power_voltage
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="voltage (V)"
    //% group="Measure" weight=85
    export function voltage(): number {
        return takeReading().volts;
    }

    /** Read the current that the device draws, in milliamps (mA) or amps (A). */
    //% blockId=lea_power_current
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="current in $unit"
    //% group="Measure" weight=80
    export function current(unit: CurrentUnit): number {
        const m = takeReading();
        m.currentUnit = unit;
        return unit == CurrentUnit.Amps ? m.currentA : m.currentMa;
    }

    /** Read the voltage across the shunt in millivolts (mV) or volts (V). The shunt is a small resistor on the meter that the current flows through. */
    //% blockId=lea_power_shunt
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="shunt voltage in $unit"
    //% group="Measure" weight=75
    export function shuntVoltage(unit: ShuntUnit): number {
        const m = takeReading();
        m.shuntUnit = unit;
        return unit == ShuntUnit.Volts ? m.shuntV : m.shuntMv;
    }

    /** Check whether the meter responded the last time the program used it. The answer is false before "start meter" runs. */
    //% blockId=lea_power_ready
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="meter is ready"
    //% group="Measure" weight=70
    export function meterReady(): boolean {
        return meter().status == MeterStatus.Ready;
    }

    /** Wait for the OLED to respond. Older programs use this block, and new programs use "use the OLED screen" instead. */
    //% blockId=lea_power_use_screen blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="use screen $kind"
    //% group="Set up" weight=95
    export function useScreen(kind: ScreenKind): void {
        requireScreen();
    }

    /** Wait for the OLED, the small screen wired to the micro:bit. Until the OLED responds, the LED matrix scrolls PLUG IN SCREEN. */
    //% blockId=lea_power_use_oled block="use the OLED screen"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Set up" weight=94
    export function useOledScreen(): void {
        requireScreen();
    }

    /** Open the OLED and draw once, which is how a panel learns whether it answers. */
    function openScreen(): boolean {
        panel = leaDisplay.openOledPanel();
        panel.refresh();
        return panel.ready();
    }

    /** Show the plug-in sign on the LED matrix and check the OLED once a second until it answers. */
    function waitForScreen(): void {
        const s = screen();
        s.kind = ScreenKind.Oled;
        while (!openScreen()) {
            s.status = ScreenStatus.Waiting;
            plugSigns += 1;
            basic.showString("PLUG IN SCREEN");
            basic.pause(SCREEN_RETRY_MS);
        }
        if (s.status == ScreenStatus.Waiting) basic.clearScreen();
        s.status = ScreenStatus.Chosen;
    }

    /** Make sure the OLED answers before a program goes on, waiting with the plug-in sign when it does not. */
    //% blockHidden=true
    export function requireScreen(): void {
        if (screen().status == ScreenStatus.Chosen && panel && panel.ready()) return;
        waitForScreen();
    }

    /** How many times the plug-in sign has shown, so tests can see the program waited. */
    //% blockHidden=true
    export function plugSignsShown(): number {
        return plugSigns;
    }

    /** The lines the last show call drew, kept so tests can read the screen. */
    let shownLines: string[] = [];

    /** The lines the last show call drew. */
    //% blockHidden=true
    export function lastShown(): string[] {
        return shownLines;
    }

    /** Draw lines on the OLED, a blank row between them when they fit. When the OLED stops answering, wait with the plug-in sign, then draw them again. */
    //% blockHidden=true
    export function show(lines: string[], matrixText: string): void {
        shownLines = lines;
        requireScreen();
        const gap = lines.length * 2 - 1 <= OLED_ROWS ? 2 : 1;
        while (true) {
            panel.clear();
            for (let i = 0; i < lines.length && i * gap < OLED_ROWS; i++) panel.writeLine(i * gap + 1, lines[i]);
            if (panel.ready()) return;
            waitForScreen();
        }
    }

    /** Draw lines on the OLED's rows in one send, so only the rows that changed update. When the OLED stops answering, wait with the plug-in sign. */
    //% blockHidden=true
    export function showRows(lines: string[]): void {
        shownLines = lines;
        requireScreen();
        while (true) {
            if (panel.driver.drawFrame(lines, true)) {
                panel.state = leaDisplay.LeaPanelState.Showing;
                return;
            }
            panel.state = leaDisplay.LeaPanelState.Unavailable;
            waitForScreen();
        }
    }

    /** Draw a line graph that starts at zero under a title, then a blank row and a footer, in one send. Slots set how many points fill the width. */
    //% blockHidden=true
    export function showGraph(title: string, values: number[], slots: number, footer: string): void {
        let joined = "";
        for (let i = 0; i < values.length; i++) joined += (i > 0 ? "," : "") + values[i];
        shownLines = [title, "graph", joined, footer];
        requireScreen();
        const frame: string[] = [];
        for (let row = 0; row < OLED_ROWS - 1; row++) frame.push("");
        frame.push(footer);
        while (true) {
            panel.clear();
            if (panel.driver.drawFrame(frame, false)
                && panel.driver.drawSeries(title, leaDisplay.LeaSeriesKind.Line, values, 0, OLED_ROWS - 3, slots, true)) {
                panel.state = leaDisplay.LeaPanelState.Showing;
                return;
            }
            panel.state = leaDisplay.LeaPanelState.Unavailable;
            waitForScreen();
        }
    }

    /** Split text into lines that fit the OLED, breaking between words. */
    //% blockHidden=true
    export function wrapText(text: string): string[] {
        const lines: string[] = [];
        let line = "";
        for (const word of text.split(" ")) {
            if (line.length > 0 && line.length + 1 + word.length > OLED_CHARS) {
                lines.push(line);
                line = word;
            } else line = line.length > 0 ? line + " " + word : word;
        }
        if (line.length > 0) lines.push(line);
        return lines;
    }

    /** True once the OLED answers, which every program now waits for. */
    //% blockHidden=true
    export function onOled(): boolean {
        requireScreen();
        return true;
    }

    /** Show that no meter answers, with what to check. */
    function showMissingSign(): void {
        signShown = true;
        if (onOled()) show(["NO METER", "Check the meter", "cable and power."], "");
        else basic.showIcon(IconNames.No);
    }
}
