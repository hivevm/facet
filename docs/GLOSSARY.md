# Glossary — Facet

> The **vocabulary** of this project: the terms everyone, humans and agents alike, uses in code,
> comments, documentation, and ADRs. What an entry holds, and who adds it when, is
> [NUC-documents-are-fixed §5](adr/NUC-documents-are-fixed.md).

One term per concept, only terms specific to this domain.

List each synonym under _Avoid:_ as one to three words, without prose around them. A synonym
inside a longer term of this glossary, such as "shape" in **Node shape**, is no synonym there.

- **Area** — a control that takes a value which needs more room than one line, such as the text area
  or the checkbox area; its tag starts with `h5-area-`.
- **Behavior** — the state, actions and reactions of a component, in `behavior.ts`, without Lit
  and without the DOM.
- **Binding** — the element of a component, `element.ts`: it binds the behavior to properties,
  events, the form, the keyboard and ARIA, the same in every design.
- **Catalog** — the pages with the demo, specification and documentation of every component, built
  by `catalog/generate.ts`.
- **Category** — what a component belongs to by its purpose on a page, and its folder: controls,
  views, widgets, containers, layouts.
- **Design** — one face of the components, such as Material 3, Compact or Carbon: a plugin that the
  application loads apart from the framework and installs once: an entry per component, its looks,
  its specification, and its theme.
  _Avoid:_ skin.
- **Design entry** — what a design gives one component, in `designs/<design>/<category>/<name>.ts`:
  its styles, defaults, icons, and options. It holds no logic and no markup, and registers no tag.
  _Avoid:_ renderer.
- **Field** — a control that takes one value in one line, with a label and supporting text; its tag
  starts with `h5-field-`.
- **Frame** — the neutral presentation of a component in `frame.ts`: the shape, placement and
  arrangement of its parts, the same in every design, with the sizes of a design as parameters,
  and the headless look of the component.
- **Framework** — the part of Facet that defines what every component does, the same in every
  design: behaviors, bindings, frames, views, internal components, texts and the specification of
  the behavior. An application framework, such as React or Vue, is another thing.
  _Avoid:_ core.
- **General field** — the component `h5-field`, which creates the field, area or select of its type
  and holds it, for forms built from data. It is no field itself.
- **Group** — what a control belongs to in the catalog by what it does for the user: actions,
  fields, areas, choices, indicators. It is no folder, and part of no import.
- **Headless** — how a component renders without a design: the markup of its binding and frame,
  every part named, with no colors but `currentColor` and the system colors, and no icons of a
  design.
- **Internal component** — a component that only other components use: it has no tag and no
  entry point for applications.
- **Layout** — an arrangement that the framework offers, the same in every design: a layout manager,
  or the row, a component with a tag. _Avoid:_ layout component.
- **Layout manager** — the arrangement of a layout, in `components/shared/layouts/<name>.ts`: which
  attributes of a child it reads, and where the child goes. Any element takes it with the attribute
  `layout`.
- **Look** — the styles of a design that several components share, in its package,
  `designs/<design>/`.
- **Picker** — the popup of a field that chooses a value, such as the calendar: a view in the
  field's shadow root, not an element of its own.
- **Preset** — a further theme of a design, chosen by `data-h5-theme` on the root.
- **Specification** — the JSON of a component, its behavior in `spec/behavior.json` beside it and
  its design in `designs/<design>/<category>/<name>.json`: anatomy, states, measurements and
  colors, from which the catalog and tests read.
- **Theme** — the colors of a design, as roles in `designs/<design>/theme.css`; the only place
  with color values.
- **Tone** — a meaning given to a component, such as `error` for an action that destroys, which
  the design turns into colors.
- **View** — code that renders into the shadow root of a component and reports by callbacks, such
  as a picker or the tooltip; no tag of its own.
