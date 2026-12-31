## Purpose
Actions trigger exactly one action and have no value: button and icon button. See
[CMP-component-categories](../../docs/adr/CMP-component-categories.md).

## In common
- **Part of a form.** `type="submit"` sends the form, `type="reset"` resets it, `disabled` stops
  them, like a native button.
- **Events.** A press, Enter and Space give `click`. There is no `input`: an action changes no
  value. An icon button with `toggle` is on or off, and fires `change` when a press flips `pressed`;
  that state is not sent with the form
  ([CMP-toggles-and-filled-icon-buttons](../../docs/adr/CMP-toggles-and-filled-icon-buttons.md)).
- **Name.** The text names the button, an icon button needs its `aria-label`. `aria-haspopup`,
  `aria-expanded` and `aria-description` are set on the element, as are `aria-labelledby` and
  `aria-describedby` with ids of the page
  ([ACC-names-from-page](../../docs/adr/ACC-names-from-page.md)).
- **Focus.** The button passes the focus to the native button inside; the icon button is the button
  itself ([CMP-icon-button-matches-button](../../docs/adr/CMP-icon-button-matches-button.md)).

## Builds on
`ControlElement` in `components/shared/control-element.ts`. Both share `ButtonBehavior`, see
[CMP-icon-button-matches-button](../../docs/adr/CMP-icon-button-matches-button.md).
