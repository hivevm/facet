## Purpose
Navigation leads to another place: breadcrumbs lead back along the path to the current one, an entry
list offers things to open.

## In common
- **A navigation with a name.** Each is a `nav` landmark, named by its `label` or by the page, with
  a list of the places it leads to.
- **The current place** is marked with `aria-current`, and is no action.
- **Links or actions.** An `<a>` child is followed by the browser, an `<option>` child is reported
  with `action`, which can be cancelled for a link too. Nothing is part of a form.

## Builds on
`FacetElement`. See [CMP-component-categories](../../docs/adr/CMP-component-categories.md) and
[CMP-navigation-category](../../docs/adr/CMP-navigation-category.md).
