## Purpose
Value controls show one value or let people change it: checkboxes, switches, choices of options,
sliders and fields for text, numbers, dates, times, colors and files. Progress only shows its value.
See [CMP-component-categories](../../docs/adr/CMP-component-categories.md).

The catalog shows two groups among them: the **fields**, one line with label, supporting text and
error (text, number, option field, date, date range, time, color and file field), and the **areas**,
which take more room (text area, file area, chip area, checkbox area, radio area). The others stand
beside them.

## In common
- **Part of a form.** Every control that takes input is a form control like a native one: `name`,
  `disabled`, validation, reset and `FormData`. Several values, such as those of a multiple select,
  are an entry each under the same name.
- **Value and events.** The value is a property, `value` or, where the value is a state, `checked`
  or `selected`. A range has `start` and `end`. A change by the user is reported with `input` while
  it happens and `change` when it is completed. Setting a property reports nothing.
- **Fields.** Controls with a label, a supporting text and an error message share `label`,
  `supporting`, `error` and `required`. An error is shown when the field is left, `error` of the
  application at once. Enter in a field submits its form.
- **Pickers.** Date field, date range field, time field, color field, select and option field open a
  picker beside them: a calendar, times, colors or options. Material shows the times always, and the
  calendar in narrow windows, in a modal dialog. The pickers are parts of the fields, not components
  of their own, and are described in the chapter "Pickers" of the catalog: the pages of the fields
  only refer to them. See [CMP-fields-share-anatomy](../../docs/adr/CMP-fields-share-anatomy.md) and
  [ARCH-views-render-into-host](../../docs/adr/ARCH-views-render-into-host.md).
- **Name and description.** `aria-label`, `aria-labelledby`, `aria-describedby` and
  `aria-description` on the element reach the control inside, also with ids of the page. A visible
  `label` goes before them, the supporting text before the description from the page. See
  [ACC-names-from-page](../../docs/adr/ACC-names-from-page.md).
- **Focus.** The focus goes to the native control inside, so that a surrounding `<label>` and
  `focus()` reach it.
- **Show only.** Progress takes no input, is not part of the form and reports nothing.

## Builds on
`ControlElement` in `components/shared/control-element.ts`, the fields on `FieldElement`. Text
field, text area, number, date, time and color field on `TypedFieldElement` in
`components/shared/field-element.ts`, the binding of `FieldBehavior`
([CMP-fields-share-anatomy](../../docs/adr/CMP-fields-share-anatomy.md)); those with a picker on
`PickerFieldElement`. Select and option field on `OptionsFieldElement` in
`components/shared/options-field-element.ts`. See
[CMP-fields-share-anatomy](../../docs/adr/CMP-fields-share-anatomy.md). Progress on `FacetElement`.
Segmented button and radio area share the choice of one option with the tabs, `ChoiceFieldElement`.
See [CMP-component-categories](../../docs/adr/CMP-component-categories.md).
