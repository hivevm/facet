# ARCH-spec-in-json: The specification of a component is JSON, checked against a schema

- **Status:** ⚪ superseded by ARCH-spec-beside-its-code
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/*/*/spec/`, `components/shared/pickers/*/spec/`, `spec-schema/`, `test/spec.test.ts`, `package.json`, every new component

## Context

A component's documentation, catalog page, and tests come from its specification (Q-4). The design
systems Facet follows, Material 3 above all, publish their components as specifications:
measurements, colors, anatomy, and states. To be read by the renderers, the catalog, and the tests
alike, the specification must be data a program reads and checks, not prose.

## Decision

We will write the specification of every component as JSON, validated against a JSON Schema in
the tests.

1. **JSON is the source.** The specification of a component is JSON in its folder `spec/`: the
   behavior in `behavior.json`, each design in `design.json` (Material) and
   `design.<design>.json`. It is validated against the JSON Schema in `spec-schema/`.
2. **The design is specified.** Measurements, colors, anatomy, and states are part of the design
   specification, as in the Material 3 specifications.
3. **Ajv for development only.** `ajv` is a development dependency, used only to validate in the
   tests. No package of Facet ships it.

**Out of scope:** what the schema holds field by field, which `spec-schema/` itself describes; the
colors of a theme, which [DSGN-themes-and-presets](DSGN-themes-and-presets.md) decides.

## Latitude

None.

## Alternatives considered

- **Specifications in Markdown or TypeScript** — easier to write. Markdown cannot be checked or
  read by the renderers; TypeScript would tie the specification to the code it describes.
- **Validation at run time** — the components would ship a validator they do not need; the
  specifications do not change once built.

## Sources / Prior art

- [Material 3, component specifications](https://m3.material.io/components): anatomy,
  measurements, color roles, and states per component.
- [JSON Schema](https://json-schema.org), [Ajv](https://ajv.js.org).

## Consequences

- Positive: the catalog, the renderers, and the tests read the same numbers (Q-4); a wrong
  specification fails before a component draws it.
- Negative / trade-offs: JSON has no comments; the schema has to grow with every new kind of
  measurement.
- Follow-ups: none.

## Enforcement

`test/spec.test.ts` validates every specification against its schema, the test
`<path> matches the schema` for each file, and the test that every measurement refers to a
specified size.

**Not mechanically decidable:** that `ajv` stays a development dependency; the review reads
`package.json` when its dependencies change.
