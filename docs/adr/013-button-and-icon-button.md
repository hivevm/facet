# ADR 013: Button and icon button stay two components
Status: rejected (2026-12-26). The proposal to make the icon button a button without a label is not taken; the two are aligned instead.

Button and icon button trigger one action, and only their look differs: with a label, or with an icon only.
The proposal was one element, `h5-button`, that is an icon button when its label is empty, and no tag `h5-icon-button`.

## What they share and where they differ
- **Behavior:** already one. `IconButtonBehavior` is `ButtonBehavior` under another name, and both have the same `spec/behavior.json`.
- **Name and focus:** `h5-button` has a native `<button>` inside and passes the `aria-*` it needs on to it. `h5-icon-button` is the button itself
  (`role="button"` by `ElementInternals`, `tabindex`, Enter and Space), so that its `aria-label`, which it always needs, names it.
- **Variants:** `filled`, `tonal` and `outlined` in both. `elevated` only in the button. `standard` only in the icon button: like `text`, but in
  `on-surface-variant` instead of `primary`, as in Material 3.
- **Sizes:** the button had `xs` to `xl`, the icon button one size of 40 px.
- **Disabled:** the button greyed container and label, the icon button lowered its opacity to 38 %.

## Why not one element
- **Little to gain.** The behavior is shared already. What is left is a tag, a binding of 50 lines and two design specifications, whose anatomy and
  measurements differ anyway.
- **The native button.** One element has to be the button itself, or an `aria-label` could not name a button without a label. Every button with a
  label would lose the native `<button>`, and with it keyboard, focus, `:disabled` and forced colors that the browser provides. ADR 007: native elements first.
- **Implicit.** Whether it is an icon button would depend on whether there is text in the slot. A tag of its own says it, and the rule
  "always an `aria-label`" belongs to it.
- **A breaking change** for every page that uses `h5-icon-button`, in this package and in the projects that use it.
- Material 3 keeps them apart as well. Catalog and specifications follow it.

## Decision
- `h5-button` and `h5-icon-button` stay, sharing `ButtonBehavior`.
- **`aria-label` on `h5-button`** is passed on to the native button, like `aria-haspopup`, `aria-expanded` and `aria-description`. Before, it named nothing.
- **Disabled of the icon button** in Material as in Material 3 and the button: container in `on-surface` at 10 %, icon in `on-surface` at 38 %,
  instead of the opacity. In compact both already lower their opacity to 45 %.
- **Sizes of the icon button** in Material: `xs` to `xl`, as in Material 3 and the button, `s` by default. Compact has one size for both.
- `standard` and `text` stay different: they have different colors.

## Consequences
- Nothing changes for the pages that use the two.
- A toggle state (`aria-pressed`), missing in both, is decided for both at once: see [ADR 019](019-icon-button-toggle.md), the icon button has it, the button not yet.
