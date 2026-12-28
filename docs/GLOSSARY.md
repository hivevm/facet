# Glossary — Facet

> The **vocabulary** of this project: the terms everyone, humans and agents alike, uses in code,
> comments, documentation, and ADRs. What an entry holds, and who adds it when, is
> [NUC-documents-are-fixed §5](adr/NUC-documents-are-fixed.md).

One term per concept, only terms specific to this domain.

List each synonym under _Avoid:_ as one to three words, without prose around them. A synonym
inside a longer term of this glossary, such as "shape" in **Node shape**, is no synonym there.

- **Area** — a value control that shows its options at once, such as the checkbox area; its tag
  starts with `h5-area-`.
  _Avoid:_ group.
- **Behavior** — the state, actions and reactions of a component, in `behavior.ts`, without Lit
  and without the DOM.
  _Avoid:_ model, logic.
- **Binding** — the element of a component, `element.ts`: it binds the behavior to properties,
  events, the form, the keyboard and ARIA, the same in every design.
  _Avoid:_ controller.
- **Catalog** — the pages with the demo, specification and documentation of every component, built
  by `catalog/generate.ts`.
  _Avoid:_ storybook, docs site.
- **Category** — the group of components a component belongs to by what it does: actions, values,
  views, containers, navigation, others.
- **Design** — one face of the components, Material 3, Compact or Carbon: a renderer per component,
  its specification, a theme file, and a package of its own.
  _Avoid:_ skin, flavor.
- **Field** — a value control with an input in a frame, label and supporting text; its tag starts
  with `h5-field-`.
  _Avoid:_ input, control.
- **Look** — the styles of a design that several components share, under
  `components/shared/<design>/`.
- **Picker** — the popup of a field that chooses a value, such as the calendar: a view in the
  field's shadow root, not an element of its own.
  _Avoid:_ dropdown component.
- **Preset** — a further theme of a design, chosen by `data-h5-theme` on the root.
- **Renderer** — `renderers/<design>.ts`: it draws the state of the binding in one design and
  registers the tag; it holds no logic.
  _Avoid:_ template, skin.
- **Specification** — the JSON of a component (`spec/behavior.json`, `spec/design*.json`):
  anatomy, states, measurements and colors, from which the catalog and tests read.
  _Avoid:_ config.
- **Theme** — the colors of a design, as roles in `theme/<design>.css`; the only place with
  color values.
  _Avoid:_ palette file.
- **Tone** — a meaning given to a component, such as `error` for an action that destroys, which
  the design turns into colors.
  _Avoid:_ color, intent.
- **View** — code that renders into the shadow root of a component and reports by callbacks, such
  as a picker or the tooltip; no tag of its own.
