## Purpose
Pickers show the values of one kind and let choose one of them: a color, later a day, a time or options. Each one stands on its own in
a page, and the field that needs it opens it beside its input: the color field the color picker. See ADR 011.

## In common
- **Value.** `value` in the format of its kind, regardless of the language; empty: none. `min`, `max` and `locale` for kinds that have
  an order or are written by the language, `disabled`.
- **Events.** `input` when something is chosen, `change` when it is final. Setting `value` triggers none.
- **Not part of a form.** A picker has no label, no message and no form value. In forms, use its field, which has them.
- **In a field.** The field writes the tag of its picker in its markup and decides where it opens. The renderer of the field loads the
  picker of the same design, so a field brings its picker and nothing else.
- **Focus.** The color picker takes the focus itself, on its first slider.

## Builds on
`PickerElement` in `components/shared/picker-element.ts`, on `FacetElement`. See ADR 011.
