# display blocks

This page lists every block in `lea-display`. The `help` link on each block opens this page.

## Layout

### arrange panel $panel in $layout

Choose rows, columns or a grid for the widgets on a panel.

Block id: `lea_display_set_layout`

## Pages

### give panel $panel $pages pages

Set how many pages the panel has, and go back to the first page.

Block id: `lea_display_set_pages`

### refresh $panel

Draw the current page on the screen. Run this block again to show new values, turn pages on a timer and scroll long text.

Block id: `lea_display_refresh`

### show page $page on $panel

Choose the page to show. The first page is page 0. Run "refresh" to draw the page.

Block id: `lea_display_show_page`

### turn panel $panel pages $scrolls every $seconds s

Choose whether the pages turn on their own, and how many seconds each page stays. Pages turn only when your program runs "refresh."

Block id: `lea_display_set_page_scroll`

### turn to the next page of $panel

Go to the next page, or go back to the first page after the last one. Run "refresh" to draw the page.

Block id: `lea_display_turn_page`

## Plots

### add $value to plot $seriesIndex on $panel

Add a value to a plot. The plot shows only its newest points, up to the number you chose.

Block id: `lea_display_plot_point`

### clear plot $seriesIndex on $panel

Remove every point from a plot. Run "refresh" to update the screen.

Block id: `lea_display_clear_series`

### plot $label on page $page of $panel as $kind for $window points in $unit

Add a plot to a page and get its number, which the other plot blocks use. The number is -1 if the panel can't add the plot.

Block id: `lea_display_add_series`

## Setup

### clear panel $panel

Remove all text, widgets and plots from the panel. The screen changes the next time the program draws on it.

Block id: `lea_display_clear_panel`

### open LCD panel

Open a 16x2 LCD screen, which shows 2 lines of 16 characters. The screen's I2C address must be 0x27.

Block id: `lea_display_open_lcd_panel`

### open OLED panel

Open a 128x64 OLED screen with an SSD1306 chip. The screen's I2C address must be 0x3C.

Block id: `lea_display_open_oled_panel`

### panel $panel is ready

Check whether the screen responded the last time the program drew on it. If not, check its wires and address, then restart the program.

Block id: `lea_display_panel_ready`

### state of panel $panel

Get the panel's state: cleared (nothing to show), showing, or unavailable (the screen didn't respond).

Block id: `lea_display_panel_state`

## Widgets

### add $label at $position on page $page of $panel in $size text

Add a widget, which shows a label and a value. Pages and positions count from 0. If the widget doesn't fit, the page stays the same.

Block id: `lea_display_add_widget`

### label $position on $panel is $text

Change the label of the widget at this position on the current page.

Block id: `lea_display_set_widget_label`

### scroll $position on $panel $scrolls

Choose whether text that is too long for its line scrolls. The text moves one character each time the program runs "refresh."

Block id: `lea_display_set_widget_scroll`

### size $position on $panel is $size

Change how much room a widget gets, from small to extra large. The letters don't get bigger. If the new size doesn't fit, nothing changes.

Block id: `lea_display_set_widget_size`

### unit $position on $panel is $unit

Choose the unit for the widget at this position on the current page, such as W or kWh.

Block id: `lea_display_set_widget_unit`

### value $position on $panel is $value

Set the value of the widget at this position on the current page. Run "refresh" to draw the value.

Block id: `lea_display_set_widget_value`

## Write

### write number $value on line $line of $panel

Write a number on a line of the screen, rounded to two decimals. Line 1 is the top line.

Block id: `lea_display_write_number`

### write text $text on line $line of $panel

Write text on a line of the screen. Line 1 is the top line. Write empty text to clear the line.

Block id: `lea_display_write_text`

