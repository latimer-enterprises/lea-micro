/** The Basics blocks run a whole smart meter from three numbers: bulbs, watts and a tariff. */
// The setup block picks where the readings appear, the LED matrix or a 128x64
// OLED, and whether the energy prints in watt-hours or kilowatt-hours.
// eslint-disable-next-line no-unused-vars -- a MakeCode namespace is called from other files
namespace leaSmartMeter {
    /** The tariff the setup block uses when it reads zero. */
    const basicsDefaultTariff = 0.15;
    /** The panel the Basics blocks draw on, which stays empty for a matrix setup. */
    let basicsPanel: leaDisplay.LeaPanel;
    /** The meter the Basics blocks measure with. */
    let basicsMeter: LeaMeter;
    /** Whether a title or message sits above the panel pages. */
    let basicsMessageShowing = false;
    /** The pages a panel shows: energy, cost, both readings, temperature, then a title. */
    const energyPage = 0;
    const costPage = 1;
    const readingsPage = 2;
    const temperaturePage = 3;
    const messagePage = 4;
    /** The plot indices in the order the panel adds them. */
    const energyPlot = 0;
    const costPlot = 1;
    const readingsPlot = 2;
    const temperaturePlot = 3;

    /** Enter the number of bulbs, the watts of each bulb and the price per kilowatt-hour (kWh). Then choose a display and a unit for the energy. */
    //% blockId=lea_meter_set_up
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="set up meter: $unitCount bulbs of $unitPowerW W at $tariffPerKwh/kWh on $surface $energyUnit"
    //% inlineInputMode=inline
    //% unitCount.min=1 unitCount.max=1000 unitCount.defl=1
    //% unitPowerW.min=10 unitPowerW.max=60 unitPowerW.defl=10
    //% tariffPerKwh.min=0.01 tariffPerKwh.max=10 tariffPerKwh.defl=0.15
    //% group="Basics"
    //% weight=100
    export function setUpMeter(unitCount: number, unitPowerW: number,
        tariffPerKwh: number, surface: LeaMeterSurface,
        energyUnit: LeaMeterEnergyUnit): void {
        startBasics(unitCount, unitPowerW, tariffPerKwh);
        basicsMeter.surface = surface;
        basicsMeter.energyUnit = energyUnit;
        if (surface === LeaMeterSurface.Oled) openBasicsPanel();
    }

    /** Build the meter both surfaces share, and empty the matrix chart. */
    function startBasics(unitCount: number, unitPowerW: number,
        tariffPerKwh: number): void {
        const device = new LeaDevice("lights", LeaDeviceMode.Fraction, 255,
            unitPowerW, unitCount);
        basicsMeter = new LeaMeter(device,
            tariffPerKwh > 0 ? tariffPerKwh : basicsDefaultTariff,
            leaBase.LeaCurrency.Usd);
        basicsMeter.surface = LeaMeterSurface.LedMatrix;
        basicsMeter.energyUnit = LeaMeterEnergyUnit.WattHour;
        basicsPanel = undefined;
        basicsMessageShowing = false;
        resetChart();
    }

    /** Open the panel, place the readings, and leave the lower rows for a plot. */
    function openBasicsPanel(): void {
        basicsPanel = leaDisplay.openOledPanel();
        leaDisplay.setLayout(basicsPanel, leaDisplay.LeaLayout.Rows);
        leaDisplay.setPages(basicsPanel, 5);
        leaDisplay.addWidget(basicsPanel, energyPage, 0, "Energy",
            leaDisplay.LeaTextSize.Medium);
        leaDisplay.addWidget(basicsPanel, costPage, 0, "Cost",
            leaDisplay.LeaTextSize.Medium);
        leaDisplay.addWidget(basicsPanel, readingsPage, 0, "Energy",
            leaDisplay.LeaTextSize.Medium);
        leaDisplay.addWidget(basicsPanel, readingsPage, 2, "Cost",
            leaDisplay.LeaTextSize.Medium);
        leaDisplay.addWidget(basicsPanel, temperaturePage, 0, "Temperature",
            leaDisplay.LeaTextSize.Medium);
        leaDisplay.addSeries(basicsPanel, energyPage, energyLabel(),
            leaDisplay.LeaSeriesKind.Line, 40, energyUnit());
        leaDisplay.addSeries(basicsPanel, costPage, "Cost",
            leaDisplay.LeaSeriesKind.Line, 40, leaBase.LeaUnit.Watt);
        leaDisplay.addSeries(basicsPanel, readingsPage, energyLabel(),
            leaDisplay.LeaSeriesKind.Line, 40, energyUnit());
        leaDisplay.addSeries(basicsPanel, temperaturePage, temperatureLabel(),
            leaDisplay.LeaSeriesKind.Line, 40, temperatureUnit());
        leaDisplay.showPage(basicsPanel, energyPage);
        refreshBasicsPanel();
        showText("Smart Meter");
    }

