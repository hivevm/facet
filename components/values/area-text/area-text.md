## Purpose
A text area accepts several lines of input.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Use it when more than one line is usual, for example for a comment. For a single line, use a text
  field.
- `rows` is the height it starts with and hints at how much text is expected. It grows with the text
  up to `max-rows` lines, then it scrolls.
- Every field needs a label. The supporting text does not replace it.
- `maxlength` also shows a character counter.
- A button that clears the text appears beside the first line while there is a text, unless the text
  area is `required`.
- Set `error` for checks the field does not know. The message replaces the supporting text.

## Attributes
`value`, `maxlength`, `rows`, `max-rows` and `readonly`, besides `name`, `label`, `supporting`,
`error`, `required`, `disabled` and `variant`. `spellcheck`, `autocapitalize`, `autocomplete` and
`inputmode` on the element reach its input. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).
