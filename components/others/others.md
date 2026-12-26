## Purpose
Components that are not in a category yet. Most of them appear above the page for a moment: the menu with its actions, the tooltip,
the snackbar, and the calendar or the times of date field, date range field and time field.

## In common
- **Above the page.** Menu, tooltip, snackbar and the pickers of the fields are popovers. They close with Escape and do not move the page.
- **Fields.** Date field, date range field and time field are fields like those of the controls: `label`, `supporting`, `error`, `required`
  and the form. They will move to the controls, with calendar and time picker as components of their own, see ADR 011.
- **Theme editor.** It changes the colors of the page and belongs to none of the others.

## Builds on
The fields on `FieldElement`, the others on `FacetElement`. See ADR 010.
