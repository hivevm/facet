# ADR 029: Icons in the segments of a segmented button
Status: accepted (2026-12-28)

A segment showed the text of its `<option>` alone. A segmented button often chooses between options that people know by an icon, such as a light,
a dark and a system theme, or a list and a grid (issue #24). ADR 020 already lets an icon lie inside an `<option>` of the menu.

## Decisions
- **The same markup as the menu.** The elements inside an `<option>` are the icon of its segment, copied into the part `icon` before the text:
  `<option value="list"><svg aria-hidden="true">…</svg>List</option>`. The copies are kept while the markup of the option stays the same.
- **An icon alone follows from the content**, not from a variant: an `<option>` with an icon and no text of its own shows the icon alone. Its
  `label` attribute is the accessible name of the segment, and its tooltip, so that a screen reader, a pointer and the keyboard
  learn the same (the tooltip of facet since ADR 031, first the `title` of the segment): `<option value="grid" label="Grid"><svg aria-hidden="true">…</svg></option>`. A segment may mix both, which the documentation advises against.
- **The selected mark stands beside the icon**, as it does beside a text: Material shows its check mark before the icon. Compact and Carbon have no mark.
- **Sizes of the designs.** Material uses its icon size of 18 px and the gap of 8 px. Compact takes 16 px with a gap of 6 px and a narrower padding for
  an icon alone; Carbon 16 px with a gap of 8 px, and a square segment for an icon alone, as its icon content switcher.
- **Contrast.** An icon has the color of the text of its segment. `test/theme.test.ts` checks that it has 4.5:1 against its segment, selected and
  unselected, in every design and theme, light and dark, which is more than the 3:1 that an icon needs.

## Tests
`test/aria.browser.test.ts`: in every design, a segment with an icon alone is announced by the label of its option and shows it as its tooltip (ADR 031);
a segment with icon and text keeps its text.

## Consequences
- The catalog shows a segmented button with icon and text and one with icons alone.
- A tooltip of facet would also show on keyboard focus; the `title` shows on pointing only. Done in ADR 031.
