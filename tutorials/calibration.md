# Take a tour of the calibration program

### @diffs true
### @explicitHints true

## A tour of calibration @showdialog

This tour explains each part of the calibration program before you run it. The program is already complete, so you won't change any blocks.

## Start calibration

When the micro:bit starts, ``||basic:on start||`` runs ``||leaPowerMeter:start calibration||``. That block shows the start screen and plays a power-up melody.

```blocks
input.onButtonPressed(Button.A, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.startQuestions()
        music.play(music.builtinPlayableSoundEffect(soundExpression.hello), music.PlaybackMode.InBackground)
    } else {
        leaPowerMeter.nextChoice()
        music.play(music.tonePlayable(523, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
    }
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.previousChoice()
    music.play(music.tonePlayable(262, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
})
input.onButtonPressed(Button.AB, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.showSensorCheck(leaPowerMeter.TemperatureUnit.Fahrenheit)
    } else {
        leaPowerMeter.lockInAnswer()
        music.play(music.builtinPlayableSoundEffect(soundExpression.happy), music.PlaybackMode.InBackground)
    }
})
// @highlight
leaPowerMeter.startCalibration()
music.play(music.builtInPlayableMelody(Melodies.PowerUp), music.PlaybackMode.InBackground)
```

## Button A

On the start screen, press **A** to run ``||leaPowerMeter:start questions||`` and play a hello sound. During the questions, press **A** to move to the ``||leaPowerMeter:next choice||``.

```blocks
// @highlight
input.onButtonPressed(Button.A, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.startQuestions()
        music.play(music.builtinPlayableSoundEffect(soundExpression.hello), music.PlaybackMode.InBackground)
    } else {
        leaPowerMeter.nextChoice()
        music.play(music.tonePlayable(523, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
    }
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.previousChoice()
    music.play(music.tonePlayable(262, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
})
input.onButtonPressed(Button.AB, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.showSensorCheck(leaPowerMeter.TemperatureUnit.Fahrenheit)
    } else {
        leaPowerMeter.lockInAnswer()
        music.play(music.builtinPlayableSoundEffect(soundExpression.happy), music.PlaybackMode.InBackground)
    }
})
leaPowerMeter.startCalibration()
music.play(music.builtInPlayableMelody(Melodies.PowerUp), music.PlaybackMode.InBackground)
```

## Button B

Press **B** to go back to the ``||leaPowerMeter:previous choice||`` and play a low beep.

```blocks
input.onButtonPressed(Button.A, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.startQuestions()
        music.play(music.builtinPlayableSoundEffect(soundExpression.hello), music.PlaybackMode.InBackground)
    } else {
        leaPowerMeter.nextChoice()
        music.play(music.tonePlayable(523, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
    }
})
// @highlight
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.previousChoice()
    music.play(music.tonePlayable(262, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
})
input.onButtonPressed(Button.AB, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.showSensorCheck(leaPowerMeter.TemperatureUnit.Fahrenheit)
    } else {
        leaPowerMeter.lockInAnswer()
        music.play(music.builtinPlayableSoundEffect(soundExpression.happy), music.PlaybackMode.InBackground)
    }
})
leaPowerMeter.startCalibration()
music.play(music.builtInPlayableMelody(Melodies.PowerUp), music.PlaybackMode.InBackground)
```

## Button A+B

On the start screen, press **A+B** to run ``||leaPowerMeter:show sensor check in °F||``. During the questions, press **A+B** to run ``||leaPowerMeter:lock in answer||`` and play a happy sound.

```blocks
input.onButtonPressed(Button.A, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.startQuestions()
        music.play(music.builtinPlayableSoundEffect(soundExpression.hello), music.PlaybackMode.InBackground)
    } else {
        leaPowerMeter.nextChoice()
        music.play(music.tonePlayable(523, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
    }
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.previousChoice()
    music.play(music.tonePlayable(262, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
})
// @highlight
input.onButtonPressed(Button.AB, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.showSensorCheck(leaPowerMeter.TemperatureUnit.Fahrenheit)
    } else {
        leaPowerMeter.lockInAnswer()
        music.play(music.builtinPlayableSoundEffect(soundExpression.happy), music.PlaybackMode.InBackground)
    }
})
leaPowerMeter.startCalibration()
music.play(music.builtInPlayableMelody(Melodies.PowerUp), music.PlaybackMode.InBackground)
```

## Run it

Download the program to the micro:bit. Press **A+B** to check the sensors, then **A** to start the three questions. After the last question, the program suggests one of three code paths.

- Counter
- Converter
- Modeler

```package
lea-smart-meter=github:latimer-enterprises/lea-micro/lea-smart-meter#v0.4.0
```

```template
input.onButtonPressed(Button.A, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.startQuestions()
        music.play(music.builtinPlayableSoundEffect(soundExpression.hello), music.PlaybackMode.InBackground)
    } else {
        leaPowerMeter.nextChoice()
        music.play(music.tonePlayable(523, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
    }
})
input.onButtonPressed(Button.B, function () {
    leaPowerMeter.previousChoice()
    music.play(music.tonePlayable(262, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
})
input.onButtonPressed(Button.AB, function () {
    if (leaPowerMeter.calibrationShows(leaPowerMeter.CalibrationScreen.Start)) {
        leaPowerMeter.showSensorCheck(leaPowerMeter.TemperatureUnit.Fahrenheit)
    } else {
        leaPowerMeter.lockInAnswer()
        music.play(music.builtinPlayableSoundEffect(soundExpression.happy), music.PlaybackMode.InBackground)
    }
})
leaPowerMeter.startCalibration()
music.play(music.builtInPlayableMelody(Melodies.PowerUp), music.PlaybackMode.InBackground)
```
