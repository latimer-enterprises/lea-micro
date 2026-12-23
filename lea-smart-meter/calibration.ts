/** calibration.ts adds the Lesson 1 Calibration blocks: a start block, a test for which screen shows, and blocks that move through three phone-charging questions on the OLED. */
// The Calibration program ships complete. Its button handlers check which
// screen shows: on the start screen A starts the questions and A+B checks the
// sensors; a question shows its text, then A shows its choices; A moves
// forward, B moves back, and A+B locks in. On the results, A shows the answers.
namespace leaPowerMeter {
    /** Where Calibration is: the start screen, a question, how sure, or the results. */
    export enum CalibrationScreen {
        //% block="start screen"
        Start,
        //% block="a question"
        Asking,
        //% block="how sure"
        Confidence,
        //% block="results"
        Results,
    }

    /** The units the sensor check shows the temperature in. */
    export enum TemperatureUnit {
        //% block="°F"
        Fahrenheit,
        //% block="°C"
        Celsius,
    }

    /** How many choices each question offers. */
    const CHOICES = 3;
    /** How many questions Calibration asks. */
    const QUESTIONS = 3;
    /** How many OLED lines a question's text may use. */
    const QUESTION_LINES = 4;
    /** The lock-in hint under every choice. */
    const LOCK_HINT = "A+B  lock in";

    /** One Calibration run: the screen, the question and choice, the answers and the suggested path. */
    export class CalibrationRun {
        /** The screen Calibration shows now. */
        screen: CalibrationScreen;
        /** The question being asked, from 1 to 3, or 0 on the start screen. */
        question: number;
        /** The choice A and B have moved to, from 0 to 2. */
        choice: number;
        /** False while a question shows its text, true once A shows its choices. */
        choicesShown: boolean;
        /** False while the results show the path, true once A shows the right answers. */
        rightAnswersShown: boolean;
        /** Each locked-in answer, in Field Log words. */
        answers: string[];
        /** Whether each answer matched its key. */
        rightAnswers: boolean[];
        /** Whether the student was sure of each answer. */
        sureAnswers: boolean[];
        /** Each confidence: SURE, THINK SO or GUESSING. */
        confidences: string[];
        /** The suggested code path, once the results show. */
        suggested: string;
        /** True when the suggested path's answer was right but not sure. */
        checkIn: boolean;
        /** The last sensor check's temperature, in degrees Celsius. */
        lastTemperature: number;
        /** The last sensor check's light level, from 0 to 255. */
        lastLight: number;
        /** The unit the last sensor check showed the temperature in. */
        temperatureUnit: TemperatureUnit;

        /** Start on the start screen with no answers. */
        constructor() {
            this.screen = CalibrationScreen.Start;
            this.question = 0;
            this.choice = 0;
            this.choicesShown = false;
            this.rightAnswersShown = false;
            this.answers = [];
            this.rightAnswers = [];
            this.sureAnswers = [];
            this.confidences = [];
            this.suggested = "";
            this.checkIn = false;
            this.lastTemperature = 0;
            this.lastLight = 0;
            this.temperatureUnit = TemperatureUnit.Fahrenheit;
        }
    }

    let run: CalibrationRun = null;

    /** The Calibration run, or null before the start block. */
    //% blockHidden=true
    export function calibration(): CalibrationRun {
        return run;
    }

    /** Start Calibration on its start screen, once the OLED answers. Then the program's button blocks start the three questions, move between choices and lock in answers. */
    //% blockId=lea_cal_start block="start calibration"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Calibration" weight=100
    export function startCalibration(): void {
        requireScreen();
        run = new CalibrationRun();
        showStart();
    }

