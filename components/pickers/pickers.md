## Purpose
Pickers show the values of one kind and let choose one of them: a day or a range of days, a color, a time, options. Each one
stands on its own in a page, and the field that needs it opens it beside its input: the date field and the date range field the calendar,
the color field the color picker, the time field of Material the time picker, select, combobox and the time field of compact the option list. See ADR 011.

## In common
- **Value.** `value` in the format of its kind, regardless of the language; empty: none. `min`, `max` and `locale` for kinds that have
  an order or are written by the language, `disabled`.
- **Events.** `input` when something is chosen, `change` when it is final; without confirming both together. `cancel` when the choice is
  given up with Cancel. Setting `value` triggers none.
- **Not part of a form.** A picker has no label, no message and no form value. In forms, use its field, which has them.
- **In a field.** The field writes the tag of its picker in its markup and decides where it opens. The renderer of the field loads the
  picker of the same design, so a field brings its picker and nothing else.
- **Confirming.** With `confirm`, the calendar of Material keeps a chosen day as a draft until OK. The time picker always does. The buttons
  belong to the picker.
- **Focus.** The pickers take the focus themselves: the calendar on the day that the keyboard is on, the color picker on its first slider, the time picker on the dial or the input of the hour.
  In a field, the option list does not: the focus stays in the input, which passes on the keys and names the active option with
  `aria-activedescendant` (`controlled`). On its own, the option list takes the focus.
- **Light DOM.** The option list renders its options in its light DOM, not in a shadow root, so that they lie in the tree of the field and
  `aria-activedescendant` reaches them. Its renderer adds its styles to the root it is in, with selectors that begin with its tag. In a field,
  the styles of the field give the options their look, as before, and `::part(option)` of the field still reaches them.
- **A new one every time.** A field creates its picker anew whenever it opens, so that it starts at the value.

## Builds on
`PickerElement` in `components/shared/picker-element.ts`, on `FacetElement`. See ADR 011.
