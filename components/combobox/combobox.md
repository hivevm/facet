## Purpose
A combobox is an input with a list of options. Typing filters the list, so people find an option in a long list quickly.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every combobox needs a label.
- Use it for long lists, for example countries or products. For a short list that people should read in full, use a select.
- Without `free`, only an option can be the value. A text that is none of them is an error.
- With `free`, a text of its own is the value, for example a new tag. The options are suggestions.
- Material 3 has no combobox. Field and menu follow the select, so both look alike in a form.

## Options
Options are ordinary `<option>` elements, optionally in an `<optgroup>`. They can be changed at any time, for example with the results of a search on the server while typing.

```html
<h5-combobox label="Country" name="country" value="at">
  <option value="at">Austria</option>
  <option value="de">Germany</option>
  <option value="ch">Switzerland</option>
</h5-combobox>
```

The value changes when an option is taken over or the combobox is left, not with every character. Then `input` and `change` follow.
