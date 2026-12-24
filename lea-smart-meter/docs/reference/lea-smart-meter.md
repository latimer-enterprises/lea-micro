# smart meter blocks

This page lists every block in `lea-smart-meter`. The `help` link on each block opens this page.

## Basics

### measure lights

Measure the light and the temperature, then update the display. This block saves a data log row every 5 seconds at most. It needs a micro:bit V2.

Block id: `lea_meter_measure_lights`

### price cost in $currency

Choose the currency for the cost, such as $ for US dollars or R for South African rand.

Block id: `lea_meter_set_currency_basics`

### reset meter

Set the energy and the cost back to zero, and clear the charts.

Block id: `lea_meter_reset_basics`

### set up meter: $unitCount bulbs of $unitPowerW W at $tariffPerKwh/kWh on $surface $energyUnit

Enter the number of bulbs, the watts of each bulb and the price per kilowatt-hour (kWh). Then choose a display and a unit for the energy.

Block id: `lea_meter_set_up`

### show cost

Scroll the cost across the LED matrix, or open the cost page on the OLED.

Block id: `lea_meter_show_cost_basics`

### show energy

Scroll the energy across the LED matrix, or open the energy page on the OLED.

Block id: `lea_meter_show_energy_basics`

### show energy and cost

Scroll the energy and the cost across the LED matrix, or open the page that shows both on the OLED.

Block id: `lea_meter_show_energy_and_cost`

### show power bar

Clear the chart on the LED matrix so that new readings fill it, or open the energy page on the OLED.

Block id: `lea_meter_show_graph_basics`

### show temperature in $unit

Scroll the temperature across the LED matrix, or open the temperature page on the OLED. Choose C for Celsius or F for Fahrenheit.

Block id: `lea_meter_show_temperature_page`

### show text $text

Scroll a message across the LED matrix, or show the message on the OLED.

Block id: `lea_meter_show_text`

## Calibration

### calibration shows $screen

Check whether Calibration shows this screen now, such as the start screen.

Block id: `lea_cal_shows`

### lock in answer

Lock in the choice on the screen. When the screen asks how sure you are, this block answers "I'm guessing."

Block id: `lea_cal_lock`

### next choice

Show a question's choices, or move to the next one. After you lock in, this block answers "I'm sure." On the results, it shows the right answers.

Block id: `lea_cal_next`

### previous choice

Go back one choice, or go from the first choice to the question. After you lock in, this block answers "I think so."

Block id: `lea_cal_previous`

### show sensor check in $unit

On the start screen, show the temperature in °F or °C and the light level from 0 to 255.

Block id: `lea_cal_sensors`

### start calibration

Open the Calibration start screen on the OLED. Your button blocks then start the three questions, move between choices and lock in answers.

Block id: `lea_cal_start`

### start questions

Leave the start screen and ask the first question.

Block id: `lea_cal_questions`

## Check

### answers are right

Check whether every result was right the last time "check my answers" ran.

Block id: `lea_answers_right`

### check my answers

Check your results one at a time, and press A to go on. If a result is off, the screen shows a clue. Then choose how sure you are.

Block id: `lea_check_answers`

## Classroom

### ask confidence

Ask how sure the student is. Press A for sure, B for think so or A+B for guessing.

Block id: `lea_power_ask_confidence`

### enter a number $prompt

Type a number with the buttons. Press A to change the digit, B to keep the digit and A+B to finish.

Block id: `lea_power_enter_number`

### on button $button pressed

Run the code inside this block when you press a button. The code doesn't run while another block waits for a press.

Block id: `lea_power_on_button`

## Log

### every minute of the log $minute $watts

Put your energy math in this block. Your code runs once a minute and gets the minute number and the latest power in watts.

Block id: `lea_power_on_minute`

### log row for minute $minute

Add a row to the data log with the minute, power, voltage and current. If the meter doesn't respond, this block skips the row. It needs a micro:bit V2.

Block id: `lea_log_row`

### save halfway total

Save the total so far. Older Modeler programs use this block.

Block id: `lea_save_halfway`

### start 10 minute log for $path on $device

Start the meter and log a reading every 10 seconds for ten minutes. Then the Meter Check for your path starts.

Block id: `lea_power_start_log`

### wait 1 minute

Wait one minute before you log the next row. The live meter keeps taking readings while the program waits.

Block id: `lea_wait_minute`

## Measure

### current in $unit

Read the current that the device draws, in milliamps (mA) or amps (A).

Block id: `lea_power_current`

### days a year

Get the days a year that the devices run, from the "savings plan" block.

Block id: `lea_days_a_year`

### device count

Get the number of devices, from the "savings plan" block.

Block id: `lea_device_count`

### device watt-hours

Get your device's energy in watt-hours (Wh). After you run "next sample device," this block gives the sample's energy instead.

Block id: `lea_device_wh`

### device watts

Get the device's power in watts, from the setup block.

Block id: `lea_device_watts`

### hours a day

Get the hours a day that the devices run, from the "savings plan" block.

Block id: `lea_hours_a_day`

### meter is ready

