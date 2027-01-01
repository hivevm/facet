# ARCH-spec-beside-its-code: A specification is JSON beside the code it specifies, checked against a schema

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/*/*/spec/`, `components/shared/pickers/*/spec/`, `designs/*/*/*.json`, `spec-schema/`, `test/spec.test.ts`, `package.json`, every new component, every new design

## Context

A component's documentation, catalog page, and tests come from its specification (Q-4). The design
systems Facet follows, Material 3 above all, publish their components as specifications:
measurements, colors, anatomy, and states. The designs, the catalog, and the tests read the
specification alike, so it must be data a program reads and checks, not prose.

The specification has two halves. The framework holds the behavior of each component and each
picker. Each design holds how it draws them.
[ARCH-framework-and-designs §9](ARCH-framework-and-designs.md) puts every file of a design into
the package of the design, `designs/<design>/`. A design's specification lives there too, beside
its entry, such as `designs/material/controls/badge.json` beside `badge.ts`.

## Decision

We will write every specification as JSON beside the code it specifies, validated against a JSON
Schema in the tests.

1. **The behavior's specification.** The specification of a behavior must be `behavior.json` in
   the folder `spec/` of its component, or of its picker under `components/shared/pickers/`.
2. **A design's specification.** The specification of a component in a design must be
   `designs/<design>/<category>/<name>.json`, beside its entry.
   - A picker, which has no category, uses `pickers` as its category.
3. **Validated.** The tests must validate every specification against the JSON Schema in
   `spec-schema/`.
4. **The design is specified.** Measurements, colors, anatomy, and states must be part of the
   design specification, as in the Material 3 specifications.
5. **Ajv for development only.** `ajv` must be a development dependency, and only the tests may
   use it. No package of Facet may ship it.

**Out of scope:**

- what the schema holds field by field, which `spec-schema/` itself describes;
- the colors of a theme, which [DSGN-themes-from-palettes](DSGN-themes-from-palettes.md) decides;
- how the designs are packaged, which
  [OPS-framework-and-design-packages](OPS-framework-and-design-packages.md) decides.

## Latitude

None.

## Alternatives considered

- **Every specification in the folder `spec/` of its component,** as the earlier decision had it:
  `behavior.json`, `design.json` for Material, and `design.<design>.json` for each other design.
  The behavior's specification stays there (clause 1). A design would keep files under the
  components of the framework, against ARCH-framework-and-designs §9. A design from outside could
  not add its specifications the same way.
- **Specifications in Markdown or TypeScript.** Easier to write. Markdown cannot be checked or
  read by the designs; TypeScript would tie the specification to the code it describes.
- **Validation at run time.** The components would ship a validator they do not need; the
  specifications do not change once built.

## Sources / Prior art

- [Material 3, component specifications](https://m3.material.io/components): anatomy,
  measurements, color roles, and states per component.
- [JSON Schema](https://json-schema.org), [Ajv](https://ajv.js.org).

## Consequences

- Positive: the catalog, the designs, and the tests read the same numbers (Q-4). A wrong
  specification fails before a component draws it. A design's specifications ship in its package.
- Negative / trade-offs: JSON has no comments, and the schema has to grow with every new kind of
  measurement. The specification of a component is spread over the framework and each design.
- Follow-ups: none.

## Enforcement

`test/spec.test.ts` keeps clauses 1 to 4:

- `<path> matches the schema`, one test for each specification file (clauses 1 to 3);
- `every measurement refers to a specified size` (clause 4).

`test/architecture.test.ts`, the test `every file of a design is in its package, designs/<design>/,
and the framework imports none`, fails on a design specification under `components/` (clause 2).
That test cites ARCH-framework-and-designs.

**Not mechanically decidable:** that `ajv` stays a development dependency, used only by the tests
(clause 5). The review reads `package.json` when its dependencies change.
