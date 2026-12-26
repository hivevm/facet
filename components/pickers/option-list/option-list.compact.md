## Purpose
An option list shows options and lets choose one of them, or with `multiple` several.

## Usage
- On its own in a page, or in the select, the combobox and the time field of the compact design, which open it beside the input.
- The options are `<option>` and `<optgroup>` children, as in a native select. `value` is the chosen one, `values` all of them with `multiple`.
- `query` shows only options whose label contains it. The combobox gives what is typed.
- On its own it takes the focus and announces the active option. A check mark shows the chosen options. Name it with `aria-label` or `aria-labelledby`.
- It is not part of a form. Use the select or the combobox in forms: they have a label, a message and the form value.

```html
<h5-option-list aria-label="Fruit" value="banana">
  <option value="apple">Apple</option>
  <option value="banana">Banana</option>
</h5-option-list>
```
