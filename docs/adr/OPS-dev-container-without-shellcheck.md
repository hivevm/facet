# OPS-dev-container-without-shellcheck: The Dev Container builds on the Bun image, without ShellCheck, and reaches no container engine

- **Status:** 🟢 accepted
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `.devcontainer/`

## Context

NUC's Dev Container starts from a generic Debian image. Facet needs Bun. Since its start, Facet
builds its container from a `Dockerfile` on Bun's image. Rootless Podman runs it on the
maintainer's host. The tests in a browser need Playwright's browsers. They run in the container
without root, from libraries that the user unpacked.

[NUC-container-hides-host-daemon](NUC-container-hides-host-daemon.md) keeps the host's container
engine out of reach of the container.

Facet has no shell script of its own, and `nuc.toml` declares no ShellCheck check. The git hooks
under `.githooks/` are pinned shims of `nuc`, which CI does not lint. The template release v0.19.0
moved the template's scripts into `nuc` as commands. The template's own Dev Container keeps
ShellCheck only for a project whose `nuc.toml` declares a ShellCheck check of its own.

## Decision

We will build the Dev Container from `.devcontainer/Dockerfile` on the image `oven/bun`, without
ShellCheck, and give it no access to a container engine.

1. **Image.** `.devcontainer/Dockerfile` must start from `docker.io/oven/bun` at the version of Bun
   that the toolchain pins. It adds only git, the SSH client, and the certificates.
2. **User.** The container runs as `bun`. The Dev Container mounts the agent's configuration at
   `/home/bun/.claude`, labelled `z` for SELinux.
3. **Features.** The Dev Container takes `gh` and `nuc` by their major tags, resolved in the lock.
4. **Engine.** The Dev Container must mount no socket of the host's engine, and no engine runs
   inside it.
5. **Catalog.** The Dev Container forwards port 3001 for `bun run dev`.

**Out of scope:**

- Where the host runs the container. Rootless Podman is the maintainer's choice.
- A shell script of Facet's own, and the lint that it would need. A later decision takes them up.

## Latitude

None.

## Alternatives considered

- **ShellCheck in the image**, as the earlier decision had it. It served the shell lint that
  `nuc gate` ran locally as in CI, over the scripts that the template shipped under `.agents/lib/`
  and `.github/scripts/`. The template release v0.19.0 moved those scripts into `nuc`, and their
  checks left the tree with them. ShellCheck then cost a package and a layer, and nothing ran it. A
  reader would take it for a check that still runs.
- **ShellCheck exactly when `nuc.toml` declares a ShellCheck check.** This is the template's
  comment. It is a rule that no check holds, for a script that Facet does not have.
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
  script that Facet adds later brings its lint back by a decision of its own.
- Follow-ups: Playwright's browsers in the image, should their libraries keep being unpacked by
  hand.

## Enforcement

The rules `devcontainer/definition`, `devcontainer/lock`, `devcontainer/nuc`, and
`devcontainer/socket` of `nuc` hold the definition, its Features, and the closed socket
(clauses 3 and 4).

**Not mechanically decidable:** that the image stays the one of Bun that the workflows use. And
that it adds only the packages that clause 1 names. The review must compare the Dockerfile with the
workflows and with clause 1 when either changes.
