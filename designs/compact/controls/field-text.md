## Purpose
A text field accepts a single line of input.

## Usage
- Every field needs a label. It always stands above the field. The supporting text does not replace
  it.
- Set `error` for checks the field does not know, such as a name that is already taken. The message
  replaces the supporting text.
- **Icon**: `<svg slot="leading-icon">` explains the field. A button that clears it appears with a
  value, unless the field is `required`, see [Fields](../../../components/controls/fields.md).
- `prefix-text` and `suffix-text` show a currency or a unit, for example. They are always visible.
- `maxlength` also shows a character counter.
- Without supporting text, no room is reserved for it, except in fields that are required or have a
  counter.
- Meant for dense interfaces that are mostly used with a mouse. For touch, use the Material design.
