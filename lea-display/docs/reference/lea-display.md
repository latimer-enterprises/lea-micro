# display blocks

Every block in `lea-display`. The same page opens from the `help` link on a block.

## Layout

### arrange panel $panel in $layout

Choose how a panel arranges its widgets, keeping their content.

Block id: `lea_display_set_layout`

## Pages

### give panel $panel $pages pages

Set the page count, which returns the panel to the first page.

Block id: `lea_display_set_pages`

### refresh $panel

Draw the page the panel shows, and turn it when its dwell is due.

Block id: `lea_display_refresh`

### show page $page on $panel

Show one page, counting from zero.

Block id: `lea_display_show_page`

### turn panel $panel pages $scrolls every $seconds s

Turn the pages on their own, every so many seconds.

Block id: `lea_display_set_page_scroll`

### turn to the next page of $panel

Show the next page, wrapping to the first after the last.

Block id: `lea_display_turn_page`

## Plots

### add $value to plot $seriesIndex on $panel

Add the newest value to a plot, which draws only its window.

Block id: `lea_display_plot_point`

### clear plot $seriesIndex on $panel

Empty one plot, so a reset does not leave the old curve behind.

Block id: `lea_display_clear_series`

### plot $label on page $page of $panel as $kind for $window points in $unit

Add a plot to a page, and return its index, or -1 when refused.

Block id: `lea_display_add_series`

## Setup

### clear panel $panel

Remove every widget and every plot, so the panel is ready again.

Block id: `lea_display_clear_panel`

### open LCD panel

Open a 16x2 character panel, ready to arrange widgets on page zero.

Block id: `lea_display_open_lcd_panel`

### open OLED panel

Open an OLED panel, ready to arrange widgets on page zero.

Block id: `lea_display_open_oled_panel`

### panel $panel is ready

Whether the panel still answers, so a program can say a panel went quiet.

Block id: `lea_display_panel_ready`

### state of panel $panel

What a panel is doing now: cleared, showing, or unavailable.

Block id: `lea_display_panel_state`

## Widgets

### add $label at $position on page $page of $panel in $size text

Add a labelled reading; a panel with no room leaves its page unchanged.

Block id: `lea_display_add_widget`

### label $position on $panel is $text

Change the label at a position on the page the panel shows.

Block id: `lea_display_set_widget_label`

### scroll $position on $panel $scrolls

Let a label wider than its line scroll across the panel.

Block id: `lea_display_set_widget_scroll`

### size $position on $panel is $size

Change a widget's text size; a size the panel cannot hold is ignored.

Block id: `lea_display_set_widget_size`

### unit $position on $panel is $unit

Choose the unit the widget at a position prints, such as W or kWh.

Block id: `lea_display_set_widget_unit`

### value $position on $panel is $value

Give the widget at a position the value it prints.

Block id: `lea_display_set_widget_value`

## Write

### write number $value on line $line of $panel

Write a number directly on a line, rounded to two decimals and with no unit.

Block id: `lea_display_write_number`

### write text $text on line $line of $panel

Write text directly on a line, with no widget or page setup.

Block id: `lea_display_write_text`

