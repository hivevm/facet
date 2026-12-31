# Ticket: A browser test holds that the progress keeps its circle while detached

## What to build

The progress reads the sizes of its circle when it is connected and when it takes a design, and
keeps them, so that a render while it is detached draws the same circle (ticket 10). No test
holds this. Add a browser test.

## Acceptance criteria

- [ ] Given a circular progress in a design whose circle differs from headless, when it is
      detached, its value set, and attached again, then its circle keeps the sizes of the design.
- [ ] Given the sizes read in render again, when the test runs, then it fails.

## Read first

- Touches: `components/values/progress/element.ts`, `test/values.browser.test.ts`

## Blocked by

- None (can start immediately)

## Mode

with the human: a browser test, which runs alone, not beside a screenshot comparison.
