# ARCH-framework-folder: The framework's code lies in `framework/`, beside `designs/`

- **Status:** 🟡 proposed
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/`, `framework/`, the next normalization of the record, every path that names the folder of the framework

## Context

Facet splits what a component does from how it looks
([ARCH-framework-and-designs](ARCH-framework-and-designs.md)). The framework holds behaviors,
bindings, frames, tags, views, texts, and the specification of behavior. A design holds its
entries, looks, theme, and the specification of its looks. The code of a design lies in
`designs/<design>/`. The code of the framework lies in `components/`.

The folder name `components/` hides that split. A design also draws components, and its entries
lie in folders named after them. A reader of the tree cannot tell from the names which side a file
is on. The maintainer found this unclear. Q-4 asks that a component's parts are found by its
folder. G-8 asks that a project builds a design of its own on the framework's package alone; such
a project reads the framework's code to learn what it may rely on.

The public entry points do not name the folder. A component is imported as `@hivevm/facet/<name>`,
and `build/packages.ts` maps the folder to that name. A move changes no import of an application.

The move has a cost in the record. 22 of the 30 ADRs in force name `components/`, 11 of them in
their decision. An ADR in force changes only by a supersession or a normalization
([NUC-decisions-are-proposed-then-accepted §6](NUC-decisions-are-proposed-then-accepted.md)). The
record was normalized on 2027-01-01. The next normalization may run only after the project has
taken up the next minor of the template
([NUC-template-work-is-paced §3](NUC-template-work-is-paced.md)).

## Decision

We will move the framework's code from `components/` to `framework/` in the next normalization of
the record.

1. **The folder.** The framework's code must lie in `framework/`: `framework/<category>/<name>/`
   for a component, and `framework/shared/` for what components share. `designs/` stays as it is.
2. **Nothing else moves.** The categories, the names of the components, the files in a component's
   folder, and the public entry points stay the same.
3. **When.** The move lands in the change of the next normalization. That change moves the folder,
   restates the paths of every ADR, and moves every other path that names it. Until then the code
   stays in `components/`, and no change moves a part of it ahead.
4. **The meantime.** Until the move, `docs/ARCHITECTURE.md` says which folder and which kind of
   file belongs to the framework and which to a design.

**Out of scope:** how the catalog and the documentation of a component show what the framework
decides and what a design decides. That needs no ADR.

## Latitude

None.

## Alternatives considered

- **Move now, and supersede the 22 ADRs that name the folder.** Each successor would restate its
  ADR whole, with only the paths changed. That doubles the record just after its normalization,
  for a rename that moves no decision.
- **Keep `components/`, with a README in each top folder and a test of what lies where.** It
  explains the split but leaves the names as they are. The maintainer wants the names to say it.
- **`src/framework/` and `src/designs/`.** The usual root of source code. It lengthens every path
  and moves `designs/` too, with no gain in clarity over `framework/`.
- **`core/`.** The glossary lists it as a term to avoid; Facet says framework.
- **No decision.** The next normalization would not know to move the folder, and a session would
  take the old name for settled.

## Sources / Prior art

- `docs/GLOSSARY.md`: the entry Framework, and core under _Avoid:_.
- `build/packages.ts`: the map from the folders to the entry points of the package.
- The record at 69a9169: the ADRs in force and the paths they name.

## Consequences

- Positive: the tree says which side a file is on, the framework or a design (Q-4). A project that
  builds its own design finds the framework's code under its name (G-8).
- Negative / trade-offs: until the next normalization the name stays unclear, and only
  `docs/ARCHITECTURE.md` explains it. The move touches most files of the repository in one change,
  on top of a normalization.
- Follow-ups: the check that finds no `components/` folder and no path to it once the move landed.

## Enforcement

**Not mechanically decidable:** until the move, no check can tell a path that waits for it from one
that forgets it. The normalization's review checks clauses 1 to 3 against the map and the tree.
Once the move lands, the architecture test in `test/architecture.test.ts` checks that every
component lies in `framework/<category>/<name>/` and that no `components/` folder is left. Clause 4
is checked by the review of the change that writes the table.
