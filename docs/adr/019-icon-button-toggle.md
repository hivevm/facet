# ADR 019: A toggle state for the icon button
Status: accepted (2026-12-28). Issue #12. Decides the toggle state that ADR 013 left open, for the icon button and the button.

Toolbars hold icon buttons that switch something on and off: pinning a panel, following output, muting a sound. A page could set
`aria-pressed` on `h5-icon-button`, but the button did not look pressed, and a click did not change it.

## Decision
- **Two attributes, `toggle` and `pressed`.** `toggle` makes the icon button a toggle, `pressed` says whether it is on. Without `toggle`,
  the button is a plain action, has no `aria-pressed`, and `pressed` means nothing. Both are reflected boolean attributes.
  - Issue #12 asked for `pressed` alone, with its presence making the button a toggle. A boolean attribute has two states, a toggle needs three:
    no toggle, off and on. A toggle that is off would need `pressed="false"`, which is true for a boolean attribute in HTML, and a click that turns it
    off would turn the toggle into a plain button. Material Web takes the same way, with `toggle` and `selected`; facet keeps the name of the ARIA state.
- **Behavior.** `ButtonBehavior` gets the state `toggle` and `pressed`, the reaction `change` and the action `revert`. `activate` flips `pressed` and
  reports `change` before `submit` or `reset`. A disabled toggle does not flip. The behavior stays one for button and icon button (ADR 013).
- **Events.** A click, Enter and Space flip `pressed`, then `change` is fired, then `click` reaches the page. `change` bubbles and can be
  cancelled: a page that keeps the state itself calls `preventDefault()`, and `pressed` goes back. In the listener, `pressed` already has the new value.
  There is no `input`: the user does not change the state step by step.
- **Still an action (ADR 015).** `pressed` is the state of the action, not a value: it is not sent with the form, a reset of the form does not change it,
  and there is no validation. The icon button stays in `actions`. A state that is part of a form is a checkbox or a switch.
- **Semantics.** The element is the button (ADR 013), so `aria-pressed` is set by `ElementInternals`, `true` or `false`, and only with `toggle`.
  A screen reader announces a toggle button and its state.
- **A second icon.** The slot `pressed` takes an icon for the state on, for example a filled pin. While the toggle is on and the slot has an icon,
  it is shown instead of the default one. The binding writes both slots (`icon()`), the renderer puts them into its part `icon`.
- **Looks.** Each design specifies its colors in `pressed` (on) and `unpressed` (off, where it differs from the variant), by variant, and a state `toggled`:
  - **Material 3**, as the toggle icon buttons of Material 3: `standard` on with the icon in `primary`; `filled` off in `surface-container`
    with `on-surface-variant`, on in `primary`; `tonal` on in `secondary`; `outlined` off with an outline in `outline-variant`, on in `inverse-surface`.
  - **Compact**: on in `accent` with the icon in `on-accent`, for every variant, since compact shows them all as `standard`.
    Disabled, it keeps it at the opacity of the whole component. Since ADR 035 compact has `filled`; a toggle shows `standard`
    while it is off, so that on stays distinct.
  - **Carbon**: on in `text-primary` with the icon in `text-inverse`, as the selected segment of the content switcher. The focus line gets an inner line
    in `focus-inset`, so that it shows on the dark container.
  - Hovered and pressed on top of it as in the design, mixed from the icon color. In forced colors, a toggle that is on has an inner outline of 2 px
    in `Highlight`, as the selected segment of the segmented button.
- **Contrast.** `test/theme.test.ts` checks, for every theme, style and contrast of a design, light and dark: the icon against its container
  (or the surface without one) in every variant, off and on, and the container of a toggle that is on against the surface, at least 3:1
  (WCAG 1.4.11). In Material, `standard` shows the state by the color of its icon only, as in Material 3.
- **The button gets no toggle for now.** A labelled button that is on or off is a segmented button, a filter chip, a checkbox or a switch in facet.
  Since the behavior is shared, a toggle of `h5-button` needs only its binding and its looks, should it be asked for.
  Changed by ADR 035: `h5-button` takes `toggle` and `pressed` too (issue #42).

## Consequences
- Nothing changes for icon buttons without `toggle`, and for every button.
- `actions.md`: actions have no value, but a toggle has a state and fires `change`.
- The catalog shows the toggle in the demo of the icon button, the state `toggled` and the colors on and off.
