# Ticket: The progress circle takes its sizes from the frame

## What to build

The progress reads the diameter, thickness and gap of its circle through its option `circle`:
sizes its frame takes already. ARCH-design-entry-shape §7 forbids an option that repeats a size of
a frame, and its Consequences say the progress loses `circle`. Derive the circle from the frame's
sizes (for example custom properties the frame sets and the binding reads), and drop the option
and its declaration in `Components`.

## Acceptance criteria

- [ ] Given the declaration of the progress in `Components`, when it is read, then it has no
      options.
- [ ] Given the progress circle in every design, when the catalog is compared before and after,
      then it looks the same.

## Read first

- Touches: `components/values/progress/element.ts`, `components/values/progress/frame.ts`,
  `designs/*/values/progress.ts`
- ADR ARCH-design-entry-shape §7.

## Blocked by

- None (can start immediately)

## Mode

with the human: the screenshot comparison runs alone, not beside browser tests.
