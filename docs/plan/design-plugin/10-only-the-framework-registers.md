# Ticket: Only the framework registers tags, and every component renders headless

## What to build

With every component moved, the old way goes: no renderer subclasses a binding or registers a tag.
The layer test flips to "only the framework registers tags". Every browser test that checks
behavior, keys, forms, ARIA, axe-core, and forced colors also runs on a page without a design.

## Acceptance criteria

- [ ] Given the sources, when the layer test runs, then no file of a design registers a tag and
      every tag is registered by the framework.
- [ ] Given a page without a design, when the browser tests for forms, ARIA names, keys, axe-core,
      and forced colors run, then they pass in Chromium, Firefox, and WebKit; contrast is left to
      the project (ACC-wcag-in-the-framework §10).
- [ ] Given a design entry, when the layer test runs, then it imports only the framework's public
      parts and its own design (ARCH-framework-and-designs §10).
- [ ] The overview and the glossary describe the state without renderers that subclass.

## Read first

- Touches: `components/*/*/renderers/`, `test/architecture.test.ts`, `test/*.browser.test.ts`,
  `test/browser/`, `docs/ARCHITECTURE.md`, `docs/GLOSSARY.md`
- ADRs ARCH-framework-and-designs (Enforcement), ACC-wcag-in-the-framework §7 and §10,
  DSGN-designs-share-one-interface (Enforcement).

## Blocked by

- docs/plan/design-plugin/02-actions.md
- docs/plan/design-plugin/03-toggles-and-sliders.md
- docs/plan/design-plugin/04-text-and-file-fields.md
- docs/plan/design-plugin/05-picker-fields.md
- docs/plan/design-plugin/06-option-fields-and-menu.md
- docs/plan/design-plugin/07-views.md
- docs/plan/design-plugin/08-containers-and-navigation.md
- docs/plan/design-plugin/09-others.md

## Mode

with the human: it removes the old path for good.
