/** lessonwork.ts adds the blocks students build a lesson from: storing results, showing them with units, logging rows and running the Meter Check. */
// Every block here acts on the lesson the last setup block started. While the
// Meter Check asks how sure the student is, these blocks do nothing, because
// the same button presses also reach the student's own button handlers.
namespace leaPowerMeter {
    /** The units the show block can add to a number. */
    export enum ShowUnit {
        //% block="Wh"
        Wh,
        //% block="kWh"
        Kwh,
        //% block="W"
        W,
        //% block="V"
        V,
        //% block="mA"
        MA,
        //% block="A"
        A,
        //% block="¢"
        Cents,
        //% block="hours"
        Hours,
    }

    /** Minutes in an hour, for one minute's energy. */
    const MINUTES_PER_HOUR = 60;
    /** The minute the older Modeler log saved its halfway total. */
    const HALFWAY_MINUTE = 5;
    /** Days in a year, for the Converter log's yearly prediction. */
    const DAYS_A_YEAR = 365;
    /** The Modeler log's goals: 1 Wh the class can watch, and 1 kWh as on a bill. */
    const GOAL_WH = 1;
    const GOAL_KWH = 1;
    /** How long the screen holds the how-sure answer on the matrix, in milliseconds. */
    const RESULT_HOLD_MS = 1000;
    /** The OLED's width in characters, for rows with a label on the left and a value on the right. */
    const ROW_WIDTH = 21;
    /** Money from this amount up drops its cents, so it fits beside a label. */
    const WHOLE_MONEY_FROM = 1000;
    /** The hint under every check result. */
    const NEXT_HINT = "A    next";
    /** How often the how-sure question looks at the buttons, in milliseconds. */
    const POLL_MS = 20;

    /** The names the result dropdown shows, in the order of LessonResult. */
    const RESULT_NAMES = ["energy", "cost", "kWh", "rate", "start energy", "minute energy", "total",
        "Wh saved a day", "kWh saved a year", "device savings a year", "school savings a year", "saved so far", "kWh saved so far",
        "Wh an hour", "Wh a day", "kWh a year", "yearly cost", "minute of 1 Wh", "days to 1 kWh"];

    /** The current lesson when it can take a change, or null. */
    function working(): Lesson {
        const lesson = currentLesson();
        if (!lesson || lessonPaused()) return null;
        return lesson;
    }

    // ---- Work out ----

    /** Store a result, such as the energy or the cost, so that other blocks can use it. */
    //% blockId=lea_set_result block="set $result to $value"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Work out" weight=100
    export function setResult(result: LessonResult, value: number): void {
        const lesson = working();
        if (lesson) lesson.results[result] = value;
    }

    /** Add an amount to a stored result. A result that your code hasn't set starts at 0. */
    //% blockId=lea_change_result block="change $result by $value"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Work out" weight=99
    export function changeResult(result: LessonResult, value: number): void {
        const lesson = working();
        if (!lesson) return;
        const now = lesson.results[result];
        lesson.results[result] = (isNaN(now) ? 0 : now) + value;
    }

    /** Get a stored result, or 0 if your code hasn't set it. */
    //% blockId=lea_result block="$result"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Work out" weight=98
    export function result(result: LessonResult): number {
        const lesson = currentLesson();
        if (!lesson || isNaN(lesson.results[result])) return 0;
        return lesson.results[result];
    }

    /** Mark the rate as steady. Use this block before your code checks the steps between readings. */
    //% blockId=lea_mark_steady block="mark steady"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Work out" weight=90
    export function markSteady(): void {
        const lesson = working();
        if (lesson) lesson.steady = true;
    }

    /** Mark the rate as not steady. Use this block when the step between two readings differs from the rate. */
    //% blockId=lea_mark_not_steady block="mark not steady"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Work out" weight=89
    export function markNotSteady(): void {
        const lesson = working();
        if (lesson) lesson.steady = false;
    }

    /** Check whether the rate is steady. The answer is true until your code marks the rate as not steady. */
    //% blockId=lea_rate_is_steady block="rate is steady"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Work out" weight=88
    export function rateIsSteady(): boolean {
        const lesson = currentLesson();
        return lesson ? lesson.steady : false;
    }

