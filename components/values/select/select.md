## Purpose
A select lets people choose one value from a fixed list. The list opens as a menu.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every select needs a label.
- Use it for about five options or more, or where space is tight. For a single yes or no, use a
  checkbox or a switch.
- Material 3 has no combobox. A select covers fixed lists. To filter a long list by typing, use the
  option field.

## Options
Options are ordinary `<option>` elements, optionally in an `<optgroup>`. They can be changed at any
time.

```html
<h5-select label="Size" name="size" value="m">
  <option value="s">Small</option>
  <option value="m">Medium</option>
</h5-select>
```

Colors, item height and field dimensions follow the Material 3 tokens. The menu is the option list,
see [Option list](../../shared/pickers/option-list/option-list.md).

## Several options
With `multiple`, people select several options. The menu stays open, Enter or Space selects or
deselects the active option, and the field shows the selected options, separated by commas. `values`
has all of them, `value` the first one. As with a native select, `<option selected>` are selected at
first, and every selected option is an entry of its own in the form.

```html
<h5-select label="Toppings" name="toppings" multiple>
  <option value="cheese" selected>Cheese</option>
  <option value="olives">Olives</option>
  <option value="onions" selected>Onions</option>
</h5-select>
```

For a few options that people should see at once, use a checkbox area.
