## Purpose
A date range field accepts a period: a start and an end date, typed or chosen in one calendar.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label. The two inputs are announced with it, as start date and end date.
- `start` and `end` always have the format `2025-05-14`, regardless of how they are shown. `min` and
  `max` have it too.
- The range is chosen in the calendar, see
  [Date range](../../shared/pickers/date-range/date-range.md): first the start, then the end. Then
  the calendar closes. Closing it before keeps the previous dates.
- Material 3 shows a date range picker as a modal dialog. This field opens the calendar beside the
  field instead, like the compact design, and takes over the days at once.
- In a form, the field has two entries under its name: the start, then the end.

## Attributes
`start`, `end`, `min`, `max`, `locale` and `readonly`, besides `name`, `label`, `supporting`,
`error`, `required`, `disabled` and `variant`. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

```html
<h5-field-date-range label="Stay" name="stay" start="2025-05-14" end="2025-05-18" min="2025-05-01" required></h5-field-date-range>
```
