## Purpose
A layout arranges the children of a container. What it arranges stays what it is: the layout only
says where it stands and how large it is.

```html
<script type="module">import '@hivevm/facet/layout-column';</script>
<div layout="column" gap="16">
  <h5-field-text label="Name"></h5-field-text>
  <h5-button>Save</h5-button>
</div>
```

## In common
- **An attribute, no component.** `layout="<name>"` on any element arranges its direct children. In
  the dialog it arranges the content, in the tabs that of every tab. Other components of Facet take
  none.
- **Imported.** The application imports `@hivevm/facet/layout-<name>`. Until then, the attribute has
  no effect.
- **Any child.** A child may be any element, and may have a layout itself. Text that stands in no
  element is not arranged, and neither is a `<dialog>` or a popover, which the browser places.
  An element with `display: contents` is no item either: what stands in it is not arranged, though a
  column scrolls for it.
- **Your elements stay yours.** A layout changes no style, no class and no attribute that you write.
  What it has to note stands in attributes that start with `data-facet-`. A container that scrolls
  gets a `tabindex`, unless it has one. The order for the keyboard and for screen readers is the one
  you wrote.
- **Your CSS wins** over a layout. Its rules lie in the layer `facet-layout`. If your CSS has layers
  itself, name that one before them: `@layer facet-layout, base, components;`.
- **The same in every design.** A design does not change an arrangement.
- **Not in a shadow root.** A layout arranges the elements of the page, not those in the shadow root
  of a component you write.

## Builds on
`layout-page.ts` applies a layout manager to the elements of the page, `layout-area.ts` to the
content of the dialog and the tabs. See
[CMP-layout-on-any-element](../../docs/adr/CMP-layout-on-any-element.md).
