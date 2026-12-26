## Purpose
Fields take one value in one line: text field, number field, combobox, date field, date range field, time field and color field.
They are as high as each other, so that they line up in a form.

## In common
- **Frame.** Label, the line with the value, and below it the supporting text or the error. **filled** is the default in forms, **outlined** for many fields or a colored background.
  In Material the label is in the field and moves up when it has a value or the focus, in compact it is above the field.
- **Typed as text.** The value is typed into the input and read in the format of its type, for example a date in the order of the locale.
  The value property always has the format of the type, such as `2025-05-14`, `14:30` or `#6750a4`. A text that is no value is an error once the field is left.
- **Required and errors.** `required`, and `error` of the application for checks the field does not know. An error is shown when the field is left, `error` at once.
- **Enter** completes the input and submits the form.
- **Pickers.** Combobox, date field, date range field, time field and color field open a picker beside them: options, a calendar, times or colors.
  It is a part of the field (ADR 012). ArrowDown opens it, Escape closes it.

## Builds on
`FieldElement` in `components/shared/control-element.ts`. Text, number, date, time and color field write their field with `TypedFieldElement`, those with a picker
with `PickerFieldElement` (`components/shared/field-element.ts`), the combobox with `OptionsFieldElement`. The date range field has two inputs and writes its own. See ADR 014.
