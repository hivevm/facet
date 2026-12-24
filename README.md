# HiveVM Facet

First project: button and text field in Material 3.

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
- components/<name>/spec: behavior.json and design.json (including measurements)
- components/<name>/behavior.ts: state, actions, reactions
- components/<name>/renderers/material.ts: rendering with Lit
- theme/material.css: the only place with color values
- docs/adr: architecture decisions

## References
- [Material Design 3](https://m3.material.io): design system, with specifications for
  [buttons](https://m3.material.io/components/buttons/specs) and
  [text fields](https://m3.material.io/components/text-fields/specs)
- [Material Web on GitHub](https://github.com/material-components/material-web): Google's web components for Material 3
- [Material Web catalog](https://material-web.dev): documentation and demos, model for the structure of our catalog

## License
Apache License 2.0, see LICENSE and NOTICE. Contributions: see CONTRIBUTING.md.
