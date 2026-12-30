# Ticket: Drop the test that compares the tags of the designs

## What to build

`test/spec.test.ts` "every design has all components, with the same tags and class names" reads,
for each design, the framework's own `tag.ts` of each entry and compares them. Since only the
framework registers tags, the three readings are of the same files, so the comparison cannot
fail; what it still decides, that each design has an entry per component, the layer test decides
too ("the tag of a component registers it …; every design has an entry"). Its `Verifies:` markers
(DSGN-same-tags-every-design, DSGN-designs-share-one-interface, G-1, CMP-field-and-area-names)
move to the layer test, and the test goes.

Evidence (design revision of 2026-12-30): the comparison reads the same files three times; the
layer test checks the entry of every component in every design (`test/architecture.test.ts`).

## Acceptance criteria

- [ ] Given a design without the entry of a component, when the tests run, then the layer test
      fails and names it.
- [ ] Given the markers, when the traceability check runs, then every ADR and criterion they named
      is still cited by a test.

## Read first

- Touches: `test/spec.test.ts`, `test/architecture.test.ts`
- ADR NUC-decisions-cite-tests §2.

## Blocked by

- None (can start immediately)

## Mode

with the human: dropping a check is the human's decision.
