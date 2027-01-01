# OPS-dev-container-on-bun: The Dev Container builds on the Bun image and reaches no container engine

- **Status:** ⚪ superseded by OPS-dev-container-without-shellcheck
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `.devcontainer/`

## Context

NUC's Dev Container starts from a generic Debian image. Facet needs Bun, and since its start
builds its container from a `Dockerfile` on Bun's image, run by rootless Podman on the
maintainer's host. The tests in a browser need Playwright's browsers; they run in the container
without root, from libraries unpacked by the user.

## Decision

We will build the Dev Container from `.devcontainer/Dockerfile` on the image `oven/bun` and give it
no access to a container engine.

1. **Image.** `.devcontainer/Dockerfile` starts from `docker.io/oven/bun` at the version of Bun the
   toolchain pins, and adds git, the SSH client, the certificates, and ShellCheck.
2. **User.** The container runs as `bun`; the agent's configuration is mounted at
   `/home/bun/.claude`, labelled `z` for SELinux.
3. **Features.** `gh` and `nuc`, by their major tags, resolved in the lock.
4. **Engine.** No socket of the host's engine is mounted, and no engine runs inside.
5. **Catalog.** Port 3001 is forwarded for `bun run dev`.

**Out of scope:** where the host runs the container; rootless Podman is the maintainer's choice.

## Latitude

None.

## Alternatives considered

- **NUC's Debian image with a Feature for Bun** — the template's form, with no Dockerfile. It adds
  a layer for what Bun's image has, and the Feature would pin Bun a second time.

## Sources / Prior art

- [NUC-container-hides-host-daemon](NUC-container-hides-host-daemon.md).

## Consequences

- Positive: the container has the Bun of the workflows and nothing else to install.
- Negative / trade-offs: a raise of Bun changes the Dockerfile and the workflows together.
- Follow-ups: Playwright's browsers in the image, should their libraries keep being unpacked by
  hand.

## Enforcement

The rules `devcontainer/definition`, `devcontainer/lock`, `devcontainer/nuc`, and
`devcontainer/socket` of `nuc` hold the definition, its Features, and the closed socket.

**Not mechanically decidable:** that the image stays the one of Bun the workflows use; the review
compares them when either changes.
