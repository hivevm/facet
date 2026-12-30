# Ticket: The frames of the tag and the entries take no colors

## What to build

ARCH-design-entry-shape §4 gives a frame sizes, never colors. Three frames still take colors:
`tagFrame` (its variants and a function of a color role), `entryFrame` and `entryGroupFrame` (their
`EntryColors` and a `Color` function). Move the colors into each design's entry, so the frames take
sizes only, and add the check the ADR's Enforcement names.

## Acceptance criteria

- [ ] Given every frame of the framework, when `test/architecture.test.ts` runs, then no
      `<name>Frame` takes a parameter typed as a color or as a function of a color role.
- [ ] Given the catalog before and after, when its pages are compared in every engine, light and
      dark, then they look the same.

## Read first

- Touches: `components/others/tag/frame.ts`, `components/navigation/entry-list/frame.ts`,
  `designs/*/others/tag.ts`, `designs/*/navigation/entry-list.ts`, `test/architecture.test.ts`
- ADR ARCH-design-entry-shape §4 and its Enforcement.

## Blocked by

- None (can start immediately)

## Mode

with the human: the screenshot comparison runs alone, not beside browser tests.
