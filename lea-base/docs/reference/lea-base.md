# base blocks

Every block in `lea-base`. The same page opens from the `help` link on a block.

## Log

### clear log $table

Empty a log, so the next program starts clean.

Block id: `lea_base_clear_log`

### log $table as CSV

The whole log as CSV under its heading line.

Block id: `lea_base_log_csv`

### log $table is full

Whether a log has reached its limit.

Block id: `lea_base_log_full`

### log $table temperature $f F power $w W energy $wh Wh cost $cost

Write one measured row, and report false when the log is full.

Block id: `lea_base_log_row`

### new log for $rows rows

A measured log with a fixed number of rows.

Block id: `lea_base_create_log`

### number of rows in log $table

How many rows a log holds now.

Block id: `lea_base_log_rows`

## Stopwatch

### reset stopwatch

Return the stopwatch to zero.

Block id: `lea_base_reset_stopwatch`

### start stopwatch

Start the stopwatch; starting it again while it runs changes nothing.

Block id: `lea_base_start_stopwatch`

### stop stopwatch

Stop the stopwatch and hold the seconds it counted.

Block id: `lea_base_stop_stopwatch`

### stopwatch reads (s)

The seconds the stopwatch counts, or holds when it is stopped.

Block id: `lea_base_stopwatch_seconds`

## Timer

### cancel timer

Stop the timer without firing its handler.

Block id: `lea_base_cancel_timer`

### on timer ends

Run a handler when the timer reaches zero.

Block id: `lea_base_on_timer_ends`

### start timer for $seconds seconds

Count down from a number of seconds.

Block id: `lea_base_start_timer`

### timer has (s) left

The whole seconds the timer has left.

Block id: `lea_base_timer_seconds_left`

### timer is running

Whether the timer still counts down.

Block id: `lea_base_timer_running`

## Units

### reading $value as $unit

Print a value with its unit, such as 24.5 W.

Block id: `lea_base_format_reading`

### round $value to $places decimals

Round a number to the digits a screen has room to print.

Block id: `lea_base_round`

