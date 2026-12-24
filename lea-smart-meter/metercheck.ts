/** metercheck.ts adds the Meter Check: it asks a student's code a question, grades the answer, names a common mistake by its Grid Simulator label, then asks how sure. */
// Each mistake is a formula on the question's numbers, so its label stays the
// same whatever numbers a question uses. The key here only grades a student's
// answer; no block hands the key or any energy total to a program.
namespace leaPowerMeter {
    /** The three code paths a student follows, lowest first. */
    export enum CodePath {
        //% block="Counter"
        Counter,
        //% block="Converter"
        Converter,
        //% block="Modeler"
        Modeler,
    }
    /** What a check grades: energy, the cost of it, the Modeler's starting energy, a log's energy added minute by minute, or the whole school's yearly savings. */
    export enum CheckStep { Energy, Cost, Start, Minutes, Savings, Projection }
    /** Asking until graded, then right, a named mistake, or unnamed. */
    export enum CheckStatus { Asking, Right, Named, Unnamed }
    /** The Grid Simulator mistakes a check can name; None until one is named. */
    export enum Mistake {
        None, PowerEnergy, AddedFactors, DecimalPlace, ScaleDirection,
        CentsDollars, RunOverRise, ReadingNotChange,
    }

    /** An answer counts as right within this share of the key, so a rounded $1.09 matches $1.10. */
    const ANSWER_TOLERANCE = 0.01;

    /** The share of the key an answer may miss by and still be right. */
    //% blockHidden=true
    export function answerTolerance(): number {
        return ANSWER_TOLERANCE;
    }

    /** True when an answer lies within the tolerance of a target value. */
    function closeTo(answer: number, target: number): boolean {
        if (isNaN(answer)) return false;
        return Math.abs(answer - target) <= Math.abs(target) * ANSWER_TOLERANCE + 0.000001;
    }

    /** The numbers one question uses: a power and hours, a watt-hour total and price, or two readings. */
    export class CheckNumbers {
        /** The path whose math the question tests. */
        path: CodePath;
        /** Energy, or the Converter's cost step. */
        step: CheckStep;
        /** Counter: the device's power, in watts. */
        powerW: number;
        /** Counter: how long it ran, in hours. */
        hours: number;
        /** Converter: the energy used, in watt-hours. */
        wattHours: number;
        /** Converter cost step: the price per kilowatt-hour, in dollars. */
        price: number;
        /** Modeler: the first reading's hour. */
        firstHour: number;
        /** Modeler: the first reading, in watt-hours. */
        firstWh: number;
        /** Modeler: the second reading's hour. */
        secondHour: number;
        /** Modeler: the second reading, in watt-hours. */
        secondWh: number;

        /** Start an empty question for a path and step. */
        constructor(path: CodePath, step: CheckStep) {
            this.path = path;
            this.step = step;
            this.powerW = 0;
            this.hours = 0;
            this.wattHours = 0;
            this.price = 0;
            this.firstHour = 0;
            this.firstWh = 0;
            this.secondHour = 0;
            this.secondWh = 0;
        }
    }

    /** A Counter question: a power and how many hours it ran. */
    //% blockHidden=true
    export function counterNumbers(powerW: number, hours: number): CheckNumbers {
        const n = new CheckNumbers(CodePath.Counter, CheckStep.Energy);
        n.powerW = powerW;
        n.hours = hours;
        return n;
    }

    /** A Converter energy question: watt-hours to turn into kilowatt-hours. */
    //% blockHidden=true
    export function converterNumbers(wattHours: number): CheckNumbers {
        const n = new CheckNumbers(CodePath.Converter, CheckStep.Energy);
        n.wattHours = wattHours;
        return n;
    }

    /** A Converter cost question: watt-hours and a price per kilowatt-hour. */
    //% blockHidden=true
    export function costNumbers(wattHours: number, price: number): CheckNumbers {
        const n = new CheckNumbers(CodePath.Converter, CheckStep.Cost);
        n.wattHours = wattHours;
        n.price = price;
        return n;
    }

    /** A Modeler starting-energy question: the same two readings, wanting the energy at hour 0. */
    //% blockHidden=true
    export function startNumbers(firstHour: number, firstWh: number, secondHour: number, secondWh: number): CheckNumbers {
        const n = modelerNumbers(firstHour, firstWh, secondHour, secondWh);
        n.step = CheckStep.Start;
        return n;
    }

