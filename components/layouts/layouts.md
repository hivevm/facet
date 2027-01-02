## Purpose
Layouts arrange components inside a container. What a layout arranges stays what it is: the layout
only says where it stands and how large it is.

## In common
- **A layout manager each.** It holds the arrangement: which attributes of a child it reads, and
  where the child goes. The element `h5-layout-<name>` applies it to a free area.
- **In a container too.** The dialog and the tabs take `layout="<name>"` for their content, once the
  application has imported `@hivevm/facet/layout-<name>`. Until then the attribute has no effect.
- **Direct children.** A layout arranges the children of its area, of any element. Text that stands
  in no element is not arranged.
- **Your elements stay yours.** A layout changes no style, class or attribute of a child, and your
  CSS wins over it. The order for the keyboard and for screen readers is the one you wrote.
- **The same in every design.** A design does not change an arrangement.
- **No value, no events.** Layouts are not part of a form and report nothing.

## Builds on
`FacetElement`, and `LayoutArea`, which applies a layout manager to the slot of a container. See
[CMP-layout-on-any-element](../../docs/adr/CMP-layout-on-any-element.md).
