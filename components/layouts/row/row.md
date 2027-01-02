## Purpose
The row splits its width into twelve columns, and each child says how many of them it takes. The
number may differ with the width of the row, from a phone to a wide screen.

![Three sketches of the row. Twelve equal columns with a gutter of 24 pixels between them, and below
them children that take 3, 6, and 3 columns, and children that share the row equally. The same three
children with cols 12, md:6, and lg:4 stand below each other in a narrow row, two in a line in a
medium row, and three in a line in a wide row. Children of different heights at the start, in the
center, and at the end of a line, and two children in the center of the
row.](../../../docs/layout-row.svg)

## Usage
- Put the content into the direct children of the row. Only they are columns, and they may be any
  element. Text needs an element of its own.
- Use it where things stand side by side when there is room: fields of a form, cards, a text beside
  a picture.
- Give a width in columns, not in pixels.
- For items below each other, take the [column layout](../layout-column/layout-column.md), and to
  tie an item to a side, the [anchor layout](../layout-anchor/layout-anchor.md). A row can be an
  item of both.
- The row is as wide as its container, whatever it holds. In a container that is only as wide as its
  content, such as an item of a flex container, the row is 0 px wide until your CSS gives it a
  width: `h5-row { width: 100% }` or `flex: 1`.

## Columns
| `cols` of a child | Effect |
|---|---|
| none | an equal part of what the line has left |
| `6` | half of the row, at every width |
| `12 md:6 lg:4` | the whole row, from `md` half of it, from `lg` a third |
| `md:6` | half of the row from `md`, and the whole row below |

```html
<h5-row gap="16">
  <h5-field-text cols="12 md:8" label="Street"></h5-field-text>
  <h5-field-text cols="12 md:4" label="Number"></h5-field-text>
</h5-row>
```

What does not fit into a line goes to the next one. A wrong value is ignored. A `width` in your CSS
wins.

## Sizes
| Size | From a width of the row of |
|---|---|
| none | 0 |
| `sm` | 576 px |
| `md` | 768 px |
| `lg` | 1024 px |
| `xl` | 1280 px |
| `2xl` | 1536 px |

The width is that of the row, not of the window. So a row in a dialog or in a column of another row
splits by the room it has there.

## Gutter and lines
- Between two columns are 24 px, and none at the edges of the row. In a row narrower than 264 px,
  the gutters alone leave no room for twelve children side by side.
- Lines touch each other. `gap` on the row sets a distance, a number in pixels or a CSS length such
  as `1rem`. Set it wherever children can come to stand below each other.
- A word that is wider than its column reaches over the gutter. Let it wrap with
  `overflow-wrap: anywhere`, or give the child a scroll bar of its own.

## Alignment
| Markup | Effect |
|---|---|
| `align` on the row: `start`, `center`, `end` | where the children stand in the height of their line. Without it, each is as high as its line |
| `align-self` on a child, with the same values | the same for that child |
| `justify` on the row: `start`, `center`, `end`, `around`, `between`, `evenly` | where the children of a line stand that is not full |

A picture that is as high as its line is out of proportion. Give it an `align-self`, or put it into
an element. `align` on a child is an old attribute of HTML, which centers the text in it.

## A row in a row
A child may be a row, with `cols` of its own. It has twelve columns again, and its sizes measure the
width it has there.

```html
<h5-row>
  <h5-row cols="8" gap="16">
    <div cols="12 sm:6">One</div>
    <div cols="12 sm:6">Two</div>
  </h5-row>
  <div>Beside it</div>
</h5-row>
```

## Builds on
`FacetElement`. The styles alone split the row, with a container query per size, so nothing is
measured by a script. A container query of your own for what stands in a row measures the row,
unless it names another container. See
[CMP-row-of-twelve-columns](../../../docs/adr/CMP-row-of-twelve-columns.md).
