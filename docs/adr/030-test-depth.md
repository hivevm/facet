# ADR 030: How deep the tests run, and when
Status: ⚪ superseded by [OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md) (2026-12-28; accepted 2026-12-28)

The tests in a browser (ADR 026) ran only where someone had set up Chromium, Firefox and WebKit. GitHub had no workflow for pushes
and pull requests, and the release workflow skipped them, as it installs no browser. Running them on every push would cost minutes
of setup each time, for branches that change a little and often.

## Decisions
- **Every push: quick.** `.github/workflows/ci.yml` runs the typecheck and `bun test` without a browser, in about a minute.
  The tests in a browser are skipped. It catches what breaks a build or a behavior, at once, also on a draft.
- **A pull request: deep.** When a pull request is opened, gets a push, or is marked ready, the same runs with Chromium, Firefox and WebKit.
  The browsers come from `playwright-core install --with-deps`; they are kept in the cache by the lock file, their system libraries
  are installed every time. `FACET_BROWSERS=all` turns a missing browser into an error, so the deep run cannot pass by skipping.
- **Not deep where it cannot find anything.** A draft gets only the quick run of its pushes, and a pull request that changes only
  documentation (`*.md`, `docs/`) no deep run.
- **A newer run replaces an older one** of the same branch or pull request.
- **The release stays quick.** A tag is set on `main`, whose changes passed the deep run in their pull request; the release checks
  that it builds, that the tests pass and that the archives match their sums.
- **Screen readers in a pipeline of their own.** NVDA and VoiceOver need runners of Windows and macOS and take long; their check
  runs every two months and by hand, not in a build or a pull request (ADR 034).

## Consequences
- What only a browser shows, forms, names for screen readers, forced colors, is checked before a merge, in all three engines.
- A push to a branch with a pull request runs both: the quick run at once, the deep one after it.
