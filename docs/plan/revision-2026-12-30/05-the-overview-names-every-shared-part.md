# Ticket: A test holds that the overview names every shared part

## What to build

A test fails when a file of `components/shared/` is not named in `docs/ARCHITECTURE.md`, so that
the table "Shared parts" stays whole.

Evidence (design revision of 2026-12-30): six files were missing from the overview (`aria.ts`,
`icon.ts`, `texts.ts`, `reveal.ts`, `outside.ts`, `image-colors.ts`); `icon.ts` came with
design-plugin, the others before. The revision added them by hand. The overview also said that
only some components have a `frame.ts`, which every component has had since ticket 10.

## Acceptance criteria

- [ ] Given a new file in `components/shared/`, when it is not named in the overview, then the
      test fails and names it.
- [ ] Given the tree as it is, when the test runs, then it passes.

## Read first

- Touches: `test/architecture.test.ts`, `docs/ARCHITECTURE.md`
- ADR NUC-documents-are-fixed.

## Blocked by

- None (can start immediately)

## Mode

unattended: the test decides it; stop after one session.
