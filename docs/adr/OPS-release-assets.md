# OPS-release-assets: A release carries the archives and package files, also under a name that stays

- **Status:** ⚪ superseded by OPS-release-carries-framework-and-designs
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `.github/workflows/release.yml`, `build.ts`, `build/browser.ts`, `README.md`, every release

## Context

Facet is not on npm. A project that wants to use it, with a bundler or without one, needs files it
can fetch. Each design has a package and a browser bundle
([OPS-package-per-design](OPS-package-per-design.md)); a project with a bundler would otherwise
have to build the package files from the repository. G-6 asks that a tagged release carries per
design the package file and the browser bundle, both also under a name without the version, and
`SHA256SUMS`.

A tag `v<version>` is a release; GitHub's address `releases/latest/download/<name>` leads to the
asset of the newest release that is not a pre-release, but only by a name that stays from release
to release. The first release was planned as the pre-release `v0.1.0-rc.1`, to try the workflow
and the assets in a project.

## Decision

We will build every asset of a release with `bun build.ts release` and publish them from the
release workflow, each also under a name without the version.

1. **The release workflow.** A tag `v<version>` (SemVer) runs `.github/workflows/release.yml`. It
   checks that the tag matches `package.json`, runs the typecheck and the tests, builds the assets,
   checks them against `SHA256SUMS`, and publishes them as the assets of a release. Its actions
   are pinned by commit.
2. **Archives of the bundles.** Each release has `facet-<design>-<version>.tar.gz` per design, with
   the browser bundle in a folder of the same name. The archives do not depend on the time or the
   user that builds them, sorted and without times and owners, so a build can be repeated and
   compared.
3. **Package files.** Besides the archives, each release has `hivevm-facet-<design>-<version>.tgz`,
   the npm package of the design as `bun build.ts pack` builds it. npm and Bun install it from the
   address of the asset, no registry needed.
4. **Names without the version.** Each archive and package file is also there as
   `facet-<design>.tar.gz` and `hivevm-facet-<design>.tgz`, the same file, for the address of the
   latest release.
5. **Addresses of a version for installs.** A lock file keeps the checksum of what it installed:
   an address that later serves another file fails the next install. So the README installs from
   the address of a version; the names without the version are for scripts that fetch the newest
   bundle and keep it with a project.
6. **No loading from GitHub.** GitHub serves release assets as downloads, which a browser does not
   run as module scripts, and facet loads nothing from another host
   ([OPS-package-per-design §13](OPS-package-per-design.md)). A project serves the files itself.
7. **One command.** `bun build.ts release` builds all assets in `dist/release`, with `SHA256SUMS`
   over every one of them.
8. **Pre-releases.** A version with a suffix, such as `0.1.0-rc.1`, is a pre-release. It is never
   the latest release, so it has only the addresses of its version.

**Out of scope:** the content of a package and a bundle, which
[OPS-package-per-design](OPS-package-per-design.md) decides; the checks that gate `main`, which
[OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md) decides.

## Latitude

None.

## Alternatives considered

- **The browser bundles only** — the first form of a release. A project with a bundler had to
  build the package files from the repository.
- **A registry such as npm** — the packages share one name, which a registry gives once
  ([OPS-package-per-design §3](OPS-package-per-design.md)); the assets of a release need none.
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

## Consequences

- Positive: a project installs a design from one address, with or without a bundler, and a script
  fetches the newest bundle from an address that stays.
- Negative / trade-offs: a release has twelve assets and `SHA256SUMS`. The files without the
  version are copies, so the release is twice as large.
- Follow-ups: a test of `bun build.ts release` that checks the names of the assets and their sums.

## Enforcement

The release workflow fails on a tag that does not match `package.json` and on an asset that does
not match `SHA256SUMS`. `test/browser-bundle.test.ts` checks that `SHA256SUMS` of a bundle lists
every other file.

**Not mechanically decidable:** no test builds the assets of a release, and what GitHub serves
under the address of the latest release only shows after a release; the review reads `build.ts`,
`build/browser.ts`, and the workflow when they change, and the first release of a version is
tried in a project.
