/** lessons.ts adds the lesson setup blocks and the numbers a lesson measures: each lesson starts with one setup block, and students build the rest. */
// A setup block holds the lesson's numbers, which students type into its
// fields in the editor. The work-out, show, log and check blocks live in
// lessonwork.ts and act on the lesson the last setup block started.
namespace leaPowerMeter {
    /** Which lesson a setup block started. */
    export enum LessonKind { Counter, Converter, Modeler, Log, Savings }
    /** Ready for the student's code, asking how sure after a check, or checked. */
    export enum LessonStatus { Ready, AskingHowSure, Checked }

    /** The results a student's math stores, picked from a dropdown. */
    export enum LessonResult {
        //% block="energy"
        Energy,
        //% block="cost"
        Cost,
        //% block="kWh"
        Kwh,
        //% block="rate"
        Rate,
        //% block="start energy"
        StartEnergy,
        //% block="minute energy"
        MinuteEnergy,
        //% block="total"
        Total,
        //% block="Wh saved a day"
        WhSavedADay,
        //% block="kWh saved a year"
        KwhSavedAYear,
        //% block="device savings a year"
        YearlySavings,
        //% block="school savings a year"
        WholeSchool,
        //% block="saved so far"
        SavedSoFar,
        //% block="kWh saved so far"
        KwhSavedSoFar,
        //% block="Wh an hour"
        WhAnHour,
        //% block="Wh a day"
        WhADay,
        //% block="kWh a year"
        KwhAYear,
        //% block="yearly cost"
        YearlyCost,
        //% block="minute of 1 Wh"
        MinuteOf1Wh,
        //% block="days to 1 kWh"
        DaysTo1Kwh,
    }

    /** The numbers a setup block holds, picked from a dropdown. */
    export enum LessonSetting {
        //% block="hours on"
        HoursOn,
        //% block="price"
        Price,
        //% block="plan cost"
        PlanCost,
        //% block="years"
        Years,
        //% block="number of readings"
        NumberOfReadings,
    }

    /** How many results a lesson stores. */
    const RESULT_COUNT = 19;
    /** Modeler readings start this many watt-hours above zero, so the start energy has something to find. */
    const MODELER_BASE_WH = 2;
    /** The sample devices the Converter lesson steps through. */
    const SAMPLE_NAMES = ["phone charge", "laptop day", "fridge week"];
    /** Each sample device's energy, in watt-hours. */
    const SAMPLE_WH = [15, 240, 7300];
    /** A savings price above this many dollars per kWh looks like cents. */
    const PRICE_LOOKS_LIKE_CENTS = 1;
    /** A log check needs this many logged minutes with power. */
    const PROJECTION_MINUTES = 2;
    /** Log hours a day outside this range show a warning. */
    const LOG_HOURS_LOWEST = 1;
    const LOG_HOURS_HIGHEST = 24;
    /** Savings payback years outside this range show a warning. */
    const SAVINGS_YEARS_LOWEST = 1;
    const SAVINGS_YEARS_HIGHEST = 30;

    /** One lesson: its setup numbers, the student's results and the Meter Check's grades. */
    export class Lesson {
        /** Which setup block started it. */
        kind: LessonKind;
        /** The code path the lesson teaches. */
        path: CodePath;
        /** Ready, asking how sure, or checked. */
        status: LessonStatus;
        /** Counter and Modeler: the device's power, in watts. */
        deviceWatts: number;
        /** Counter: how many hours the device runs. Log: how many hours a day it runs. */
        hoursOn: number;
        /** The price per kWh: cents for Counter, the currency for Converter, savings and the log. */
        price: number;
        /** Converter and savings: the money the price is in. */
        currency: leaBase.LeaCurrency;
        /** Converter: the student's own device's energy, in watt-hours. */
        myDeviceWh: number;
        /** Converter: the sample device in use, or -1 for the student's own device. */
        sample: number;
        /** Modeler: how many hourly readings to take. */
        readingsWanted: number;
        /** Modeler: each reading in watt-hours, by hour, NaN until taken. */
        readings: number[];
        /** Modeler: false once the student marks a step as not steady. */
        steady: boolean;
        /** Savings: the plan's cost. */
        planCost: number;
        /** Savings: the years the payback runs. */
        years: number;
        /** Savings: the latest year "show year" has shown, or 0 before any. */
        yearShown: number;
        /** Savings: the watts one device saves. */
        wattsSaved: number;
        /** Savings: the hours a day the devices run. */
        hoursADay: number;
        /** Savings: the days a year the devices run. */
        daysAYear: number;
        /** Savings: how many devices the plan changes. */
        deviceCount: number;
        /** The student's stored results, NaN until set. */
        results: number[];
        /** Log: rows written to the data log. */
        rowsLogged: number;
        /** Log: the energy the logged rows add up to, for the check. */
        keyTotal: number;
        /** Log: the watts summed over the logged rows. */
        wattSum: number;
        /** Log: the student's total when the hidden save halfway total block ran. */
        halfwayTotal: number;
        /** The checks the last check my answers graded. */
        checks: MeterCheck[];
        /** How many times check my answers ran. */
        timesChecked: number;

