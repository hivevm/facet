# OPS-tests-in-two-gate-jobs: The gate runs the tests twice, without and with the browsers

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `.github/workflows/`, `nuc.toml`, `test/*.browser.test.ts`

## Context

The tests in a browser need Chromium, Firefox, and WebKit. Their setup costs minutes on every run.
What only a browser shows serves Q-1 and Q-3: forms, names for screen readers, forced colors, and
axe-core.

NUC runs every check by `nuc gate` ([NUC-checks-run-by-nuc](NUC-checks-run-by-nuc.md)):

- Each job of a workflow that is a gate runs the gate on a one-line step.
- The job and that step have no condition, and the gate decides the same on every pull request.
- A job that is skipped by the kind of event, or by the paths that a pull request changes, is not
  allowed.
- A step before the gate may have a condition.

## Decision

We will run the tests in two gate jobs of `checks.yml`, the second one with the browsers for a
pull request that is ready for review.

1. **checks.** Every pull request, every push to `main`, and a run by hand run `nuc gate` without
   a browser.
   - The gate runs the list of the template release and the checks of `nuc.toml`, the typecheck
     and `bun test` among them.
   - The tests in a browser skip themselves.
2. **browsers.** The same events run `nuc gate --only Tests` in a second job.
   - For a pull request that is not a draft, a step before the gate installs the browsers of the
     `playwright-core` in `bun.lock`.
   - The cache keeps the browsers by the lock file. Their system libraries come every time.
   - The step sets `FACET_BROWSERS=all`, which turns a missing browser into an error.
   - Otherwise the job runs the tests without a browser.
3. **Required.** Both jobs must be required checks of `main`.
4. **Newer runs.** A newer run of a pull request replaces the one still going.
5. **Release.** The release workflow is no gate. It checks that the packages build, that the
   tests pass without a browser, and that the archives match their sums. The tag is set on `main`,
   whose changes passed both jobs.
6. **Screen readers.** NVDA and VoiceOver run in a workflow of their own, which is no gate. It runs
   every two months and by hand, not in a pull request.

**Out of scope:** which tests run in a browser, which their files decide (`*.browser.test.ts`).

## Latitude

None.

## Alternatives considered

- **The two depths of 0.1.0** — up to 0.1.0, `ci.yml` ran the typecheck and `bun test` without a
  browser on every push to any branch. A second job ran them with the browsers for a pull request
  that was ready for review and changed more than documentation. Both depths need a condition on a
  job or on its trigger by path, which a gate of NUC must not have. A branch now gets its checks
  when its pull request is opened, and the hooks run the gate before every push.
- **The browsers in every run of the gate** — one job only. It costs minutes of setup for every
  draft and every push to `main`.
- **The browsers on a schedule** — a nightly run. A failure would reach `main` before anyone sees
  it.

## Sources / Prior art

- [Playwright, browsers on CI](https://playwright.dev/docs/ci).
- The workflow `ci.yml` up to 0.1.0, and its history.

## Consequences

- Positive: the browser tests stay in the required checks of every pull request that is ready for
  review. The gate runs the same commands locally as on GitHub.
- Negative / trade-offs:
  - A pull request that changes only documentation runs the browsers too, a few minutes.
  - A push to a branch without a pull request gets no run on GitHub.
- Follow-ups: the browsers in the Dev Container's image, should the local setup stay by hand.

## Enforcement

- The rule `github/check-lists` of `nuc` holds the two jobs, their gate step, and the required
  checks of `CONTRIBUTING.md` together (clauses 1 to 3). `nuc.toml` lists
  `.github/workflows/release.yml` and `.github/workflows/screen-readers.yml` under `not_gates`
  (clauses 5 and 6).
- The step that installs the browsers sets `FACET_BROWSERS=all`. `test/browser/page.ts` then fails
  a run that misses a browser (clause 2).

**Not mechanically decidable:** that the step's condition is the one that clause 2 names, a pull
request that is not a draft. The review must read it when the workflow changes.
