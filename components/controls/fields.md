## Purpose
Fields take one value in one line: text field, number field, option field, date field, date range
field, time field, color field and file field. They are as high as each other, so that they line up
in a form. Their tags begin with `h5-field-`, for example `h5-field-text`
([CMP-field-and-area-names](../../docs/adr/CMP-field-and-area-names.md)).

The [general field](field/field.md), `h5-field`, is none of them: it creates the one of its `type`,
for forms built from data ([CMP-field-by-type](../../docs/adr/CMP-field-by-type.md)).

## In common
- **Anatomy.** An input; before it an optional icon, `<svg slot="leading-icon">`; after it none, one
  or two buttons ([CMP-fields-on-one-base](../../docs/adr/CMP-fields-on-one-base.md)):
  - **Clear** empties the value. It appears when the field has a value and is not `required`; a
    required field cannot be emptied with one press. The focus stays in the input; in the file
    field, which has no input, it goes to its button.
  - **Picker** opens the picker of the field: the calendar, the times, the colors or the options. In
    the file field, it opens the choice of files of the system. Other buttons are not part of a
    field. The text field also has a prefix and a suffix, the date range field two inputs, the file
    field shows its file as a chip in the place of the input.
- **Frame.** Label, the line with the value, and below it the supporting text or the error.
  **filled** is the default in forms, **outlined** for many fields or a colored background. In
  Material the label is in the field and moves up when it has a value or the focus, in compact it is
  above the field.
- **Typed as text.** Except for the file field, the value is typed into the input and read in the
  format of its type, for example a date in the order of the locale. The value property always has
  the format of the type, such as `2025-05-14`, `14:30` or `#6750a4`. A text that is no value is an
  error once the field is left.
- **Name and description.** `label` names the field. Without it, `aria-label` or `aria-labelledby`
  on the element names its input, and the field shows no label, for example in a row of a settings
  list whose text names it: `<span id="lang">Language</span> <h5-select aria-labelledby="lang">…`.
  `aria-describedby` and `aria-description` describe it, read after the supporting text and the
  error. See [ACC-names-from-page](../../docs/adr/ACC-names-from-page.md).
- **Read-only.** `readonly` on text, number, date, date range, time and color field, and on the text
  area: the value is shown, can be selected and copied, and is sent with the form, but not changed,
  and not checked. The field stays in the tab order and has no clear button and no picker. Each
  design shows it in a frame of its own, distinct from `disabled`. Option field, select and file
  field have none, as their native counterparts. See
  [CMP-read-only-and-hints](../../docs/adr/CMP-read-only-and-hints.md).
- **Input hints.** `spellcheck`, `autocapitalize`, `autocomplete` and `inputmode` on the element
  reach the input, for paths, addresses or identifiers.
- **No placeholder.** It disappears as soon as something is typed and is often too faint to read. An
  example belongs in the supporting text; date and time fields show their format themselves.
- **Required and errors.** `required`, and `error` of the application for checks the field does not
  know. An error is shown when the field is left, `error` at once.
- **Enter** completes the input and submits the form.
- **Pickers.** Option field, date field, date range field, time field and color field open a picker
  beside them: options, a calendar, times or colors. It is a part of the field
  ([ARCH-views-render-into-host](../../docs/adr/ARCH-views-render-into-host.md)). ArrowDown opens
  it, Escape closes it.

## Builds on
The general field on `FacetElement`, as the component inside brings all the rest. The others on
`FieldElement` in `components/shared/control-element.ts`. Text, number, date, time and color field
write their field with `TypedFieldElement`, those with a picker with `PickerFieldElement`
(`components/shared/field-element.ts`), the option field with `OptionsFieldElement`. The date range
field has two inputs and writes its own, so does the file field, on `FileBehavior` in
`components/shared/file.ts`, shared with the file area. See
[CMP-fields-on-one-base](../../docs/adr/CMP-fields-on-one-base.md). Icon and buttons:
`components/shared/field-parts.ts`, the looks `sideStyles` and `compactSideStyles` in
`designs/<design>/field.ts`, see
[CMP-fields-on-one-base](../../docs/adr/CMP-fields-on-one-base.md).
