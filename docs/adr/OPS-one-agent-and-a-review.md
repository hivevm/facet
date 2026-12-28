# OPS-one-agent-and-a-review: One agent implements, a fresh session reviews, and the maintainer merges

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** every change, every session of an agent, `docs/adr/`, `docs/SPECIFICATION.md`
- **Role:** harness

## Context

Facet has one maintainer, who works with a coding agent. Up to 0.1.0 the agent implemented a
task on a branch, and the maintainer read and merged each pull request. That review was the only
one: [`AGENTS.md` §5](../../AGENTS.md#5-quality-bar--definition-of-done) asks for a review in a
fresh context by a session that did not write the change. Facet has no part that a threat of the
specification marks as never to be worked unattended beyond the release, which a tag starts; but
the public interface of every component is what applications build on (G-1), and a change to it
is costly to reverse.

## Decision

We will have one agent implement each change, a fresh session review it before the hand-off, and
the maintainer decide and merge.

1. **Implementer.** Claude Code, with the strongest Claude model available, implements a change on
   a branch of its own. A session works one change at a time; there are no parallel sessions.
2. **Reviewer.** Before the hand-off, the `review` skill runs in a fresh context: a subagent of
   Claude Code that gets the diff, the task, the doubts, and the standards, not the reasoning. A
   smaller model may take a review of a routine change, a search, or a light check.
3. **Maintainer.** @mbrigl alone decides ADRs and changes to the specification, reads every pull
   request, and merges it. The code owners of `docs/adr/` and `docs/SPECIFICATION.md` are exactly
   @mbrigl.
4. **Unattended work.** No change runs without the maintainer. A push, a command of `gh`, a merge,
   a tag, and a release wait for the maintainer's instruction, each one.
5. **Open work.** At most one branch of the agent is open for review at a time, besides the one
   being worked.

**Out of scope:** the users of Facet who report findings in issues, such as another agent that
builds an application on it; they open issues and take no part in a change.

## Latitude

None.

## Alternatives considered

- **The maintainer as the only reviewer** — the way up to 0.1.0. It costs no tokens. It leaves the
  check of every change to one person and does not meet the fresh review of
  [`AGENTS.md` §5](../../AGENTS.md#5-quality-bar--definition-of-done) for a change the maintainer
  does not read line by line.
- **Parallel tickets under a cap** — tickets worked unattended in worktrees of their own. It saves
  time once the work splits into independent tickets; with one maintainer the review stays the
  bottleneck, and the work so far is mostly one component at a time.

## Sources / Prior art

- Birgitta Böckeler, *Harness engineering* —
  <https://martinfowler.com/articles/harness-engineering.html>.
- The catalogue entry [harness](../../.agents/skills/propose-adr/concepts/harness.md).

## Consequences

- Positive: every change gets a second reading before the maintainer sees it; the maintainer reads
  the review with the diff.
- Negative / trade-offs: a review session costs tokens and time on every change.
- Follow-ups: a second maintainer or parallel work would change this decision.

## Enforcement

The git hooks keep commits and pushes off `main`, and the required checks and the Code Owners
review of the repository settings keep a change from merging without them.

**Not mechanically decidable:** who reviews, who decides the ADRs, and what runs unattended are
decided outside the tree, by the people and sessions that work on it.