    // ---- Show ----

    /** The unit a result shows with, which depends on the lesson. */
    function unitFor(lesson: Lesson, r: LessonResult): string {
        if (r == LessonResult.Energy || r == LessonResult.StartEnergy || r == LessonResult.WhSavedADay
            || r == LessonResult.WhAnHour || r == LessonResult.WhADay) return "Wh";
        if (r == LessonResult.Kwh || r == LessonResult.KwhSavedAYear || r == LessonResult.KwhSavedSoFar || r == LessonResult.KwhAYear) return "kWh";
        if (r == LessonResult.MinuteOf1Wh) return "minutes";
        if (r == LessonResult.DaysTo1Kwh) return "days";
        if (r == LessonResult.Rate) return "Wh per hour";
        if (r == LessonResult.MinuteEnergy || r == LessonResult.Total) return lesson.path == CodePath.Converter ? "kWh" : "Wh";
        if (r == LessonResult.Cost && lesson.kind == LessonKind.Counter) return "cents";
        return "money";
    }

    /** Show a result with its name and unit, such as energy 30 Wh. */
    //% blockId=lea_show_result block="show $result"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Show" weight=100
    export function showResult(result: LessonResult): void {
        const lesson = working();
        if (!lesson) return;
        stopLiveScreen();
        const text = resultText(lesson, result, lesson.results[result]);
        show([RESULT_NAMES[result], text], text);
    }

    /** A result's value with its unit, such as 30 Wh, $0.018 or -$154.40; a value not set yet shows 0. */
    function resultText(lesson: Lesson, result: LessonResult, value: number): string {
        const v = isNaN(value) ? 0 : value;
        const unit = unitFor(lesson, result);
        if (unit == "money") return moneyText(lesson, v);
        return leaBase.roundTo(v, 4) + " " + unit;
    }

    /** Money in the lesson's currency, such as $11.52, -$154.40 or $12346 from 1000 up. */
    function moneyText(lesson: Lesson, v: number): string {
        const sign = v < 0 ? "-" : "";
        const a = Math.abs(v);
        if (a >= WHOLE_MONEY_FROM) return sign + leaBase.currencySymbol(lesson.currency) + Math.round(a);
        return sign + leaBase.formatMoney(a, lesson.currency).replace(" ", "");
    }

    /** A row with its label on the left and its value against the right edge. */
    function labeledRow(label: string, value: string): string {
        let row = label + " ";
        while (row.length + value.length < ROW_WIDTH) row += " ";
        return row + value;
    }

    /** The short label for a show unit. */
    function unitLabel(unit: ShowUnit): string {
        switch (unit) {
            case ShowUnit.Wh: return "Wh";
            case ShowUnit.Kwh: return "kWh";
            case ShowUnit.W: return "W";
            case ShowUnit.V: return "V";
            case ShowUnit.MA: return "mA";
            case ShowUnit.A: return "A";
            case ShowUnit.Cents: return "cents";
        }
        return "hours";
    }

    /** Show a number with its unit, such as 5 V. */
    //% blockId=lea_show_value block="show $value in $unit"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Show" weight=99
    export function showValue(value: number, unit: ShowUnit): void {
        if (!working()) return;
        const text = leaBase.roundTo(value, 4) + " " + unitLabel(unit);
        show([text], text);
    }

    /** Show the money and the energy saved by the end of a year. The screen also shows whether another year follows. */
    //% blockId=lea_show_year block="show year $year"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% year.defl=1
    //% group="Show" weight=98
    export function showYear(year: number): void {
        const lesson = working();
        if (!lesson) return;
        lesson.yearShown = year;
        const r = lesson.results;
        show(["Year " + year, "Saved so far:", resultText(lesson, LessonResult.SavedSoFar, r[LessonResult.SavedSoFar]),
            "kWh so far:", resultText(lesson, LessonResult.KwhSavedSoFar, r[LessonResult.KwhSavedSoFar]),
            year >= lesson.years ? "Last year" : "B: next year"], "Y" + year);
    }