        /** Start a lesson of a kind, ready for the student's code. */
        constructor(kind: LessonKind, path: CodePath) {
            this.kind = kind;
            this.path = path;
            this.status = LessonStatus.Ready;
            this.deviceWatts = 0;
            this.hoursOn = 0;
            this.price = 0;
            this.currency = leaBase.LeaCurrency.Usd;
            this.myDeviceWh = 0;
            this.sample = -1;
            this.readingsWanted = 0;
            this.readings = [];
            this.steady = true;
            this.planCost = 0;
            this.years = 0;
            this.yearShown = 0;
            this.wattsSaved = 0;
            this.hoursADay = 0;
            this.daysAYear = 0;
            this.deviceCount = 0;
            this.results = [];
            for (let i = 0; i < RESULT_COUNT; i++) this.results.push(NaN);
            this.rowsLogged = 0;
            this.keyTotal = 0;
            this.wattSum = 0;
            this.halfwayTotal = 0;
            this.checks = [];
            this.timesChecked = 0;
        }

        /** A stored result, or NaN when the student has not set it. */
        result(r: LessonResult): number {
            return this.results[r];
        }

        /** The device's energy in watt-hours: a sample device's, or the student's own. */
        get deviceWattHours(): number {
            return this.sample >= 0 ? SAMPLE_WH[this.sample] : this.myDeviceWh;
        }

        /** Log: the key energy in one hour, the average watts of the logged rows. */
        get whAnHourKey(): number {
            return this.rowsLogged > 0 ? this.wattSum / this.rowsLogged : 0;
        }

        /** Log: true once two logged minutes with power let the check grade a prediction. */
        get canProject(): boolean {
            return this.rowsLogged >= PROJECTION_MINUTES && this.wattSum > 0;
        }
    }

    let current: Lesson = null;

    /** The lesson running now, or null before any setup block. */
    //% blockHidden=true
    export function currentLesson(): Lesson {
        return current;
    }

    /** True while the Meter Check waits to hear how sure the student is, so lesson blocks do nothing. */
    //% blockHidden=true
    export function lessonPaused(): boolean {
        return current != null && current.status == LessonStatus.AskingHowSure;
    }

    /** Start a lesson and make it the current one, once the OLED answers. */
    function begin(kind: LessonKind, path: CodePath): Lesson {
        requireScreen();
        endLiveScreen();
        current = new Lesson(kind, path);
        return current;
    }

    /** Show the lesson's name, its setup numbers and "Ready" on the OLED, and a small diamond on the LEDs, so both show the program is on. */
    function showLessonStart(lines: string[]): void {
        lines.push("Ready");
        show(lines, "");
        basic.showIcon(IconNames.SmallDiamond, 0);
    }

    /** The name of a code path, as its block shows it. */
    function pathName(path: CodePath): string {
        if (path == CodePath.Converter) return "Converter";
        if (path == CodePath.Modeler) return "Modeler";
        return "Counter";
    }

    // ---- Set up ----

    /** Set up the Counter lesson. Enter the device's power in watts, the hours it runs and the price in cents per kilowatt-hour (kWh). */
    //% blockId=lea_setup_counter
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="set up Counter: device $watts W on for $hours hours at $cents ¢ per kWh"
    //% watts.defl=10 hours.defl=3 cents.defl=15
    //% inlineInputMode=inline
    //% group="Set up" weight=100
    export function setUpCounter(watts: number, hours: number, cents: number): void {
        const lesson = begin(LessonKind.Counter, CodePath.Counter);
        lesson.deviceWatts = watts;
        lesson.hoursOn = hours;
        lesson.price = cents;
        showLessonStart(["Counter", watts + " W for " + hours + " hours", cents + " cents per kWh"]);
    }

