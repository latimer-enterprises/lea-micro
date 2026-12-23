/** One stopwatch counts up and one timer counts down, and every block works on them, so a student never names a clock variable. */
namespace leaBase {
    /** A stopwatch counts up while it runs and holds its total when it stops. */
    export class LeaStopwatch {
        private startedAt: number;
        private accumulatedMs: number;
        private running: boolean;

        /** A new stopwatch waits at zero. */
        constructor() {
            this.startedAt = 0;
            this.accumulatedMs = 0;
            this.running = false;
        }

        /** Start counting; a second start while running changes nothing. */
        start(): void {
            if (this.running) return;
            this.startedAt = input.runningTime();
            this.running = true;
        }

        /** Stop counting and add the run to the total. */
        stop(): void {
            if (!this.running) return;
            this.accumulatedMs += input.runningTime() - this.startedAt;
            this.running = false;
        }

        /** Return the stopwatch to zero and leave it stopped. */
        reset(): void {
            this.accumulatedMs = 0;
            this.startedAt = input.runningTime();
            this.running = false;
        }

        /** The total in milliseconds, counting or held. */
        elapsedMs(): number {
            if (!this.running) return this.accumulatedMs;
            return this.accumulatedMs + (input.runningTime() - this.startedAt);
        }

        /** Whether the stopwatch counts right now. */
        isRunning(): boolean {
            return this.running;
        }
    }

    /** A timer counts down from the seconds a student sets and fires once. */
    export class LeaTimer {
        private endsAt: number;
        private running: boolean;

        /** A new timer waits until a duration arrives. */
        constructor() {
            this.endsAt = 0;
            this.running = false;
        }

        /** Count down from a number of seconds, replacing any earlier countdown. */
        start(seconds: number): void {
            const durationMs = Math.max(1000, Math.round(seconds * 1000));
            this.endsAt = input.runningTime() + durationMs;
            this.running = true;
        }

        /** Stop counting down without firing. */
        cancel(): void {
            this.running = false;
        }

        /** Report true once, on the first check after the countdown reaches zero. */
        expired(): boolean {
            if (!this.running) return false;
            if (input.runningTime() < this.endsAt) return false;
            this.running = false;
            return true;
        }

        /** Whether the countdown is still running. */
        isRunning(): boolean {
            return this.running;
        }

        /** The whole seconds left, or zero when the timer stopped. */
        secondsLeft(): number {
            if (!this.running) return 0;
            const left = this.endsAt - input.runningTime();
            return Math.max(0, Math.ceil(left / 1000));
        }
    }

    /** The stopwatch that every stopwatch block reads and changes. */
    export const stopwatch = new LeaStopwatch();

    /** The timer that every timer block reads and changes. */
    export const timer = new LeaTimer();
}
