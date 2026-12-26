## Purpose
Areas take a value that needs more room than one line: text area, file area, chip area, checkbox group and radio group.
Their height follows what they hold, lines of text, files, chosen values or options. Their tags begin with `h5-area-`, for example `h5-area-text` (ADR 017).

## In common
- **Label, supporting text, error.** Like a field, an area has a label, and below it the supporting text or the error. Every area needs a label;
  in a checkbox group and a radio group it names the whole group.
- **Required and errors.** `required`: a text, a file, at least one chosen value or checked option, a chosen option. `error` of the application is shown at once,
  an error of the area when it is left.
- **Area.** Text area, chip area, checkbox group and radio group hold their content in an area like the field of a text field, **filled** or **outlined**;
  the file area in its drop area, with a dashed outline.
- **Clear button.** Only the text area has one, as the fields: with a text and when it is not `required`. The chip area and the file area remove
  every value with its own chip, the groups uncheck an option.
- **Height.** No fixed height: the text area grows with its text up to `max-rows`, the file area with the chips of its files, the chip area with the lines of its chips, the groups with their options.
  Place them below each other, not in a row with fields.
- **Enter** begins a new line in the text area and opens the choice of files in the file area. In the chip area it adds the active option or the typed value. In the groups it submits the form, as in a field; Space checks an option.

## Builds on
Text area on `TypedFieldElement`, file area and checkbox group on `FieldElement`, chip area on the combobox with `multiple` (`OptionsFieldElement`), whose chosen values it shows as `h5-chip` in the field, radio group on `ChoiceFieldElement` with the choice of the segmented button. See ADR 014.
