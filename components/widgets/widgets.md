## Purpose
Widgets do a task of their own: breadcrumbs lead back along the path to the current place, an entry
list offers things to open, a menu offers actions, a tooltip and a snackbar tell something for a
moment, and the theme editor changes the colors of the page. See
[CMP-categories-by-purpose](../../docs/adr/CMP-categories-by-purpose.md).

## In common
- **Lead to another place.** Breadcrumbs and entry list are each a `nav` landmark, named by its
  `label` or by the page, with a list of the places it leads to. The current place is marked with
  `aria-current`, and is no action. An `<a>` child is followed by the browser, an `<option>` child
  is reported with `action`, which can be cancelled for a link too
  ([CMP-entry-list-and-breadcrumbs](../../docs/adr/CMP-entry-list-and-breadcrumbs.md)).
- **Above the page.** Menu, tooltip and snackbar are popovers. They close with Escape and do not
  move the page.
- **Theme editor.** It changes the colors of the page.
- **Not in a form.** No widget is part of a form.

## Builds on
`FacetElement`. See [CMP-categories-by-purpose](../../docs/adr/CMP-categories-by-purpose.md).
