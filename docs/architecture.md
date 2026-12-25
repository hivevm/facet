# Architecture

Facet separates what a component does from how it looks. Every component has one implementation of its behavior.
Each design (Material 3, compact) only adds a renderer on top.

This page is the overview. The reasons behind it are in the [architecture decisions](adr/), above all
[ADR 001](adr/001-behavior-and-renderers.md) and [ADR 006](adr/006-designs.md).

## Layers

```mermaid
flowchart BT
  behavior["Behavior<br>behavior.ts<br>state, actions, reactions"]
  element["Binding<br>element.ts<br>properties, events, form, keyboard, ARIA"]
  material["Material renderer<br>&lt;h5-select&gt;"]
  compact["Compact renderer<br>&lt;h5-compact-select&gt;"]
  element -->|uses| behavior
  material -->|extends| element
  compact -->|extends| element
  materialSpec["design.json<br>+ theme/material.css"] -.-> material
  compactSpec["design.compact.json<br>+ theme/compact.css"] -.-> compact
```

| Layer | File in `components/<name>/` | Knows | Shared by all designs |
|---|---|---|---|
| Behavior | `behavior.ts`, described in `spec/behavior.json` | neither Lit nor the DOM | yes |
| Binding | `element.ts` | the behavior, Lit, the browser | yes |
| Renderer | `renderers/<design>.ts` | the binding and its own design specification | no |
| Design specification | `spec/design.json` (Material), `spec/design.<design>.json` | color roles by name | no |
| Theme | `theme/<design>.css` (not per component) | color values | no |

Dependencies point in one direction only: a behavior never knows its element, an element never knows its designs.

### What happens on a key press
1. The binding receives the event and calls an action of the behavior, for example `move(1)`.
2. The behavior changes its state and reports it, with a reaction such as `change` if there is one.
3. The binding updates its properties, dispatches the reaction as an event and renders again.
4. The styles of the renderer show the new state.

## Shared parts

Components that behave alike share a base class in `components/shared`:

| Shared part | Used by | Contains |
|---|---|---|
| `toggle.ts`, `toggle-element.ts` | checkbox, switch | on and off |
| `text.ts`, `text-element.ts` | text field, text area | typed text, checks, counter, form |
| `picker.ts`, `picker-element.ts` | date field, time field | a value that is typed or chosen from what a button opens |
| `choice.ts`, `choice-element.ts` | segmented button, radio group, tabs | one of several visible options |
| `choice-field.ts` | segmented button, radio group | adds the form to a choice |
| `list.ts` | select, menu | open list: active option, moving, searching by typing |
| `options.ts` | select, menu, segmented button, radio group, tabs | reads `<option>` children |

Where designs choose a value in different ways, a component has a second binding on the same behavior. `dialog.ts` of date field and time field
adds what Material confirms with OK, the compact design uses the plain binding, which takes a choice over at once.

Looks are shared within a design: `field.ts`, `picker-field.ts`, `picker-dialog.ts`, `menu.ts` and `toggle-styles.ts` for Material, `compact-field.ts`,
`compact-picker-field.ts`, `compact-menu.ts` and `compact.ts` for compact. Where only the sizes differ between designs, a component
has a `frame.ts`, for example dialog, slider and chip.

## Design or variant?

- A **design** is a complete look with its own tags, color roles and theme, for example compact.
- A **variant** is an alternative within a design, for example `filled` and `outlined`. It is selected with the property `variant`.

Variants may differ between designs. Properties and events of the behavior may not.

## Extending

### Add a variant to a design
1. Add it to `variants` in the design specification, with its color roles.
2. Add styles to the renderer, if the generated ones are not enough.

### Add a design
1. Create `theme/<design>.css` with its color roles, for light and dark.
2. For every component, add `spec/design.<design>.json` and `renderers/<design>.ts`. The renderer extends the class from `element.ts`
   and registers its own tag, `h5-<design>-<name>`.
3. Add the entry points and the theme to `exports` in `package.json`.
4. Extend the catalog, see the limits below.

A renderer can be as small as this. The behavior, keyboard, form and ARIA are inherited:

```ts
export class H5CompactMenu extends MenuElement {
  static styles = [compactMenuStyles(sizes, colors), css`…`];
}
customElements.define('h5-compact-menu', H5CompactMenu);
```

### Add a component
1. Check whether a shared part already covers its behavior.
2. Write `behavior.ts` with tests in `test/`, and `spec/behavior.json`.
3. Write `element.ts`. Use native elements where they already bring the behavior, for example `<dialog>` and popovers.
4. Add specification and renderer for every design.
5. Add the description `<name>.md`, `demo.ts`, the page in `catalog/generate.ts` and the entry points in `package.json`.
6. Use it in the catalog, where it replaces something native or built by hand.

`bun test` checks the specifications against their schema, that all color roles exist and that every design has a renderer with its own tag.
The section "Measurements" of each catalog page compares the rendered component with its specification.

## Limits

- **Markup with a meaning belongs to the binding.** A design arranges its parts with CSS, but cannot replace them. Where a design needs its own
  markup, the binding offers a method for it, for example `clearButton()` of the text field, `mark()` of the segmented button or
  `circle()` of the radio group. Some parts have no such method yet, for example the arrow of the select.
- **Components inside of components have the design of their renderer.** The Material snackbar contains Material buttons.
- **The catalog knows exactly two designs.** `catalog/generate.ts`, `catalog/shell.ts` and `catalog/style.css` name them, and the switch in the
  app bar leads to "the other one". A third design requires changes there. The components themselves are not affected.