Check whether the meter responded the last time the program used it. The answer is false before "start meter" runs.

Block id: `lea_power_ready`

### next sample device

Switch to the next sample device and show its name and energy. The samples are a phone charge, a laptop for a day and a fridge for a week.

Block id: `lea_next_sample`

### power in $unit

Read the power that the device uses now, in watts (W) or kilowatts (kW).

Block id: `lea_power_power`

### reading $hour

Get the meter reading for an hour, in watt-hours (Wh). The answer is 0 if the program hasn't taken that reading.

Block id: `lea_reading`

### shunt voltage in $unit

Read the voltage across the shunt in millivolts (mV) or volts (V). The shunt is a small resistor on the meter that the current flows through.

Block id: `lea_power_shunt`

### take next reading

Show the meter reading for the next hour, in watt-hours (Wh). The lesson works out each reading from the watts in the setup block.

Block id: `lea_take_reading`

### use my device

Switch back to your own device from the setup block.

Block id: `lea_use_my_device`

### voltage (V)

Read the voltage across the device, in volts (V).

Block id: `lea_power_voltage`

### watts saved

Get the watts that one device saves, from the "savings plan" block.

Block id: `lea_watts_saved`

## Meter

### $meter cost

Get the cost so far as a number in the chosen currency.

Block id: `lea_meter_cost`

### $meter cost with symbol

Get the cost so far as text with its currency symbol.

Block id: `lea_meter_cost_text`

### $meter energy in kWh

Get the total energy so far in kilowatt-hours (kWh).

Block id: `lea_meter_energy_kilowatt_hours`

### $meter energy in Wh

Get the total energy so far in watt-hours (Wh).

Block id: `lea_meter_energy_watt_hours`

### $meter power in kW

Get the power from the latest reading in kilowatts (kW).

Block id: `lea_meter_power_kilowatts`

### $meter power in W

Get the power from the latest reading in watts (W).

Block id: `lea_meter_power_watts`

### log of $meter as CSV

Get the meter's log as CSV, which is text that a spreadsheet can open.

Block id: `lea_meter_log_csv`

### measure $meter direct $watts W temperature $temperatureC C

Record the device's power in watts and the temperature in °C. The meter also adds the energy used since the last reading.

Block id: `lea_meter_measure_direct`

### measure $meter reading $reading temperature $temperatureC C

Record the device's reading and the temperature in °C. The meter also adds the energy used since the last reading.

Block id: `lea_meter_measure`

### plot $device reading $reading

Update a device's power from a sensor reading without adding energy. Use this block with a device from the "create device" block.

Block id: `lea_meter_plot_fraction`

### reset $meter

Set the energy, the cost and the latest reading back to zero. The meter keeps its device and its price.

Block id: `lea_meter_reset`

### reset program meter $meter log $log

Reset the meter and delete every row in the log.

Block id: `lea_meter_reset_program`

### the display surface of $meter

Get the display that the meter uses: the LED matrix or the OLED.

Block id: `lea_meter_surface`

### the energy unit of $meter

Get the unit that the meter uses for energy: Wh or kWh.

Block id: `lea_meter_energy_unit`

## Meter Check

### answer Meter Check with $value

Give your answer to the Meter Check. Use this block inside a "when Meter Check asks" block.

Block id: `lea_power_answer_check`

### start Meter Check for $path

Ask a question for your path, then show whether your code got it right.

Block id: `lea_power_start_check`

### when Meter Check asks Converter $wattHours

Put your Converter math in this block. The Meter Check gives you watt-hours, and your answer must be in kilowatt-hours.

Block id: `lea_power_on_converter_check`

### when Meter Check asks Converter cost $wattHours $price

Put your cost math in this block. The Meter Check gives you watt-hours and a price per kWh, and your answer must be in dollars.

Block id: `lea_power_on_cost_check`

### when Meter Check asks Counter $power $hours

Put your Counter math in this block. The Meter Check gives you watts and hours, and your answer must be in watt-hours.

Block id: `lea_power_on_counter_check`

### when Meter Check asks Modeler $firstHour $firstWh $secondHour $secondWh

Put your Modeler math in this block. The Meter Check gives you two readings and their hours, and your answer must be in watt-hours per hour.

Block id: `lea_power_on_modeler_check`

## Set up

### savings plan: $wattsSaved W saved, $hoursADay hours a day, $daysAYear days a year, $devices devices

Describe the savings plan. Enter the watts that each device saves, how long the devices run and how many devices the school changes.

Block id: `lea_setup_savings_plan`

### set up Converter: my device uses $wattHours Wh, price $price $currency per kWh

Set up the Converter lesson. Enter your device's energy in watt-hours (Wh) and the price per kilowatt-hour (kWh) from an electric bill.

Block id: `lea_setup_converter`

### set up Counter: device $watts W on for $hours hours at $cents ¢ per kWh

Set up the Counter lesson. Enter the device's power in watts, the hours it runs and the price in cents per kilowatt-hour (kWh).

Block id: `lea_setup_counter`

### set up log: $path path, $device, on $hours hours a day, price $price $currency per kWh

