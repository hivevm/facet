## Purpose
A date field accepts one date, typed or chosen from a calendar.

## Usage
- Every field needs a label.
- The value always has the format `2025-05-14`, regardless of how it is shown. `min` and `max` have
  it too.
- The field writes dates in the way that is usual for the language of the page. Another one can be
  set with `locale`.
- The calendar opens beside the field. How a day is chosen: see
  [Calendar](../../shared/pickers/calendar/calendar.md).
- For dates far away, such as a birthday, typing is faster.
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
