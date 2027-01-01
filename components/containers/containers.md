## Purpose
Containers organize other components: tabs divide content into panels, a dialog shows content above
the page.

## In common
- **Content as children.** The content is given as children: the panels of the tabs in slots named
  after their tab, the content and the actions of a dialog in its default slot and the slot
  `actions`.
- **Layout.** With `layout`, a [layout](../layouts/layouts.md) arranges the content of the dialog
  and of every tab. Without it, the content stands as the page has it.
- **Focus.** A container leads the focus: Tab goes from the selected tab into its panel, a dialog
  keeps the focus inside while it is open and returns it when it closes.
- **No value in the form.** Containers are not part of a form. The tabs report the selected tab with
  `input` and `change`, the dialog reports `closed`, with `returnValue`.

## Builds on
`FacetElement`. Tabs and dialog share no behavior yet, so there is no base class of the category.
The tabs share the choice of one option with segmented button and radio area, `ChoiceElement`. See
[CMP-categories-by-purpose](../../docs/adr/CMP-categories-by-purpose.md).
