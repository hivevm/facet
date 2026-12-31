# ARCH-behavior-apart-from-looks: A behavior holds the state, a renderer only draws it

- **Status:** ⚪ superseded by ARCH-framework-and-designs
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/*/*/renderers/`, `components/shared/`, every new component

## Context

Facet offers the same components in several designs: Material, Compact, and Carbon. A component
must behave the same in each of them (Q-2), and its behavior must be testable without a browser.
If the logic of a component lived in the code that draws it, every design would repeat it, and the
designs would drift apart. The binding between behavior and renderer exists because a component
has several designs; [DSGN-same-tags-every-design](DSGN-same-tags-every-design.md) decides how the
designs share it.

## Decision

We will split every component into a behavior that holds its state and logic, a binding, and
renderers that only draw.

1. **Behavior.** The behavior of a component is its state, the **actions** it supports (what one
   can do with the component), and the **reactions** it reports.
2. **Without Lit and DOM.** The behavior holds the state. It is plain TypeScript, without Lit and
   without rendering into the DOM.
3. **Renderer.** A renderer draws the state and calls actions. It has no logic of its own.
4. **Binding.** Between the two stands the binding, `element.ts`, shared by all designs: it holds
   the properties and events and connects the behavior to the browser. Each design's renderer
   builds on it.

**Out of scope:** how the designs share tags, properties, and events, which
[DSGN-same-tags-every-design](DSGN-same-tags-every-design.md) decides; the categories of components
and their base classes, which [CMP-component-categories](CMP-component-categories.md) decides.

## Latitude

None.

## Alternatives considered

- **One element per design with its logic inside** — the usual form of a component library. Each
  design would carry its own state and keys, which drift apart and cost a test per design.
- **Behavior and drawing in one class, the designs as styles only** — fewer files. A design could
  no longer change its markup, for example a dialog in Material and a panel in Compact.

## Sources / Prior art

- The split of state and rendering in headless libraries such as Headless UI and Radix
  primitives.
- [Lit, reactive controllers](https://lit.dev/docs/composition/controllers/).

## Consequences

- Positive: a behavior is tested without a browser, once for all designs (Q-2); a new design adds
  only renderers.
- Negative / trade-offs: three files where one would do for a single design; the binding has to
  pass every property to the behavior and every reaction back as an event.
- Follow-ups: none.

## Enforcement

`test/architecture.test.ts` holds the layers: the test that every import follows the direction of
the layers (behavior, binding, design), and the test that behaviors compile without the DOM.

**Not mechanically decidable:** that a renderer has no logic of its own; the layer test only sees
its imports. The review reads each renderer.
