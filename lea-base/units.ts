/** Units turn a raw number into something a reader recognises, and rounding keeps a printed reading to the digits a screen has room for. */
namespace leaBase {
    /** The amounts a program prints: power, energy and temperature. */
    export enum LeaUnit {
        //% block="W"
        Watt,
        //% block="kW"
        Kilowatt,
        //% block="Wh"
        WattHour,
        //% block="kWh"
        KilowattHour,
        //% block="°C"
        Celsius,
        //% block="°F"
        Fahrenheit,
    }

    /** The suffix a unit prints, such as W or kWh. */
    export function unitSuffix(unit: LeaUnit): string {
        switch (unit) {
            case LeaUnit.Watt: return "W";
            case LeaUnit.Kilowatt: return "kW";
            case LeaUnit.WattHour: return "Wh";
            case LeaUnit.KilowattHour: return "kWh";
            case LeaUnit.Celsius: return "°C";
            default: return "°F";
        }
    }

    /** One kilowatt holds a thousand watts, so a watt value divides by a thousand. */
    export function asKilowatts(watts: number): number {
        return watts / 1000;
    }

    /** One kilowatt-hour holds a thousand watt-hours, so the same thousand applies. */
    export function asKilowattHours(wattHours: number): number {
        return wattHours / 1000;
    }

    /** Round to a number of decimal places, because a screen prints only so many. */
    // A tie moves away from zero on both the board and the simulator, and a
    // tiny epsilon absorbs the floating-point error in values such as 2.345.
    export function roundTo(value: number, places: number): number {
        const shift = Math.pow(10, Math.max(0, Math.min(6, Math.round(places))));
        const scaled = value * shift;
        const rounded = Math.round(Math.abs(scaled) + 0.000000001);
        return (scaled < 0 ? -rounded : rounded) / shift;
    }

    /** A reading with its unit, such as 24.5 W, ready for a panel label. */
    export function formatReading(value: number, unit: LeaUnit): string {
        return "" + roundTo(value, 2) + " " + unitSuffix(unit);
    }

    /** The currencies a class may price energy in, each shown with its symbol. */
    export enum LeaCurrency {
        //% block="USD $"
        Usd,
        //% block="EUR €"
        Eur,
        //% block="GBP £"
        Gbp,
        //% block="ZAR R"
        Zar,
        //% block="NGN ₦"
        Ngn,
        //% block="KES KSh"
        Kes,
        //% block="INR ₹"
        Inr,
        //% block="JPY ¥"
        Jpy,
        //% block="CNY ¥"
        Cny,
        //% block="BRL R$"
        Brl,
        //% block="AUD A$"
        Aud,
        //% block="CAD C$"
        Cad,
    }

    /** The sign a currency writes before an amount, such as $ or €. */
    export function currencySymbol(currency: LeaCurrency): string {
        switch (currency) {
            case LeaCurrency.Eur: return "€";
            case LeaCurrency.Gbp: return "£";
            case LeaCurrency.Zar: return "R";
            case LeaCurrency.Ngn: return "₦";
            case LeaCurrency.Kes: return "KSh";
            case LeaCurrency.Inr: return "₹";
            case LeaCurrency.Jpy: return "¥";
            case LeaCurrency.Cny: return "¥";
            case LeaCurrency.Brl: return "R$";
            case LeaCurrency.Aud: return "A$";
            case LeaCurrency.Cad: return "C$";
            default: return "$";
        }
    }

    /** Print an amount with its currency, keeping four decimals for a tiny amount. */
    export function formatMoney(amount: number, currency: LeaCurrency): string {
        const value = Math.max(0, amount);
        const places = value >= 1 ? 2 : value >= 0.01 ? 3 : 4;
        return currencySymbol(currency) + " " + fixedPoint(value, places);
    }

    /** Write a number with an exact number of decimal places. */
    function fixedPoint(value: number, places: number): string {
        const shift = Math.pow(10, places);
        const scaled = Math.round(value * shift);
        const whole = Math.floor(scaled / shift);
        let fraction = "" + (scaled % shift);
        while (fraction.length < places) fraction = "0" + fraction;
        return whole + "." + fraction;
    }
}
