# Ticket: The catalog and the README use the framework and its plugin

## What to build

The catalog installs the design of each page through the plugin and gains a headless page per
component. The README shows how to install the framework and a design, how to replace one entry,
how to derive a design, and how to use no design; "Extend a component" shows a subclass of a
binding and a replaced entry. The status note of the README goes.

## Acceptance criteria

- [ ] Given the catalog, when a page of any design opens, then the design comes from one
      installation, and a headless page exists for each component.
- [ ] Given the README, when a reader follows its install section with the packages of a release,
      then the steps work as written.
- [ ] The README and the overview hold no sentence about the old packages or renderers.

## Read first

- Touches: `catalog/`, `README.md`, `docs/ARCHITECTURE.md`
- ADRs ARCH-framework-and-designs, OPS-framework-and-design-packages.

## Blocked by

- docs/plan/design-plugin/11-packages-and-bundles.md

## Mode

with the human: it is what projects read first.
