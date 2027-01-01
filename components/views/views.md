## Purpose
Views show a set of data and let people select in it: the options of a list, the nodes of a tree,
the rows of a data table. They are always visible, unlike the list of a select.

## In common
- **Selection.** `value` is the first selected entry, `values` all of them. Setting `value` selects
  this entry only. A change by the user is reported with `input`, then `change`.
- **Name.** `label` is shown above the view. Without one, the view needs an `aria-label` or
  `aria-labelledby`; `aria-describedby` describes it
  ([ACC-names-from-page](../../docs/adr/ACC-names-from-page.md)).
- **Keyboard.** The view is one stop for Tab. Inside it, the arrow keys move, Home and End go to the
  first and the last entry (in the data table: of the row), Space and Enter select.
- **Form.** List and tree are part of a form with `name`, `required` and `error`, like a field. The
  data table is not, its selection belongs to the application.

## Builds on
`ViewElement` in `components/shared/view-element.ts`. See
[CMP-categories-by-purpose](../../docs/adr/CMP-categories-by-purpose.md).
