## Purpose
The color picker chooses a color in one of four models: HSV, RGB, HSL or CMYK.

## Usage
- A part of the color field, not an element of its own
  ([ARCH-views-render-into-host](../../../../docs/adr/ARCH-views-render-into-host.md)). The field
  opens it in a panel beside the input.
- A switch above the sliders chooses the model. Each value of the model has a slider, and a number
  for an exact value:
  - **HSV**: hue, saturation and brightness. The default.
  - **RGB**: red, green and blue from 0 to 255.
  - **HSL**: hue, saturation and lightness, as in `hsl()` of CSS.
  - **CMYK**: cyan, magenta, yellow and black in percent, calculated without a color profile.
- The model used last stays for the next opening.
- The chosen color is a draft until OK, shown with its `#rrggbb` beside the buttons. Cancel, Escape
  and a press outside of the panel keep the color of the field.
- Smaller than in Material: a panel of 240 px, sliders with a track of 8 px and a round handle of 16
  px, and numbers with the outline of the compact fields.
- The panel takes at most half of the window beside the field.

## In the code
`ColorPickerView` in `shared/pickers/color-picker/view.ts`, with the behavior `ColorPickerBehavior`
and the conversions in `behavior.ts`. The look, with the panel and Cancel and OK, comes from
`shared/compact/color-picker.ts`.
