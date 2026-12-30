# Ticket: The layer test reads imports with the parser, not with patterns

## What to build

`test/architecture.test.ts` finds the imports of a file with regular expressions. It takes them
from Bun's own parser instead (`Bun.Transpiler` and `scanImports`, or the TypeScript API for the
type-only imports), so that no form of an import escapes the layer rules.

Evidence (design revision of 2026-12-30): the review of ticket 10 of design-plugin found five
forms the patterns missed: a re-export, a dynamic import, an import in a template string, a
default import named `typeX`, and a type alias without a semicolon. Each was patched into the
pattern, which is now hard to read.

## Acceptance criteria

- [ ] Given each of those five forms in a design file, when the layer test runs, then it reports
      the import.
- [ ] Given `import type` and `export type`, when the test reads them, then they stay allowed.
- [ ] Given the tree as it is, when the test runs, then it passes, and its patterns of imports are
      gone.

## Read first

- Touches: `test/architecture.test.ts`
- ADRs ARCH-framework-and-designs; OPS-bun-typescript-and-lit.

## Blocked by

- None (can start immediately)

## Mode

unattended: the criteria are decided by the test itself. Stop after two attempts at a form the
parser does not report, and leave the finding here.