    /** Scroll a message across the LED matrix, or show the message on the OLED. */
    //% blockId=lea_meter_show_text
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="show text $text"
    //% text.defl="Smart Meter"
    //% group="Basics"
    //% weight=97
    export function showText(text: string): void {
        const message = text ? text : "Smart Meter";
        if (basicsPanel) {
            basicsMessageShowing = true;
            leaDisplay.showPage(basicsPanel, messagePage);
            leaDisplay.writeText(basicsPanel, 1, message);
        } else {
            scrollReading(message);
        }
    }

    /** Choose the currency for the cost, such as $ for US dollars or R for South African rand. */
    //% blockId=lea_meter_set_currency_basics
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="price cost in $currency"
    //% group="Basics"
    //% weight=98
    export function setCurrency(currency: leaBase.LeaCurrency): void {
        if (!basicsMeter) return;
        basicsMeter.currency = currency;
        refreshBasicsPanel();
    }

    /** Measure the light and the temperature, then update the display. This block saves a data log row every 5 seconds at most. It needs a micro:bit V2. */
    //% blockId=lea_meter_measure_lights
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="measure lights"
    //% group="Basics"
    //% weight=96
    export function measureLights(): void {
        if (!basicsMeter) startBasics(1, 10, basicsDefaultTariff);
        basicsMeter.measureFraction(input.lightLevel(), input.temperature());
        pushChart(basicsMeter.barFraction);
        logMeasurement(basicsMeter);
        plotBasicsPanel();
        refreshBasicsPanel();
    }

    /** Scroll the energy across the LED matrix, or open the energy page on the OLED. */
    //% blockId=lea_meter_show_energy_basics
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="show energy"
    //% group="Basics"
    //% weight=95
    export function showEnergy(): void {
        if (!basicsMeter) return;
        basicsMeter.view = LeaDisplayView.Energy;
        if (basicsPanel) {
            showPanelPage(energyPage);
        } else {
            scrollReading(leaBase.formatReading(energyReading(), energyUnit()));
        }
    }

    /** Scroll the energy and the cost across the LED matrix, or open the page that shows both on the OLED. */
    //% blockId=lea_meter_show_energy_and_cost
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="show energy and cost"
    //% group="Basics"
    //% weight=94
    export function showEnergyAndCost(): void {
        if (!basicsMeter) return;
        basicsMeter.view = LeaDisplayView.Energy;
        if (basicsPanel) {
            showPanelPage(readingsPage);
        } else {
            scrollReading(leaBase.formatReading(energyReading(), energyUnit())
                + ", " + basicsMeter.costText);
        }
    }

    /** Scroll the cost across the LED matrix, or open the cost page on the OLED. */
    //% blockId=lea_meter_show_cost_basics
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="show cost"
    //% group="Basics"
    //% weight=93
    export function showCost(): void {
        if (!basicsMeter) return;
        basicsMeter.view = LeaDisplayView.Cost;
        if (basicsPanel) {
            showPanelPage(costPage);
        } else {
            scrollReading(basicsMeter.costText);
        }
    }

    /** Turn the panel to one of its pages, clearing any title above the readings. */
    function showPanelPage(page: number): void {
        if (!basicsPanel) return;
        if (basicsMessageShowing) {
            leaDisplay.writeText(basicsPanel, 1, "");
            basicsMessageShowing = false;
        }
        leaDisplay.showPage(basicsPanel, page);
        leaDisplay.refresh(basicsPanel);
    }

    /** Scroll the temperature across the LED matrix, or open the temperature page on the OLED. Choose C for Celsius or F for Fahrenheit. */
    //% blockId=lea_meter_show_temperature_page
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="show temperature in $unit"
    //% group="Basics"
    //% weight=92
    export function showTemperature(unit: LeaTemperatureUnit): void {
        if (!basicsMeter) return;
        basicsMeter.temperatureUnit = unit;
        basicsMeter.view = LeaDisplayView.Temperature;
        if (basicsPanel) {
            showPanelPage(temperaturePage);
        } else {
            scrollReading(leaBase.formatReading(temperatureReading(),
                temperatureUnit()));
        }
    }

