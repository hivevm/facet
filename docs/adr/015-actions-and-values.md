# ADR 015: Actions and value controls
Status: accepted (2026-12-26). Replaces the category `controls` of [ADR 010](010-categories.md).

With the fields of ADR 011, `controls` held 22 components, and two kinds of them: those that trigger an action, and those that
show or change a value. They differ in what matters most to someone who uses them: whether there is a value, events `input` and `change`,
an entry in the form, validation and `required`.

## Decision
- **`actions`**: trigger exactly one action and have no value. Button and icon button.
- **`values`**: show one value or let people change it. Segmented button, checkbox, checkbox group, switch, radio group, slider, range slider,
  text field, text area, number field, date field, date range field, time field, select, combobox, color field, file area, and progress,
  which only shows its value.
- **`others`** takes, for now, what is neither alone, and there is no category `controls` any more:
  - the chip is an action, a filter or an entered value, by its properties;
  - the badge marks another component, it is not a value of its own.
- As with ADR 010, the category is the folder: `components/actions/<name>`, `components/values/<name>`. Each has its description
  (`actions.md`, `values.md`) and a page in the catalog, which lists them in the order actions, values, views, containers, others.
- Base classes do not change: actions and values build on `ControlElement`, the fields on `FieldElement` (ADR 014).

### Groups among the values
- The catalog shows the values in groups: **Fields** (text field, number field, combobox, date field, date range field, time field,
  color field) and **Areas** (text area, file area, chip area, checkbox group, radio group). The others, select among them, stand beside the groups.
- Each group is described in `components/values/<group>.md`, `fields.md` and `areas.md`: what its components have in common.
  It has a page in the catalog, linked from the navigation and from the page of the values.
- **The file field is the file area:** tag `<h5-file-area>`, folder `components/values/file-area`, classes `FileAreaElement` and `H5FileArea`,
  entry point `@hivevm/facet/file-area`. It takes as much room as a text area, not one line. Older ADRs keep the name file field.
- The groups are only in the catalog: `GROUPS` in `catalog/generate.ts`. The folders stay `components/values/<name>`, so that a group
  can change without moving a component. This is the one list beside the folders that ADR 010 avoids; the catalog fails if a component
  named in it is not in its category.

## Consequences
- The entry points of the package stay `@hivevm/facet/<name>`: the categories change nothing for applications.
  The new name of the file area does: `<h5-file-field>` and `@hivevm/facet/file-field` no longer take several files. Since ADR 016 they are
  a field for one file.
- Imports between components that are now in different categories have one level more, for example the text field and its icon button.

## Open
- Where chip and badge belong for good. The chip could be split by its use, the badge could become a part of the components it marks.
