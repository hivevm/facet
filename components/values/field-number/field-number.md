## Purpose
A number field accepts a number, such as a quantity, an amount or a measurement. It shows the number
in the format of the locale.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label. Name the unit in it, for example "Weight (kg)".
- `min`, `max` and `step` limit the numbers. The arrow keys move by one step, Page up and Page down
  by ten.
- `step="0.01"` always shows two decimals, for amounts. `step="any"` allows every number.
- For a number that is chosen rather than typed, for example a volume, use a slider. For identifiers
  such as postal codes or phone numbers, use a text field: they are not numbers to calculate with.
- Material 3 has no number field. The field is the text field without icons.

## Value
The value is written as in JavaScript, regardless of the locale: `1234.5`. The field shows `1,234.5`
in English and `1.234,5` in German. It is empty while the text is not a number.

## Attributes
`value`, `min`, `max`, `step`, `locale` and `readonly`, besides `name`, `label`, `supporting`,
`error`, `required`, `disabled` and `variant`. `spellcheck`, `autocapitalize`, `autocomplete` and
`inputmode` on the element reach its input. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

```html
<h5-field-number label="Quantity" name="quantity" value="1" min="1" max="99"></h5-field-number>
<h5-field-number label="Price (€)" name="price" step="0.01" locale="de"></h5-field-number>
```
