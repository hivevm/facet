## Purpose
A checkbox group lets people choose any number of options from a few. All options are visible, in an area like the field of a text field.

## Usage
- Use it for about two to eight options. For one choice out of several, use a radio group; for a single yes or no, a checkbox.
- Every group needs a label. With `required`, at least one option has to be checked.
- For many options, or where space is tight, filter chips or a [chip area](chip-area.html) take less room.
- **filled** is the default in forms, **outlined** for many fields or a colored background. In Material the label is at the top of the area, in compact above it.

## Options
Options are ordinary `<option>` elements, those with `selected` are checked at first. They can be changed at any time.

```html
<h5-checkbox-group label="Toppings" name="toppings">
  <option value="cheese" selected>Cheese</option>
  <option value="olives">Olives</option>
  <option value="basil">Basil</option>
</h5-checkbox-group>
```

The property `value` is an array of the checked values, for example `['cheese', 'basil']`. In the form, each of them is an entry of its own,
as with native checkboxes of the same name: `formData.getAll('toppings')`.
