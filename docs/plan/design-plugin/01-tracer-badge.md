# Ticket: The badge as the tracer bullet of the design plugin

## What to build

The badge is the first component that the framework registers and a design plugs into. An
application imports the badge from the framework and installs a design: the badge looks as today in
Material, Compact, and Carbon. Without a design it renders headless. Every other component keeps
its renderer. This ticket settles the form of a design entry and of the call that installs a
design.

## Acceptance criteria

- [ ] Given a page that installs one of the three designs, when it shows a badge, then the badge
      looks and measures as today in that design, in Chromium, Firefox, and WebKit.
- [ ] Given a page that installs no design, when it shows a badge, then the badge renders with its
      parts named, in `currentColor` and the system colors, and keeps its ARIA name.
- [ ] Given a design object whose badge entry is replaced by composition, when the page shows a
      badge and another component, then only the badge takes the new look.
- [ ] Given a design that is installed, when a second design is installed, then the call fails.
- [ ] Given the layer test, when it runs, then the badge's tag is registered by the framework only,
      and its design entries import only the framework's parts and their own design.
- [ ] Given the catalog, when it shows the badge's pages in each design, then they look as today.
- [ ] The overview describes the registry, the entry, and the installation.

## Read first

- Touches: `components/others/badge/`, `components/shared/facet-element.ts`,
  `components/shared/<design>/`, `catalog/material.ts`, `catalog/compact.ts`, `catalog/carbon.ts`,
  `test/browser/page.ts`, `test/architecture.test.ts`, `test/spec.test.ts`, `docs/ARCHITECTURE.md`
- ADR ARCH-framework-and-designs, clauses 2 to 6 and 10.
- Glossary: design, design entry, frame, headless, renderer.
- Golden path: the badge's renderers and frame as they are; the seam is `open(design, …)` of the
  browser tests.

## Blocked by

- None (can start immediately)

## Mode

with the human: the tracer bullet settles the form of the entry that every later ticket copies.
