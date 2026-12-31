# CMP-toggles-and-filled-icon-buttons: The button and the icon button toggle, and the icon button is filled in every design

- **Status:** 🟡 proposed
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/actions/button/`, `components/actions/icon-button/`, `components/actions/actions.md`, `designs/*/actions/button.*`, `designs/*/actions/icon-button.*`, the toggle and the variants of an action
- **Supersedes:** [CMP-buttons-and-toggles](CMP-buttons-and-toggles.md)

## Context

This ADR restates CMP-buttons-and-toggles. It names the files of the designs it binds, and the
test that now decides the look of a toggle in forced colors. Clause 6 says where the icon button
holds its two icons, since bindings and renderers are gone. The decision is the same.

Toolbars hold icon buttons that switch something on and off: pinning a panel, following output,
muting a sound (issue #12). A page could set `aria-pressed` on `h5-icon-button`, but the button did
not look pressed, and a click did not change it. Brood's composer also needs Send, an icon alone
that is the one action of its view, and Remote, a word that is on or off (issue #42). Compact's and
Carbon's icon buttons had `standard` only, and `h5-button` had no state.

The button and the icon button are two components with one behavior
([CMP-icon-button-matches-button](CMP-icon-button-matches-button.md)). Both are actions, which
have no value ([CMP-component-categories](CMP-component-categories.md)). A state of a form is a
checkbox or a switch.
The toggle serves Q-1 (a screen reader hears the state) and Q-2 (one behavior in every design).

## Decision

We will let `h5-button` and `h5-icon-button` toggle by `toggle` and `pressed`, with one
behavior, and give the icon button `filled` in every design.

1. **Two attributes.** `toggle` makes a button or an icon button a toggle; `pressed` says whether
   it is on. Both are reflected boolean attributes. Without `toggle`, the button is a plain action,
   has no `aria-pressed`, and `pressed` means nothing.
2. **Behavior.** `ButtonBehavior` has the state `toggle` and `pressed`, the reaction `change`, and
   the action `revert`. `activate` flips `pressed` and reports `change` before `submit` or `reset`.
   A disabled toggle does not flip. The behavior stays one for the button and the icon button.
3. **Events.** A click, Enter, and Space flip `pressed`; then `change` is fired; then `click`
   reaches the page. `change` bubbles and can be cancelled: a page that keeps the state itself calls
   `preventDefault()`, and `pressed` goes back. In the listener, `pressed` already has the new
   value. There is no `input`: the user does not change the state step by step.
4. **Still an action.** `pressed` is the state of the action, not a value. It is not sent with the
   form, a reset of the form does not change it, and it has no validation. Both stay in `actions`.
   `actions.md` says that a toggle has a state and fires `change`.
5. **Semantics.** The icon button is the button itself, so `ElementInternals` sets its
   `aria-pressed`; the button sets it on its inner native button. It is `true` or `false`, and
   only with `toggle`. A screen reader announces a toggle button and its state.
6. **A second icon.** The slot `pressed` of the icon button takes an icon for the state on, such as
   a filled pin. While the toggle is on and the slot has an icon, it is shown instead of the
   default one. Both slots lie in the part `icon`, and the other one is hidden.
7. **Looks of the icon button.** Each design specifies its colors in `pressed` (on) and
   `unpressed` (off, where it differs from the variant), by variant, and a state `toggled`.
   - Material, as the toggle icon buttons of Material 3. `standard` is on with the icon in
     `primary`. `filled` is off in `surface-container` with `on-surface-variant`, on in
     `primary`. `tonal` is on in `secondary`. `outlined` is off with an outline in
     `outline-variant`, on in `inverse-surface`.
   - Compact: on in `accent` with the icon in `on-accent`, for every variant. Disabled, it keeps
     that color at the opacity of the whole component.
   - Carbon: on in `text-primary` with the icon in `text-inverse`, as the selected segment of the
     content switcher. The focus line gets an inner line in `focus-inset`, so that it shows on the
     dark container.
   - In Compact and Carbon, a toggle shows `standard` while it is off, also when `filled`, so that
     on stays distinct.
8. **Looks of the button.** Each design specifies them as for the icon button.
   - Material, as the toggle buttons of Material 3: off as the variant, `filled` in
     `surface-container`; on, `filled` and `elevated` in `primary`, `tonal` and `text` in
     `secondary`, `outlined` in `inverse-surface`.
   - Compact: on in `accent-strong` with `on-accent` and an outline in `accent`, for every
     variant; off, `filled` and `tonal` look `outlined`. `accent-strong` has only 2.0 to 2.4:1
     against the dark page; the outline in `accent` has 3:1.
   - Carbon: on in `text-primary` with `text-inverse`, as the icon button and the selected
     segment; off, primary and secondary look tertiary.
9. **States on top.** Hovered and pressed lie on top of the toggle's colors as in the design, mixed
   from the icon or label color. In forced colors, a toggle that is on has an inner outline of
   2 px in `Highlight`, as the selected segment of the segmented button.
10. **A toggle takes no tone.** On or off is a state, not an action that destroys
    ([DSGN-tones-by-meaning](DSGN-tones-by-meaning.md)).
11. **Filled icon button in every design.** Compact's `filled` is in `accent-strong` with
    `on-accent`, as its filled button, for the one action of a view that is an icon alone. Carbon's
    is in `button-primary` with `text-on-color`, as its primary icon button, with an inner line in
    `focus-inset` on focus, since the focus color is the color of `button-primary`. In both,
    `tonal` and `outlined` still look `standard`.
12. **Contrast.** In every theme, preset, and design, light and dark, the icon stands out from its
    container in every variant, off and on. Without a container, it stands out from the surface. A
    toggle that is on stands out from the page by its container or its outline. Both have at least
    3:1 (WCAG 1.4.11). The label of a button that is on has 4.5:1, the icon of a filled icon button
    3:1. In Material, `standard` shows the state by the color of its icon only, as in Material 3.
    The page of every component that axe checks holds the toggles and the filled icon button
    ([ACC-checked-by-machines](ACC-checked-by-machines.md)).

**Out of scope:** the tone of an action that destroys
([DSGN-tones-by-meaning](DSGN-tones-by-meaning.md)). A labelled control whose state is a value of
a form is out of scope too. It stays a checkbox, a switch, a segmented button, or a filter chip.

## Latitude

None.

## Alternatives considered

- **One element, `h5-button`, that is an icon button when its label is empty, and no tag
  `h5-icon-button`.** Rejected. The behavior is shared already; what is left is a tag, a binding of
  some 50 lines, and two design specifications whose anatomy and measurements differ anyway. One
  element would have to be the button itself, so that an `aria-label` names a button without a
  label; every button with a label would lose its native `<button>`, and with it the keyboard,
  focus, `:disabled`, and forced colors that the browser provides
  ([ACC-wcag-aa-everywhere](ACC-wcag-aa-everywhere.md): native elements first). Whether it is an
  icon button would depend on text in a slot, where a tag of its own says it and carries the rule
  "always an `aria-label`". It would break every page that uses `h5-icon-button`. Material 3 keeps
  the two apart as well. The two were aligned instead
  ([CMP-icon-button-matches-button](CMP-icon-button-matches-button.md)).
- **`pressed` alone, whose presence makes a toggle**, as issue #12 asked. A boolean attribute has
  two states; a toggle needs three: no toggle, off, and on. A toggle that is off would need
  `pressed="false"`, which is true for a boolean attribute in HTML, and a click that turns it off
  would turn it into a plain button. Material Web takes the same way, with `toggle` and `selected`;
  Facet keeps the name of the ARIA state.
- **A toggle for the icon button only.** The first decision gave the button none: a labelled
  button that is on or off was a segmented button, a filter chip, a checkbox, or a switch. Brood's
  Remote, a word that is on or off in a row of actions, asked for it (issue #42). Since the
  behavior was shared, it needed only the binding and the looks.
- **`pressed` as a value of the form.** It would make the toggle a checkbox that looks like a
  button, and move the icon button out of `actions`. A state that belongs to a form stays a
  checkbox or a switch.
- **An `input` event beside `change`.** The user does not change the state step by step.

## Sources / Prior art

- [Material 3, icon buttons](https://m3.material.io/components/icon-buttons/specs) and
  [button groups and toggle buttons](https://m3.material.io/components/buttons/specs).
- Material Web, its icon button with `toggle` and `selected`:
  [icon-button.md](https://github.com/material-components/material-web/blob/main/docs/components/icon-button.md).
- [Carbon, content switcher](https://carbondesignsystem.com/components/content-switcher/usage/)
  and [button](https://carbondesignsystem.com/components/button/usage/).
- [WAI-ARIA Authoring Practices, button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/),
  `aria-pressed`.
- Issues #12 and #42.

## Consequences

- Positive: icon buttons and buttons without `toggle` are as before. Toolbars get toggles that look
  and announce their state in every design; Brood's Send and Remote can be Facet's.
- Negative / trade-offs: every design carries colors for on and off by variant, and the theme
  checks grow with them. In Compact and Carbon, `tonal` and `outlined` of the icon button still
  look `standard`.
- Follow-ups: the catalog shows the toggle in the demos, the state `toggled`, and the colors on and
  off; whether Compact and Carbon need `tonal` and `outlined` icon buttons of their own.

## Enforcement

`test/icon-button.test.ts` verifies the behavior: no flip without `toggle`, the flip and `change`,
`revert`, a disabled toggle, and `change` before the form reacts. `test/buttons.browser.test.ts`
verifies in Chromium, Firefox, and WebKit the state, the events, `preventDefault()`, and
`aria-pressed` of the button's toggle. It also verifies that the colors of the toggle and of the
filled icon button reach the parts in every design. `test/theme.test.ts` verifies the contrast of
the icon button off and on, and of the toggles and the filled icon button in every theme and
preset.
`test/axe.browser.test.ts` checks the page with every component.
`test/forced-colors.browser.test.ts` verifies clause 9 in Chromium and Firefox, in every design. A
toggle that is on has an inner ring of 2 px in `Highlight`, and one that is off has none.

**Not mechanically decidable:** whether a look follows Material 3 or Carbon is a matter of the
design's specification, which the review reads.
