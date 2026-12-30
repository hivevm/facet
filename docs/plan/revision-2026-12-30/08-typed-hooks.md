# Ticket: The hooks of a binding are typed by its component

## What to build

A binding reads its entry through `designIcon(name)` and `option<T>(name, own)` of
`FacetElement`, which take any string and any type. ARCH-design-entry-shape §8 types each hook for
its component. Tie the names and types a binding reads to what its `element.ts` declares in
`Components`, so that a binding that reads `option('confirm', false)` or `designIcon('chek')` fails
to compile, where today every design's typed entry is ignored and the component draws headless.

Evidence: the review of ticket 03 (round 1) found that nothing ties what an element declares to
what its binding reads.

## Acceptance criteria

- [ ] Given a binding that reads an option or an icon its component does not declare, when it is
      type-checked, then it fails.
- [ ] Given a binding that reads an option as another type than its declaration, when it is
      type-checked, then it fails.
- [ ] Given the bindings of the framework, when they are type-checked, then they compile, the
      inherited reads (`clear` of `TypedFieldElement`, `open` of `DateTimeElement`, the
      calendar's icons) included.

## Read first

- Touches: `components/shared/facet-element.ts`, `components/shared/design.ts`,
  `components/*/*/element.ts`, `test/design-types.test.ts`
- ADR ARCH-design-entry-shape §2, §8.

## Blocked by

- None (can start immediately)

## Mode

with the human: it changes the public types of the hooks, which outside bindings use.
