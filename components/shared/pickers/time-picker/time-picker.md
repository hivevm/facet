## Purpose
The time picker chooses a time of day on a clock, or typed in two inputs.

## Usage
- A part of the time field of Material, not an element of its own (ADR 012). The field opens it in a modal dialog. The compact design has no time picker: its time field suggests times in the option list.
- First the hour, then the minute. A press on the dial chooses a multiple of five minutes, dragging every minute.
- People can switch to typing. With `mode="input"` of the field it starts that way, and the mode used last stays for the next opening.
- The time is a draft until OK. Cancel gives it up. OK is possible only for a complete time within `min` and `max` of the field.
- 12 or 24 hours, as is usual for the language of the page or the `locale` of the field.
- In low windows, such as a phone on its side, the dial stands beside the time.
- Material 3 defines the time picker. This one follows its tokens.

## In the code
`TimePickerView` in `shared/pickers/time-picker/view.ts`, with the behavior `TimePickerBehavior` in `behavior.ts`. The look comes from `shared/material/time-picker.ts`.
