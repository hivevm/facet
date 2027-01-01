# CMP-buttons-and-icon-buttons: The button and the icon button stay two aligned components, both toggle, and the icon button is filled in every design

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/controls/button/`, `components/controls/icon-button/`, `components/controls/controls.md`, `designs/*/controls/button.*`, `designs/*/controls/icon-button.*`, the names, sizes, variants, disabled looks, and toggle of a button or an icon button

## Context

The button and the icon button trigger one action. Only their look differs: a label, or an icon
alone. Where they share and differ today, checked against `components/controls/`:

- Behavior: one. `icon-button/behavior.ts` exports `ButtonBehavior` as `IconButtonBehavior`, and
  both `spec/behavior.json` are the same.
- Name and focus: `h5-button` holds a native `<button>` and passes the `aria-*` it needs on to it.
  `h5-icon-button` is the button itself: `role="button"` by `ElementInternals`, `tabindex`, Enter,
  and Space. So its `aria-label`, which it always needs, names it.
- Variants: `filled`, `tonal`, and `outlined` in both; `elevated` and `text` only in the button;
  `standard` only in the icon button.

A proposal to make them one element was rejected. Instead, the two are aligned where they differed
without reason.

Toolbars hold icon buttons that switch something on and off: pinning a panel, following output,
muting a sound (issue #12). A page could set `aria-pressed` on `h5-icon-button`, but the button did
not look pressed, and a click did not change it. Brood's composer needs Send, an icon alone that is
the one action of its view, and Remote, a word that is on or off (issue #42). Compact's and
Carbon's icon buttons had `standard` only, and `h5-button` had no state.

Both are controls that trigger an action and have no value
([CMP-categories-by-purpose](CMP-categories-by-purpose.md)). A state of a form is a checkbox or a
switch. The alignment and the toggle serve Q-1: a name, a disabled state, and a toggle state that
read the same, and a screen reader hears the state. They serve Q-2: one meaning of an attribute
across the two, and one behavior in every design.

## Decision

We will keep `h5-button` and `h5-icon-button` two aligned components with one behavior, let both
toggle, and give the icon button `filled` in every design.

1. **Two components, one behavior.** `h5-button` and `h5-icon-button` stay, sharing
   `ButtonBehavior`. The button passes the focus to its native `<button>`. The icon button is the
   button itself.
2. **`aria-label` on `h5-button`.** The button passes it on to the native button, as it does
   `aria-haspopup`, `aria-expanded`, and `aria-description`.
3. **Disabled icon button in Material.** It looks as the disabled button and as Material 3: the
   container in `on-surface` at 10 %, the icon in `on-surface` at 38 %, not a lower opacity.
   `standard` and `outlined` have no container; `outlined` keeps its outline. In Compact, both
   lower the whole component to 45 % opacity.
4. **Sizes of the icon button in Material.** `xs` to `xl`, as the button and Material 3, `s` by
   default. Compact and Carbon have one size for each of the two.
5. **`standard` and `text` stay different.** They have different colors: `standard` is like
   `text`, but in `on-surface-variant` instead of `primary`, as in Material 3.
6. **Two attributes.** `toggle` makes a button or an icon button a toggle; `pressed` says whether
   it is on. Both are reflected boolean attributes. Without `toggle`, the button is a plain action,
   has no `aria-pressed`, and `pressed` means nothing.
7. **Behavior.** `ButtonBehavior` has the state `toggle` and `pressed`, the reaction `change`, and
   the action `revert`. `activate` flips `pressed` and reports `change` before `submit` or `reset`.
   A disabled toggle does not flip. The behavior stays one for the button and the icon button.
8. **Events.** A click, Enter, and Space flip `pressed`. Then the component fires `change`; then
   `click` reaches the page.
   - `change` bubbles and can be cancelled. A page that keeps the state itself calls
     `preventDefault()`, and `pressed` goes back.
   - In the listener, `pressed` already has the new value.
   - There is no `input`: the user does not change the state step by step.
9. **Still an action.** `pressed` is the state of the action, not a value. It is not sent with the
   form, a reset of the form does not change it, and it has no validation. Both stay actions.
   `controls.md` says that a toggle has a state and fires `change`.
10. **Semantics.** The icon button is the button itself, so `ElementInternals` sets its
    `aria-pressed`. The button sets it on its inner native button. It is `true` or `false`, and
    only with `toggle`. A screen reader announces a toggle button and its state.
11. **A second icon.** The slot `pressed` of the icon button takes an icon for the state on, such
    as a filled pin. While the toggle is on and the slot has an icon, it is shown instead of the
    default one. Both slots lie in the part `icon`, and the other one is hidden.
12. **Looks of the icon button.** Each design specifies its colors in `pressed` (on) and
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
13. **Looks of the button.** Each design specifies them as for the icon button.
    - Material, as the toggle buttons of Material 3: off as the variant, `filled` in
      `surface-container`; on, `filled` and `elevated` in `primary`, `tonal` and `text` in
      `secondary`, `outlined` in `inverse-surface`.
    - Compact: on in `accent-strong` with `on-accent` and an outline in `accent`, for every
      variant; off, `filled` and `tonal` look `outlined`. `accent-strong` has only 2.0 to 2.4:1
      against the dark page; the outline in `accent` has 3:1.
    - Carbon: on in `text-primary` with `text-inverse`, as the icon button and the selected
      segment; off, primary and secondary look tertiary.
14. **States on top.** Hovered and pressed lie on top of the toggle's colors as in the design,
    mixed from the icon or label color. In forced colors, a toggle that is on has an inner outline
    of 2 px in `Highlight`, as the selected segment of the segmented button.
15. **A toggle takes no tone.** On or off is a state, not an action that destroys
    ([DSGN-tones-by-meaning](DSGN-tones-by-meaning.md)).
16. **Filled icon button in every design.** It serves the one action of a view that is an icon
    alone.
    - Compact's `filled` is in `accent-strong` with `on-accent`, as its filled button.
    - Carbon's is in `button-primary` with `text-on-color`, as its primary icon button. It has an
      inner line in `focus-inset` on focus, since the focus color is the color of
      `button-primary`.
    - In both, `tonal` and `outlined` still look `standard`.
17. **Contrast.** In every theme, preset, and design, light and dark, these hold:
    - The icon stands out from its container in every variant, off and on. Without a container, it
      stands out from the surface.
    - A toggle that is on stands out from the page by its container or its outline.
    - Both have at least 3:1 (WCAG 1.4.11). The label of a button that is on has 4.5:1, the icon of
      a filled icon button 3:1.
    - In Material, `standard` shows the state by the color of its icon only, as in Material 3.
    - The page of every component that axe checks holds the toggles and the filled icon button
      ([ACC-checked-by-tools](ACC-checked-by-tools.md)).

**Out of scope:**

- the tone of an action that destroys ([DSGN-tones-by-meaning](DSGN-tones-by-meaning.md));
- the disabled look in Carbon, which follows Carbon's buttons;
- a labelled control whose state is a value of a form. It stays a checkbox, a switch, a segmented
  button, or a filter chip.

## Latitude

None.

## Alternatives considered

- **One element, `h5-button`, that is an icon button when its label is empty, and no tag
  `h5-icon-button`.** Rejected.
  - The behavior is shared already. What is left is a tag, a binding of some 50 lines, and two
    design specifications whose anatomy and measurements differ anyway.
  - One element would have to be the button itself, so that an `aria-label` names a button without
    a label. Every button with a label would lose its native `<button>`, and with it the keyboard,
    focus, `:disabled`, and forced colors that the browser provides
    ([ACC-wcag-in-the-framework §2](ACC-wcag-in-the-framework.md): native elements first).
  - Whether it is an icon button would depend on text in a slot. A tag of its own says it and
    carries the rule "always an `aria-label`".
  - It would break every page that uses `h5-icon-button`. Material 3 keeps the two apart as well.
- **Leave the two as they were.** An `aria-label` on `h5-button` would name nothing. A disabled
  icon button would look unlike a disabled button beside it. The icon button would have one size
  of 40 px where the button has five.
- **One color for `standard` and `text`.** Material 3 gives them different colors; a merge would
  leave the design.
- **`pressed` alone, whose presence makes a toggle**, as issue #12 asked. A boolean attribute has
  two states; a toggle needs three: no toggle, off, and on. A toggle that is off would need
  `pressed="false"`, which is true for a boolean attribute in HTML. A click that turns it off would
  turn it into a plain button. Material Web takes the same way, with `toggle` and `selected`;
  Facet keeps the name of the ARIA state.
- **A toggle for the icon button only.** The first decision gave the button none: a labelled
  button that is on or off was a segmented button, a filter chip, a checkbox, or a switch. Brood's
  Remote, a word that is on or off in a row of actions, asked for it (issue #42). Since the
  behavior was shared, it needed only the binding and the looks.
- **`pressed` as a value of the form.** It would make the toggle a checkbox that looks like a
  button, and move the icon button out of the actions. A state that belongs to a form stays a
  checkbox or a switch.
- **An `input` event beside `change`.** The user does not change the state step by step.
- **A binding that writes both icon slots, and a renderer that puts them into the part `icon`**,
  as the earlier decision had it. The renderers are gone; the designs live under
  `designs/<design>/`. The icon button now holds both slots in its part `icon` itself. That decision
  also left the outline in `Highlight` of clause 14 to the review, where a browser test checks it
  now.

## Sources / Prior art

- [Material 3, icon buttons](https://m3.material.io/components/icon-buttons/specs) and
  [buttons, button groups, and toggle buttons](https://m3.material.io/components/buttons/specs):
  sizes, the disabled colors, the `standard` icon button, and the toggles.
- Material Web, its icon button with `toggle` and `selected`:
  [icon-button.md](https://github.com/material-components/material-web/blob/main/docs/components/icon-button.md).
- [Carbon, content switcher](https://carbondesignsystem.com/components/content-switcher/usage/)
  and [button](https://carbondesignsystem.com/components/button/usage/).
- [WAI-ARIA Authoring Practices, button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/),
  `aria-pressed`.
- [ACC-wcag-in-the-framework §2](ACC-wcag-in-the-framework.md): native elements first.
- Issues #12 and #42.

## Consequences

- Positive: a page may name a button by `aria-label` as it names an icon button. Both look
  disabled alike in a row. Buttons and icon buttons without `toggle` are plain actions.
- Positive: toolbars get toggles that look and announce their state in every design. Brood's Send
  and Remote can be Facet's.
- Negative / trade-offs: two tags, two bindings, and two specifications per design stay to be kept
  in step by hand.
- Negative / trade-offs: every design carries colors for on and off by variant, and the theme
  checks grow with them. In Compact and Carbon, `tonal` and `outlined` of the icon button still
  look `standard`.
- Follow-ups: the disabled look of the icon button in Carbon beside Carbon's disabled buttons. The
  catalog shows the toggle in the demos, the state `toggled`, and the colors on and off. Whether
  Compact and Carbon need `tonal` and `outlined` icon buttons of their own.

## Enforcement

- `test/icon-button.test.ts` verifies the behavior of clauses 6 and 7: no flip without `toggle`, the
  flip and `change`, `revert`, a disabled toggle, and `change` before the form reacts.
- `test/buttons.browser.test.ts` verifies in Chromium, Firefox, and WebKit the state, the events,
  `preventDefault()`, and `aria-pressed` of the button's toggle (clauses 8 and 10). It also verifies
  clauses 12, 13, and 16: the colors of the toggle and of the filled icon button reach the parts
  in every design.
- `test/theme.test.ts` verifies the contrast of clause 17 in every design and theme, light and dark.
  It checks the icon button off and on, the toggles, and the filled icon button.
- `test/forced-colors.browser.test.ts` verifies clause 14 in Chromium and Firefox, in every design.
  A toggle that is on has an inner ring of 2 px in `Highlight`, and one that is off has none.
- `test/axe.browser.test.ts` checks the page with every component (clause 17).

Tests that cite other ADRs also hold clauses of this one:

- `test/aria.browser.test.ts`, "aria-label and aria-description name and describe the control",
  verifies in a browser that `aria-label` names `h5-button` and `h5-icon-button` (clause 2).
- `test/forced-colors.browser.test.ts` verifies that a disabled button and a disabled icon button
  stay distinct from an enabled one (clause 3).
- `test/spec.test.ts`, "every measurement refers to a specified size", verifies that the
  measurements of the icon button refer to its sizes (clause 4).

**Not mechanically decidable:** that the two disabled looks and size scales match each other
(clauses 3 and 4). It is a comparison of two design specifications, which no test makes. The review
reads both when one changes. Whether a look follows Material 3 or Carbon is a matter of the
design's specification, which the review reads too.
