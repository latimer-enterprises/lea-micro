# smart meter blocks

Every block in `lea-smart-meter`. The same page opens from the `help` link on a block.

## Basics

### measure lights

Read the light sensor and the thermometer, then show and log the reading.

Block id: `lea_meter_measure_lights`

### price cost in $currency

Choose the currency the cost prints in, such as $ for US dollars or R for South Africa.

Block id: `lea_meter_set_currency_basics`

### reset meter

Clear the totals, empty the chart and start the meter again.

Block id: `lea_meter_reset_basics`

### set up meter: $unitCount bulbs of $unitPowerW W at $tariffPerKwh/kWh on $surface $energyUnit

Set up the meter, choosing the surface and the unit the energy prints in.

Block id: `lea_meter_set_up`

### show cost

Show the cost: the matrix scrolls it, and a panel opens its own page.

Block id: `lea_meter_show_cost_basics`

### show energy

Show the energy: the matrix scrolls it, and a panel opens its own page.

Block id: `lea_meter_show_energy_basics`

### show energy and cost

Show the energy and cost: the matrix scrolls both, and a panel opens the combined page.

Block id: `lea_meter_show_energy_and_cost`

### show power bar

Put the meter back on its power bar, on the matrix or the panel.

Block id: `lea_meter_show_graph_basics`

### show temperature in $unit

Show the temperature on the chosen scale: the matrix scrolls it, and a panel turns to its page.

Block id: `lea_meter_show_temperature_page`

### show text $text

Show a title or message above the panel pages, or scroll it on the matrix.

Block id: `lea_meter_show_text`

## Calibration

### calibration shows $screen

True when Calibration shows that screen, such as the start screen.

Block id: `lea_cal_shows`

### lock in answer

Lock in the choice on screen, or answer "I'm guessing" after locking in.

Block id: `lea_cal_lock`

### next choice

Show a question's choices, move to the next choice, or answer "I'm sure" after locking in. On the results, switch between the path and the right answers.

Block id: `lea_cal_next`

### previous choice

Move back a choice, back from the first choice to the question, or answer "I think so" after locking in.

Block id: `lea_cal_previous`

### show sensor check in $unit

On the start screen, show the temperature in °F or °C, degrees Fahrenheit or Celsius, and the light level from 0 to 255.

Block id: `lea_cal_sensors`

### start calibration

Start Calibration on its start screen, once the OLED answers. Then the program's button blocks start the three questions, move between choices and lock in answers.

Block id: `lea_cal_start`

### start questions

Leave the start screen and ask the first question.

Block id: `lea_cal_questions`

## Check

### answers are right

True when the last check my answers found every result right.

Block id: `lea_answers_right`

### check my answers

Check each stored result. Each result stays on the screen until you press A, with a clue for any that is off; then it asks how sure you are.

Block id: `lea_check_answers`

## Classroom

### ask confidence

Ask how sure the student is: A sure, B think so, A+B guessing.

Block id: `lea_power_ask_confidence`

### enter a number $prompt

Type a number with the buttons: A turns the wheel, B keeps a digit, A+B finishes.

Block id: `lea_power_enter_number`

### on button $button pressed

Run code when a button is pressed, unless a Power Meter helper is waiting for it.

Block id: `lea_power_on_button`

## Log

### every minute of the log $minute $watts

Code your energy math here: it runs each minute with the minute number and the latest watts.

Block id: `lea_power_on_minute`

### log row for minute $minute

Write one row to the data log: the minute, then the meter's power, voltage and current. When no meter answers, this block skips the row.

Block id: `lea_log_row`

### save halfway total

Save the total so far. Hidden, so older Modeler logs still load.

Block id: `lea_save_halfway`

### start 10 minute log for $path on $device

Start the meter and log it every 10 seconds for ten minutes, then run your path's Meter Check.

Block id: `lea_power_start_log`

### wait 1 minute

Wait one minute, the time between rows of the log. The live meter keeps reading while it waits.

Block id: `lea_wait_minute`

## Measure

### current in $unit

The current the device draws, in milliamps or amps.

Block id: `lea_power_current`

### days a year

Savings: the days a year the devices run.

Block id: `lea_days_a_year`

### device count

Savings: how many devices the plan changes.

Block id: `lea_device_count`

### device watt-hours

The device's energy in Wh, watt-hours. After next sample device runs, it is the sample's energy; otherwise it is your device's.

Block id: `lea_device_wh`

### device watts

The device's power from the setup block, in watts.

Block id: `lea_device_watts`

### hours a day

Savings: the hours a day the devices run.

Block id: `lea_hours_a_day`

### meter is ready

