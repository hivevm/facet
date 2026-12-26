## Purpose
A time field accepts one time of day, typed or chosen from a list.

## Usage
- Every field needs a label.
- The value always has the format `14:30`, regardless of how it is shown. `min` and `max` have it too.
- The field writes times in the way that is usual for the language of the page, with 12 or 24 hours. Another one can be set with `locale`.
- `step` decides how many minutes lie between two suggestions. Every other time can still be typed.
- The suggestions are shown by the option list, see [Option list](option-list.html). The focus stays in the input.

```html
<h5-time-field label="Start" min="08:00" max="18:00" step="15"></h5-time-field>
```
