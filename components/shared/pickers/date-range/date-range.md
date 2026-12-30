## Purpose
The date range picker chooses a start and an end from the days of a month.

## Usage
- A part of the date range field, not an element of its own
  ([ARCH-views-render-into-host](../../../../docs/adr/ARCH-views-render-into-host.md)). It opens in
  a panel beside the inputs.
- It shows the days of one month. The month opens at the start or the end of the field, otherwise at
  today.
- The first day pressed is the start, the second the end. A day before the start becomes the new
  start instead.
- Until the end is chosen, the range reaches to the day under the pointer or the day that the
  keyboard is on.
- A day is taken over at once, without Cancel and OK. Once the end is chosen, the field gets start
  and end.
- Days beyond `min` and `max` of the field cannot be chosen.

## In the code
The calendar with `range`: `CalendarView` in `shared/pickers/calendar/view.ts`, with the behavior
`CalendarBehavior` in `shared/pickers/calendar/behavior.ts`, see
[Calendar](../calendar/calendar.md). Only the look is its own: `designs/material/date-range.ts` and
`designs/compact/date-range.ts`, with the sizes and colors of this specification.