    /** Clear the chart on the LED matrix so that new readings fill it, or open the energy page on the OLED. */
    //% blockId=lea_meter_show_graph_basics
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="show power bar"
    //% group="Basics"
    //% weight=91
    export function showGraph(): void {
        if (!basicsMeter) return;
        basicsMeter.view = LeaDisplayView.Graph;
        if (basicsPanel) {
            showPanelPage(energyPage);
        } else {
            resetChart();
        }
    }

    /** Set the energy and the cost back to zero, and clear the charts. */
    //% blockId=lea_meter_reset_basics
    //% help=github:lea-smart-meter/docs/reference/lea-smart-meter
    //% block="reset meter"
    //% group="Basics"
    //% weight=90
    export function resetBasicMeter(): void {
        if (!basicsMeter) return;
        resetMeter(basicsMeter);
        resetChart();
        clearBasicsPlots();
        refreshBasicsPanel();
    }

    /** The energy in the unit the setup block chose. */
    function energyReading(): number {
        return basicsMeter.energyReading;
    }

    /** The base unit that matches the chosen energy unit. */
    function energyUnit(): leaBase.LeaUnit {
        return basicsMeter.energyUnit === LeaMeterEnergyUnit.KilowattHour
            ? leaBase.LeaUnit.KilowattHour : leaBase.LeaUnit.WattHour;
    }

    /** The short label above the energy plot, such as Wh or kWh. */
    function energyLabel(): string {
        return basicsMeter.energyUnit === LeaMeterEnergyUnit.KilowattHour
            ? "kWh" : "Wh";
    }

    /** The temperature on the scale the program chose. */
    function temperatureReading(): number {
        return basicsMeter.temperatureUnit === LeaTemperatureUnit.Fahrenheit
            ? basicsMeter.temperatureF : basicsMeter.temperatureC;
    }

    /** The base unit that matches the chosen temperature scale. */
    function temperatureUnit(): leaBase.LeaUnit {
        return basicsMeter.temperatureUnit === LeaTemperatureUnit.Fahrenheit
            ? leaBase.LeaUnit.Fahrenheit : leaBase.LeaUnit.Celsius;
    }

    /** The short label above the temperature plot, such as C or F. */
    function temperatureLabel(): string {
        return basicsMeter.temperatureUnit === LeaTemperatureUnit.Fahrenheit
            ? "F" : "C";
    }

    /** Write the meter's amounts into the widgets and plots a panel shows. */
    function refreshBasicsPanel(): void {
        if (!basicsPanel || !basicsMeter) return;
        leaDisplay.setValueOnPage(basicsPanel, energyPage, 0, energyReading());
        leaDisplay.setUnitOnPage(basicsPanel, energyPage, 0, energyUnit());
        leaDisplay.setLabelOnPage(basicsPanel, costPage, 0,
            "Cost " + basicsMeter.costText);
        leaDisplay.setValueOnPage(basicsPanel, readingsPage, 0, energyReading());
        leaDisplay.setUnitOnPage(basicsPanel, readingsPage, 0, energyUnit());
        leaDisplay.setLabelOnPage(basicsPanel, readingsPage, 2,
            "Cost " + basicsMeter.costText);
        leaDisplay.setLabelOnPage(basicsPanel, temperaturePage, 0,
            "Temp " + leaBase.roundTo(temperatureReading(), 0) + " "
            + temperatureLabel());
        leaDisplay.setSeriesLabel(basicsPanel, temperaturePlot,
            temperatureLabel());
        leaDisplay.refresh(basicsPanel);
    }

    /** Add one point to every panel plot after a new measurement. */
    function plotBasicsPanel(): void {
        if (!basicsPanel || !basicsMeter) return;
        leaDisplay.plotPoint(basicsPanel, energyPlot, energyReading());
        leaDisplay.plotPoint(basicsPanel, costPlot, basicsMeter.cost);
        leaDisplay.plotPoint(basicsPanel, readingsPlot, energyReading());
        leaDisplay.plotPoint(basicsPanel, temperaturePlot, temperatureReading());
    }

    /** Empty the four plots so a reset does not leave the old curves behind. */
    function clearBasicsPlots(): void {
        if (!basicsPanel) return;
        const plots = [energyPlot, costPlot, readingsPlot, temperaturePlot];
        for (let i = 0; i < plots.length; i++) {
            const plot = basicsPanel.seriesAt(plots[i]);
            if (plot) plot.clear();
        }
    }
}
