# Ticket: Propose an ADR on the shape of a design entry

## What to build

An ADR, through `propose-adr`, decides the shape that the first components settled and the others
copied: the fields of `DesignEntry` (`styles`, `defaults`, `icons`, `options`), the frames as
`xFrame(sizes)` with `xHeadless`, the hooks of `FacetElement` (`designIcon`, `option`,
`designAdopted`), the rule of `added()` by which a subclass whose styles leave out the binding's
takes no design, and the names of entries that are no folder (`entry`, `entry-group`).
ARCH-framework-and-designs leaves the form to the first component; outside designs now build on it.

Evidence (design revision of 2026-12-30):
- `options` is `Record<string, unknown>`, read by eight keys through `option<T>(name, own)` with
  a cast (`buttons` five times, `circle`, `confirms`, `modal`, `narrow`, `moreSize`, `field`,
  `scheme`). No entry checks them against their types, so a misspelt key falls back to headless
  unseen.
- The keys mix two concepts: choices of a flow (`confirms`, `modal`, `narrow`, which
  ARCH-framework-and-designs §8 allows), and looks of nested components (`buttons`, `field`,
  `moreSize`, `circle`). `circle` repeats sizes the progress frame already takes.
- Three frames take colors as well as sizes: `tagFrame`, `entryFrame`, `entryGroupFrame`.
- `designAdopted` has one user, the breadcrumbs.

## Acceptance criteria

- [ ] Given the ADR, when the human reads it, then it decides each field and hook named above,
      with its alternatives, and names the test that holds it.
- [ ] Given a design entry with a misspelt option, when it is type-checked, then it fails, if the
      ADR keeps `options`.

## Read first

- Touches: `components/shared/design.ts`, `components/shared/facet-element.ts`, `designs/*/`
- ADRs ARCH-framework-and-designs §3, §8, §11; DSGN-designs-share-one-interface.

## Blocked by

- None (can start immediately)

## Mode

with the human: an ADR, which only the human accepts.
