## Purpose
A color field accepts one color, typed as a hex value or chosen with the color picker.

## Usage
- Every field needs a label.
- The value is a complete color such as `#6750a4`, or empty: no color. While the text is no color,
  the value is empty and the field shows the error once it is left.
- With `required`, a color has to be chosen. There is no transparency.
- The color picker offers HSV, RGB, HSL and CMYK. Its color is a draft until OK, see
  [Color picker](../../shared/pickers/color-picker/color-picker.md). The field itself takes only
  `#rrggbb`.

## Attributes
`value` and `readonly`, besides `name`, `label`, `supporting`, `error`, `required`, `disabled` and
`variant`. `spellcheck`, `autocapitalize`, `autocomplete` and `inputmode` on the element reach its
input. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).
