# ADR 016: One anatomy for every field
Status: accepted (2026-12-26). Builds on [ADR 014](014-field-groups.md) and [ADR 015](015-actions-and-values.md).

The fields (text field, number field, combobox, date field, date range field, time field, color field) are one line with a value. Beside the
input, each had what it happened to need: the text field an optional icon before it, an icon or button of the application after it, and with
`clearable` a button that clears it; the fields with a picker a button for it, placed in three different ways; the number field nothing.

## Decision
- **Every field** has the same parts beside its input, markup in `components/shared/field-parts.ts`:
  - **before it** an optional icon, `<svg slot="leading-icon">`, in every field;
  - **after it** none, one or two buttons, in this order:
    - **clear** (`part="clear"`): empties the value. It appears when the field has a value and is not `required`. A press does not take the
      focus from the input. Its icon comes from the design (`clearIcon`), its name is the text `clear`;
    - **picker** (`part="button"`): opens the picker of the field (ADR 012). The combobox shows it as before, without a focus of its own.
- **Behavior:** `canClear` and `clear()` in `FieldBehavior` (`shared/field.ts`), for every field typed as text. The combobox has `empty()`:
  no text and no value, reported as a choice with `input` and `change`. The date range field empties both inputs.
- **Gone:** the attribute `clearable` and the slot `trailing-icon` of the text field. An action of the application belongs beside the field, not in it.
- **Look:** `sideStyles` in `shared/material/field.ts` and `compactSideStyles` in `shared/compact/field.ts`, the same for every field. The field is a row:
  icon, input, buttons. `--leading` and `--end` are the room before and after the input, which the label keeps to; with `multiple` the combobox
  places icon and buttons in the middle of its growing field. Every field specification has `icon`, `iconTarget` and `iconGap`, and the color `icon`.
  The picker styles (`picker-field.ts`) keep only the anchor of the picker and the hint of the format.

## Addendum: the file field
- The fields have an eighth member, the **file field** (`<h5-file-field>`): one file, shown as a chip in the place of the input. The button after it
  opens the choice of files of the system, the clear button removes the file. It is a field like the others: label, variants, supporting text,
  and the same parts beside the value. For several files and a large area to drop them onto, there is the file area.
- Its name is the old one of the file area (ADR 015). An application that still uses `<h5-file-field multiple>` gets one file only.
- Choosing, checking and removing files is `FileBehavior` in `components/shared/file.ts`, which both share. The file field has no text that
  is typed, so it builds on `FieldElement` and writes its field itself, with the parts of `field-parts.ts`. After clearing, the focus goes to its button.

## Addendum: the areas
- Of the areas, only the **text area** has the clear button, beside its first line: it holds one value like a field. The chip area, a combobox
  with several values, has none (`clearable` of the combobox), every chip removes its own value; nor have file area, checkbox group and radio group.

## Consequences
- A field without `required` and with a value can always be emptied with one press, also a date, a time, a color or a number.
- Breaking for the text field: `clearable` and `slot="trailing-icon"` have no effect any more.
- The label leaves room for the buttons there are, set by `--buttons` on the field.
- The color field shows its swatch in a button like that of the other pickers, with a state layer in Material.
