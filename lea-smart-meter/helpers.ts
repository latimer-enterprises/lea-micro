/** helpers.ts adds the classroom helpers: typing a number on a digit wheel, asking how sure a student is, and button blocks that stay quiet while a helper waits. */
// While a helper waits, a press reaches only that helper, so pressing A for
// "sure" never runs the student's own A handler or starts a second check.
namespace leaPowerMeter {
    /** The buttons a student presses: A, B, or both together. */
    export enum MeterButton {
        //% block="A"
        A,
        //% block="B"
        B,
        //% block="A+B"
        AB,
    }
    /** How sure a student says they are: A sure, B think so, A+B guessing. */
    export enum Confidence { Sure, Think, Guess }
    /** Whether a typed number is still being typed. */
    export enum NumberStatus { Typing, Entered }

    /** One number a student types with the buttons, such as 10 for a charger. */
    export class TypedNumber {
        /** What the screen asks for, such as "Watts?". */
        prompt: string;
        /** The number once entered, and 0 while typing. */
        value: number;
        /** Typing until A+B finishes it. */
        status: NumberStatus;

        /** Start typing a number for a prompt. */
        constructor(prompt: string) {
            this.prompt = prompt;
            this.value = 0;
            this.status = NumberStatus.Typing;
        }
    }

    /** The wheel's stops: the digits 0 to 9, then the decimal point. */
    const WHEEL = "0123456789.";
    /** How often a waiting helper looks for a press, in milliseconds. */
    const WAIT_STEP_MS = 20;

    let listening = false;
    let waiting = false;
    let pending = -1;
    let handlers: (() => void)[] = [];
    let lastTyped: TypedNumber = null;

    /** Forget the student's handlers and the last number, as a new program does. */
    //% blockHidden=true
    export function resetHelpers(): void {
        handlers = [null, null, null];
        waiting = false;
        pending = -1;
        lastTyped = null;
    }

    /** Hand a press to the waiting helper, or else to the student's handler. */
    function dispatch(button: MeterButton): void {
        if (waiting) {
            pending = button;
            return;
        }
        const handler = handlers[button];
        if (handler) handler();
    }

    /** Listen to the three button events once, so every press goes through dispatch. */
    function listen(): void {
        if (!handlers.length) handlers = [null, null, null];
        if (listening) return;
        listening = true;
        input.onButtonPressed(Button.A, () => dispatch(MeterButton.A));
        input.onButtonPressed(Button.B, () => dispatch(MeterButton.B));
        input.onButtonPressed(Button.AB, () => dispatch(MeterButton.AB));
    }

    /** Wait for the next press and return its button; other code hears nothing meanwhile. */
    //% blockHidden=true
    export function waitForPress(): MeterButton {
        listen();
        waiting = true;
        pending = -1;
        while (pending < 0) basic.pause(WAIT_STEP_MS);
        const pressed: MeterButton = pending;
        waiting = false;
        pending = -1;
        return pressed;
    }

    /** Run the code inside this block when you press a button. The code doesn't run while another block waits for a press. */
    //% blockId=lea_power_on_button blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="on button $button pressed"
    //% group="Classroom" weight=60
    export function onButton(button: MeterButton, handler: () => void): void {
        listen();
        handlers[button] = handler;
    }

    /** Type a number with the buttons. Press A to change the digit, B to keep the digit and A+B to finish. */
    //% blockId=lea_power_enter_number blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="enter a number $prompt"
    //% group="Classroom" weight=90
    export function enterNumber(prompt: string): number {
        const typed = new TypedNumber(prompt);
        lastTyped = typed;
        let digits = "";
        let stop = 0;
        while (true) {
            drawWheel(prompt, digits, WHEEL.charAt(stop));
            const pressed = waitForPress();
            if (pressed == MeterButton.A) {
                stop = (stop + 1) % WHEEL.length;
                if (stop == WHEEL.length - 1 && digits.indexOf(".") >= 0) stop = 0;
            } else {
                digits += WHEEL.charAt(stop);
                stop = 0;
                if (pressed == MeterButton.AB) break;
            }
        }
        confirmNumber(typed, digits == "." ? 0 : parseFloat(digits));
        if (!onOled()) basic.showString(digits);
        return typed.value;
    }

    /** Draw the digits so far and the wheel's current stop. */
    function drawWheel(prompt: string, digits: string, stop: string): void {
        if (onOled()) show([prompt, digits + "[" + stop + "]", "", "A turn  B keep", "A+B done"], "");
        else basic.showString(stop);
    }

    /** Finish a typed number; a number already entered keeps its value. */
    //% blockHidden=true
    export function confirmNumber(typed: TypedNumber, value: number): void {
        if (!typed || typed.status != NumberStatus.Typing) return;
        typed.value = value;
        typed.status = NumberStatus.Entered;
    }

    /** The number typed last, or null before any. */
    //% blockHidden=true
    export function lastNumber(): TypedNumber {
        return lastTyped;
    }

    /** The confidence a button gives: A sure, B think so, A+B guessing. */
    //% blockHidden=true
    export function confidenceFor(button: MeterButton): Confidence {
        if (button == MeterButton.A) return Confidence.Sure;
        if (button == MeterButton.B) return Confidence.Think;
        return Confidence.Guess;
    }

    /** The letter the matrix shows for a confidence, so no icon repeats a check result. */
    function confidenceLetter(level: Confidence): string {
        return level == Confidence.Sure ? "S" : level == Confidence.Think ? "T" : "G";
    }

    let lastConfidenceButton = MeterButton.A;

    /** The button pressed for the last confidence answer. */
    //% blockHidden=true
    export function lastConfidencePress(): MeterButton {
        return lastConfidenceButton;
    }

    /** Ask how sure the student is. Press A for sure, B for think so or A+B for guessing. */
    //% blockId=lea_power_ask_confidence blockHidden=true
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="ask confidence"
    //% group="Classroom" weight=80
    export function askConfidence(): Confidence {
        if (onOled()) show(["How sure?", "A    I'm sure", "B    I think so", "A+B  I'm guessing"], "");
        else basic.showString("SURE?");
        lastConfidenceButton = waitForPress();
        const level = confidenceFor(lastConfidenceButton);
        if (!onOled()) basic.showString(confidenceLetter(level));
        return level;
    }
}
