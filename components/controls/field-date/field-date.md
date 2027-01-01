## Purpose
A date field accepts one date, typed or chosen from a calendar.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label.
- The value always has the format `2025-05-14`, regardless of how it is shown. `min` and `max` have
  it too.
- The field writes dates in the way that is usual for the language of the page. Another one can be
  set with `locale`.
- The calendar opens beside the field. In windows below 600 px it is a modal dialog in the middle.
- How a day is chosen, and that it is only a draft until OK: see
  [Calendar](../../shared/pickers/calendar/calendar.md). Cancel, Escape and a press outside of the
  calendar keep the date.
- Month and year have their own menus. For dates far away, such as a birthday, typing is still
  faster.
- For date and time, place a date field and a time field side by side. A period needs two date
  fields.

## Attributes
`value`, `min`, `max`, `locale` and `readonly`, besides `name`, `label`, `supporting`, `error`,
`required`, `disabled` and `variant`. `spellcheck`, `autocapitalize`, `autocomplete` and `inputmode`
on the element reach its input. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

```html
<h5-field-date label="Arrival" min="2025-05-01" max="2025-12-31" required></h5-field-date>
```
