# ADR 006: Several designs
Status: accepted (2026-12-24, changed 2026-12-25: same tags in every design)

Overview and steps for extending: [architecture.md](../architecture.md).

A component can have several designs. Material 3 is the first one, "compact" the second one, for dense interfaces.

| Layer | File | Per design |
|---|---|---|
| Behavior: state, actions, reactions | `behavior.ts`, `spec/behavior.json` | no |
| Binding: properties, events, form, keyboard, ARIA and the markup that carries them | `element.ts` | no |
| Drawing: styles, purely visual parts, registration | `renderers/<design>.ts` | yes |
| Sizes, variants, anatomy, states | `spec/design.json` (Material 3), `spec/design.<design>.json` | yes |
| Colors | `theme/<design>.css` | yes |

- Every design registers the same tags with the same class names. To change the design, a project installs the other package (ADR 003)
  and leaves its code as it is.
- The price: a page shows one design only, because a tag can be registered once. Before, every design had its own tag, for example
  `h5-compact-switch`, and changing the design meant changing all markup.
- Properties and their values are part of the binding and the same in every design. A design that has no look of its own for a value
  shows the closest one, for example compact a `tonal` button like an `outlined` one. Defaults may differ.
- Colors have their own roles for each design. Compact does not follow Material themes, it has its own (ADR 005).
- The catalog shows one design at a time, the frame included. Every page exists once per design, the switch in the app bar opens its counterpart.
- Markup is part of the binding where it carries meaning, as in the text field. Designs then place its parts differently: the label
  of the text field is inside the container in Material 3 and above it in compact. Where the markup is only visual, as in checkbox
  and switch, every renderer has its own.
- Icons and sizes of windows belong to the design (added 2026-12-25). A binding names the icons it needs by their meaning,
  the renderer gives them from `shared/<design>/icons.ts`. The same for the breakpoint at which the date field opens as a modal dialog.
- A component gets an `element.ts` once it has a second design. By now, all have one.
