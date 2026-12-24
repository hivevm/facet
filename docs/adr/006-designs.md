# ADR 006: Several designs
Status: accepted (2026-12-24)

Overview and steps for extending: [architecture.md](../architecture.md).

A component can have several designs. Material 3 is the first one, "compact" the second one, for dense interfaces.

| Layer | File | Per design |
|---|---|---|
| Behavior: state, actions, reactions | `behavior.ts`, `spec/behavior.json` | no |
| Binding: properties, events, form, keyboard, ARIA and the markup that carries them | `element.ts` | no |
| Drawing: styles, purely visual parts, registration | `renderers/<design>.ts` | yes |
| Sizes, variants, anatomy, states | `spec/design.json` (Material 3), `spec/design.<design>.json` | yes |
| Colors | `theme/<design>.css` | yes |

- Every design has its own tag, for example `h5-switch` and `h5-compact-switch`. This way both work on one page, and components
  that contain others, such as the clear button of the text field, keep their look. To change the design, change the import and the tag.
- Variants may differ between designs. Properties of the behavior may not.
- Colors have their own roles for each design. Compact does not follow Material themes, it has its own (ADR 005).
- The catalog shows one design at a time, the frame included. Every page exists once per design, the switch in the app bar opens its counterpart.
- Markup is part of the binding where it carries meaning, as in the text field. Designs then place its parts differently: the label
  of the text field is inside the container in Material 3 and above it in compact. Where the markup is only visual, as in checkbox
  and switch, every renderer has its own.
- A component gets an `element.ts` once it has a second design. By now, all have one.
