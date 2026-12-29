# Ticket: Select, option field, chip area, and menu on the design plugin

## What to build

Select, option field, chip area, and menu, with the look of the option list,
move to the design plugin as the tracer bullet did it: the framework registers their tags, each
design gives an entry, and each renders headless without a design. Structure that every design
draws the same moves into the frame. Every look, key, form value, and ARIA name stays as it is.

The chip moved already with the file area, which shows its files as chips (ticket 04). The chip area
takes the chip of the framework: its tag imports the tag of the chip.

## Acceptance criteria

- [ ] Given a page that installs one of the three designs, when it shows these components, then
      they look, measure, and behave as before, in Chromium, Firefox, and WebKit.
- [ ] Given a page without a design, when it shows these components, then each renders headless,
      with its parts named, and keeps its keys, form value, and ARIA name.
- [ ] Given the layer test, when it runs, then their tags are registered by the framework only.
- [ ] Given the catalog, when it shows their pages in each design, then they look as before.

## Read first

- Touches: `components/values/select/`, `components/values/field-option/`,
  `components/values/area-chip/`, `components/others/menu/`,
  `components/shared/pickers/option-list/`, `designs/<design>/option-list.ts`,
  `designs/<design>/menu.ts`,
  the entries of these components in `designs/<design>/`, the catalog's list of each design,
  `docs/ARCHITECTURE.md`
- ADR ARCH-framework-and-designs; the form of an entry as the tracer bullet settled it in the
  overview.
- Golden path: the badge, as docs/ARCHITECTURE.md "Design plugin" describes it.

## Blocked by

- docs/plan/design-plugin/01-tracer-badge.md
- docs/plan/design-plugin/13-designs-into-their-packages.md

## Mode

with the human: each category is reviewed against the looks of three designs.
