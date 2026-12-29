## Purpose
A time field accepts one time of day, typed or chosen on a clock.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label.
- The value always has the format `14:30`, regardless of how it is shown. `min` and `max` have it
  too.
- The field writes times in the way that is usual for the language of the page, with 12 or 24 hours.
  Another one can be set with `locale`.
- The button opens the time picker, see
  [Time picker](../../shared/pickers/time-picker/time-picker.md). With `mode="input"` it starts with
  inputs instead of the dial.
- Nothing changes until people confirm with OK. Cancel, Escape and a press outside of the time
  picker keep the time.

## Attributes
`value`, `min`, `max`, `locale`, `mode` and `readonly`, besides `name`, `label`, `supporting`,
`error`, `required`, `disabled` and `variant`. `spellcheck`, `autocapitalize`, `autocomplete` and
`inputmode` on the element reach its input. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

```html
<h5-field-time label="Start" min="08:00" max="18:00"></h5-field-time>
```