    /** A log question: the energy the minutes should add up to, and the watts summed over them. */
    //% blockHidden=true
    export function minuteNumbers(path: CodePath, keyTotal: number, wattSum: number): CheckNumbers {
        const n = new CheckNumbers(path, CheckStep.Minutes);
        n.wattHours = keyTotal;
        n.powerW = wattSum;
        return n;
    }

    /** A Lesson 3 question: a prediction's key, worked from the logged minutes. */
    //% blockHidden=true
    export function projectionNumbers(path: CodePath, key: number): CheckNumbers {
        const n = new CheckNumbers(path, CheckStep.Projection);
        n.wattHours = key;
        return n;
    }

    /** A savings question: the whole school's yearly savings the plan's numbers give. */
    //% blockHidden=true
    export function savingsNumbers(key: number): CheckNumbers {
        const n = new CheckNumbers(CodePath.Counter, CheckStep.Savings);
        n.wattHours = key;
        return n;
    }

    /** A Modeler question: two readings and the hours they were taken. */
    //% blockHidden=true
    export function modelerNumbers(firstHour: number, firstWh: number, secondHour: number, secondWh: number): CheckNumbers {
        const n = new CheckNumbers(CodePath.Modeler, CheckStep.Energy);
        n.firstHour = firstHour;
        n.firstWh = firstWh;
        n.secondHour = secondHour;
        n.secondWh = secondWh;
        return n;
    }

    /** One Meter Check: its question, the student's answer, and what it said back. */
    export class MeterCheck extends CheckNumbers {
        /** The answer the student's code gave, or NaN before it answers. */
        answer: number;
        /** Asking until graded. */
        status: CheckStatus;
        /** The mistake a named check names, and None otherwise. */
        namedMistake: Mistake;
        /** How sure the student was, once asked after the result. */
        confidence: Confidence;
        /** The button pressed for confidence. */
        pressed: MeterButton;
        /** The lesson result this check grades, or -1 outside a lesson. */
        result: number;

        /** Copy a question's numbers into a new check that is still asking. */
        constructor(numbers: CheckNumbers) {
            super(numbers.path, numbers.step);
            this.powerW = numbers.powerW;
            this.hours = numbers.hours;
            this.wattHours = numbers.wattHours;
            this.price = numbers.price;
            this.firstHour = numbers.firstHour;
            this.firstWh = numbers.firstWh;
            this.secondHour = numbers.secondHour;
            this.secondWh = numbers.secondWh;
            this.answer = NaN;
            this.status = CheckStatus.Asking;
            this.namedMistake = Mistake.None;
            this.confidence = null;
            this.pressed = null;
            this.result = -1;
        }

        /** The answer key, worked from this question's own numbers. */
        get key(): number {
            if (this.step == CheckStep.Minutes || this.step == CheckStep.Savings || this.step == CheckStep.Projection) return this.wattHours;
            if (this.step == CheckStep.Start) return this.firstWh - (this.secondWh - this.firstWh) / (this.secondHour - this.firstHour) * this.firstHour;
            if (this.path == CodePath.Counter) return this.powerW * this.hours;
            if (this.step == CheckStep.Cost) return this.wattHours / 1000 * this.price;
            if (this.path == CodePath.Converter) return this.wattHours / 1000;
            return (this.secondWh - this.firstWh) / (this.secondHour - this.firstHour);
        }
    }

    /** The mistake an answer matches on this check's numbers, or None. */
    function matchedMistake(c: MeterCheck): Mistake {
        const a = c.answer;
        if (c.step == CheckStep.Start) return Mistake.None;
        if (c.step == CheckStep.Minutes || c.step == CheckStep.Savings || c.step == CheckStep.Projection) {
            // An empty result gives 0, which is no mistake, however small the key is.
            if (a == 0) return Mistake.None;
            if (c.step == CheckStep.Savings && closeTo(a, c.key * 100)) return Mistake.CentsDollars;
            if (c.step == CheckStep.Minutes && closeTo(a, c.powerW)) return Mistake.PowerEnergy;
            if (closeTo(a, c.key * 1000) || closeTo(a, c.key / 1000)) return Mistake.ScaleDirection;
            if (closeTo(a, c.key * 10) || closeTo(a, c.key / 10)) return Mistake.DecimalPlace;
            return Mistake.None;
        }
        if (c.path == CodePath.Counter) {
            if (closeTo(a, c.powerW)) return Mistake.PowerEnergy;
            if (closeTo(a, c.powerW + c.hours)) return Mistake.AddedFactors;
        } else if (c.step == CheckStep.Cost) {
            if (closeTo(a, c.key * 100)) return Mistake.CentsDollars;
        } else if (c.path == CodePath.Converter) {
            if (closeTo(a, c.wattHours / 100)) return Mistake.DecimalPlace;
            if (closeTo(a, c.wattHours * 1000) || closeTo(a, c.wattHours)) return Mistake.ScaleDirection;
        } else {
            const rise = c.secondWh - c.firstWh;
            if (rise != 0 && closeTo(a, (c.secondHour - c.firstHour) / rise)) return Mistake.RunOverRise;
            if (closeTo(a, c.secondWh / c.secondHour)) return Mistake.ReadingNotChange;
        }
        return Mistake.None;
    }

