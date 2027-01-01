## Purpose
Controls enter or show one datum, or trigger one action: buttons, checkboxes, switches, choices of
options, sliders, fields for text, numbers, dates, times, colors and files, and the chip. Progress,
badge and tag only show. See
[CMP-categories-by-purpose](../../docs/adr/CMP-categories-by-purpose.md).

The catalog shows two groups among them: the **fields**, one line with label, supporting text and
error (text, number, option field, date, date range, time, color and file field), and the **areas**,
which take more room (text area, file area, chip area, checkbox area, radio area). The others stand
beside them.

## In common
- **Actions.** Button and icon button trigger exactly one action and have no value. `type="submit"`
  sends the form, `type="reset"` resets it, `disabled` stops them, like a native button. A press,
  Enter and Space give `click`; there is no `input`. An icon button with `toggle` is on or off, and
  fires `change` when a press flips `pressed`; that state is not sent with the form
  ([CMP-toggles-and-filled-icon-buttons](../../docs/adr/CMP-toggles-and-filled-icon-buttons.md)).
  The button passes the focus to the native button inside; the icon button is the button itself
  ([CMP-icon-button-matches-button](../../docs/adr/CMP-icon-button-matches-button.md)).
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
- **Chip.** Without further properties a small button, with `selectable` on or off and part of the
  form, with `removable` an entered value with a button that removes it.
- **Name and description.** The text names a button, an icon button needs its `aria-label`.
  `aria-haspopup`, `aria-expanded` and `aria-description` of a button are set on the element.
  `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-description` on the element reach
  the control inside, also with ids of the page. A visible `label` goes before them, the supporting
  text before the description from the page. See
  [ACC-names-from-page](../../docs/adr/ACC-names-from-page.md).
- **Focus.** The focus goes to the native control inside, so that a surrounding `<label>` and
  `focus()` reach it. The icon button is the one exception: it is the button itself.
- **Show only.** Progress, badge and tag take no input, are not part of the form and report
  nothing. The badge shows that there is something new, or how much, on another component. The tag
  is a short rounded label, with a dot of color for a state when it has a tone
  ([DSGN-tones-by-meaning](../../docs/adr/DSGN-tones-by-meaning.md)).

## Builds on
`ControlElement` in `components/shared/control-element.ts`; button and icon button share
`ButtonBehavior`
([CMP-icon-button-matches-button](../../docs/adr/CMP-icon-button-matches-button.md)).
The fields on `FieldElement`. Text field, text area, number, date, time and color field on
`TypedFieldElement` in `components/shared/field-element.ts`, the binding of `FieldBehavior`
([CMP-fields-share-anatomy](../../docs/adr/CMP-fields-share-anatomy.md)); those with a picker on
`PickerFieldElement`. Select and option field on `OptionsFieldElement` in
`components/shared/options-field-element.ts`. Segmented button and radio area share the choice of
one option with the tabs, `ChoiceFieldElement`. The chip shares the toggle of checkbox and switch
(`ToggleBehavior`). Progress, badge and tag on `FacetElement`. See
[CMP-categories-by-purpose](../../docs/adr/CMP-categories-by-purpose.md).
