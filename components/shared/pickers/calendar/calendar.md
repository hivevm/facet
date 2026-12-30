## Purpose
The calendar chooses a day from the days of a month.

## Usage
- A part of the date field, not an element of its own
  ([ARCH-views-render-into-host](../../../../docs/adr/ARCH-views-render-into-host.md)). It opens
  beside the input, in narrow windows as a modal dialog.
- It shows the days of one month. The month opens at the value of the field, otherwise at today.
- A chosen day is a draft until OK, with menus for month and year.
- Days beyond `min` and `max` of the field cannot be chosen.
- A start and an end: see [Date range](../date-range/date-range.md).
- Material 3 defines the date picker. The calendar follows its tokens: docked beside the field,
  modal in narrow windows.

## In the code
`CalendarView` in `shared/pickers/calendar/view.ts`, with the behavior `CalendarBehavior` in
`behavior.ts`. The field creates the view, passes value, limits and locale with every render, and
gets the chosen day with a callback. The look, with the panel and the dialog, comes from
`designs/material/calendar.ts` and `designs/compact/calendar.ts`.
