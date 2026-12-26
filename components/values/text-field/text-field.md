## Purpose
A text field accepts a single line of input.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label. The supporting text does not replace it.
- Set `error` for checks the field does not know, such as a name that is already taken. The message replaces the supporting text.
- **Icons**: `<svg slot="leading-icon">` explains the field, `slot="trailing-icon"` also takes an `h5-icon-button` with an action.
- `clearable` offers a button that clears the field. It replaces the trailing icon while there is a value.
- `prefix-text` and `suffix-text` show a currency or a unit, for example. They are visible as soon as the field has the focus or a value.
- `maxlength` also shows a character counter.

The measurements are **preliminary** until a specification drawing is available.
