## Purpose
The calendar chooses a day, or with `range` a start and an end, from the days of a month.

## Usage
- A part of the date field and the date range field, not an element of its own (ADR 012). They open it beside the input.
- It shows the days of one month. The month opens at the value of the field, otherwise at today.
- A day is taken over at once; this design does not confirm.
- **range**: the first day pressed is the start, the second the end. Until then, the range reaches to the day under the pointer. The date range field has it.
- Days beyond `min` and `max` of the field cannot be chosen.

## In the code
`CalendarView` in `shared/pickers/calendar/view.ts`, with the behavior `CalendarBehavior` in `behavior.ts`. The look comes from `shared/compact/calendar.ts`.
