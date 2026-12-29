# Conventions — Facet

> How this project writes code and tests **where no check decides it**: the judgement calls. What
> a module may know, what a test asserts and never does, the shape of an error, how a thing is
> named when the glossary has no word for it. What an entry holds, who adds it when, and where a
> convention belongs instead is [NUC-documents-are-fixed §6](adr/NUC-documents-are-fixed.md).

The why of an entry tells a convention from a habit. What the golden path already shows needs
none. Few entries that hold beat many that are skimmed; which go is
[`AGENTS.md` §5](../AGENTS.md#5-quality-bar--definition-of-done).

- **A rule changes everywhere it is stated** — a change to a rule, a step, or a name searches
  the tree for its old wording and for every citation of its anchor, and corrects them in the
  same change. A link check sees the anchor, never a sentence that restates it.
- **A self-test asserts what it builds** — it takes its fixtures from the tree it copies or writes
  them itself, never from the template's own ADRs, scripts, or numbers, so it holds in a derived
  project and after a normalization.
- **A self-test decides by what it sees, never by the clock** — a case asserts an output, a file,
  or a process, since a case timed in seconds breaks on a loaded runner, as one of the template's
  did (hivevm/nuc#78). A time bound only fails a run that hangs.
- **English, plain and short** — the documentation, the demo, the texts of `spec/*.json` and the
  comments are English, in short sentences of common words, since readers and screen readers of many
  languages use the catalog.
- **Conventional Commits** — a commit message starts with `feat:`, `fix:`, `docs:`, `test:`,
  `chore:` and a scope where it helps, so that release notes can be read from the history.
- **A test is named by what it shows** — its name is a sentence of the behavior, with the designs
  and browsers it covers, such as "…, in every design and browser", so that a failure reads as the
  broken promise.
- **A browser test opens a page per design** — through `open(design, body, engine)` of
  `test/browser/page.ts`, which fails on a page error, rather than a page of its own, so that
  every test runs the same setup.