    let latest: MeterCheck = null;

    /** Pose a check that is still asking, or null for a Modeler question with no time between readings. */
    //% blockHidden=true
    export function newAskingCheck(numbers: CheckNumbers): MeterCheck {
        if (numbers.path == CodePath.Modeler && numbers.step != CheckStep.Minutes && numbers.step != CheckStep.Projection && !(numbers.secondHour > numbers.firstHour)) return null;
        latest = new MeterCheck(numbers);
        return latest;
    }

    /** Grade an asking check once: right, a named mistake, or unnamed. */
    //% blockHidden=true
    export function grade(c: MeterCheck): void {
        if (!c || c.status != CheckStatus.Asking) return;
        const mistake = matchedMistake(c);
        if (closeTo(c.answer, c.key)) c.status = CheckStatus.Right;
        else if (mistake != Mistake.None) {
            c.status = CheckStatus.Named;
            c.namedMistake = mistake;
        } else c.status = CheckStatus.Unnamed;
    }

    /** Pose a question with an answer already in hand and grade it, or return null when it cannot be posed. */
    //% blockHidden=true
    export function poseCheck(numbers: CheckNumbers, answer: number): MeterCheck {
        const c = newAskingCheck(numbers);
        if (!c) return null;
        c.answer = answer;
        grade(c);
        return c;
    }

    /** Record how sure the student was; a check still asking takes no confidence. */
    //% blockHidden=true
    export function answerConfidence(c: MeterCheck, button: MeterButton): void {
        if (!c || c.status == CheckStatus.Asking) return;
        c.pressed = button;
        c.confidence = confidenceFor(button);
    }

    /** The last check posed, or null before any. */
    //% blockHidden=true
    export function lastCheck(): MeterCheck {
        return latest;
    }

    /** The Grid Simulator catalog label for a mistake. */
    //% blockHidden=true
    export function mistakeLabel(mistake: Mistake): string {
        switch (mistake) {
            case Mistake.PowerEnergy: return "Mixed up power and energy";
            case Mistake.AddedFactors: return "Added the factors instead of multiplying";
            case Mistake.DecimalPlace: return "Put the decimal point in the wrong place";
            case Mistake.ScaleDirection: return "Scaled the wrong way";
            case Mistake.CentsDollars: return "Left the answer in cents";
            case Mistake.RunOverRise: return "Divided time by energy";
            case Mistake.ReadingNotChange: return "Used a reading instead of the change";
        }
        return "";
    }

    let counterHandler: (power: number, hours: number) => void = null;
    let converterHandler: (wattHours: number) => void = null;
    let costHandler: (wattHours: number, price: number) => void = null;
    let modelerHandler: (firstHour: number, firstWh: number, secondHour: number, secondWh: number) => void = null;
    let given = NaN;

    /** Put your Counter math in this block. The Meter Check gives you watts and hours, and your answer must be in watt-hours. */
    //% blockId=lea_power_on_counter_check blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="when Meter Check asks Counter $power $hours"
    //% draggableParameters="reporter"
    //% group="Meter Check" weight=90
    export function onCounterCheck(handler: (power: number, hours: number) => void): void {
        counterHandler = handler;
    }

    /** Put your Converter math in this block. The Meter Check gives you watt-hours, and your answer must be in kilowatt-hours. */
    //% blockId=lea_power_on_converter_check blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="when Meter Check asks Converter $wattHours"
    //% draggableParameters="reporter"
    //% group="Meter Check" weight=85
    export function onConverterCheck(handler: (wattHours: number) => void): void {
        converterHandler = handler;
    }

