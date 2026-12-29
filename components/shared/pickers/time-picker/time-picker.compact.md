## Purpose
The time picker chooses a time of day on a clock, or typed in two inputs.

## Usage
- A part of the time field, not an element of its own
  ([ARCH-views-render-into-host](../../../../docs/adr/ARCH-views-render-into-host.md)). The field
  opens it in a panel beside the input.
- First the hour, then the minute. A press on the dial chooses a multiple of five minutes, dragging
  every minute.
- People can switch to typing. With `mode="input"` of the field it starts that way, and the mode
  used last stays for the next opening.
- The time is a draft until OK. Cancel gives it up. OK is possible only for a complete time within
  `min` and `max` of the field.
- 12 or 24 hours, as is usual for the language of the page or the `locale` of the field.
- Smaller than in Material: a dial of 200 px, and inputs with the outline of the compact fields.

## In the code
`TimePickerView` in `shared/pickers/time-picker/view.ts`, with the behavior `TimePickerBehavior` in
`behavior.ts`. The look comes from `shared/compact/time-picker.ts`.
