## Purpose
A chip area takes several values out of many options. They are chosen in an
[option field](../field-option/field-option.md) with several values, which filters its options while
typing, and each chosen value is a chip in its field, before the input, with a button that removes
it. The field grows with the chips. Use it when there are more options than a
[checkbox area](../area-checkbox/area-checkbox.md) can show, or when people also add values of their
own.

## Usage
- Every chip area needs a label.
- Type to filter the options, Enter or a press adds one, and the list stays open for the next. A
  chosen option in the list removes it again.
- **Chips**: one for every value, in the order of the options. Its button, or Delete and Backspace
  on it, removes the value, and the focus moves on to the next chip. Backspace in the empty input
  removes the last one.
- `free` also takes typed values that are none of the options, with Enter.
- There is no clear button: every chip removes its own value. Of the areas, only the text area has
  one.
- **filled** is the default in forms, **outlined** for many fields or a colored background.
- Material 3 has no chip area. It is a filled or outlined text field with input chips in it.

## Values
Like a select with `multiple`: the options are `<option>` children, `values` is the array of the
chosen values, and every one is an entry of its own in the form.

```html
<h5-area-chip label="Languages" name="languages">
  <option value="de" selected>German</option>
  <option value="en" selected>English</option>
  <option value="fr">French</option>
</h5-area-chip>
```

`formData.getAll('languages')` gives `["de", "en"]`.
