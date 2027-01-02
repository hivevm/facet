## Purpose
A layout arranges the children of a container. What it arranges stays what it is: the layout only
says where it stands and how large it is.

There are two kinds. The anchor and the column layout are attributes, `layout="<name>"`, that an
element you already have takes. The row is a component, `<h5-row>`, whose children change their
width with the room it has. Take the row for what stands side by side, the column for what stands
below each other, and the anchor layout to tie something to a side.

```html
<script type="module">import '@hivevm/facet/layout-column';</script>
<div layout="column" gap="16">
  <h5-field-text label="Name"></h5-field-text>
  <h5-button>Save</h5-button>
</div>
```

## In common
- **The same in every design.** A design does not change an arrangement.
- **Your elements stay yours.** A layout changes no style, no class and no attribute that you write.
  The order for the keyboard and for screen readers is the one you wrote.
- **Your CSS wins** over a layout.
- **Any child.** A child may be any element, and may be a layout itself. Text that stands in no
  element is not arranged, and neither is a `<dialog>` or a popover, which the browser places.
- **No element without a box.** What stands in an element with `display: contents` is not arranged,
  though a column scrolls for it.

## The attribute
- **An attribute, no component.** `layout="<name>"` on any element arranges its direct children. In
  the dialog it arranges the content, in the tabs that of every tab. Other components of Facet take
  none.
- **Imported.** The application imports `@hivevm/facet/layout-<name>`. Until then, the attribute has
  no effect.
- **Marks.** What a layout has to note stands in attributes that start with `data-facet-`. A
  container that scrolls gets a `tabindex`, unless it has one.
- **Layers.** The rules lie in the layer `facet-layout`. If your CSS has layers itself, name that
  one before them: `@layer facet-layout, base, components;`.
- **Not in a shadow root.** The attribute arranges the elements of the page, not those in the shadow
  root of a component you write.

## Builds on
`layout-page.ts` applies a layout manager to the elements of the page, `layout-area.ts` to the
content of the dialog and the tabs. See
[CMP-layout-on-any-element](../../docs/adr/CMP-layout-on-any-element.md). The row stands on its own,
see [CMP-row-with-columns-attribute](../../docs/adr/CMP-row-with-columns-attribute.md).
