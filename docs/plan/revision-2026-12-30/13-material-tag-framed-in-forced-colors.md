# Ticket: The tag of Material is framed in forced colors

## What to build

In forced colors the tag frame draws its border in CanvasText, so that the tag stays a shape when
its fill is gone. Material's tag has a border of 0 px, so it shows no frame there, unlike Compact,
Carbon and headless. Frame it in every design, without moving it outside forced colors.

Evidence: a forced-colors screenshot taken for ticket 09; it is older than that ticket.

## Acceptance criteria

- [ ] Given a tag in Material, when forced colors are active, then it shows a frame in
      CanvasText, as in the other designs.
- [ ] Given the catalog outside forced colors, when it is compared before and after, then no
      page differs.

## Read first

- Touches: `components/others/tag/frame.ts`, `test/forced-colors.browser.test.ts`

## Blocked by

- None (can start immediately)

## Mode

with the human: a change of what is drawn, compared by screenshots, which run alone.
