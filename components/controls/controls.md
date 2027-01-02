## Purpose
Controls enter or show one datum, or trigger one action: buttons, checkboxes, switches, choices of
options, sliders, fields for text, numbers, dates, times, colors and files, and the chip. Progress,
badge and tag only show. See
[CMP-control-groups](../../docs/adr/CMP-control-groups.md).

The catalog shows them in five groups, each with a page of its own:

- [Actions](actions.md) trigger something.
- [Fields](fields.md) take one value in one line.
- [Areas](areas.md) take a value that needs more room.
- [Choices](choices.md) set a value from what is given, without typing.
- [Indicators](indicators.md) only show.

The group is only an order in the catalog. It is part of no import, and only fields and areas carry
it in their name.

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
- **Name and description.** The text names a button, an icon button needs its `aria-label`.
  `aria-haspopup`, `aria-expanded` and `aria-description` of a button are set on the element.
  `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-description` on the element reach
  the control inside, also with ids of the page. A visible `label` goes before them, the supporting
  text before the description from the page. See
  [ACC-names-from-page](../../docs/adr/ACC-names-from-page.md).
- **Focus.** The focus goes to the native control inside, so that a surrounding `<label>` and
  `focus()` reach it. Icon button, checkbox and switch are the exceptions: the element itself is the
  control. Indicators take no focus.

## Builds on
`ControlElement` in `components/shared/control-element.ts`; button and icon button share
`ButtonBehavior` ([CMP-buttons-and-icon-buttons](../../docs/adr/CMP-buttons-and-icon-buttons.md)).
The fields on `FieldElement`. Text field, text area, number, date, time and color field on
`TypedFieldElement` in `components/shared/field-element.ts`, the binding of `FieldBehavior`
([CMP-fields-share-anatomy](../../docs/adr/CMP-fields-share-anatomy.md)); those with a picker on
`PickerFieldElement`. Select and option field on `OptionsFieldElement` in
`components/shared/options-field-element.ts`. Segmented button and radio area on
`ChoiceFieldElement`; they share the choice of one option with the tabs, `ChoiceElement`. The chip
shares the toggle of checkbox and switch (`ToggleBehavior`). Progress, badge and tag on
`FacetElement`. See [CMP-control-groups](../../docs/adr/CMP-control-groups.md).
