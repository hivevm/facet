# Ticket: Toggles, choices, sliders, and progress on the design plugin

## What to build

Checkbox, switch, segmented button, checkbox area, radio area, slider, range slider, and
progress
move to the design plugin as the tracer bullet did it: the framework registers their tags, each
design gives an entry, and each renders headless without a design. Structure that every design
draws the same moves into the frame. Every look, key, form value, and ARIA name stays as it is.

## Acceptance criteria

- [ ] Given a page that installs one of the three designs, when it shows these components, then
      they look, measure, and behave as before, in Chromium, Firefox, and WebKit.
- [ ] Given a page without a design, when it shows these components, then each renders headless,
      with its parts named, and keeps its keys, form value, and ARIA name.
- [ ] Given the layer test, when it runs, then their tags are registered by the framework only.
- [ ] Given the catalog, when it shows their pages in each design, then they look as before.
- [ ] Given a checkbox and a switch without a design, when they are checked, then the state shows
      by shape, not by color alone (ACC-wcag-in-the-framework §6).

## Read first

- Touches: `components/values/checkbox/`, `components/values/switch/`,
  `components/values/segmented-button/`, `components/values/area-checkbox/`,
  `components/values/area-radio/`, `components/values/slider/`, `components/values/range-slider/`,
  `components/values/progress/`, `designs/material/toggle.ts`,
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