    /** Set up the Converter lesson. Enter your device's energy in watt-hours (Wh) and the price per kilowatt-hour (kWh) from an electric bill. */
    //% blockId=lea_setup_converter
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="set up Converter: my device uses $wattHours Wh, price $price $currency per kWh"
    //% wattHours.defl=120 price.defl=0.1505
    //% inlineInputMode=inline
    //% group="Set up" weight=99
    export function setUpConverter(wattHours: number, price: number, currency: leaBase.LeaCurrency): void {
        const lesson = begin(LessonKind.Converter, CodePath.Converter);
        lesson.myDeviceWh = wattHours;
        lesson.price = price;
        lesson.currency = currency;
        showLessonStart(["Converter", "My device: " + wattHours + " Wh", "Price per kWh: " + leaBase.currencySymbol(currency) + price]);
    }

    /** Set up the Modeler lesson. Enter the device's power in watts and the number of hourly meter readings. */
    //% blockId=lea_setup_modeler
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="set up Modeler: device $watts W, $readings hourly readings"
    //% watts.defl=10 readings.defl=3
    //% inlineInputMode=inline
    //% group="Set up" weight=98
    export function setUpModeler(watts: number, readings: number): void {
        const lesson = begin(LessonKind.Modeler, CodePath.Modeler);
        lesson.deviceWatts = watts;
        lesson.readingsWanted = readings;
        showLessonStart(["Modeler", watts + " W device", readings + " hourly readings"]);
    }

    /** Set up the log and show live readings on the OLED. Enter your path, device, hours a day and price per kWh. This block needs a micro:bit V2. */
    //% blockId=lea_setup_log
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="set up log: $path path, $device, on $hours hours a day, price $price $currency per kWh"
    //% hours.defl=8 price.defl=0.15
    //% inlineInputMode=inline
    //% group="Set up" weight=97
    export function setUpLog(path: CodePath, device: Device, price: number, currency: leaBase.LeaCurrency, hours: number = 8): void {
        const lesson = begin(LessonKind.Log, path);
        lesson.price = price;
        lesson.currency = currency;
        lesson.hoursOn = hours;
        startMeter(device);
        datalogger.setColumnTitles("Minute", "Power (W)", "Volts (V)", "Current (mA)");
        showLessonStart(["Log", pathName(path) + " path", device == Device.Fridge12V ? "12 V fridge" : "USB device (5 V)", hours + " hours a day", "Price per kWh: " + leaBase.currencySymbol(currency) + price]);
        startLiveScreen(path, price, currency);
        if (hours < LOG_HOURS_LOWEST || hours > LOG_HOURS_HIGHEST) {
            stopLiveScreen();
            show(["Check the hours:", "type a number", "from 1 to 24."], "HOURS?");
        }
    }

    /** Set up the savings calculator. Enter the price per kilowatt-hour (kWh) from a bill, the plan's cost and the number of payback years. */
    //% blockId=lea_setup_savings
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="set up savings: price $price $currency per kWh, plan costs $planCost over $years years"
    //% price.defl=0.16 planCost.defl=500 years.defl=5
    //% inlineInputMode=inline
    //% group="Set up" weight=96
    export function setUpSavings(price: number, currency: leaBase.LeaCurrency, planCost: number, years: number = 5): void {
        const lesson = begin(LessonKind.Savings, CodePath.Counter);
        lesson.price = price;
        lesson.currency = currency;
        lesson.planCost = planCost;
        lesson.years = years;
        showLessonStart(["Savings", "Price per kWh: " + leaBase.currencySymbol(currency) + price, "Plan costs " + leaBase.currencySymbol(currency) + planCost, "Over " + years + " years"]);
        if (price > PRICE_LOOKS_LIKE_CENTS) show(["Check the price:", "type 0.16 dollars,", "not 16 cents."], "PRICE?");
        else if (years < SAVINGS_YEARS_LOWEST || years > SAVINGS_YEARS_HIGHEST) show(["Check the years:", "type a number", "from 1 to 30."], "YEARS?");
    }

