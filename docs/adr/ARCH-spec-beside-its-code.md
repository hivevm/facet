# ARCH-spec-beside-its-code: A specification is JSON beside the code it specifies, checked against a schema

- **Status:** 🟡 proposed
- **Date:** 2026-12-29
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/*/*/spec/`, `components/shared/pickers/*/spec/`, `designs/*/*/*.json`, `spec-schema/`, `test/spec.test.ts`, `package.json`, every new component, every new design
- **Supersedes:** [ARCH-spec-in-json](ARCH-spec-in-json.md)

## Context

A component's documentation, catalog page, and tests come from its specification (Q-4). The design
systems Facet follows, Material 3 above all, publish their components as specifications:
measurements, colors, anatomy, and states. To be read by the designs, the catalog, and the tests
alike, the specification must be data a program reads and checks, not prose.

[ARCH-spec-in-json](ARCH-spec-in-json.md) kept every specification in the folder `spec/` of its
component, the behavior's and each design's.
[ARCH-framework-and-designs](ARCH-framework-and-designs.md) §9 moves every file of a design into
the package of the design, `designs/<design>/`, so the specification of a design moves with it.
What a specification is, and how it is checked, stays.

## Decision

We will write every specification as JSON beside the code it specifies, validated against a JSON
Schema in the tests.

1. **The behavior's specification.** The specification of a behavior is `behavior.json` in the
   folder `spec/` of its component, or of its picker under `components/shared/pickers/`.
2. **A design's specification.** The specification of a component in a design is
   `designs/<design>/<category>/<name>.json`, beside its entry.
   - A picker, which has no category, uses `pickers` as its category.
3. **Validated.** The tests must validate every specification against the JSON Schema in
   `spec-schema/`.
4. **The design is specified.** Measurements, colors, anatomy, and states are part of the design
   specification, as in the Material 3 specifications.
5. **Ajv for development only.** `ajv` must be a development dependency, and only the tests may
   use it. No package of Facet may ship it.

**Out of scope:** what the schema holds field by field, which `spec-schema/` itself describes; the
colors of a theme, which [DSGN-themes-and-presets](DSGN-themes-and-presets.md) decides; how the
designs are packaged, which
[OPS-framework-and-design-packages](OPS-framework-and-design-packages.md) decides.

## Latitude

None.

## Alternatives considered

- **Every specification in the folder of its component**, as
  [ARCH-spec-in-json](ARCH-spec-in-json.md) had it. A design would keep files under the
  components of the framework, against ARCH-framework-and-designs §9, and a design from outside
  could not add its specifications the same way.
- **Specifications in Markdown or TypeScript** — easier to write. Markdown cannot be checked or
  read by the designs; TypeScript would tie the specification to the code it describes.
- **Validation at run time** — the components would ship a validator they do not need; the
  specifications do not change once built.

## Sources / Prior art

- [Material 3, component specifications](https://m3.material.io/components): anatomy,
  measurements, color roles, and states per component.
- [JSON Schema](https://json-schema.org), [Ajv](https://ajv.js.org).

## Consequences

- Positive: the catalog, the designs, and the tests read the same numbers (Q-4); a wrong
  specification fails before a component draws it. A design's specifications ship in its package.
- Negative / trade-offs: JSON has no comments; the schema has to grow with every new kind of
  measurement. The specification of a component is spread over the framework and each design.
- Follow-ups: the move of the design specifications, docs/plan/design-plugin/ ticket 13.

## Enforcement

`test/spec.test.ts` validates every specification against its schema, the test
`<path> matches the schema` for each file, and the test that every measurement refers to a
specified size. Once the design specifications have moved, `test/architecture.test.ts` fails on a
design specification under `components/`.

**Not mechanically decidable:** that `ajv` stays a development dependency; the review reads
`package.json` when its dependencies change.
