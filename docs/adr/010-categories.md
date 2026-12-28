# ADR 010: Categories of components
Status: accepted (2026-12-26)

With more than thirty components, `components/<name>` no longer shows which of them belong together. Components that behave alike
also had the same code several times, above all the form: `formAssociated`, `attachInternals`, `disabled`, value and validity.

- Every component is in one of four categories, the folder `components/<category>/<name>`:
  - **controls**: simple components that take an action, an input or show a value. Button, fields, sliders, checkboxes, progress, badge.
  - **views**: show a set of data and select in it. List, tree, data table.
  - **containers**: organize other components. Tabs, dialog.
  - **others**: not in a category yet. Date field, date range field, time field, menu, tooltip, snackbar, theme editor.
- A category has a base class for its bindings in `components/shared`. `FacetElement` is the root of all of them: internals,
  events of the reactions, value and validity in the form. `ControlElement` adds the form and `disabled`, `FieldElement` label, supporting text,
  error and `required`. `ViewElement` has the label and the selection, `value` and `values`.
- The class follows the behavior, the folder the category. Where they differ, the behavior wins: tabs are a container, but share the choice
  of an option with segmented button and radio group (`ChoiceElement`). Date, date range and time field are in others, but are fields (`FieldElement`).
- Containers have no base class of their own: tabs and dialog share no behavior yet. It follows once there are containers that do.
- The category is not part of the package: the entry points stay `@hivevm/facet/<name>`, so a component can change its category
  without breaking an application.
- The catalog groups its navigation by category. It takes the category from the folder, there is no second list.
  Each category has a page, from `components/<category>/<category>.md`, with what its components have in common.
- Tags, properties, events and markup stay as they are. Only the bindings of components that had no `internals` now have one.

## Open
- Whether the base classes become entry points of the package, for projects that build their own components on them.
- Where the components in others belong. Menu, tooltip and snackbar could become a category for overlays.
  Date field, date range field and time field moved to controls with ADR 011.
- The controls are divided into actions and values by [ADR 015](015-actions-and-values.md).
- **navigation** joined with breadcrumbs, [ADR 036](036-breadcrumbs-and-entry-list.md): components that lead to another place.