    /** Show the savings results and the plan's cost on one screen. The results are the energy saved a day and a year, and the money saved a year. */
    //% blockId=lea_show_savings_breakdown block="show savings breakdown"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Show" weight=96
    export function showSavingsBreakdown(): void {
        const lesson = working();
        if (!lesson) return;
        const r = lesson.results;
        show(["Savings breakdown",
            labeledRow("Energy a day", resultText(lesson, LessonResult.WhSavedADay, r[LessonResult.WhSavedADay])),
            labeledRow("Energy a year", resultText(lesson, LessonResult.KwhSavedAYear, r[LessonResult.KwhSavedAYear])),
            labeledRow("Device a year", resultText(lesson, LessonResult.YearlySavings, r[LessonResult.YearlySavings])),
            labeledRow("School a year", resultText(lesson, LessonResult.WholeSchool, r[LessonResult.WholeSchool])),
            labeledRow("Plan cost", moneyText(lesson, lesson.planCost))], "SAVINGS");
    }

    /** Show a short message, such as UNDER 1 CENT. You can use this block without a setup block. */
    //% blockId=lea_show_message block="show text $text"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% text.defl="UNDER 1 CENT"
    //% group="Show" weight=97
    export function showMessage(text: string): void {
        if (lessonPaused()) return;
        show([text], text);
    }

    // ---- Log ----

    /** Wait one minute before you log the next row. The live meter keeps taking readings while the program waits. */
    //% blockId=lea_wait_minute block="wait 1 minute"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Log" weight=100
    export function waitOneMinute(): void {
        basic.pause(minuteTick());
    }

    /** Add a row to the data log with the minute, power, voltage and current. If the meter doesn't respond, this block skips the row. It needs a micro:bit V2. */
    //% blockId=lea_log_row block="log row for minute $minute"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% minute.defl=1
    //% group="Log" weight=99
    export function logRow(minute: number): void {
        const lesson = working();
        if (!lesson || lesson.kind != LessonKind.Log) return;
        requestReading();
        const m = meter();
        if (m.status != MeterStatus.Ready) return;
        lesson.rowsLogged += 1;
        const perMinute = m.powerW / MINUTES_PER_HOUR;
        lesson.keyTotal += lesson.path == CodePath.Converter ? perMinute / 1000 : perMinute;
        lesson.wattSum += m.powerW;
        datalogger.log(
            datalogger.createCV("Minute", minute),
            datalogger.createCV("Power (W)", leaBase.roundTo(m.powerW, 3)),
            datalogger.createCV("Volts (V)", leaBase.roundTo(m.volts, 3)),
            datalogger.createCV("Current (mA)", leaBase.roundTo(m.currentMa, 1)));
    }

    /** Save the total so far. Older Modeler programs use this block. */
    //% blockId=lea_save_halfway block="save halfway total"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% blockHidden=true
    //% group="Log" weight=98
    export function saveHalfwayTotal(): void {
        const lesson = working();
        if (lesson) lesson.halfwayTotal = result(LessonResult.Total);
    }

    /** The minute a log saves its halfway total. */
    //% blockHidden=true
    export function halfwayMinute(): number { return HALFWAY_MINUTE; }

    // ---- Check ----

    /** A result to grade, or the key when the student left it at 0 or empty, so a later step is graded on its own. */
    function orKey(value: number, key: number): number {
        return isNaN(value) || value == 0 ? key : value;
    }

    /** The checks a lesson's results need, graded on its own numbers. */
    function gradeLesson(lesson: Lesson): MeterCheck[] {
        const r = lesson.results;
        const checks: MeterCheck[] = [];
        if (lesson.kind == LessonKind.Counter) {
            const key = lesson.deviceWatts * lesson.hoursOn;
            checks.push(graded(poseCheck(counterNumbers(lesson.deviceWatts, lesson.hoursOn), r[LessonResult.Energy]), LessonResult.Energy));
            checks.push(graded(poseCheck(costNumbers(orKey(r[LessonResult.Energy], key), lesson.price), r[LessonResult.Cost]), LessonResult.Cost));
        } else if (lesson.kind == LessonKind.Converter) {
            const wh = lesson.deviceWattHours;
            checks.push(graded(poseCheck(converterNumbers(wh), r[LessonResult.Kwh]), LessonResult.Kwh));
            checks.push(graded(poseCheck(costNumbers(orKey(r[LessonResult.Kwh], wh / 1000) * 1000, lesson.price), r[LessonResult.Cost]), LessonResult.Cost));
        } else if (lesson.kind == LessonKind.Modeler) {
            const last = lesson.readings.length - 1;
            const first = reading(1);
            const end = reading(last);
            checks.push(graded(poseCheck(modelerNumbers(1, first, last, end), r[LessonResult.Rate]), LessonResult.Rate));
            checks.push(graded(poseCheck(startNumbers(1, first, last, end), r[LessonResult.StartEnergy]), LessonResult.StartEnergy));
        } else if (lesson.kind == LessonKind.Log) {
            for (const c of gradeLog(lesson)) checks.push(c);
        } else {
            for (const c of gradeSavings(lesson)) checks.push(c);
        }
        return checks.filter((c) => c != null);
    }

