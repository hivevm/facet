# Ticket: Each design in a package of its own, designs/<design>/

## What to build

Every file of a design moves out of the components of the framework into the package of its
design, `designs/<design>/`: the renderers and entries, the design specifications, the
descriptions of a drawing, the shared looks, the icons, the design with its plugin, and the theme.
Each design gets a `package.json` of its own as a workspace of the repository. The components keep
only what the framework holds: behavior, binding, frame, tag, the specification of the behavior,
the description and the demo. Every look, measure, key, form value, and ARIA name stays as it is;
the build, the catalog, the packages and the bundles find the files at their new place.

The move is mechanical and wide, so it goes in three steps that each stay green: the build, the
catalog and the tests learn to find a design's files in `designs/<design>/` as well as at the old
place; the designs move one at a time, Compact, Carbon, Material, a commit each; the old place is
dropped and the layer test forbids it.

## Acceptance criteria

- [ ] Given the repository, when it is listed, then no file of a design is outside `designs/`:
      under `components/` no `renderers/`, no `spec/design*.json`, no `<name>.<design>.md`, and no
      `components/shared/<design>/`, and no `theme/` at the root.
- [ ] Given `designs/<design>/`, when it is listed, then it holds the design's entries and
      renderers by category and name, a picker's under the category `pickers`, their
      specifications and descriptions beside them, its looks, its icons, the design and its
      plugin, `theme.css`, and a `package.json`.
- [ ] Given the layer test, when it runs, then a file under `designs/<design>/` imports only the
      framework and its own design, nothing under `components/` imports a design, and no file of a
      design is under `components/`.
- [ ] Given the catalog, when every page is built before and after the move and shown in each
      design, light and dark, in Chromium, Firefox, and WebKit, then the screenshots are the same.
- [ ] Given the build, when it makes the packages and the bundles, then they hold the same entry
      points and files as before.
- [ ] The overview, the glossary, and the README name the new places.

## Read first

- Touches: `components/`, `designs/`, `theme/`, `catalog/`, `build.ts`, `build/`, `package.json`,
  `tsconfig.json`, `test/`, `docs/ARCHITECTURE.md`, `docs/GLOSSARY.md`, `README.md`
- ADRs ARCH-framework-and-designs §9, DSGN-designs-share-one-interface §1,
  OPS-framework-and-design-packages §2 and §6, ARCH-spec-beside-its-code.
- Glossary: design, design entry, look, renderer, specification, theme.
- Golden path: the badge and the actions as docs/ARCHITECTURE.md "Design plugin" describes them;
  the seams are `test/architecture.test.ts`, `test/spec.test.ts`, and `open(design, …)` of the
  browser tests.

## Blocked by

- docs/plan/design-plugin/02-actions.md

## Mode

with the human: the layout of the design packages is settled here, and every later ticket works
in it.
