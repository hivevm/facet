## Purpose
A slider chooses a value from a range, when seeing the effect matters more than the exact number.

## Usage
- Use it for values such as volume or brightness. For an exact number, use a text field.
- Show the effect at once, with the event `input`.
- The `label` is only read. Put a visible text beside it where the meaning is not obvious.
- `unit` is added to the value, for example `" %"`.
- `step` decides which values are possible. With `0` it is every value.
- For a range with two handles, use the range slider. A slider with marks does not exist here yet.
