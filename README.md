# Latimer Energy Academy micro:bit extensions

This repository holds three MakeCode extensions and eight tutorials for the Latimer Energy Academy Energy Lab. The extensions run on micro:bit V2 and add blocks for timing, for showing readings on a display, for estimating energy and cost from light, and for measuring power. Each extension installs on its own or with the others, and [CHANGELOG.md](CHANGELOG.md) lists what this release includes.

## The extensions

- `lea-base` adds a stopwatch, a timer, shared units and the measured log.
- `lea-display` adds drivers, widgets, plots and pages for OLED panels.
- `lea-smart-meter` gives students two ways to work with power, energy and cost:
  - The light blocks estimate energy and cost from the micro:bit's own light sensor. Students enter how many bulbs they have, the watts of each and the price of electricity.
  - The LEA Power Meter blocks read volts, current and power from the INA238 sensor board, and they check student answers.

## Install an extension

Open [MakeCode for micro:bit](https://makecode.microbit.org), choose **Extensions**, and paste one of these GitHub references into the search box:

```
github:latimer-enterprises/lea-micro/lea-base#v0.3.0
github:latimer-enterprises/lea-micro/lea-display#v0.3.0
github:latimer-enterprises/lea-micro/lea-smart-meter#v0.3.0
```

MakeCode loads the other LEA extensions from the same release tag.

## Tutorials

Each tutorial opens a starter program and guides a student through one project step by step. The calibration tutorial explains a finished program, and the other seven build the program from its starter.

| Lesson | Tutorial | Link |
| --- | --- | --- |
| 1 | Take a tour of the calibration program | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/calibration) |
| 2 | Find the cost on the Counter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/counter-2) |
| 2 | Price your device on the Converter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/converter-2) |
| 2 | Find the start energy on the Modeler path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/modeler-2) |
| 3 | Log your device on the Counter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/counter-3) |
| 3 | Log your device on the Converter path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/converter-3) |
| 3 | Log your device on the Modeler path | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/modeler-3) |
| 5 | Pay back the savings plan | [Open](https://makecode.microbit.org/#tutorial:https://github.com/latimer-enterprises/lea-micro/tutorials/savings) |

## License

The code in this repository uses the [MIT License](LICENSE). The Latimer Energy Academy logo and name in each package's `icon.png` are not covered by the MIT License; see [NOTICE.md](NOTICE.md).
