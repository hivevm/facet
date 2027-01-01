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
- A **suggestion** shows in the empty field, muted: Tab or the right arrow takes it as the text, and
  typing drops it. It is no placeholder: it is a value offered, see
  [CMP-text-completions-and-suggestion](../../../docs/adr/CMP-text-completions-and-suggestion.md).
- With **completions**, the `<option>` children show in a list under the field once one types in
  it. The page sets them as the text changes, for example the commands after a `/`. The arrows
  mark one, Enter or Tab takes it and fires `completion` with its value in `detail.value`; unless
  the page cancels the event, the text becomes the value. Escape closes the list. The option
  marked is drawn as the active option of a list, never as a chosen one: no check mark, no color
  of a selected option, in forced colors no ring in Highlight. See
  [CMP-text-completions-and-suggestion](../../../docs/adr/CMP-text-completions-and-suggestion.md).

## Attributes
`value`, `maxlength`, `rows`, `max-rows`, `suggestion`, `completions` and `readonly`, besides
`name`, `label`, `supporting`, `error`, `required`, `disabled` and `variant`. `spellcheck`,
`autocapitalize`, `autocomplete` and `inputmode` on the element reach its input. See
[Fields](../fields.md) and [CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

```html
<h5-area-text label="Prompt" suggestion="Summarize the diff" completions>
  <option value="/compact">/compact</option>
  <option value="/config">/config</option>
</h5-area-text>
```
