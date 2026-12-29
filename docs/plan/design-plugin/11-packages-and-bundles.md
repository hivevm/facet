# Ticket: The framework's package, a package per design, and the bundles

## What to build

The build ships the framework as `@hivevm/facet` and each design as `@hivevm/facet-<design>`, with
the framework as a peer dependency of the same version, as OPS-framework-and-design-packages
decides. A browser bundle per design holds the framework and the design; a headless bundle holds
the framework alone. A project installs both packages, imports its components from the framework,
and installs its design in one line.

## Acceptance criteria

- [ ] Given `bun run pack`, when it runs, then it writes `hivevm-facet-<version>.tgz` and one
      `hivevm-facet-<design>-<version>.tgz` per design.
- [ ] Given a design's package, when its manifest is read, then it names the framework as a peer
      dependency of its own version and bundles neither the framework nor Lit.
- [ ] Given a scratch project that installs the framework and one design, when it imports a
      component and installs the design, then the component renders in that design; without the
      design it renders headless.
- [ ] Given the browser bundles, when the bundle test runs, then every check of today holds for
      each design's bundle and for the headless bundle.
- [ ] A successor of OPS-release-assets is proposed for the framework's package file and the
      headless bundle before the release workflow changes.

## Read first

- Touches: `build.ts`, `build/`, `package.json`, `designs/*/package.json`,
  `test/browser-bundle.test.ts`, `.github/workflows/release.yml`, `docs/adr/`
- ADRs OPS-framework-and-design-packages, OPS-release-assets.

## Blocked by

- docs/plan/design-plugin/10-only-the-framework-registers.md

## Mode

with the human: it changes what projects install, and a release follows it.