    /** The savings checks: the yearly school savings, then, once a year is shown, both totals at that year, each graded on the student's own yearly answer. */
    function gradeSavings(lesson: Lesson): MeterCheck[] {
        const r = lesson.results;
        const kwhKey = lesson.wattsSaved * lesson.hoursADay * lesson.daysAYear / 1000;
        const key = kwhKey * lesson.price * lesson.deviceCount;
        const savedKey = lesson.yearShown * orKey(r[LessonResult.WholeSchool], key) - lesson.planCost;
        const kwhSoFarKey = lesson.yearShown * lesson.deviceCount * orKey(r[LessonResult.KwhSavedAYear], kwhKey);
        const yearly = graded(poseCheck(savingsNumbers(key), r[LessonResult.WholeSchool]), LessonResult.WholeSchool);
        if (lesson.yearShown <= 0) return [yearly];
        return [yearly,
            graded(poseCheck(savingsNumbers(savedKey), r[LessonResult.SavedSoFar]), LessonResult.SavedSoFar),
            graded(poseCheck(projectionNumbers(CodePath.Counter, kwhSoFarKey), r[LessonResult.KwhSavedSoFar]), LessonResult.KwhSavedSoFar)];
    }

    /** A log's two predictions, each second one graded on the student's own first answer. */
    function gradeLog(lesson: Lesson): MeterCheck[] {
        const r = lesson.results;
        const hourKey = lesson.whAnHourKey;
        const path = lesson.path;
        if (path == CodePath.Counter) {
            return [graded(poseCheck(projectionNumbers(path, hourKey), r[LessonResult.WhAnHour]), LessonResult.WhAnHour),
                graded(poseCheck(projectionNumbers(path, orKey(r[LessonResult.WhAnHour], hourKey) * lesson.hoursOn), r[LessonResult.WhADay]), LessonResult.WhADay)];
        }
        if (path == CodePath.Converter) {
            const yearKey = hourKey * lesson.hoursOn * DAYS_A_YEAR / 1000;
            return [graded(poseCheck(projectionNumbers(path, yearKey), r[LessonResult.KwhAYear]), LessonResult.KwhAYear),
                graded(poseCheck(costNumbers(orKey(r[LessonResult.KwhAYear], yearKey) * 1000, lesson.price), r[LessonResult.YearlyCost]), LessonResult.YearlyCost)];
        }
        const minuteKey = GOAL_WH * MINUTES_PER_HOUR / hourKey;
        const minuteUsed = orKey(r[LessonResult.MinuteOf1Wh], minuteKey);
        return [graded(poseCheck(projectionNumbers(path, minuteKey), r[LessonResult.MinuteOf1Wh]), LessonResult.MinuteOf1Wh),
            graded(poseCheck(projectionNumbers(path, GOAL_KWH * 1000 * minuteUsed / (GOAL_WH * MINUTES_PER_HOUR * lesson.hoursOn)), r[LessonResult.DaysTo1Kwh]), LessonResult.DaysTo1Kwh)];
    }

    /** Tag a check with the result it grades, so its screen can name it. */
    function graded(c: MeterCheck, result: LessonResult): MeterCheck {
        if (c) c.result = result;
        return c;
    }

