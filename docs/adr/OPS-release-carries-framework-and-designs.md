# OPS-release-carries-framework-and-designs: A release carries the framework and every design, also under a name that stays

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `.github/workflows/release.yml`, `build.ts`, `build/browser.ts`, `build/packages.ts`, `README.md`, every release

## Context

Facet is not on npm. A project that wants to use it, with a bundler or without one, needs files
that it can fetch. G-6 asks that a tagged release carries these files, each also under a name
without the version, and `SHA256SUMS`:

- the framework's package file;
- per design, the package file and the browser bundle;
- the browser bundle without a design.

[OPS-framework-and-design-packages](OPS-framework-and-design-packages.md) makes the framework the
package `@hivevm/facet`. Each design is the package `@hivevm/facet-<design>`, which names the
framework as a peer dependency of its own version. A design's package file alone installs nothing
that runs, and a project without a design needs the framework alone. The same ADR builds a browser
bundle `headless`, the framework without a design.

A tag `v<version>` is a release. GitHub's address `releases/latest/download/<name>` leads to the
asset of the newest release that is not a pre-release. It does so only by a name that stays from
release to release.

The specification forbids a release to ship a file whose checksum `SHA256SUMS` does not list.

## Decision

We will build every asset of a release with `bun build.ts release` and publish them from the
release workflow. The framework and every design come each as a package file and a browser
bundle, each also under a name without the version.

1. **The release workflow.** A tag `v<version>` (SemVer) runs `.github/workflows/release.yml`.
   - It checks that the tag matches `package.json`.
   - It runs the typecheck and the tests.
   - It builds the assets, checks them against `SHA256SUMS`, and publishes them as the assets of a
     release.
   - Its actions must be pinned by commit.
2. **Package files.** Each release has the framework's package file, `hivevm-facet-<version>.tgz`,
   and per design `hivevm-facet-<design>-<version>.tgz`, as `bun build.ts pack` builds them. npm
   and Bun install them from the addresses of the assets, with no registry.
3. **Archives of the bundles.** Each release has `facet-<design>-<version>.tar.gz` per design and
   `facet-headless-<version>.tar.gz`. Each holds the browser bundle in a folder of the same name.
   The archives must not depend on the time or the user that builds them: they are sorted, and
   hold no times and no owners. So a build can be repeated and compared.
4. **Names without the version.** Each package file and archive is also there under its name
   without the version, such as `hivevm-facet.tgz`, `hivevm-facet-compact.tgz`, and
   `facet-headless.tar.gz`. It is the same file, for the address of the latest release.
5. **Addresses of a version for installs.** A lock file keeps the checksum of what it installed.
   An address that later serves another file fails the next install. So the README must install
   from the addresses of a version. The names without the version are for scripts that fetch the
   newest bundle and keep it with a project.
6. **One version.** The framework and the designs of a release have its version. A project
   installs the framework and its design from the same release.
7. **No loading from GitHub.** GitHub serves release assets as downloads, which a browser does not
   run as module scripts. Facet loads nothing from another host. A project serves the files
   itself.
8. **One command.** `bun build.ts release` builds all assets in `dist/release`, with `SHA256SUMS`
   over every one of them.
9. **Pre-releases.** A version with a suffix, such as `0.1.0-rc.1`, is a pre-release. It is never
   the latest release, so it has only the addresses of its version.

**Out of scope:**

- The content of a package and a bundle, which
  [OPS-framework-and-design-packages](OPS-framework-and-design-packages.md) decides.
- The checks that gate `main`, which [OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md)
  decides.

## Latitude

None.

## Alternatives considered

- **The assets of the earlier decision** — per design, the archive of the browser bundle and the
  package file, each also without the version, and `SHA256SUMS`: twelve assets. Once the framework
  became a package of its own, a design's package file named a framework that no release carried.
  A project could not install it.
- **The browser bundles only** — the first form of a release. A project with a bundler had to
  build the package files from the repository.
- **The framework inside each design's archive only** — the browser bundles already hold it. But a
  project with a bundler needs the framework's package file, and a project without a design would
  have to take a design's bundle.
- **No headless bundle in the release** — a project without a bundler and without a design would
  have to build it from the repository.
- **A registry such as npm** — the release needs none, and the packages are not published there
  yet.
- **The names with the version only** — there would be no address that stays for the newest
  release.
- **Installs from the names without the version** — the next release changes the file behind the
  address, and a lock file then fails.

## Sources / Prior art

- GitHub Docs, linking to releases:
  [docs.github.com](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases).
- [Reproducible builds](https://reproducible-builds.org/docs/archives/), for archives without times
  and owners.
- [Semantic Versioning](https://semver.org).
- npm,
  [peer dependencies](https://docs.npmjs.com/cli/configuring-npm/package-json#peerdependencies): a
  package manager warns when the framework's version does not match the design's.

## Consequences

- Positive:
  - A project installs the framework and one design from two addresses of one release.
  - A project without a design installs the framework alone, or takes the headless bundle.
  - A script fetches the newest bundle from an address that stays.
- Negative / trade-offs:
  - A release has sixteen assets and `SHA256SUMS`.
  - The files without the version are copies, so the release is twice as large.
  - An install names two addresses instead of one.
- Follow-ups: a check after a release that the addresses of the latest release serve its files.

## Enforcement

- `test/browser-bundle.test.ts` builds the assets of a release for a design and headless. It
  checks their names, the copies without the version, and `SHA256SUMS` (clauses 2, 3, 4, and 8).
- `test/packages.test.ts` checks that `pack()` of `build/packages.ts` writes the framework's
  package file and one per design, by the bundle each goes with in a release (clause 2).
  `bun build.ts pack` and `bun build.ts release` call `pack()`.
- The release workflow fails on a tag that does not match `package.json`, and on an asset that
  does not match `SHA256SUMS` (clause 1).

**Not mechanically decidable:** what GitHub serves under the address of the latest release shows
only after a release (clauses 4 and 9). The review must read `build.ts`, `build/browser.ts`, and
the workflow when they change. The maintainer tries the first release of a version in a project.
