# ADR 025: Assets of a release, and the address of the latest one
Status: accepted (2026-12-28)

Facet is not on npm. A project that wants to use it, with a bundler or without one, needs files it can fetch. ADR 022 gave each release the
browser bundles only; a project with a bundler had to build the package files from the repository.

## Decisions
- **Package files in the release.** Besides `facet-<design>-<version>.tar.gz`, each release has `hivevm-facet-<design>-<version>.tgz`, the npm
  package of the design as `bun build.ts pack` builds it. npm and Bun install it from the address of the asset, no registry needed.
- **Names without the version.** Each archive and package file is also there as `facet-<design>.tar.gz` and `hivevm-facet-<design>.tgz`,
  the same file. GitHub's `releases/latest/download/<name>` leads to the asset of the newest release that is not a pre-release, but only by
  a name that stays from release to release.
- **Addresses of a version for installs.** A lock file keeps the checksum of what it installed: an address that later serves another file
  fails the next install. So the README installs from the address of a version; the names without the version are for scripts that fetch the
  newest bundle and keep it with a project.
- **No loading from GitHub.** GitHub serves release assets as downloads, which a browser does not run as module scripts, and facet loads nothing
  from another host (ADR 022). A project serves the files itself.
- **`bun build.ts release`** builds all assets in `dist/release`, `SHA256SUMS` over every one of them. The release workflow publishes them.
- **Pre-releases.** A version with a suffix, such as `0.1.0-rc.1`, is a pre-release (ADR 022). It is never the latest release, so it has only
  the addresses of its version.

## Consequences
- A release has twelve assets and `SHA256SUMS`. The files without the version are copies, so the release is twice as large.
- The first release is the pre-release `v0.1.0-rc.1`, to try the workflow and the assets in a project.
