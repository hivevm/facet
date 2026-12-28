# OPS-current-browsers: Facet supports the current browsers only

- **Status:** 🟢 accepted
- **Date:** 2026-12-24
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/`, `theme/`, every use of a feature of the web platform

## Context

Facet builds on custom elements, `ElementInternals`, native popovers and dialogs, and CSS that
browsers gained only lately. Q-3 asks that the components run in current Chromium, Firefox, and
WebKit; the specification's non-goals rule out browsers older than the current versions. A library
that also served older browsers would need polyfills and fallbacks for each of these features.

## Decision

We will support the current versions of the browsers only, and use newer features of the platform
where they help.

1. **Current versions only.** The components target the current versions of Chromium, Firefox,
   and WebKit. Older versions are not supported.
2. **Newer features are allowed.** Newer CSS features such as `light-dark()` or anchor positioning
   may be used without a fallback.

**Out of scope:** what a component does where a feature that it needs is missing, which the ADR of
that feature decides, such as the element reflection of
[ACC-names-from-page §2](ACC-names-from-page.md).

## Latitude

None.

## Alternatives considered

- **Browsers of the last years, with polyfills** — wider reach, at the cost of fallbacks for
  popovers, `light-dark()`, and anchor positioning, and of tests in old versions.

## Sources / Prior art

- [Baseline, web.dev](https://web.dev/baseline), for which features the current browsers share.

## Consequences

- Positive: less code, and the platform does what a polyfill would.
- Negative / trade-offs: a project whose users keep old browsers cannot use facet.
- Follow-ups: none.

## Enforcement

The tests in a browser run in the Chromium, Firefox, and WebKit of the `playwright-core` in
`bun.lock`, current releases; `open()` in `test/browser/page.ts` fails a test on any error of a
script of the page, so a feature of JavaScript a browser lacks shows there.

**Not mechanically decidable:** which versions count as current, and whether a feature is supported
by all of them; the review weighs a new feature against the current stable releases.