    /** Show one graded result, named for the result it checks, and wait for A. */
    function showGraded(lesson: Lesson, c: MeterCheck): void {
        const name = c.result >= 0 ? RESULT_NAMES[c.result] : "answer";
        if (c.status == CheckStatus.Right) show(["Right:", name, resultText(lesson, c.result, c.answer), NEXT_HINT], "");
        else {
            const lines = ["Clue:", name];
            const named = c.status == CheckStatus.Named;
            for (const line of wrapText(named ? mistakeLabel(c.namedMistake) : "Check each step of your math.")) lines.push(line);
            if (named) lines.push("You gave " + givenText(lesson, c));
            lines.push("");
            lines.push(NEXT_HINT);
            show(lines, "");
        }
        waitForA();
    }

    /** The value the code gave, with its unit; money shows as a plain number, since a clue may say it is in cents. */
    function givenText(lesson: Lesson, c: MeterCheck): string {
        if (c.result >= 0 && unitFor(lesson, c.result) != "money") return resultText(lesson, c.result, c.answer);
        return "" + leaBase.roundTo(c.answer, 4);
    }

    /** Wait for a press of A alone, watching the buttons without taking them from the student's handlers. */
    function waitForA(): void {
        while (true) {
            while (input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B) || input.buttonIsPressed(Button.AB)) basic.pause(POLL_MS);
            while (!input.buttonIsPressed(Button.A) && !input.buttonIsPressed(Button.B) && !input.buttonIsPressed(Button.AB)) basic.pause(POLL_MS);
            let onlyA = true;
            while (input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B) || input.buttonIsPressed(Button.AB)) {
                if (input.buttonIsPressed(Button.B) || input.buttonIsPressed(Button.AB)) onlyA = false;
                basic.pause(POLL_MS);
            }
            if (onlyA) return;
        }
    }

    /** Check your results one at a time, and press A to go on. If a result is off, the screen shows a clue. Then choose how sure you are. */
    //% blockId=lea_check_answers block="check my answers"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Check" weight=100
    export function checkMyAnswers(): void {
        const lesson = working();
        if (!lesson) return;
        stopLiveScreen();
        if (lesson.kind == LessonKind.Log && !lesson.canProject) {
            show(["Log 2 minutes first", "", "A: live readings"], "LOG 2 MIN");
            return;
        }
        lesson.status = LessonStatus.AskingHowSure;
        lesson.checks = gradeLesson(lesson);
        lesson.timesChecked += 1;
        for (const c of lesson.checks) showGraded(lesson, c);
        const pressed = askHowSure();
        for (const c of lesson.checks) answerConfidence(c, pressed);
        lesson.status = LessonStatus.Checked;
    }

    /** Check whether every result was right the last time "check my answers" ran. */
    //% blockId=lea_answers_right block="answers are right"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Check" weight=99
    export function answersAreRight(): boolean {
        const lesson = currentLesson();
        if (!lesson || lesson.checks.length == 0) return false;
        for (const c of lesson.checks) if (c.status != CheckStatus.Right) return false;
        return true;
    }

    /** Ask how sure the student is by watching the buttons, without taking them from the student's handlers. */
    function askHowSure(): MeterButton {
        if (onOled()) show(["How sure?", "A    I'm sure", "B    I think so", "A+B  I'm guessing"], "");
        else basic.showString("SURE?");
        while (input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B) || input.buttonIsPressed(Button.AB)) basic.pause(POLL_MS);
        let sawA = false;
        let sawB = false;
        let sawBoth = false;
        while (!(sawA || sawB || sawBoth)) {
            basic.pause(POLL_MS);
            sawBoth = input.buttonIsPressed(Button.AB);
            sawA = input.buttonIsPressed(Button.A);
            sawB = input.buttonIsPressed(Button.B);
        }
        while (input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B) || input.buttonIsPressed(Button.AB)) {
            basic.pause(POLL_MS);
            if (input.buttonIsPressed(Button.AB)) sawBoth = true;
            if (input.buttonIsPressed(Button.A)) sawA = true;
            if (input.buttonIsPressed(Button.B)) sawB = true;
        }
        const pressed = sawBoth || (sawA && sawB) ? MeterButton.AB : sawA ? MeterButton.A : MeterButton.B;
        if (!onOled()) basic.showString(pressed == MeterButton.A ? "S" : pressed == MeterButton.B ? "T" : "G");
        basic.pause(RESULT_HOLD_MS);
        return pressed;
    }
}
