## Purpose
A date range field accepts a period: a start and an end date, typed or chosen in one calendar.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label. The two inputs are announced with it, as start date and end date.
- `start` and `end` always have the format `2025-05-14`, regardless of how they are shown. `min` and `max` have it too.
- In the calendar, the first day chosen is the start and the second one the end. Then the calendar closes. A day before the start becomes the new start.
- Until the end is chosen, the calendar shows the range up to the day under the pointer. Closing it before keeps the previous dates.
- Material 3 shows a date range picker as a modal dialog. This field opens the calendar beside the field instead, like the compact design, and takes over the days at once.
- In a form, the field has two entries under its name: the start, then the end.

```html
<h5-date-range-field label="Stay" name="stay" start="2025-05-14" end="2025-05-18" min="2025-05-01" required></h5-date-range-field>
```
