# Changelog

## v0.5.0

This release adds a tutorial for the light blocks in **LEA Smart Meter**. The blocks and saved projects keep working.

### Tutorials

- The new tutorial, "Compare two bulbs with a light meter," shows students how to estimate a bulb's energy and cost from light.
- Students run an incandescent bulb and an LED bulb for ten minutes each, then compare the energy, cost and temperature readings.
- The `lea-micro` package now includes nine tutorials.
- The v0.4.1 install links still work, and the v0.5.0 links are in the READMEs.

## v0.4.1

This release updates the Lesson 3 setup price and setup screen wording in **LEA Smart Meter** and its three Lesson 3 tutorials. The blocks and saved projects keep working.

### Extensions

- The Lesson 3 setup block now starts at 0.1505 dollars per kWh.
- Each of the three setup screens shows `Price/kWh` so the price fits the 21-character OLED screen.

### Tutorials

- The three Lesson 3 tutorials now use 0.1505 dollars per kWh.
- The three Lesson 3 tutorials no longer have the "Your partner's logger" section.
- The v0.4.0 install links and test links still work, and the v0.4.1 links are in the READMEs.

## v0.4.0

This release adds `lea-micro`, one package that installs all three extensions and the eight tutorials. It also makes the instructions clearer. The blocks themselves stay the same.

### Extensions

- The new **lea-micro** package installs everything in one step.
- Each README gives an example program and explains how to run the test.
- The **LEA Display** and **LEA Smart Meter** READMEs name the boards that work with their blocks.
- **LEA Base**, **LEA Display** and **LEA Smart Meter** have clearer hover text on their blocks.
- **LEA Display** now has a description in MakeCode.
- **LEA Smart Meter** now says that it needs a micro:bit V2. The hover text on its three data log blocks says so too.
- The main test for each package prints a line when it passes.

### Tutorials

The eight tutorials keep their links and their code. Each tutorial now uses the v0.4.0 extensions, and its steps have clearer wording. Three tutorials have new titles:

- "Find the cost on the Counter path" is now "Calculate the cost on the Counter path."
- "Price your device on the Converter path" is now "Calculate your device's cost on the Converter path."
- "Find the start energy on the Modeler path" is now "Calculate the start energy on the Modeler path."

## v0.3.0

This first public release brings the Latimer Energy Academy extensions and eight tutorials to teachers and students. The three extensions run on micro:bit V2 and work alone or together.

### Extensions

- **LEA Base** gives students a stopwatch, a timer, shared units and a measured log for timing and recording experiments.
- **LEA Display** drives OLED panels with widgets, plots and pages so students can show live readings and graphs.
- **LEA Smart Meter** gives students two ways to work with power, energy and cost:
  - The light blocks use the micro:bit's own light sensor. Students enter how many bulbs they have, the watts of each and the price of electricity, and the blocks estimate the energy and cost.
  - The LEA Power Meter blocks read volts, current and power from the INA238 sensor board, and they check student answers in Latimer Energy Academy lessons.

### Tutorials

The eight tutorials guide students through Latimer Energy Academy projects:

- Take a tour of the calibration program
- Find the cost on the Counter path
- Price your device on the Converter path
- Find the start energy on the Modeler path
- Log your device on the Counter path
- Log your device on the Converter path
- Log your device on the Modeler path
- Pay back the savings plan

Each tutorial starts from a ready program or starter and introduces the blocks students need for that lesson. Together they move from the calibration tour to building a device, logging energy and planning a savings payback.
