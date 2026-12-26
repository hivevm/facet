## Purpose
Areas take a value that needs more room than one line: text area, file area, checkbox group and radio group.
Their height follows what they hold, lines of text, files or options.

## In common
- **Label, supporting text, error.** Like a field, an area has a label, and below it the supporting text or the error. Every area needs a label;
  in a checkbox group and a radio group it names the whole group.
- **Required and errors.** `required`: a text, a file, at least one checked option, a chosen option. `error` of the application is shown at once,
  an error of the area when it is left.
- **Height.** No fixed height: the text area grows with its text up to `max-rows`, the file area with its list, the groups with their options.
  Place them below each other, not in a row with fields.
- **Enter** begins a new line in the text area and opens the choice of files in the file area. In the groups it submits the form, as in a field; Space checks an option.

## Builds on
Text area on `TypedFieldElement`, file area and checkbox group on `FieldElement`, radio group on `ChoiceFieldElement` with the choice of the segmented button. See ADR 014.