True while the meter answers. It is false before start meter runs and while the meter is unplugged.

Block id: `lea_power_ready`

### next sample device

Move to the next sample device and show its name: a phone charge, a laptop's day, then a fridge's week.

Block id: `lea_next_sample`

### power in $unit

The power the meter reads now, in watts or kilowatts.

Block id: `lea_power_power`

### reading $hour

The meter reading taken at an hour, in Wh, watt-hours, or 0 before it is taken.

Block id: `lea_reading`

### shunt voltage in $unit

The voltage across the meter's shunt, a small resistor the current flows through, in millivolts or volts.

Block id: `lea_power_shunt`

### take next reading

Take the next hourly meter reading and show it: hour 1, then hour 2, and so on. A reading is the energy the meter counted, in Wh, watt-hours.

Block id: `lea_take_reading`

### use my device

Go back to your own device, the one in the setup block.

Block id: `lea_use_my_device`

### voltage (V)

The voltage across the device, in volts.

Block id: `lea_power_voltage`

### watts saved

Savings: the watts one device saves, from the savings plan block.

Block id: `lea_watts_saved`

## Meter

### $meter cost

The meter's cost in the chosen currency.

Block id: `lea_meter_cost`

### $meter cost with symbol

The meter's cost written with its currency symbol.

Block id: `lea_meter_cost_text`

### $meter energy in kWh

The meter's energy total in kilowatt-hours.

Block id: `lea_meter_energy_kilowatt_hours`

### $meter energy in Wh

The meter's energy total in watt-hours.

Block id: `lea_meter_energy_watt_hours`

### $meter power in kW

The meter's power in kilowatts.

Block id: `lea_meter_power_kilowatts`

### $meter power in W

The meter's power in watts.

Block id: `lea_meter_power_watts`

### log of $meter as CSV

The measured log as CSV, ready for a teacher to export.

Block id: `lea_meter_log_csv`

### measure $meter direct $watts W temperature $temperatureC C

Read a plug in watts, add the energy since the last reading, and stamp the clock.

Block id: `lea_meter_measure_direct`

### measure $meter reading $reading temperature $temperatureC C

Read the device in its own units, add the energy since the last reading, and stamp the clock.

Block id: `lea_meter_measure`

### plot $device reading $reading

Update a fraction reading's power without changing the energy total.

Block id: `lea_meter_plot_fraction`

### reset $meter

Clear the totals and the reading, keep the tariff and the device, and stamp the clock.

Block id: `lea_meter_reset`

### reset program meter $meter log $log

Reset the meter and empty the measured log, in one block.

Block id: `lea_meter_reset_program`

### the display surface of $meter

The surface a meter draws on, matrix or panel.

Block id: `lea_meter_surface`

### the energy unit of $meter

The energy unit a meter prints, so a panel can choose its unit.

Block id: `lea_meter_energy_unit`

## Meter Check

### answer Meter Check with $value

Give the Meter Check your answer, from inside its "when Meter Check asks" block.

Block id: `lea_power_answer_check`

### start Meter Check for $path

Ask your path's question with the check's own numbers, then say whether your code got it right.

Block id: `lea_power_start_check`

### when Meter Check asks Converter $wattHours

Code the Converter math here: the check gives watt-hours, and wants kilowatt-hours.

Block id: `lea_power_on_converter_check`

### when Meter Check asks Converter cost $wattHours $price

Code the cost here: the check gives watt-hours and a price per kWh, and wants dollars.

Block id: `lea_power_on_cost_check`

### when Meter Check asks Counter $power $hours

Code the Counter math here: the check gives a power and hours, and wants watt-hours.

Block id: `lea_power_on_counter_check`

### when Meter Check asks Modeler $firstHour $firstWh $secondHour $secondWh

Code the Modeler math here: the check gives two readings, and wants watt-hours per hour.

Block id: `lea_power_on_modeler_check`

## Set up

### savings plan: $wattsSaved W saved, $hoursADay hours a day, $daysAYear days a year, $devices devices

Describe the savings plan: the watts one device saves, how long the devices run, and how many devices the school changes.

Block id: `lea_setup_savings_plan`

### set up Converter: my device uses $wattHours Wh, price $price $currency per kWh

Set up the Converter lesson. Type your device's energy in Wh, watt-hours, and the price per kWh from an electric bill.

Block id: `lea_setup_converter`

### set up Counter: device $watts W on for $hours hours at $cents ¢ per kWh

Set up the Counter lesson. Type the device's power in watts, how many hours it runs, and the price in cents per kWh, a kilowatt-hour.

Block id: `lea_setup_counter`

### set up log: $path path, $device, on $hours hours a day, price $price $currency per kWh

