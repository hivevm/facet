# Ticket: Forced colors are drawn once, in the frames

## What to build

The rules under `@media (forced-colors: active)` are the same whatever the design, since the
system replaces every color. They move from the entries into the frames, so that a component
behaves the same in forced colors in every design.

Evidence (design revision of 2026-12-30): 76 such blocks in the designs against 13 in the frames,
and they have drifted. The list of Material outlines a selected option in Highlight
(`designs/material/views/list.ts:66`); those of Compact and Carbon do not
(`designs/compact/views/list.ts:53`).

## Acceptance criteria

- [ ] Given a component in forced colors, when it is shown in each design and headless, then its
      selected, focused, checked and disabled states are drawn by the same rules, from its frame.
- [ ] Given a design entry, when it is read, then it has no `forced-colors` block, unless it draws
      a part no other design draws; the architecture test decides it.
- [ ] Given the forced-colors browser tests, when they run in every design and headless, then
      they pass, with a test of the selected list option added.

## Read first

- Touches: `components/*/*/frame.ts`, `designs/*/`, `test/forced-colors.browser.test.ts`,
  `test/architecture.test.ts`
- ADRs ACC-wcag-in-the-framework §5, §6; ARCH-framework-and-designs §5.

## Blocked by

- docs/plan/revision-2026-12-30/01-frames-hold-shared-structure.md

## Mode

with the human: which state a forced-colors user sees how is a choice of accessibility.