    /** Describe the savings plan. Enter the watts that each device saves, how long the devices run and how many devices the school changes. */
    //% blockId=lea_setup_savings_plan
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="savings plan: $wattsSaved W saved, $hoursADay hours a day, $daysAYear days a year, $devices devices"
    //% wattsSaved.defl=50 hoursADay.defl=8 daysAYear.defl=180 devices.defl=30
    //% inlineInputMode=inline
    //% group="Set up" weight=95
    export function savingsPlan(wattsSaved: number, hoursADay: number, daysAYear: number, devices: number): void {
        if (!current) return;
        current.wattsSaved = wattsSaved;
        current.hoursADay = hoursADay;
        current.daysAYear = daysAYear;
        current.deviceCount = devices;
    }

    /** Get a number from the lesson's setup block, such as the price. */
    //% blockId=lea_setting
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="setting $setting"
    //% group="Set up" weight=80
    export function setting(setting: LessonSetting): number {
        if (!current) return 0;
        if (setting == LessonSetting.HoursOn) return current.hoursOn;
        if (setting == LessonSetting.Price) return current.price;
        if (setting == LessonSetting.PlanCost) return current.planCost;
        if (setting == LessonSetting.Years) return current.years;
        return current.readingsWanted;
    }

    /** Get the last year that "show year" showed, or 0 before the first one. The year doesn't change during "check my answers." */
    //% blockId=lea_year_shown
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="year shown"
    //% group="Set up" weight=79
    export function yearShown(): number {
        return current ? current.yearShown : 0;
    }

    // ---- Measure ----

    /** Get the device's power in watts, from the setup block. */
    //% blockId=lea_device_watts block="device watts"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=60
    export function deviceWatts(): number { return current ? current.deviceWatts : 0; }

    /** Get your device's energy in watt-hours (Wh). After you run "next sample device," this block gives the sample's energy instead. */
    //% blockId=lea_device_wh block="device watt-hours"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=59
    export function deviceWattHours(): number { return current ? current.deviceWattHours : 0; }

    /** Switch to the next sample device and show its name and energy. The samples are a phone charge, a laptop for a day and a fridge for a week. */
    //% blockId=lea_next_sample block="next sample device"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=58
    export function nextSampleDevice(): void {
        if (!current || lessonPaused()) return;
        current.sample = (current.sample + 1) % SAMPLE_WH.length;
        show([SAMPLE_NAMES[current.sample], SAMPLE_WH[current.sample] + " Wh"], SAMPLE_NAMES[current.sample].toUpperCase());
        if (onOled()) basic.pause(1000);
    }

    /** Switch back to your own device from the setup block. */
    //% blockId=lea_use_my_device block="use my device"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=57
    export function useMyDevice(): void {
        if (!current || lessonPaused()) return;
        current.sample = -1;
    }

    /** Show the meter reading for the next hour, in watt-hours (Wh). The lesson works out each reading from the watts in the setup block. */
    //% blockId=lea_take_reading block="take next reading"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=56
    export function takeNextReading(): void {
        if (!current || lessonPaused()) return;
        if (current.readings.length == 0) current.readings.push(NaN);
        const hour = current.readings.length;
        const wh = current.deviceWatts * hour + MODELER_BASE_WH;
        current.readings.push(wh);
        show(["Hour " + hour, wh + " Wh"], wh + " WH");
    }

    /** Get the meter reading for an hour, in watt-hours (Wh). The answer is 0 if the program hasn't taken that reading. */
    //% blockId=lea_reading block="reading $hour"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% hour.defl=1
    //% group="Measure" weight=55
    export function reading(hour: number): number {
        if (!current || hour < 0 || hour >= current.readings.length || isNaN(current.readings[hour])) return 0;
        return current.readings[hour];
    }

    /** Get the watts that one device saves, from the "savings plan" block. */
    //% blockId=lea_watts_saved block="watts saved"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=54
    export function wattsSaved(): number { return current ? current.wattsSaved : 0; }

    /** Get the hours a day that the devices run, from the "savings plan" block. */
    //% blockId=lea_hours_a_day block="hours a day"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=53
    export function hoursADay(): number { return current ? current.hoursADay : 0; }

    /** Get the days a year that the devices run, from the "savings plan" block. */
    //% blockId=lea_days_a_year block="days a year"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=52
    export function daysAYear(): number { return current ? current.daysAYear : 0; }

    /** Get the number of devices, from the "savings plan" block. */
    //% blockId=lea_device_count block="device count"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Measure" weight=51
    export function deviceCount(): number { return current ? current.deviceCount : 0; }
}
