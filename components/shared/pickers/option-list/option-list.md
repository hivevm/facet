## Purpose
The option list shows the options of a field in the menu that opens below it.

## Usage
- A part of the select and the option field. Not an element of its own
  ([ARCH-views-render-into-host](../../../../docs/adr/ARCH-views-render-into-host.md)).
- The options are the `<option>` and `<optgroup>` children of the field. Options of a group follow
  each other under its name.
- The focus stays in the input of the field, which moves the active option with the keys and names
  it with `aria-activedescendant`.
- Chosen options have the color of the selection. A long text is shortened with … .
- The height is limited, so that the list has room below or above the field.

## In the code
`optionList()` in `shared/pickers/option-list/view.ts` only renders the options. The field keeps the
active option and the choice, see `shared/list.ts`. The look comes from
`frame.ts` beside it without a design, and from `designs/<design>/option-list.ts` in each design.
