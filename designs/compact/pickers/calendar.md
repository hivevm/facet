## Purpose
The calendar chooses a day from the days of a month.

## Usage
- A part of the date field, not an element of its own
  ([ARCH-views-render-into-host](../../../docs/adr/ARCH-views-render-into-host.md)). It opens in
  a panel beside the input.
- It shows the days of one month. The month opens at the value of the field, otherwise at today.
- A day is taken over at once; this design does not confirm.
- Days beyond `min` and `max` of the field cannot be chosen.
- A start and an end: see [Date range](../../../components/shared/pickers/date-range/date-range.md).

## In the code
`CalendarView` in `shared/pickers/calendar/view.ts`, with the behavior `CalendarBehavior` in
`behavior.ts`. The look, with the panel, comes from `designs/compact/calendar.ts`.
