## Purpose
A color field accepts one color, typed as a hex value or chosen with the color picker.

## Usage
- Every field needs a label. It always stands above the field.
- The value is a complete color such as `#6750a4`, or empty: no color. While the text is no color,
  the value is empty and the field shows the error once it is left.
- With `required`, a color has to be chosen. There is no transparency.
- The color picker offers HSV, RGB, HSL and CMYK. Its color is a draft until OK, see
  [Color picker](../../../components/shared/pickers/color-picker/color-picker.md). The field itself takes only
  `#rrggbb`.
- Set `error` for checks the field does not know. The message replaces the supporting text.
- Meant for dense interfaces that are mostly used with a mouse. For touch, use the Material design.
