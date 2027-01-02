## Purpose
The row splits its width into twelve columns, and each child says how many of them it takes. The
number may differ with the width of the row, from a phone to a wide screen.

![Four sketches of the row. Twelve equal columns with a gutter of 24 pixels between them, and below
them children that take 3, 6, and 3 columns, a child of 8 columns beside one that takes what is
left, and children that share the row equally. The same three children with columns 12, md:6, and
lg:4 stand below each other in a narrow row, two in a line in a medium row, and three in a line in a
wide row. Children of different heights at the start, in the center, and at the end of a line, and
two children in the center of the row and at its two ends. A child of 4 columns after 4 empty ones,
two children of 4 columns with 2 empty ones before each, and a child as wide as its content beside
one that takes what is left.](../../../docs/layout-row.svg)

## Usage
- Put the content into the direct children of the row. Only they are columns, and they may be any
  element. Text needs an element of its own.
- Use it where things stand side by side when there is room: fields of a form, cards, a text beside
  a picture.
- Give a width in columns, not in pixels.
- For items below each other, take the [column layout](../layout-column/layout-column.md), and to
  tie an item to a side, the [anchor layout](../layout-anchor/layout-anchor.md). A row can be an
  item of both, in the anchor layout tied left and right.
- The row is as wide as its container, whatever it holds. So a container that is only as wide as its
  content gets no width from it, and your CSS has to give the row one:
  - in a dialog `h5-dialog > h5-row { width: 30rem; max-width: 100% }`. Without it, the dialog
    shrinks to its least width.
    Most dialogs stay narrower than `sm`, so there the value without a size counts;
  - in a flex container `flex: 1`, as the row is 0 px wide there. The actions of a dialog are one.
- What the browser or Facet shows above the page, a dialog, a popover, or a snackbar, takes no
  column.
- An element with `display: contents` is no column, and neither is what stands in it. Give `columns`
  to an element with a box.
- The attribute `columns` of a data table names the columns of the table, and the row ignores it.
  The table takes an equal part of what is left. For a number of columns, put it into a `div` with
  `columns`, and give the table `width: 100%`, as it is only as wide as its content there.
- A checkbox or a switch takes presses over the whole width of its column. Put it into a `div` where
  that is too much.

## Columns
| `columns` of a child | Effect |
|---|---|
| none | an equal part of what the line has left |
| `6` | half of the row, at every width |
| `12 md:6 lg:4` | the whole row, from `md` half of it, from `lg` a third |
| `md:6` | half of the row from `md`, and the whole row below |
| `auto` | as wide as it is by itself: a text as its content, a field as its design says. At most the whole row |
| `12 md:auto` | the whole row, and from `md` as wide as it is by itself |

```html
<h5-row gap="16">
  <h5-field-text columns="12 md:8" label="Street"></h5-field-text>
  <h5-field-text columns="12 md:4" label="Number"></h5-field-text>
</h5-row>
```

`auto` needs a child that has a width by itself, such as text, a button, a field, or an image. A row
in a row, tabs, and a progress bar have none and are 0 px wide.

What does not fit into a line goes to the next one. A wrong value is ignored.

Children without `columns` have equal parts if they have the same padding and border. One with more
is wider by a part of it. Give such children `columns`, or put the padding on an element inside.

A `width` in your CSS wins over `columns`, also one of a reset such as `input { width: 100% }`. On a
child without `columns`, write `flex: none` beside it.

## Columns left empty
| `offset` of a child | Effect |
|---|---|
| `3` | three columns stay empty before it |
| `md:3 lg:0` | the same from `md`, and none from `lg` |

```html
<h5-row>
  <p columns="12 md:6" offset="md:3">In the middle from md</p>
</h5-row>
```

An offset counts from the child before, or from the start of the line, and goes to the next line
with its child. Keep `offset` and `columns` at twelve together at most, or the child reaches over
the end of the row. Below the first size in `columns`, a child takes all twelve, so give `offset`
the same size. A child with `auto` reaches over the end when its content is wider than what the
offset leaves. The empty columns are on the side where the row starts, which follows the attribute
`dir` of the page or the row, not `direction` in your CSS. A margin in your CSS does not change an
offset, also one of 0, as a reset such as `* { margin: 0 }` would remove them all. To push a child
to the end of the row, `justify` is simpler.

## Sizes
| Size | From a width of the row of |
|---|---|
| none | 0 |
| `sm` | 576 px |
| `md` | 768 px |
| `lg` | 1024 px |
| `xl` | 1280 px |
| `2xl` | 1536 px |

The width is that of the row without its padding, not of the window. So a row in a dialog or in a
column of another row splits by the room it has there.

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
A child may be a row, with `columns` of its own. It has twelve columns again, and its sizes measure
the width it has there.

```html
<h5-row>
  <h5-row columns="8" gap="16">
    <div columns="12 sm:6">One</div>
    <div columns="12 sm:6">Two</div>
  </h5-row>
  <div>Beside it</div>
</h5-row>
```

## Builds on
`FacetElement`. The styles alone split the row, with a container query per size, so nothing is
measured by a script. A container query of your own for what stands in a row measures the row,
unless it names another container. See
[CMP-row-with-offsets](../../../docs/adr/CMP-row-with-offsets.md).
