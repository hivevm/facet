# ADR 015: Actions and value controls
Status: accepted (2026-12-26). Divides the category `controls` of [ADR 010](010-categories.md).

With the fields of ADR 011, `controls` held 22 components, and two kinds of them: those that trigger an action, and those that
show or change a value. They differ in what matters most to someone who uses them: whether there is a value, events `input` and `change`,
an entry in the form, validation and `required`.

## Decision
- **`actions`**: trigger exactly one action and have no value. Button and icon button.
- **`values`**: show one value or let people change it. Segmented button, checkbox, checkbox group, switch, radio group, slider, range slider,
  text field, text area, number field, date field, date range field, time field, select, combobox, color field, file field, and progress,
  which only shows its value.
- **`controls`** stays, for now, for what is neither alone:
  - the chip is an action, a filter or an entered value, by its properties;
  - the badge marks another component, it is not a value of its own.
- As with ADR 010, the category is the folder: `components/actions/<name>`, `components/values/<name>`. Each has its description
  (`actions.md`, `values.md`) and a page in the catalog, which lists them in the order actions, values, controls, views, containers, others.
- Base classes do not change: actions and values build on `ControlElement`, the fields on `FieldElement` (ADR 014).

## Consequences
- The entry points of the package stay `@hivevm/facet/<name>`: nothing changes for applications.
- Imports between components that are now in different categories have one level more, for example the text field and its icon button.

## Open
- Where chip and badge belong for good. The chip could be split by its use, the badge could become a part of the components it marks.