Set up the log and show live readings on the OLED. Enter your path, device, hours a day and price per kWh. This block needs a micro:bit V2.

Block id: `lea_setup_log`

### set up Modeler: device $watts W, $readings hourly readings

Set up the Modeler lesson. Enter the device's power in watts and the number of hourly meter readings.

Block id: `lea_setup_modeler`

### set up savings: price $price $currency per kWh, plan costs $planCost over $years years

Set up the savings calculator. Enter the price per kilowatt-hour (kWh) from a bill, the plan's cost and the number of payback years.

Block id: `lea_setup_savings`

### setting $setting

Get a number from the lesson's setup block, such as the price.

Block id: `lea_setting`

### start meter for $device

Start the meter for a 5-volt USB device or the 12-volt fridge. Your choice sets how much current the meter can measure.

Block id: `lea_power_start_meter`

### use screen $kind

Wait for the OLED to respond. Older programs use this block, and new programs use "use the OLED screen" instead.

Block id: `lea_power_use_screen`

### use the OLED screen

Wait for the OLED, the small screen wired to the micro:bit. Until the OLED responds, the LED matrix scrolls PLUG IN SCREEN.

Block id: `lea_power_use_oled`

### year shown

Get the last year that "show year" showed, or 0 before the first one. The year doesn't change during "check my answers."

Block id: `lea_year_shown`

## Setup

### create device $name full scale $fullScale unit watts $unitPowerW units $unitCount

Create a device that a sensor measures, such as a light. Enter the sensor's highest reading, the watts of one unit and the number of units.

Block id: `lea_meter_create_device`

### create direct device $name rated $ratedPowerW W

Create a device that reports its own power, such as a smart plug. Enter the highest power it can use, in watts.

Block id: `lea_meter_create_direct_device`

### create meter for $device at $tariffPerKwh dollars per kWh

Create a meter for a device and set the price per kWh. If you enter 0, the meter uses 0.15 dollars.

Block id: `lea_meter_create_meter`

### price $meter in $currency

Choose the currency for the meter's cost.

Block id: `lea_meter_set_currency`

### set $device unit count to $count

Change how many units the device has, such as the number of bulbs. Enter 1 to 1,000.

Block id: `lea_meter_set_unit_count`

### set $device unit power to $watts W

Change how many watts one unit uses. Enter 10 to 60 watts.

Block id: `lea_meter_set_unit_power`

### set $meter tariff to $perKwh dollars per kWh

Set the price per kWh, from 0.01 to 10 dollars.

Block id: `lea_meter_set_tariff`

## Show

### show $result

Show a result with its name and unit, such as energy 30 Wh.

Block id: `lea_show_result`

### show $value in $unit

Show a number with its unit, such as 5 V.

Block id: `lea_show_value`

### show next meter screen

Show the next live screen: the readings, the energy graph or the cost graph. After a result or a check, this block shows the readings again.

Block id: `lea_show_next_screen`

### show savings breakdown

Show the savings results and the plan's cost on one screen. The results are the energy saved a day and a year, and the money saved a year.

Block id: `lea_show_savings_breakdown`

### show text $text

Show a short message, such as UNDER 1 CENT. You can use this block without a setup block.

Block id: `lea_show_message`

### show year $year

Show the money and the energy saved by the end of a year. The screen also shows whether another year follows.

Block id: `lea_show_year`

## Views

### $meter bar columns

Get the power as a number from 0 to 5, where 5 is the device's full power.

Block id: `lea_meter_bar_columns`

### $meter view label

Get the short label of the current view: Wh, USD or F. The power view has no label.

Block id: `lea_meter_view_label`

### dismiss $meter view

Switch the meter back to its power view from any other view.

Block id: `lea_meter_dismiss_view`

### draw $meter view on matrix

Draw the current view on the LED matrix. The power view adds a column to the chart, and the other views scroll their label.

Block id: `lea_meter_draw_view`

### show $meter bar graph

Switch the meter to its power view.

Block id: `lea_meter_show_graph`

### show $meter cost

Switch the meter to its cost view.

Block id: `lea_meter_show_cost`

### show $meter energy

Switch the meter to its energy view.

Block id: `lea_meter_show_energy`

### show $meter temperature

Switch the meter to its temperature view.

Block id: `lea_meter_show_temperature`

## Work out

### $result

Get a stored result, or 0 if your code hasn't set it.

Block id: `lea_result`

### change $result by $value

Add an amount to a stored result. A result that your code hasn't set starts at 0.

Block id: `lea_change_result`

### mark not steady

Mark the rate as not steady. Use this block when the step between two readings differs from the rate.

Block id: `lea_mark_not_steady`

### mark steady

Mark the rate as steady. Use this block before your code checks the steps between readings.

Block id: `lea_mark_steady`

### rate is steady

Check whether the rate is steady. The answer is true until your code marks the rate as not steady.

Block id: `lea_rate_is_steady`

### set $result to $value

Store a result, such as the energy or the cost, so that other blocks can use it.

Block id: `lea_set_result`