    /** Show a question's choices, move to the next choice, or answer "I'm sure" after locking in. On the results, switch between the path and the right answers. */
    //% blockId=lea_cal_next block="next choice"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Calibration" weight=90
    export function nextChoice(): void {
        if (!run) return;
        if (run.screen == CalibrationScreen.Start) {
            run.question = 1;
            askQuestion();
        } else if (run.screen == CalibrationScreen.Asking) {
            if (run.choicesShown) run.choice = (run.choice + 1) % CHOICES;
            run.choicesShown = true;
            showChoice();
        } else if (run.screen == CalibrationScreen.Confidence) answerConfidenceLevel("SURE");
        else if (run.screen == CalibrationScreen.Results) {
            run.rightAnswersShown = !run.rightAnswersShown;
            showResultsPage();
        }
    }

    /** Move back a choice, back from the first choice to the question, or answer "I think so" after locking in. */
    //% blockId=lea_cal_previous block="previous choice"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Calibration" weight=85
    export function previousChoice(): void {
        if (!run) return;
        if (run.screen == CalibrationScreen.Asking) {
            if (!run.choicesShown) return;
            if (run.choice == 0) {
                run.choicesShown = false;
                showQuestion();
                return;
            }
            run.choice -= 1;
            showChoice();
        } else if (run.screen == CalibrationScreen.Confidence) answerConfidenceLevel("THINK SO");
    }

    /** Lock in the choice on screen, or answer "I'm guessing" after locking in. */
    //% blockId=lea_cal_lock block="lock in answer"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Calibration" weight=80
    export function lockInAnswer(): void {
        if (!run) return;
        if (run.screen == CalibrationScreen.Start) sensorCheck(TemperatureUnit.Fahrenheit);
        else if (run.screen == CalibrationScreen.Asking && run.choicesShown) lockIn();
        else if (run.screen == CalibrationScreen.Confidence) answerConfidenceLevel("GUESSING");
    }

    /** True when Calibration shows that screen, such as the start screen. */
    //% blockId=lea_cal_shows block="calibration shows $screen"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Calibration" weight=95
    export function calibrationShows(screen: CalibrationScreen): boolean {
        return run != null && run.screen == screen;
    }

    /** Leave the start screen and ask the first question. */
    //% blockId=lea_cal_questions block="start questions"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Calibration" weight=94
    export function startQuestions(): void {
        if (!run || run.screen != CalibrationScreen.Start) return;
        run.question = 1;
        askQuestion();
    }

    /** Show the start screen the instructor checks on every micro:bit. */
    function showStart(): void {
        show(["Calibration", "A    start questions", "A+B  sensor check"], "");
    }

    /** On the start screen, show the temperature in °F or °C, degrees Fahrenheit or Celsius, and the light level from 0 to 255. */
    //% blockId=lea_cal_sensors block="show sensor check in $unit"
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% group="Calibration" weight=93
    export function showSensorCheck(unit: TemperatureUnit): void {
        if (run && run.screen == CalibrationScreen.Start) sensorCheck(unit);
    }

    /** The temperature the last sensor check read, in its unit and rounded to a whole degree. */
    //% blockHidden=true
    export function shownTemperature(): number {
        if (!run) return 0;
        if (run.temperatureUnit == TemperatureUnit.Celsius) return Math.round(run.lastTemperature);
        return Math.round(run.lastTemperature * 9 / 5 + 32);
    }

    /** Read the temperature and the light level, and show both, spaced apart, with the start screen's buttons. */
    function sensorCheck(unit: TemperatureUnit): void {
        run.lastTemperature = input.temperature();
        run.lastLight = input.lightLevel();
        run.temperatureUnit = unit;
        const letter = unit == TemperatureUnit.Celsius ? "C" : "F";
        show(["Sensor check", "", "Temperature " + shownTemperature() + " °" + letter, "", "Light " + run.lastLight + " of 255", "",
            "A    start questions", "A+B  check again"], "");
    }

