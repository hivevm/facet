# Ticket: A folded group heading with the current entry keeps its container on hover

## What to build

A folded entry group that holds the current entry draws its heading as the current entry is: the
container of the design and the indicator. Hovered, it shows the hover tint instead, in every
design, because `button[part~="heading"]:hover` outweighs `[part~="current"]:hover`. Keep the
current container on hover, in every design and headless.

Evidence: the reviews of ticket 09 found it; it is older than that ticket.

## Acceptance criteria

- [ ] Given a folded group with the current entry in it, when its heading is hovered, then its
      background is the current container of the design, in every design.
- [ ] Given a group heading that is not current, when it is hovered, then it shows the hover tint
      as before.

## Read first

- Touches: `designs/*/navigation/entry-list.ts`, `components/navigation/entry-list/frame.ts`,
  `test/entry-list.browser.test.ts`

## Blocked by

- None (can start immediately)

## Mode

with the human: a change of what is drawn, compared by screenshots, which run alone.
