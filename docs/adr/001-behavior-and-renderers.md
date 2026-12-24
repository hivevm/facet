# ADR 001: Behavior and renderers
Status: accepted (2026-12-24)

- Behavior = state, supported **actions** (what you can do with the component) and **reactions** (what it reports).
- The behavior holds the state. It is plain TypeScript without Lit and without DOM rendering.
- The renderer draws the state and calls actions. It has no logic of its own.
- Between the two is the binding, once a component has several designs. See ADR 006.
