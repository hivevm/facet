# Ticket: A browser test holds that the breadcrumbs measure again under a late design

## What to build

The breadcrumbs are the only user of the hook `designAdopted()`: they measure again when a design
is installed after they rendered. ARCH-design-entry-shape names a browser test that keeps clause
8 for this hook; it does not exist yet.

## Acceptance criteria

- [ ] Given breadcrumbs rendered before a design is installed, when the design is installed, then
      they collapse or expand to the widths of that design.
- [ ] Given the hook taken out of the breadcrumbs, when the test runs, then it fails.

## Read first

- Touches: `components/navigation/breadcrumbs/element.ts`, `test/*.browser.test.ts`
- ADR ARCH-design-entry-shape §8 and its Enforcement.

## Blocked by

- None (can start immediately)

## Mode

with the human: a browser test, which runs alone, not beside a screenshot comparison.
