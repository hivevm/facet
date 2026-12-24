## Purpose
A select lets people choose one value from a fixed list. The list opens as a menu.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every select needs a label.
- Use it for about five options or more, or where space is tight. For a single yes or no, use a checkbox or a switch.
- Material 3 has no component called combobox. A select covers fixed lists. Typing to filter would be an autocomplete, which does not exist here yet.

## Options
Options are ordinary `<option>` elements, optionally in an `<optgroup>`. They can be changed at any time.

```html
<h5-select label="Size" name="size" value="m">
  <option value="s">Small</option>
  <option value="m">Medium</option>
</h5-select>
```

Colors, item height and field dimensions follow the Material 3 tokens. The maximum menu height is our own choice.