    /** Put your cost math in this block. The Meter Check gives you watt-hours and a price per kWh, and your answer must be in dollars. */
    //% blockId=lea_power_on_cost_check blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="when Meter Check asks Converter cost $wattHours $price"
    //% draggableParameters="reporter"
    //% group="Meter Check" weight=84
    export function onConverterCostCheck(handler: (wattHours: number, price: number) => void): void {
        costHandler = handler;
    }

    /** Put your Modeler math in this block. The Meter Check gives you two readings and their hours, and your answer must be in watt-hours per hour. */
    //% blockId=lea_power_on_modeler_check blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="when Meter Check asks Modeler $firstHour $firstWh $secondHour $secondWh"
    //% draggableParameters="reporter"
    //% group="Meter Check" weight=80
    export function onModelerCheck(handler: (firstHour: number, firstWh: number, secondHour: number, secondWh: number) => void): void {
        modelerHandler = handler;
    }

    /** Give your answer to the Meter Check. Use this block inside a "when Meter Check asks" block. */
    //% blockId=lea_power_answer_check blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="answer Meter Check with $value"
    //% group="Meter Check" weight=75
    export function answerMeterCheck(value: number): void {
        given = value;
    }

    /** Run one question through the student's handler, then grade, show and ask confidence. */
    //% blockHidden=true
    export function runCheck(numbers: CheckNumbers): MeterCheck {
        const c = newAskingCheck(numbers);
        if (!c) return null;
        given = NaN;
        drawQuestion(c);
        if (c.path == CodePath.Counter && counterHandler) counterHandler(c.powerW, c.hours);
        else if (c.step == CheckStep.Cost && costHandler) costHandler(c.wattHours, c.price);
        else if (c.path == CodePath.Converter && c.step == CheckStep.Energy && converterHandler) converterHandler(c.wattHours);
        else if (c.path == CodePath.Modeler && modelerHandler) modelerHandler(c.firstHour, c.firstWh, c.secondHour, c.secondWh);
        c.answer = given;
        grade(c);
        drawResult(c);
        askConfidence();
        answerConfidence(c, lastConfidencePress());
        return c;
    }

    /** Ask a question for your path, then show whether your code got it right. */
    //% blockId=lea_power_start_check blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="start Meter Check for $path"
    //% group="Meter Check" weight=95
    export function startMeterCheck(path: CodePath): void {
        if (path == CodePath.Counter) runCheck(counterNumbers(10, 3));
        else if (path == CodePath.Converter) {
            runCheck(converterNumbers(7300));
            runCheck(costNumbers(7300, 0.1505));
        } else runCheck(modelerNumbers(1, 12, 3, 32));
    }

    /** Show the question with its numbers. */
    function drawQuestion(c: MeterCheck): void {
        const hours = leaBase.roundTo(c.hours, 3);
        if (c.path == CodePath.Counter) show(["Check: Counter", c.powerW + " W for " + hours + " h", "How many Wh?"], c.powerW + "W " + hours + "H?");
        else if (c.step == CheckStep.Cost) show(["Check: Converter", c.wattHours + " Wh at $" + c.price, "How many dollars?"], "$?");
        else if (c.path == CodePath.Converter) show(["Check: Converter", c.wattHours + " Wh", "How many kWh?"], c.wattHours + "WH?");
        else show(["Check: Modeler", c.firstWh + " Wh at " + c.firstHour + " h", c.secondWh + " Wh at " + c.secondHour + " h", "Wh per hour?"], "WH/H?");
    }

    /** Show a graded check's result, for the lesson blocks. */
    //% blockHidden=true
    export function drawCheckResult(c: MeterCheck): void {
        drawResult(c);
    }

    /** Show the result: the icon first on the matrix, then the label. */
    function drawResult(c: MeterCheck): void {
        if (c.status == CheckStatus.Right) {
            if (onOled()) show(["Right!", "" + leaBase.roundTo(c.key, 3)], "");
            else basic.showIcon(IconNames.Yes);
        } else if (c.status == CheckStatus.Named) {
            if (onOled()) {
                const lines = ["A clue"];
                for (const line of wrapText(mistakeLabel(c.namedMistake))) lines.push(line);
                lines.push("You gave " + leaBase.roundTo(c.answer, 3));
                show(lines, "");
            }
            else {
                basic.showIcon(IconNames.No);
                basic.showString(mistakeLabel(c.namedMistake));
            }
        } else {
            if (onOled()) show(["A clue", "Check each step", "of your math."], "");
            else basic.showString("? CHECK EACH STEP");
        }
        basic.pause(1000);
    }
}
