## Purpose
A time field accepts one time of day, typed or chosen on a clock.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every field needs a label.
- The value always has the format `14:30`, regardless of how it is shown. `min` and `max` have it too.
- The field writes times in the way that is usual for the language of the page, with 12 or 24 hours. Another one can be set with `locale`.
- The button opens the time picker in a dialog, see [Time picker](time-picker.html). With `mode="input"` it starts with inputs instead of the dial.
- Nothing changes until people confirm with OK. Cancel, Escape and a press outside of the dialog keep the time.

```html
<h5-time-field label="Start" min="08:00" max="18:00"></h5-time-field>
```
