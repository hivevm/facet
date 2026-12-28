## Purpose
An option field is a combobox: an input with a list of options. Typing filters the list, so people
find an option in a long list quickly.

## Usage
- **filled**: default in forms
- **outlined**: for many fields or a colored background
- Every option field needs a label.
- Use it for long lists, for example countries or products. For a short list that people should read
  in full, use a select.
- Without `free`, only an option can be the value. A text that is none of them is an error.
- With `free`, a text of its own is the value, for example a new tag. The options are suggestions.
- Material 3 has no combobox. Field and menu follow the select, so both look alike in a form. The
  menu is the option list, see [Option list](../../shared/pickers/option-list/option-list.md).

## Options
Options are ordinary `<option>` elements, optionally in an `<optgroup>`. They can be changed at any
time, for example with the results of a search on the server while typing.

## Attributes
`value`, `multiple` and `free`, besides `name`, `label`, `supporting`, `error`, `required`,
`disabled` and `variant`. It has no `readonly`, as a native select. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

```html
<h5-field-option label="Country" name="country" value="at">
  <option value="at">Austria</option>
  <option value="de">Germany</option>
  <option value="ch">Switzerland</option>
</h5-field-option>
```

The value changes when an option is taken over or the option field is left, not with every
character. Then `input` and `change` follow.

## Several values
With `multiple`, people choose several values. They are shown in the field, before the input. A
press on a value removes it, and so does Backspace in the empty input for the last one. Choosing an
option empties the input and keeps the list open. With `free` as well, Enter adds a typed text as a
value of its own, for example a new tag. `values` has all values, `value` the first one, and every
one is an entry of its own in the form.

```html
<h5-field-option label="Tags" name="tags" multiple free>
  <option value="design">Design</option>
  <option value="research">Research</option>
</h5-field-option>
```