    /** The three choices for a question: the answer key and named mistakes, in a mixed order. */
    function choicesFor(q: number): string[] {
        if (q == 1) return ["20 W", "20 Wh", "12 Wh"];
        if (q == 2) return ["7300 kWh", "7.3 kWh $110", "7.3 kWh $1.10"];
        return ["2 h", "1.6 h", "7 h"];
    }

    /** Which choice is the answer key for a question. */
    function keyFor(q: number): number {
        if (q == 1) return 1;
        if (q == 2) return 2;
        return 0;
    }

    /** The words of a question, which wrap onto the OLED's lines. */
    function questionText(q: number): string {
        if (q == 1) return "A 10 W charger runs for 2 hours. How much energy does it use?";
        if (q == 2) return "20 Wh a night for 365 nights at 15.05 cents per kWh. Energy and cost?";
        return "A phone draws 10 W and a laptop 45 W. When is the laptop 70 Wh ahead?";
    }

    /** Ask a question: its text first, then its choices from the first. */
    function askQuestion(): void {
        run.screen = CalibrationScreen.Asking;
        run.choice = 0;
        run.choicesShown = false;
        showQuestion();
    }

    /** Show the question's text on a screen of its own, with how to see the choices. */
    function showQuestion(): void {
        const lines = ["Question " + run.question + " of " + QUESTIONS, ""];
        const text = wrapText(questionText(run.question));
        for (let i = 0; i < text.length && i < QUESTION_LINES; i++) lines.push(text[i]);
        lines.push("");
        lines.push("A    see choices");
        show(lines, "");
    }

    /** Show the choice A and B have moved to, its number, and what each button does; on the first choice B goes back to the question. */
    function showChoice(): void {
        show(["Q" + run.question + "  choice " + (run.choice + 1) + " of " + CHOICES, "> " + choicesFor(run.question)[run.choice],
            run.choice == 0 ? "A next  B question" : "A next  B back", LOCK_HINT], "");
    }

    /** Lock in the shown choice and ask how sure the student is. */
    function lockIn(): void {
        run.answers.push(choicesFor(run.question)[run.choice]);
        run.rightAnswers.push(run.choice == keyFor(run.question));
        run.screen = CalibrationScreen.Confidence;
        show(["How sure?", "A    I'm sure", "B    I think so", "A+B  I'm guessing"], "");
    }

    /** Record the confidence, then ask the next question or show the suggested path. */
    function answerConfidenceLevel(level: string): void {
        run.confidences.push(level);
        run.sureAnswers.push(level == "SURE");
        if (run.question < QUESTIONS) {
            run.question += 1;
            askQuestion();
        } else showCalibrationResults();
    }

    /** Suggest the highest path answered right and sure, or Counter, with a check-in when that answer was right but unsure. */
    function showCalibrationResults(): void {
        run.screen = CalibrationScreen.Results;
        let pathQuestion = 1;
        run.suggested = "COUNTER";
        if (run.rightAnswers[2] && run.sureAnswers[2]) {
            run.suggested = "MODELER";
            pathQuestion = 3;
        } else if (run.rightAnswers[1] && run.sureAnswers[1]) {
            run.suggested = "CONVERTER";
            pathQuestion = 2;
        }
        run.checkIn = run.rightAnswers[pathQuestion - 1] && !run.sureAnswers[pathQuestion - 1];
        run.rightAnswersShown = false;
        showResultsPage();
    }

    /** Show the suggested path, or every question's right answer, each with how to switch. */
    function showResultsPage(): void {
        if (run.rightAnswersShown) {
            const lines = ["Right answers", ""];
            for (let q = 1; q <= QUESTIONS; q++) lines.push("Q" + q + " " + choicesFor(q)[keyFor(q)]);
            lines.push("");
            lines.push("A    your path");
            show(lines, "");
            return;
        }
        const lines = ["Your path", run.suggested.charAt(0) + run.suggested.substr(1).toLowerCase()];
        if (run.checkIn) lines.push("Check in later");
        lines.push("A    right answers");
        show(lines, "");
    }
}
