## Purpose
The calendar chooses a day from the days of a month.

## Usage
- A part of the date field, not an element of its own
  ([ARCH-views-render-into-host](../../../../docs/adr/ARCH-views-render-into-host.md)). It opens
  beside the input. A design may open it as a modal dialog in narrow windows.
- It shows the days of one month. The month opens at the value of the field, otherwise at today.
- A design chooses whether a chosen day is a draft until OK, or taken over at once.
- Days beyond `min` and `max` of the field cannot be chosen.
- A start and an end: see [Date range](../date-range/date-range.md).

## In the code
`CalendarView` in `shared/pickers/calendar/view.ts`, with the behavior `CalendarBehavior` in
`behavior.ts`. The field creates the view, passes value, limits and locale with every render, and
gets the chosen day with a callback. The look, with the panel and the dialog, comes from
`designs/<design>/calendar.ts`.
