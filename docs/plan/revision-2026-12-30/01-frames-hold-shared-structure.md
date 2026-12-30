# Ticket: The frames hold what every design draws the same

## What to build

What the three designs draw the same moves from their entries into the component's frame, as a
function of the sizes, the way the button, dialog and slider already do. A design keeps its
sizes, colors, icons and what it alone draws. Compact and Carbon then differ only where their
looks differ, and a design from outside no longer has to copy the structure.

Evidence (design revision of 2026-12-30): 21 of 40 frames export only a headless look and no
frame of the sizes (checkbox, switch, segmented button, the areas and fields, list, tree, data
table, theme editor, the four picker frames). About 234 lines are the same in the entries of all
three designs, about 549 in two of them; the most in `views/data-table.ts` (30),
`values/area-file.ts` (25), `others/theme-editor.ts` (24), `time-picker.ts` (19). 85 % of
Compact's lines reappear unchanged in Carbon. In ticket 10 of design-plugin, fixes of the
structure had to be made per design. The field's frame is `fieldHeadless` in
`components/shared/css.ts`, and `field-text/frame.ts` and `field-number/frame.ts` only re-export
it.

## Acceptance criteria

- [ ] Given a component whose entries in the three designs repeat rules of structure, when the
      revision is done, then those rules are in its `frame.ts` once, and each entry calls the frame
      with its sizes.
- [ ] Given every catalog page in every design, light and dark, in Chromium, Firefox and WebKit,
      when it is compared with a build before the change, then no page differs.
- [ ] Given the icons that the three designs map the same (`sortAscending`, `upload`, …), when an
      entry names them, then the mapping is written once per design family, not per entry.

## Read first

- Touches: `components/*/*/frame.ts`, `components/shared/css.ts`,
  `components/shared/pickers/*/frame.ts`, `designs/*/`
- ADRs ARCH-framework-and-designs §1, §7, §8, §13; DSGN-designs-share-one-interface.
- The golden path: `components/actions/button/frame.ts` with `designs/*/actions/button.ts`.

## Blocked by

- None (can start immediately)

## Mode

with the human: one component per session, since the screenshot comparison takes about 35
minutes and decides each one.
