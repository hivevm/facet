## Purpose
A segmented button lets people choose one of a few options that are all visible, for example to switch a view.

## Usage
- Use it for two to five options with short labels. For more options, use a select.
- The choice takes effect immediately.
- Set `label`. It is not visible, but screen readers announce it.
- Selecting several segments at once is not supported.

## Options
Options are ordinary `<option>` elements, as in the select.

```html
<h5-segmented-button label="View" value="week">
  <option value="day">Day</option>
  <option value="week">Week</option>
</h5-segmented-button>
```
