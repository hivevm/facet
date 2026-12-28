# CMP-segment-icons: A segment of a segmented button shows the icon inside its option

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/values/segmented-button/`, the icons, names, and tooltips of segments

## Context

A segment showed the text of its `<option>` alone. A segmented button often chooses between options
that people know by an icon, such as a light, a dark, and a system theme, or a list and a grid
(issue #24). The menu already takes an icon from the elements inside an `<option>`
([CMP-menu-nests-and-hovers](CMP-menu-nests-and-hovers.md)). A segment with an icon alone needs a
name for a screen reader and a hint for the eye (Q-1), the same in every design (Q-2).

## Decision

We will show the elements inside an `<option>` of a segmented button as the icon of its segment,
named by the option's `label` where it has no text.

1. **The same markup as the menu.** The elements inside an `<option>` are the icon of its segment,
   copied into the part `icon` before the text:
   `<option value="list"><svg aria-hidden="true">…</svg>List</option>`. The copies are kept while
   the markup of the option stays the same.
2. **An icon alone follows from the content**, not from a variant. An `<option>` with an icon and
   no text of its own shows the icon alone. Its `label` attribute is the accessible name of the
   segment and its tooltip, so that a screen reader, a pointer, and the keyboard learn the same:
   `<option value="grid" label="Grid"><svg aria-hidden="true">…</svg></option>`. The tooltip is
   Facet's own, which shows on keyboard focus too
   ([ARCH-views-render-into-host](ARCH-views-render-into-host.md)). A segmented button may mix
   segments with and without text, which the documentation advises against.
3. **The selected mark beside the icon.** It stands beside the icon as it does beside a text:
   Material shows its check mark before the icon. Compact and Carbon have no mark.
4. **Sizes of the designs.** Material: icon 18 px, gap 8 px. Compact: icon 16 px, gap 6 px, and a
   narrower padding for an icon alone. Carbon: icon 16 px, gap 8 px, and a square segment for an
   icon alone, as its icon content switcher.
5. **Contrast.** An icon has the color of the text of its segment, with 4.5:1 against its segment,
   selected and unselected, in every design and theme, light and dark; more than the 3:1 an icon
   needs.

**Out of scope:** the tooltip itself, how it shows and where it renders
([ARCH-views-render-into-host](ARCH-views-render-into-host.md)).

## Latitude

None.

## Alternatives considered

- **A variant for segments with icons alone.** The content already says it: an option with an icon
  and no text is one. A variant could contradict the content.
- **The `title` of the segment as its tooltip**, as first built. It shows on pointing only, not on
  keyboard focus; Facet's own tooltip replaced it.
- **A named slot or an attribute that names an icon.** Ruled out for the menu already: a name for
  each item, or a registry of icons. One markup for both keeps the two alike.

## Sources / Prior art

- [Material 3, segmented buttons](https://m3.material.io/components/segmented-buttons/specs).
- [Carbon, content switcher](https://carbondesignsystem.com/components/content-switcher/usage/),
  its icon content switcher.
- WCAG 2.2, 1.4.11 Non-text Contrast:
  [non-text-contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast).
- Issue #24.

## Consequences

- Positive: segments known by an icon need no text, and are still named and explained; the menu
  and the segmented button take icons the same way.
- Negative / trade-offs: an icon alone without a `label` has no name; nothing but axe and the
  review catch it.
- Follow-ups: the catalog shows a segmented button with icon and text, and one with icons alone.

## Enforcement

`test/aria.browser.test.ts`, "a segment with an icon alone is named by the label of its option
once, its tooltip is not announced, in every design", verifies the name, and that a segment with
icon and text keeps its text; "the tooltip of a segment with an icon alone shows on focus and on
pointing, Escape closes it, in every design" verifies the tooltip. `test/theme.test.ts`,
"segmented button: label and icon stand out from their segment in every design and theme, light
and dark", verifies the contrast.

**Not mechanically decidable:** the sizes and the place of the selected mark are read in the
design specifications and the catalog by the review.
