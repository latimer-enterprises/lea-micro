/** The labels the meter prints: the short name of each view and the widget strings a panel shows for power, energy, cost and temperature. */
namespace leaSmartMeter {
    /** The short label of a view, which is empty for the bar graph. */
    export function viewLabelOf(view: LeaDisplayView): string {
        switch (view) {
            case LeaDisplayView.Energy: return "Wh";
            case LeaDisplayView.Cost: return "USD";
            case LeaDisplayView.Temperature: return "F";
            default: return "";
        }
    }

    /** The power as text with its unit, such as 24.5 W. */
    export function powerText(watts: number): string {
        return leaBase.roundTo(watts, 1) + " W";
    }

    /** The energy as text with its unit, such as 1.25 Wh. */
    export function energyText(wattHours: number): string {
        return leaBase.roundTo(wattHours, 2) + " Wh";
    }

    /** The cost written with its currency, such as $ 0.15. */
    export function moneyText(amount: number, currency: leaBase.LeaCurrency): string {
        return leaBase.formatMoney(amount, currency);
    }

    /** The temperature as text with its unit, such as 72.6 F. */
    export function temperatureText(fahrenheit: number): string {
        return leaBase.roundTo(fahrenheit, 1) + " F";
    }
}
