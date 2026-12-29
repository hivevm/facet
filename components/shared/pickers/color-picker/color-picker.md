## Purpose
The color picker chooses a color in one of four models: HSV, RGB, HSL or CMYK.

## Usage
- A part of the color field, not an element of its own
  ([ARCH-views-render-into-host](../../../../docs/adr/ARCH-views-render-into-host.md)). The field
  opens it in a panel beside the input.
- A switch above the sliders chooses the model. Each value of the model has a slider, and a number
  for an exact value:
  - **HSV**: hue, saturation and brightness, the model of most color fields in graphics programs.
    The default.
  - **RGB**: red, green and blue from 0 to 255, as in `#rrggbb`.
  - **HSL**: hue, saturation and lightness, as in `hsl()` of CSS. 50 % lightness is the full color,
    100 % white.
  - **CMYK**: cyan, magenta, yellow and black in percent, as in print. Calculated without a color
    profile, an approximation of real inks.
- The model used last stays for the next opening.
- The chosen color is a draft until OK, shown beside the buttons. Cancel, Escape and a press outside
  of the panel keep the color of the field.
- Grey and black keep hue and saturation, so a slider does not jump. Without a color, the sliders
  are at black.
- Material 3 does not define a color picker. This one follows the tokens of the slider and the
  segmented button, the arrangement is our own.

## In the code
`ColorPickerView` in `shared/pickers/color-picker/view.ts`, with the behavior `ColorPickerBehavior`
and the conversions in `behavior.ts`. The look comes from `designs/material/color-picker.ts` and
`designs/compact/color-picker.ts`: the styles, and Cancel and OK.
