## Purpose
A select lets people choose one value from a fixed list. The list opens as a menu.

## Usage
- Every select needs a label. It always stands above the field.
- Use it for about five options or more. For fewer, a segmented button shows all of them at once. For a single yes or no, use a checkbox or a switch.
- Meant for dense interfaces that are mostly used with a mouse. For touch, use the Material select.

## Options
Options are ordinary `<option>` elements, optionally in an `<optgroup>`. They can be changed at any time.

```html
<h5-compact-select label="Size" name="size" value="m">
  <option value="s">Small</option>
  <option value="m">Medium</option>
</h5-compact-select>
```
