# OPS-current-browsers: Facet supports the current browsers only

- **Status:** 🟢 accepted
- **Date:** 2026-12-24
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/`, `designs/`, every use of a feature of the web platform

## Context

Facet builds on custom elements, `ElementInternals`, native popovers and dialogs, and CSS that
browsers gained only lately. Q-3 asks that the components run in current Chromium, Firefox, and
WebKit. The specification's non-goals rule out browsers older than the current versions. A library
that also served older browsers would need polyfills and fallbacks for each of these features.

## Decision

We will support the current versions of the browsers only, and use newer features of the platform
where they help.

1. **Current versions only.** The components must target the current versions of Chromium,
   Firefox, and WebKit. Facet does not support older versions.
2. **Newer features are allowed.** A component or a design may use newer CSS features, such as
   `light-dark()` or anchor positioning, without a fallback.

**Out of scope:** what a component does where a feature that it needs is missing. The ADR of that
feature decides it, such as the element reflection of
[ACC-names-from-page §2](ACC-names-from-page.md).

## Latitude

None.

## Alternatives considered

- **Browsers of the last years, with polyfills** — a wider reach. It costs fallbacks for popovers,
  `light-dark()`, and anchor positioning, and tests in old versions.

## Sources / Prior art

- [Baseline, web.dev](https://web.dev/baseline), for the features that the current browsers share.

## Consequences

- Positive: less code. The platform does what a polyfill would.
- Negative / trade-offs: a project whose users keep old browsers cannot use Facet.
- Follow-ups: none.

## Enforcement

The tests in a browser run in the Chromium, Firefox, and WebKit of the `playwright-core` in
`bun.lock`, which are current releases (clause 1). `open()` in `test/browser/page.ts` fails a test
on any error of a script of the page. So a feature of JavaScript that a browser lacks shows there
(clause 2).

**Not mechanically decidable:** which versions count as current, and whether all of them support a
feature. The review weighs a new feature against the current stable releases.