Set up the log: your path, your device, the hours a day it runs and your price per kWh. The OLED then shows live readings each second.

Block id: `lea_setup_log`

### set up Modeler: device $watts W, $readings hourly readings

Set up the Modeler lesson. Type the device's power in watts and how many hourly meter readings to take.

Block id: `lea_setup_modeler`

### set up savings: price $price $currency per kWh, plan costs $planCost over $years years

Set up the savings calculator. Type your area's price per kWh, a kilowatt-hour, from a bill, what the plan costs and how many years the payback runs.

Block id: `lea_setup_savings`

### setting $setting

A number from the lesson's setup block, such as the hours on or the price.

Block id: `lea_setting`

### start meter for $device

Start the meter for a USB device at 5 volts or the fridge at 12 volts. The device you pick sets the meter's range.

Block id: `lea_power_start_meter`

### use screen $kind

Older programs picked a screen here; every lesson now waits for the OLED instead.

Block id: `lea_power_use_screen`

### use the OLED screen

Wait until the OLED, the small screen wired to the micro:bit, answers. Until it does, the LED matrix asks you to plug it in.

Block id: `lea_power_use_oled`

### year shown

The last payback year "show year" drew, or 0 before any; a press during a check leaves it alone.

Block id: `lea_year_shown`

## Setup

### create device $name full scale $fullScale unit watts $unitPowerW units $unitCount

Create a fraction device, such as a light sensor reading zero to full scale.

Block id: `lea_meter_create_device`

### create direct device $name rated $ratedPowerW W

Create a plug that reports watts itself, with its own rated load.

Block id: `lea_meter_create_direct_device`

### create meter for $device at $tariffPerKwh dollars per kWh

Create a meter for a device, using 0.15 dollars per kWh when the tariff is zero.

Block id: `lea_meter_create_meter`

### price $meter in $currency

Choose the currency the meter prices in.

Block id: `lea_meter_set_currency`

### set $device unit count to $count

Change how many units the load holds.

Block id: `lea_meter_set_unit_count`

### set $device unit power to $watts W

Change the watts one unit draws.

Block id: `lea_meter_set_unit_power`

### set $meter tariff to $perKwh dollars per kWh

Set the tariff, held between one cent and ten dollars per kilowatt-hour.

Block id: `lea_meter_set_tariff`

## Show

### show $result

Show a result with its name and unit, such as energy 30 Wh.

Block id: `lea_show_result`

### show $value in $unit

Show a number with a unit, such as a reading in volts.

Block id: `lea_show_value`

### show next meter screen

Show the meter's next screen: the live readings, then the energy graph, then the cost graph. After a result or a check, it brings the readings back.

Block id: `lea_show_next_screen`

### show savings breakdown

Show every savings number with a label: the energy a day and a year, the savings a year for one device and the school, and the plan cost.

Block id: `lea_show_savings_breakdown`

### show text $text

Show a short message, such as UNDER 1 CENT. It works in any program, with or without a setup block.

Block id: `lea_show_message`

### show year $year

Show a payback year with the money and the kWh saved so far, then B for the next year or that it is the last.

Block id: `lea_show_year`

## Views

### $meter bar columns

How many of the five matrix columns the bar lights.

Block id: `lea_meter_bar_columns`

### $meter view label

The short label of the meter's current view.

Block id: `lea_meter_view_label`

### dismiss $meter view

Return the meter to its power bar from any other view.

Block id: `lea_meter_dismiss_view`

### draw $meter view on matrix

Draw the current view: the bar for power, or the label of another view.

Block id: `lea_meter_draw_view`

### show $meter bar graph

Put the meter back on its power bar.

Block id: `lea_meter_show_graph`

### show $meter cost

Put the meter on its cost view.

Block id: `lea_meter_show_cost`

### show $meter energy

Put the meter on its energy view.

Block id: `lea_meter_show_energy`

### show $meter temperature

Put the meter on its temperature view.

Block id: `lea_meter_show_temperature`

## Work out

### $result

A stored result, or 0 before your code sets it.

Block id: `lea_result`

### change $result by $value

Add an amount to a stored result; a result not set yet starts at 0.

Block id: `lea_change_result`

### mark not steady

Mark the rate as not steady, when one step between readings differs from the rate.

Block id: `lea_mark_not_steady`

### mark steady

Mark the rate as steady. Use it before your code checks each step between readings.

Block id: `lea_mark_steady`

### rate is steady

True until your code marks the rate as not steady.

Block id: `lea_rate_is_steady`

### set $result to $value

Store a result, such as the energy or the cost, so other blocks can use it.

Block id: `lea_set_result`

