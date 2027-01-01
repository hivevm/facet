## Purpose
Radio buttons let people choose one of a few options. All options are visible, in an area like the
field of a text field.

## Usage
- Use it for about two to six options that people should compare, or with longer labels. For short
  labels, a segmented button takes less space, for many options, use a select.
- For several choices at once, use a checkbox area.
- Every group needs a label.
- Preselect the most common option. Leave the selection empty only if people have to decide
  themselves, then set `required`.

## Options
Radio buttons only make sense together, so the group is the component. Options are ordinary
`<option>` elements. They can be changed at any time.

```html
<h5-area-radio label="Delivery" name="delivery" value="standard">
  <option value="standard">Standard</option>
  <option value="express">Express</option>
</h5-area-radio>
```
