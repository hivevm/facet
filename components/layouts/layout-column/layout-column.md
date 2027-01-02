## Purpose
The column layout stands its items one below the other, each as wide as the column. It scrolls where
it has a height and its items are higher.

![Three sketches of the column layout. Without a height, the column ends with its last item: each
item is as wide as the column and as high as its content, with the gap between them. An item that is
hidden or has no height takes no place and leaves no second gap. With a height, the column scrolls
up and down while its items are higher, never to the side.](../../../docs/layout-column.svg)

## Usage
- Set `layout="column"` on the element that holds the items, such as a `div`. Its direct children
  are the items.
- Use it for a series of items below each other: fields, cards, the sections of a side panel.
- Do not use it to put items side by side, or to tie one to the lower edge. That is what the
  [anchor layout](../layout-anchor/layout-anchor.md) does, and a column can be one of its items.
- Every item needs a height: that of its content, or one you name. What has neither, such as an
  empty `<div>`, is not seen.
- Nothing scrolls to the side, and what is wider than the column is cut off. Let text wrap. An item
  that has to be wider, such as a table, needs a scroll bar of its own, or people who enlarge the
  page cannot read all of it (WCAG 1.4.10). Put it into an element with `overflow-x: auto`.

## Attributes
| Markup | Effect |
|---|---|
| `gap="8"` on the column | 8 px between two items. Without it, nothing |
| `height="20rem"` on the column | the column is 20 rem high and scrolls |
| `height="80"` on an item | the item is 80 px high, whatever its content |
| `height="50%-4px"` on an item | half the height of the column, less 4 px |

A value is a number in pixels, a CSS length or percentage such as `2rem` or `10%`, or a calculation
of these as in the [anchor layout](../layout-anchor/layout-anchor.md#anchors). It is never negative.
A percentage is one of the height of the column, and has no effect where the column has none. A
wrong value is ignored. No other attribute of an item is read: those of the anchor layout, `width`
among them, have no effect. A `width` or `height` in your CSS wins.

```html
<div layout="column" gap="1rem">
  <h5-field-text label="Name"></h5-field-text>
  <h5-field-text label="Street"></h5-field-text>
  <h5-button>Save</h5-button>
</div>
```

## Hidden items
An item that is not displayed, or that is 0 px high, takes no place and leaves no gap. Once it gets
a height, for example because its text arrives, it stands in its place with its gap. With
`visibility: hidden`, an item keeps its place.

## Height and scrolling
- The column is as high as its items until something gives it a height: its attribute `height`, your
  CSS, or the layout around it.
- While its items are higher, it shows the scroll bar of the browser and is a stop of the Tab key.
  The arrow keys, Page Up, Page Down, Home and End then scroll it.
- The column cuts off what extends beyond its edge, also the focus ring of an item. Give it a
  padding of at least 5 px where an item takes the focus. A dialog and a tab leave that room
  themselves, but for the edge of the window or of an element that scrolls.

## In a dialog and in tabs
The dialog and the tabs arrange their content the same way, with a `gap` of their own. They take a
height from your CSS alone:

```html
<h5-dialog headline="Address" layout="column" gap="16">
  <h5-field-text label="Street"></h5-field-text>
  <h5-field-text label="City"></h5-field-text>
  <h5-button slot="actions" value="save">Save</h5-button>
</h5-dialog>
```
