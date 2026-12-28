## Purpose
Components that are not in a category yet. Menu, tooltip and snackbar appear above the page for a
moment, the theme editor changes the colors of the page. Chip, badge and tag are neither an action
nor a value control alone ([CMP-component-categories](../../docs/adr/CMP-component-categories.md)
and [DSGN-tones-by-meaning](../../docs/adr/DSGN-tones-by-meaning.md)).

## In common
- **Above the page.** Menu, tooltip and snackbar are popovers. They close with Escape and do not
  move the page. They may become a category of their own, for overlays.
- **Theme editor.** It changes the colors of the page and belongs to none of the others.
- **Chip.** Without further properties a small button, with `selectable` on or off and part of the
  form, with `removable` an entered value with a button that removes it.
- **Badge.** Shows that there is something new, or how much, on another component. It takes no
  input, is not part of the form and reports nothing.
- **Tag.** A short rounded label, with a dot of color for a state when it has a tone. Like the badge
  it takes no input; it stands on its own
  ([DSGN-tones-by-meaning](../../docs/adr/DSGN-tones-by-meaning.md)).

## Builds on
`FacetElement`, the chip on `ControlElement` and the toggle of checkbox and switch
(`ToggleBehavior`). See [CMP-component-categories](../../docs/adr/CMP-component-categories.md).
