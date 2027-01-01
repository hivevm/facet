# OPS-bun-typescript-and-lit: Bun builds and tests Facet, written in TypeScript with Lit

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `package.json`, `bun.lock`, `tsconfig.json`, `build.ts`, `build/`, `test/`, `nuc.toml`, `.github/workflows/`
- **Role:** toolchain

## Context

Facet is a library of custom elements that runs in any application framework or none (Q-3). The
specification's constraints name TypeScript and Lit, and Bun to build, test, and run the catalog.
Facet has been written this way since its start, and the TypeScript compiler checks it.

NUC asks a project to fill the toolchain role: the language, the commands, the checks, and the
sensors by kind. This ADR fills it. The layer test of Q-2 holds that no behavior uses Lit or the
DOM.

## Decision

We will build, test, and run Facet with Bun, write it in TypeScript with Lit, and gate every change
on the typecheck and `bun test`.

1. **Language.** The components, the build, the catalog, and the tests must be TypeScript.
   - The components use Lit for their elements and templates.
   - A behavior must use neither Lit nor the DOM.
2. **Commands.** The README's **Build, Test & Run** section names the commands:
   - `bun run build`, `bun build.ts release`;
   - `bun test`, `bun run typecheck`;
   - `bun run dev`.

   The version of Bun is the one that the Dev Container's image and the workflows pin.
3. **Checks.** `nuc.toml` declares the typecheck (`Typecheck`) and `bun test` (`Tests`). `nuc gate`
   runs them in the hooks and in CI.
4. **Sensors by kind.**
   - Types: `tsc` in strict mode, before every push.
   - Tests: `bun test`. It runs the behaviors and the specifications in every run. It runs the
     tests in a browser (`*.browser.test.ts`) in Chromium, Firefox, and WebKit where Playwright's
     browsers are installed.
   - Structure: `test/architecture.test.ts`, the layers and the categories.
   - Lint and formatting: none besides the typecheck and the editor's settings. The review holds
     the rest.
   - Mutation testing: none. The browser tests and `axe-core` weigh more for Q-1 and Q-3.
5. **CI.** The gate jobs of `checks.yml` must set up Bun and install `bun.lock` before `nuc gate`.

**Out of scope:** when the tests in a browser run on GitHub, which
[OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md) decides.

## Latitude

None.

## Alternatives considered

- **Node with npm and a separate test runner** — the most common setup. It needs more tools for
  what Bun does alone: install, build, test, and serve the catalog.
- **A linter such as ESLint** — not taken so far. The typecheck and the architecture test catch
  what mattered. A design revision may add one.

## Sources / Prior art

- The catalogue entry [toolchain](../../.agents/skills/propose-adr/concepts/toolchain.md).
- [Lit](https://lit.dev), [Bun](https://bun.sh).

## Consequences

- Positive: one tool serves the whole cycle. The gate runs the same commands as a developer.
- Negative / trade-offs: an application that uses Node needs nothing of Bun, but a contributor
  does.
- Follow-ups: a linter, once the review finds the same kind of mistake twice.

## Enforcement

- The rule `github/check-lists` of `nuc` holds the gate jobs, the gate, and the required checks
  together (clauses 3 and 5).
- `test/architecture.test.ts`, "behaviors use no package, only bindings and looks use Lit", checks
  clause 1: a behavior imports no package, and only bindings and looks import Lit.
- `test/architecture.test.ts`, "behaviors compile without the DOM", checks that a behavior needs no
  DOM (clause 1). It cites [ARCH-framework-and-designs](ARCH-framework-and-designs.md).
