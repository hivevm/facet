## Purpose
A time picker chooses a time of day on a clock, or typed in two inputs.

## Usage
- On its own in a page. The time field of this design suggests times in a list instead.
- The value is a time such as `14:30`, or empty: none. `min` and `max` have the same format and limit what can be confirmed.
- First the hour, then the minute. A press on the dial chooses a multiple of five minutes, dragging every minute.
- People can switch to typing. With `mode="input"` it starts that way.
- The time is a draft until OK. Cancel gives it up.
- 12 or 24 hours, as is usual for the language of the page. Another one can be set with `locale`.
- It is not part of a form. Use the time field in forms: it has a label, a message and the form value.
