# OPS-bun-typescript-and-lit: Bun builds and tests Facet, written in TypeScript with Lit

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `package.json`, `bun.lock`, `tsconfig.json`, `build.ts`, `build/`, `test/`, `nuc.toml`, `.github/workflows/`
- **Role:** toolchain

## Context

Facet is a library of custom elements (Q-3). Since its start it is written in TypeScript with Lit,
built, tested, and served by Bun, and checked by the TypeScript compiler. This ADR records that
choice as the toolchain role of NUC and names the commands and sensors.

## Decision

We will build, test, and run Facet with Bun, write it in TypeScript with Lit, and gate every change
on the typecheck and `bun test`.

1. **Language.** The components, the build, the catalog, and the tests are TypeScript. The
   components use Lit for their elements and templates; a behavior uses neither Lit nor the DOM.
2. **Commands.** The README's **Build, Test & Run** section names them: `bun run build`,
   `bun build.ts release`, `bun test`, `bun run typecheck`, `bun run dev`. The version of Bun is the
   one the Dev Container's image and the workflows pin.
3. **Checks.** `nuc.toml` declares the typecheck (`Typecheck`) and `bun test` (`Tests`). `nuc gate`
   runs them in the hooks and in CI.
4. **Sensors by kind.**
   - Types: `tsc` in strict mode, before every push.
   - Tests: `bun test`, the behaviors and specifications in every run; the tests in a browser
     (`*.browser.test.ts`) in Chromium, Firefox, and WebKit where Playwright's browsers are
     installed.
   - Structure: `test/architecture.test.ts`, the layers and categories.
   - Lint and formatting: none besides the typecheck and the editor's settings; the review holds
     the rest.
   - Mutation testing: none; the browser tests and axe-core weigh more for Q-1 and Q-3.
5. **CI.** The gate jobs of `checks.yml` set up Bun and install `bun.lock` before `nuc gate`.

**Out of scope:** when the tests in a browser run on GitHub, which
[OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md) decides.

## Latitude

None.

## Alternatives considered

- **Node with npm and a separate test runner** — the most common setup. It needs more tools for
  what Bun does in one: install, build, test, and serve the catalog.
- **A linter such as ESLint** — not taken so far; the typecheck and the architecture test catch
  what mattered. The design revision may add one.

## Sources / Prior art

- The catalogue entry [toolchain](../../.agents/skills/propose-adr/concepts/toolchain.md).
- [Lit](https://lit.dev), [Bun](https://bun.sh).

## Consequences

- Positive: one tool for the whole cycle; the gate runs the same commands as a developer.
- Negative / trade-offs: an application that uses Node needs nothing of Bun, but a contributor
  does.
- Follow-ups: a linter, once the review finds the same kind of mistake twice.

## Enforcement

The rule `github/check-lists` holds the gate jobs, the gate, and the required checks together.
`test/architecture.test.ts` verifies that behaviors use no package and compile without the DOM.
