# OPS-dev-container-without-shellcheck: The Dev Container builds on the Bun image, without ShellCheck, and reaches no container engine

- **Status:** 🟢 accepted
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `.devcontainer/`
- **Supersedes:** [OPS-dev-container-on-bun](OPS-dev-container-on-bun.md)

## Context

This ADR restates OPS-dev-container-on-bun without ShellCheck. The rest of the decision is the
same.

NUC's Dev Container starts from a generic Debian image. Facet needs Bun, and since its start
builds its container from a `Dockerfile` on Bun's image, run by rootless Podman on the
maintainer's host. The tests in a browser need Playwright's browsers; they run in the container
without root, from libraries unpacked by the user.

OPS-dev-container-on-bun added ShellCheck to the image for the shell lint that `nuc gate` ran
locally as in CI. That lint covered the scripts the template shipped: the library under
`.agents/lib/` and the repository settings sensor under `.github/scripts/`. The template release
v0.19.0 moved those scripts into `nuc` as commands. facet took the release up, so the scripts and
their checks left the tree. facet has no shell script of its own, and `nuc.toml` declares no
ShellCheck check. The git hooks under `.githooks/` are pinned shims of `nuc`, which CI does not
lint either. So ShellCheck in the image serves nothing.

The template's own Dev Container keeps ShellCheck only for a project whose `nuc.toml` declares a
ShellCheck check of its own. It says so in the comment of its `postCreateCommand`.

## Decision

We will build the Dev Container from `.devcontainer/Dockerfile` on the image `oven/bun`, without
ShellCheck, and give it no access to a container engine.

1. **Image.** `.devcontainer/Dockerfile` starts from `docker.io/oven/bun` at the version of Bun the
   toolchain pins. It adds git, the SSH client, and the certificates.
2. **User.** The container runs as `bun`. The agent's configuration is mounted at
   `/home/bun/.claude`, labelled `z` for SELinux.
3. **Features.** The Dev Container takes `gh` and `nuc` by their major tags, resolved in the lock.
4. **Engine.** No socket of the host's engine is mounted, and no engine runs inside.
5. **Catalog.** Port 3001 is forwarded for `bun run dev`.

**Out of scope:** where the host runs the container; rootless Podman is the maintainer's choice.
A shell script of facet's own, and the lint it would need, are left to a later decision.

## Latitude

None.

## Alternatives considered

- **Keep ShellCheck in the image.** It costs a package and a layer, and nothing runs it. A reader
  would take it for a check that still runs.
- **ShellCheck exactly when `nuc.toml` declares a ShellCheck check.** This is the template's
  comment. It is a rule no check holds, for a script facet does not have.
- **NUC's Debian image with a Feature for Bun.** This is the template's form, with no Dockerfile.
  It adds a layer for what Bun's image has, and the Feature would pin Bun a second time.

## Sources / Prior art

- [NUC-container-hides-host-daemon](NUC-container-hides-host-daemon.md).
- The notes of the template release v0.19.0 of hivevm/nuc: the scripts go, and the ShellCheck
  tables go with them.
  [hivevm/nuc v0.19.0](https://github.com/hivevm/nuc/releases/tag/v0.19.0)
- The template's `.devcontainer/devcontainer.json` at v0.19.0: ShellCheck stays only for a
  project whose `nuc.toml` declares a ShellCheck table of its own.

## Consequences

- Positive: the container has the Bun of the workflows and nothing else to install. No comment
  claims a lint that does not run.
- Negative / trade-offs: a raise of Bun changes the Dockerfile and the workflows together. A shell
  script that facet adds later brings its lint back by a decision of its own.
- Follow-ups: Playwright's browsers in the image, should their libraries keep being unpacked by
  hand.

## Enforcement

The rules `devcontainer/definition`, `devcontainer/lock`, `devcontainer/nuc`, and
`devcontainer/socket` of `nuc` hold the definition, its Features, and the closed socket.

**Not mechanically decidable:** that the image stays the one of Bun the workflows use, and that it
adds only the packages clause 1 names. The review compares the Dockerfile with the workflows and
with clause 1 when either changes.
