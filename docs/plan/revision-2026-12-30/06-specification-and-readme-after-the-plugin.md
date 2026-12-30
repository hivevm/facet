# Ticket: The specification and the README say what a design gives

## What to build

A change of `docs/SPECIFICATION.md` that only the human lands, and the README and comments beside
it:

- The specification (line 37) and the README (line 19) say that a design gives "per component a
  template and styles". ARCH-framework-and-designs chose one markup in the binding and rejected a
  template per design; an entry gives styles, icons, options and defaults.
- G-6 names per design the package file and the browser bundle. Since ticket 11 a release also
  carries the framework's package file and the headless bundle
  (OPS-release-carries-framework-and-designs, proposed).
- `designs/*/design.ts` say "an entry per component that has moved to the plugin"; every
  component has.

## Acceptance criteria

- [ ] Given the specification, when the human has landed the change, then it says what an entry
      gives and what a release carries, and the criteria it moves name their ADRs.
- [ ] Given the README and the designs, when they are read, then no sentence speaks of a template
      per design or of components that have not moved.

## Read first

- Touches: `docs/SPECIFICATION.md`, `README.md`, `designs/*/design.ts`
- ADRs ARCH-framework-and-designs, OPS-release-carries-framework-and-designs;
  NUC-documents-are-fixed §2.

## Blocked by

- None (can start immediately)

## Mode

with the human: the specification is the human's.
