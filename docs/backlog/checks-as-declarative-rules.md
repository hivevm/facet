# Declarative rules held the Dev Container check, not the traceability and docs checks

**Observed:** Three throwaway spikes wrote the rules of the bash checks of the Dev Container and
of traceability, and four rules of the documentation check, as TOML, read by a small engine, and
ran them against the fixture tables of those checks. The Dev Container rules held in
files, patterns, JSON and TOML values, existence, and equal sets, with no condition and no join.
The traceability and docs rules did not: they needed a record per line that inherits the fields of
its file, joins across files, conditions on a status, and a first, last, and distinct result to
match what bash reports. Each step made the format more of a Datalog-like query language, a second
language for every contributor to learn, version, and debug. The rules `nuc` carries can take two
tiers instead:

- declared rules: files, patterns, values, existence, and sets, with no condition and no join, the
  vocabulary a project could write its own rules in;
- rules `nuc` carries: the rest, over one model of ADRs, Markdown, and markers, with their messages,
  clause citations, finding keys, and parameters kept as data in the tree, so a normalization map
  moves them without code.

Rego, CUE, or a dialect of our own would bring that second language, and the first two a runtime
dependency. A rule added to the list `nuc` carries is a release of `nuc`, which an ADR of
`nuc-tools` decides ([NUC-checks-run-by-nuc §1](../adr/NUC-checks-run-by-nuc.md)). A project
declares a check of its own as a `[[check]]` table, a label and a command
([NUC-checks-run-by-nuc §2](../adr/NUC-checks-run-by-nuc.md)).

The spikes also showed a method worth keeping. Running two implementations over the same tree and
comparing their findings found behaviours no row of a fixture table held: the fences, link titles,
line anchors, section anchors, and inactive ADRs that hivevm/nuc#125 pins. A new rule of `nuc`
can run against a second implementation the same way, on the fixture trees and on this
repository, until the findings agree.

**Where:** the rules `nuc` carries, in nuc-tools; the `[[check]]` tables of `nuc.toml`.
