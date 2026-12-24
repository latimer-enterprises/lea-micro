# base blocks

This page lists every block in `lea-base`. The `help` link on each block opens this page.

## Log

### clear log $table

Delete every row in the log.

Block id: `lea_base_clear_log`

### log $table as CSV

Get the whole log as CSV, which is text that a spreadsheet can open. The first line names the columns.

Block id: `lea_base_log_csv`

### log $table is full

Check whether the log has reached its row limit.

Block id: `lea_base_log_full`

### log $table temperature $f F power $w W energy $wh Wh cost $cost

Add one row to the log with the time and these values. When the log is full, this block adds nothing and gives false.

Block id: `lea_base_log_row`

### new log for $rows rows

Make a log that holds up to this many rows.

Block id: `lea_base_create_log`

### number of rows in log $table

Get the number of rows in the log.

Block id: `lea_base_log_rows`

## Stopwatch

### reset stopwatch

Stop the stopwatch and set it back to zero.

Block id: `lea_base_reset_stopwatch`

### start stopwatch

Start the stopwatch. If the stopwatch is already running, nothing changes.

Block id: `lea_base_start_stopwatch`

### stop stopwatch

Stop the stopwatch and keep the seconds it counted.

Block id: `lea_base_stop_stopwatch`

### stopwatch reads (s)

Get the seconds on the stopwatch, whether it is running or stopped.

Block id: `lea_base_stopwatch_seconds`

## Timer

### cancel timer

Stop the timer and remove the code in every "on timer ends" block. That code won't run, even if you start the timer again.

Block id: `lea_base_cancel_timer`

### on timer ends

Run the code inside this block when the timer reaches zero.

Block id: `lea_base_on_timer_ends`

### start timer for $seconds seconds

Start a countdown from this many seconds. A new countdown replaces the old one.

Block id: `lea_base_start_timer`

### timer has (s) left

Get the whole seconds left on the timer, or 0 when the timer isn't running.

Block id: `lea_base_timer_seconds_left`

### timer is running

Check whether the timer is still counting down.

Block id: `lea_base_timer_running`

## Units

### reading $value as $unit

Turn a value and its unit into text, such as 24.5 W.

Block id: `lea_base_format_reading`

### round $value to $places decimals

Round a number to this many decimal places.

Block id: `lea_base_round`

