## Purpose
The calendar chooses a day, or with `range` a start and an end, from the days of a month.

## Usage
- A part of the date field and the date range field, not an element of its own (ADR 012). They open it beside the input, the date field of Material in narrow windows as a modal dialog.
- It shows the days of one month. The month opens at the value of the field, otherwise at today.
- **confirm**: a chosen day is a draft until OK, with menus for month and year. The date field of Material confirms.
- **range**: the first day pressed is the start, the second the end. Until then, the range reaches to the day under the pointer. The date range field has it.
- Days beyond `min` and `max` of the field cannot be chosen.
- Material 3 defines the date picker. The calendar follows its tokens: docked beside the field, modal in narrow windows.

## In the code
`CalendarView` in `shared/pickers/calendar/view.ts`, with the behavior `CalendarBehavior` in `behavior.ts`. The field creates the view,
passes value, limits and locale with every render, and gets the chosen day with a callback. The look comes from
`shared/material/calendar.ts` and `shared/compact/calendar.ts`.
