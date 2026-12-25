# HiveVM Facet

Button, icon button, segmented button, chip, text field, text area, select, date field, time field, color field, checkbox, switch,
radio group, slider, tabs, menu, dialog, tooltip, snackbar, badge and progress, in Material 3 and in a compact design.

## Name
**Facet** (intended npm package `@hivevm/facet`, tag prefix `h5-`).

A facet is one of several faces of the same body. That is how the library is built:

- Every component has one behavior and can show different faces (design variants) on top of it.
- Specification, measurements and demo are further views of the same component.
- The name is short, abstract and not tied to a technology or a design system.

Note: There are other projects named Facet, including a web component library by Pulumi.
The name is therefore always used together with HiveVM. A trademark check is still pending.

## Getting started
Prerequisites: Docker or Podman and an editor with dev container support.

1. Unpack the zip and open the folder in VS Code
2. Choose "Reopen in Container"
3. Press F5 to start the demo ("Demo" in "Run and Debug"); the browser opens by itself. Shift+F5 stops it.
   Without VS Code: `bun run dev`, then open http://localhost:3001

## Commands
    bun run dev          # Catalog with demo (restart after changes to .md files)
    bun test             # Behavior and specification
    bun run typecheck    # Check TypeScript
    bun run build:demo   # Standalone HTML files in catalog/dist
    bun run build        # JavaScript in dist/ (no .d.ts yet)

## Structure
How the parts work together, and how to add a design or a component: [docs/architecture.md](docs/architecture.md).

- components/<name>/spec: behavior.json and design.json (anatomy, colors, states, measurements)
- components/<name>/behavior.ts: state, actions, reactions
- components/<name>/element.ts: binding of the behavior to the element (properties, events, form, keyboard)
- components/<name>/renderers/material.ts: rendering with Lit
- components/<name>/renderers/compact.ts, spec/design.compact.json: second design
- components/shared: common parts of similar components, for example of select and menu
- theme/material.css, theme/compact.css: the only places with color values (Material 3 baseline, compact design)
- catalog/themes: computes further themes for each design, demo only
- docs/adr: architecture decisions

## Themes
The switch in the app bar shows the whole catalog in the Material or the compact design: components, measurements, colors and themes.
Every page also lets you select a theme and switch between light, dark and system.

Themes belong to a design. The theme page configures your own:
- Material: source color, style, contrast and optional own colors
- Compact: accent color and tint of the grays

Saved themes stay in the browser. To ship one, replace `theme/material.css` or `theme/compact.css` with the exported CSS.

## References
- [Material Design 3](https://m3.material.io): design system
- [Material Web on GitHub](https://github.com/material-components/material-web): Google's web components for Material 3
- [Material Web catalog](https://material-web.dev): documentation and demos, model for the structure of our catalog
- [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/): model for the theme page
- [Material Color Utilities](https://github.com/material-foundation/material-color-utilities): computes the color roles

## License
Apache License 2.0, see LICENSE and NOTICE. Contributions: see CONTRIBUTING.md.
