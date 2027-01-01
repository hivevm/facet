## Purpose
Areas take a value that needs more room than one line: text area, file area, chip area, checkbox
area and radio area. Their height follows what they hold, lines of text, files, chosen values or
options. Their tags begin with `h5-area-`, for example `h5-area-text`
([CMP-field-and-area-names](../../docs/adr/CMP-field-and-area-names.md)).

## In common
- **Label, supporting text, error.** Like a field, an area has a label, and below it the supporting
  text or the error. Every area needs a label; in a checkbox area and a radio area it names the
  whole group. Where a text of the page names it, `aria-labelledby` or `aria-label` takes the place
  of `label` ([ACC-names-from-page](../../docs/adr/ACC-names-from-page.md)).
- **Required and errors.** `required`: a text, a file, at least one chosen value or checked option,
  a chosen option. `error` of the application is shown at once, an error of the area when it is
  left.
- **Area.** Text area, chip area, checkbox area and radio area hold their content in an area like
  the field of a text field, **filled** or **outlined**; the file area in its drop area, with a
  dashed outline.
- **Clear button.** Only the text area has one, as the fields: with a text and when it is not
  `required`. The chip area and the file area remove every value with its own chip, the groups
  uncheck an option.
- **Height.** No fixed height: the text area grows with its text up to `max-rows`, the file area
  with the chips of its files, the chip area with the lines of its chips, the groups with their
  options. Place them below each other, not in a row with fields.
- **Enter** begins a new line in the text area and opens the choice of files in the file area. In
  the chip area it adds the active option or the typed value. In the groups it submits the form, as
  in a field; Space checks an option.

## Builds on
Text area on `TypedFieldElement`, file area and checkbox area on `FieldElement`, chip area on the
option field with `multiple` (`OptionsFieldElement`), whose chosen values it shows as `h5-chip` in
the field, radio area on `ChoiceFieldElement` with the choice of the segmented button. See
[CMP-fields-share-anatomy](../../docs/adr/CMP-fields-share-anatomy.md).
