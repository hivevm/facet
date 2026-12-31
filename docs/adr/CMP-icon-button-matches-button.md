# CMP-icon-button-matches-button: The button and the icon button stay two components, aligned where they share a meaning

- **Status:** 🟡 proposed
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/actions/button/`, `components/actions/icon-button/`, `components/actions/actions.md`, the names, sizes, variants, and disabled looks of an action

## Context

The button and the icon button trigger one action; only their look differs, with a label or with
an icon alone. A proposal to make them one element was rejected
([CMP-buttons-and-toggles](CMP-buttons-and-toggles.md) lists it under its alternatives). Instead,
the two were aligned where they differed without reason. Those alignments were built, but the
record that listed them was the rejected proposal itself, so they enter as proposed.

Where they share and differ today, checked against `components/actions/`:

- Behavior: one. `icon-button/behavior.ts` exports `ButtonBehavior` as `IconButtonBehavior`, and
  both `spec/behavior.json` are the same.
- Name and focus: `h5-button` holds a native `<button>` and passes the `aria-*` it needs on to it.
  `h5-icon-button` is the button itself: `role="button"` by `ElementInternals`, `tabindex`, Enter,
  and Space, so that its `aria-label`, which it always needs, names it.
- Variants: `filled`, `tonal`, and `outlined` in both; `elevated` and `text` only in the button;
  `standard` only in the icon button.

The alignment serves Q-1 (a name and a disabled state that read the same) and Q-2 (one meaning of
an attribute across the two).

## Decision

We will keep `h5-button` and `h5-icon-button` as two components with one behavior, and align their
name, their disabled look, and their sizes.

1. **Two components, one behavior.** `h5-button` and `h5-icon-button` stay, sharing
   `ButtonBehavior`. The button passes the focus to its native `<button>`; the icon button is the
   button itself.
2. **`aria-label` on `h5-button`.** It is passed on to the native button, as `aria-haspopup`,
   `aria-expanded`, and `aria-description` are. Before, it named nothing.
3. **Disabled icon button in Material.** As the button and as Material 3: the container in
   `on-surface` at 10 %, the icon in `on-surface` at 38 %, instead of a lower opacity. `standard`
   and `outlined` have no container; `outlined` keeps its outline. In Compact, both lower the
   whole component to 45 % opacity.
4. **Sizes of the icon button in Material.** `xs` to `xl`, as the button and Material 3, `s` by
   default. Compact and Carbon have one size for each of the two.
5. **`standard` and `text` stay different.** They have different colors: `standard` is like
   `text`, but in `on-surface-variant` instead of `primary`, as in Material 3.

**Out of scope:**

- the toggle state of both and the filled icon button
  ([CMP-buttons-and-toggles](CMP-buttons-and-toggles.md));
- the tone of an action that destroys ([DSGN-tones-by-meaning](DSGN-tones-by-meaning.md));
- the disabled look in Carbon, which follows Carbon's buttons.

## Latitude

None.

## Alternatives considered

- **One element, `h5-button`, an icon button when its label is empty.** Rejected; the reasons stand
  in [CMP-buttons-and-toggles](CMP-buttons-and-toggles.md). Without it, the two still differed
  where nothing required it, which this ADR removes.
- **Leave the two as they were.** An `aria-label` on `h5-button` would name nothing, a disabled
  icon button would look unlike a disabled button beside it, and the icon button would have one
  size of 40 px where the button has five.
- **One color for `standard` and `text`.** Material 3 gives them different colors; a merge would
  leave the design.

## Sources / Prior art

- [Material 3, icon buttons](https://m3.material.io/components/icon-buttons/specs) and
  [buttons](https://m3.material.io/components/buttons/specs): sizes, the disabled colors, and the
  `standard` icon button.
- [ACC-wcag-in-the-framework §2](ACC-wcag-in-the-framework.md): native elements first.

## Consequences

- Positive: nothing changes for the pages that use the two. A page may name a button by
  `aria-label` as it names an icon button. Both look disabled alike in a row.
- Negative / trade-offs: two tags, two bindings, and two specifications per design stay to be kept
  in step by hand.
- Follow-ups: the disabled look of the icon button in Carbon beside Carbon's disabled buttons.

## Enforcement

`test/aria.browser.test.ts`, "aria-label and aria-description name and describe the control",
verifies in a browser that `aria-label` names `h5-button` and `h5-icon-button`.
`test/forced-colors.browser.test.ts` verifies that a disabled button and a disabled icon button
stay distinct from an enabled one. `test/spec.test.ts`, "every measurement refers to a specified
size", verifies that the measurements of the icon button refer to its sizes.

**Not mechanically decidable:** that the two disabled looks and size scales match each other. It
is a comparison of two design specifications, which no test makes. The review reads both when one
changes.
