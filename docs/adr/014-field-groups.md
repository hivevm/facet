# ADR 014: Fields in three groups
Status: accepted (2026-12-26). Builds on [ADR 011](011-fields-and-pickers.md) and [ADR 012](012-internal-pickers.md).

Most fields are one input, with or without a button that opens a picker. Their behavior is shared already (`FieldBehavior`, ADR 011),
their markup is not: text field, number field, color field and `DateTimeElement` each write the frame with input, label and supporting
text themselves, and select and combobox each write the same properties, options, form and menu. Where markup is written twice, it differs:
- `aria-required` only in number and color field, `autocomplete="off"` in some fields and not in others;
- the color field rebuilds what `PickerBehavior` has: opening, closing, and a choice that closes and completes; and the input, button and popup of
  `DateTimeElement`, only without limits and locale;
- `DateTimeElement` still has the kind `listbox` of a time list that ADR 012 removed, and both picker behaviors have an empty `opening()`.

## Decision
The fields form three groups. Within a group, the binding writes the markup once; a field gives only what is its own.

| Group | Fields | Shared | Own |
|---|---|---|---|
| **A: one input** | text field, number field; date, time and color field | `TypedFieldElement.render()`: frame, input, label, supporting text | attributes of the input, what is before and after it, keyboard |
| **B: one input with a picker** | date field, time field, color field | `PickerFieldElement`: the button that opens and the popup; `PickerBehavior`: opening, closing, choosing | the content of the button, the picker. Date and time: limits and locale (`DateTimeElement`, `DateTimeBehavior`) |
| **C: a choice of options** | select, combobox | `OptionsFieldElement`: `value`, `values`, `multiple`, the options, form, reset and the menu with the option list | select: no input; combobox: filter, `free`, chips |

The text area, the date range field and the file field stay on their own: a `<textarea>`, two inputs, no input to type in.
The text area keeps the frame of the text field in its look.

### A: one input
- `TypedFieldElement.render()` writes `<div part="field">`, the input, the label and what is below. A field gives
  - `inputAttributes()`: `role`, `inputmode`, `autocomplete`, `spellcheck`, `autocapitalize`, `placeholder`, `maxlength`, `aria-value*`, `aria-describedby`.
    Lit binds no spread of attributes, so these are named one by one; one not given is not set.
  - `beforeInput()` and `afterInput()`: what is before and after the input in the field, for example icons and affixes of the text field, the button of a picker.
  - `below()`: supporting text and error, the text field also its counter; `popup()`: what opens beside the field.
  - `onKey()`: Enter completes and sends the form; a field adds its keys.
- **Completing:** an input without a picker completes when it is left (`blur`). One with a picker completes on `change` and when the focus
  leaves the whole field, not when it moves into the picker.
- **ARIA alike:** `required` on the input, no `aria-required` beside it: the native attribute is announced. `aria-invalid` and `aria-describedby="support"` in every field.

### B: one input with a picker
- `PickerBehavior` (`shared/picker.ts`) has `open`, `close`, `toggle`, `reset` and `confirmChoice()`: a value of the picker, completed, and it closes.
  `DateTimeBehavior` adds `min`, `max`, the hint of the format and the checks of the limits. The color field builds on `PickerBehavior`,
  date and time field on `DateTimeBehavior`. `opening()` is gone. The actions of the specifications stay: `pick` of the date field, `confirm` of time and color field.
- `PickerFieldElement` writes the button after the input (`trigger()` gives its content: an icon or the swatch of the color) and the popup (`popup()`),
  with `id="popup"` for `aria-controls`. In every picker field, ArrowDown opens and Escape closes; from the picker, the focus goes back to the button.
- `DateTimeElement` keeps `min`, `max`, `locale` and the hint of the format. The kind `listbox` is gone.

### C: a choice of options
- `OptionsFieldElement` (`shared/options-field-element.ts`) has the properties `variant`, `value`, `values` and `multiple`, reads the options from
  `<option>` and `<optgroup>`, gives form value and validity, resets to the initial values, and opens the menu with the option list (ADR 012).
- The behaviors stay as they are, on `ListBehavior`. The element names what it needs of them in an interface.
- Select and combobox write their field themselves: the select has a `<div role="combobox">` instead of an input, the combobox chips.

## Consequences
- A field of group A or B is its properties, its attributes of the input and its keys; markup, ARIA and completing are in one place.
- The looks do not change: the parts and classes stay. The popup of the color field has the id `popup` instead of `panel`.
- The color field gets ArrowDown, which opens its picker. After Escape in the picker the focus goes back to the button also in the time field; after Escape in the input it stays there, also in date and color field.
- The behavior tests stay; those of the color field test the shared `PickerBehavior` as well.
