## Purpose
The color picker chooses a color with three sliders: hue, saturation and brightness.

## Usage
- A part of the color field, not an element of its own (ADR 012). The field opens it in a panel beside the input.
- Every move is taken over at once, there is nothing to confirm. Releasing a slider completes the field.
- Grey and black keep hue and saturation, so a slider does not jump. Without a color, the sliders are at black.
- Material 3 does not define a color picker. This one follows the tokens of the slider, the arrangement is our own.

## In the code
`ColorPickerView` in `shared/pickers/color-picker/view.ts`, with the behavior `ColorPickerBehavior` in `behavior.ts`. The look comes from
`shared/material/color-picker.ts` and `shared/compact/color-picker.ts`.
