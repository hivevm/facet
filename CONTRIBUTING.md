# Contributing

Contributions are welcome. By submitting a contribution, you declare that:

- The contribution is licensed under the Apache License 2.0 (Section 5) and becomes part of the product.
- It may be used, modified and redistributed under this license, including commercially.
- You do not receive any exclusive claims to the contribution or the project.
- You have the right to submit it (for example, no employer's rights stand in the way).

## Language

The demo and the documentation are always written in English. This includes the texts in
`spec/*.json`, which appear in the demo, and code comments.

## Architecture

Read [docs/architecture.md](docs/architecture.md) before adding a component, a design or a variant. It contains the steps for each.

Every contribution keeps WCAG 2.2, level AA, in every design ([ADR 007](docs/adr/007-accessibility.md)). `bun test` checks the layers,
contrasts and target sizes. Keyboard, screen reader, forced colors and enlarged text are still to be tried by hand.

## Components in the catalog

The catalog uses our own components wherever they exist, for example `h5-button` and `h5-text-field`.
Native HTML controls are only a stand-in for components that are not implemented yet.
