## Purpose
A text field accepts a single line of input.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label. The supporting text does not replace it.
- Set `error` for checks the field does not know, such as a name that is already taken. The message
  replaces the supporting text.
- **Icon**: `<svg slot="leading-icon">` explains the field. A button that clears it appears with a
  value, unless the field is `required`, see [Fields](../fields.md).
- `prefix-text` and `suffix-text` show a currency or a unit, for example. They are visible as soon
  as the field has the focus or a value.
- `maxlength` also shows a character counter.

## Attributes
`value`, `maxlength`, `pattern`, `prefix-text`, `suffix-text` and `readonly`, besides `name`,
`label`, `supporting`, `error`, `required`, `disabled` and `variant`. A value that does not match
`pattern` is an error, and `title` explains the format in its message. `spellcheck`,
`autocapitalize`, `autocomplete` and `inputmode` on the element reach its input. See
[Fields](../fields.md) and [CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

The measurements are **preliminary** until a specification drawing is available.
