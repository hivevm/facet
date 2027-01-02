# CMP-row-with-offsets: The row splits its width into twelve columns, with offsets and columns as wide as their content

- **Status:** 🟢 accepted
- **Date:** 2027-01-02
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/layouts/row/`, `components/layouts/layouts.md`, `designs/*/layouts/row.*`, `docs/layout-row.svg`, the breakpoints of a layout
- **Supersedes:** [CMP-row-with-columns-attribute](CMP-row-with-columns-attribute.md)

## Context

G-9 asks for an arrangement that is the same in every design. The anchor layout and the column
layout do not change with the room they have. The maintainer asks for a responsive layout, a row of
a grid with twelve columns, for every device from a phone to a wide screen. It follows the grid of
Bootstrap 6. The maintainer describes it:

- only the direct children of a row are its columns;
- a child names in an attribute how many of the twelve columns it takes, as a number, or as a text
  with a number per size of the device. Without it, the child is sized automatically;
- a width is always given in columns, never in absolute values;
- a row can stand in a column of another row;
- between the columns is a gutter;
- the horizontal and the vertical alignment can be set.

Asked about what the description leaves open, the maintainer decided:

- the row is a component of its own, not a layout manager;
- the sizes and the gutter are those of Bootstrap 6;
- the split follows the width of the row, not that of the window;
- the row is always as wide as its container.

The first record decided that with the attribute `cols`. Its review in the browser found two things
wrong:

- `cols` is an attribute of `<textarea>` in HTML, where it is a number. React removes any other
  value of it from an HTML element, so `<div cols="12 md:6">` loses it without a word. The README
  supports React.
- Children without the attribute are not equally wide when their padding or border differs.

The maintainer decided to name the attribute `columns`. Building that showed a clash:
`<h5-data-table>` has an attribute `columns` of its own, the columns of the table, as JSON. In a
row, a number in the title of a table column would count as columns of the row.

The maintainer now asks for an exact record of that, and for two parts of the grid of Bootstrap that
were left out: columns left empty before a child, and a child as wide as its content. The rest is
restated here.

[CMP-layout-by-attribute](CMP-layout-by-attribute.md) says that a layout manager has no element, and
leaves arrangements that change with the width out of its scope. The row is neither a layout manager
nor a second way to write one.

[DSGN-designs-share-one-interface §6](DSGN-designs-share-one-interface.md) lets a design give the
width of the window at which a component changes its look. The sizes of the row measure the row, and
they are part of the arrangement that G-9 wants to be the same.

![Four sketches of the row. Twelve equal columns with a gutter of 24 pixels between them, and below
them children that take 3, 6, and 3 columns, a child of 8 columns beside one that takes what is
left, and children that share the row equally. The same three children with columns 12, md:6, and
lg:4 stand below each other in a narrow row, two in a line in a medium row, and three in a line in a
wide row. Children of different heights at the start, in the center, and at the end of a line, and
two children in the center of the row and at its two ends. A child of 4 columns after 4 empty ones,
two children of 4 columns with 2 empty ones before each, and a child as wide as its content beside
one that takes what is left.](../layout-row.svg)

## Decision

We will offer the row as the component `h5-row`, which splits its own width into twelve columns.
Each child takes the number of columns that it names for that width.

1. **Component.** The row must be a component of the category layouts, in `components/layouts/row/`,
   with the tag `h5-row` and the entry point `row`. It must have no role for screen readers.
2. **The same in every design.** The row draws nothing. A design must not change its arrangement,
   and has no entry for it.
3. **Width.** The row must be as wide as its container. It has no largest width.
4. **Children.** Each direct child of the row is a column, whether an element of Facet or not. An
   element deeper down is none. A child that is not displayed takes no place. A `<dialog>`, a
   popover, and an element with `display: contents` are no columns. A child may itself be a row, and
   then splits its own width into twelve. Text must stand in an element.
5. **`columns`.** The attribute `columns` of a child holds one or more values, with a space between
   them.
   - A value is a whole number from 1 to 12, as in `columns="6"`. It applies from a width of 0.
   - A value with a size in front, as in `md:6`, applies from the width of that size.
   - Of the values that apply, the one of the largest size counts. `columns="12 md:6 lg:4"` takes
     the whole row first, half of it from `md`, and a third from `lg`.
   - The value `auto`, also with a size in front, makes the child as wide as its content, and never
     wider than the row.
   - A wrong value is ignored.
   - On an `<h5-data-table>`, `columns` names the columns of the table. The row must ignore it
     there, and the table shares the room like a child without `columns`.
   - Where no value applies, as with `columns="md:6"` in a narrow row, the child takes the whole
     row.
6. **Without `columns`.** Children without `columns` must share the room that is left in their line
   in equal parts, whatever they hold. This holds for children with the same padding and border. A
   child with more of it may be wider.
7. **Sizes.** The sizes are widths of the row itself without its padding, not of the window:

   | Size | From a width of |
   |---|---|
   | none | 0 |
   | `sm` | 576 px |
   | `md` | 768 px |
   | `lg` | 1024 px |
   | `xl` | 1280 px |
   | `2xl` | 1536 px |

8. **Gutter.** Between two columns must be 24 px. There is none at the edges of the row. A child
   that takes several columns also takes the gutters between them, so that columns of different
   lines stand one below the other.
9. **Lines.** A child for which the line has no room left must go to the next line as a whole. The
   attribute `gap` of the row sets the distance between two lines, as a length that is not negative.
   A number means pixels. Without `gap`, the distance is 0.
10. **Vertical alignment.** The attribute `align` of the row places the children in the height of
    their line: `start`, `center`, or `end`. Without it, each child is as high as its line. The
    attribute `align-self` of a child takes the same values for that child alone.
11. **Horizontal alignment.** The attribute `justify` of the row places the children of a line that
    is not full: `start`, `center`, `end`, `around`, `between`, or `evenly`. Without it, they stand
    at the start. The start is the right edge in a page that reads from right to left.
12. **Height.** The row is as high as its lines, and must not scroll.
13. **CSS of the page.** The CSS of the page must win over what the row sets on a child, but for an
    offset (clause 14). A `width` of the page does so beside `columns`, and without it together with
    `flex: none`. The row must write no style and no attribute on a child.
14. **Offset.** The attribute `offset` of a child leaves as many columns empty before it, with their
    gutters. It takes the values of `columns` from 0 to 11, also with a size in front, and no
    `auto`.
    - Where no value applies, it is 0. So `offset="md:3 lg:0"` leaves columns empty from `md` to
      `lg`.
    - It counts from the child before, or from the start of the line. A child goes to the next line
      together with its offset.
    - It must hold against a margin in the CSS of the page, as a reset often sets all of them to 0.
    - An offset and `columns` of more than twelve together reach over the end of the row. The
      description must say so.
15. **Order.** The row must leave the order of the children, for the keyboard and for screen
    readers, as the page wrote it.
16. **Changes.** The split must follow the width of the row, a child that is added or removed, and a
    change of one of the attributes.
17. **Description.** The description of the row must show the sketch `docs/layout-row.svg`, also in
    the catalog. Its text alternative must say what the sketch shows.

**Out of scope:**

- another number of columns than twelve, and another gutter;
- hiding a child at a size, and an order other than that of the page;
- a container with a largest width.

## Latitude

None.

## Alternatives considered

- **An offset as a value of `columns`**, such as `3+6`. Shorter, but a size could then not change
  one without naming the other.
- **An offset that yields to the CSS of the page**, as everything else. A reset such as
  `* { margin: 0 }`, which many pages have, would remove every offset without a word.
- **An offset as a padding.** It would stand within the border and the background of the child.
- **Auto as what a child without `columns` does.** The maintainer decided that such children share
  the room.
- **Another name for the attribute of the row or of the data table.** Both would change for one pair
  of components that rarely meet. Ignoring the one of the table lets both stand.
- **The name `cols`**, as the maintainer first wrote it. React drops its values with a size, and a
  `<textarea cols="40">` in a row names a number of characters.
- **The name `span`.** It is an attribute of `<col>` in HTML, and React treats it as it treats
  `cols`.
- **The name `data-cols`.** It is safe in every framework, but no other attribute of a layout is
  written so.
- **Equal parts with any padding.** The layout of CSS shares only the room beyond the padding. A
  script would have to measure the children.
- **A layout manager**, `layout="row"` on any element, as the anchor and the column layout. The
  maintainer wants a component. A component also needs no watching of the whole page: its own styles
  reach its children.
- **The tag `<row>`**, as the maintainer first wrote it. A custom element needs a hyphen in its
  name, and every tag of Facet starts with `h5-`.
- **The width of the window**, as Bootstrap does by default. A row in a dialog, in a side panel, or
  in a column of another row would then split as if it had the whole window.
- **A largest width per size**, 540 to 1140 px, as the description first had it. The row is then
  narrower than what stands above and below it. A page can set a width on the container.
- **A gutter of 30 px, 15 px on each side of a column**, as the description first had it. It leaves
  15 px at the edges of the row, or needs negative margins that reach over them.
- **The sizes of Bootstrap 4**, 576, 768, 992, and 1200 px, as the description first had them.
  Bootstrap 6 has moved the larger ones and has one more.
- **`align` on a child too.** In HTML, `align` on a `div` or a `p` is an old attribute that also
  centers the text in it, and the row cannot undo that. On a row in a row, it would also mean
  two things.
- **A property on the children instead of an attribute.** Most children are no components of Facet.
- **Sharing the room when no value of `columns` applies.** `columns="md:6"` on a phone would then
  put all children into one line, each too narrow to read.
- **An attribute for the order**, as the order classes of Bootstrap. The keyboard and screen readers
  would follow another order than the eye (WCAG 1.3.2 and 2.4.3).
- **The gutter between the lines too.** Bootstrap sets 0 there. `gap` gives a page the distance it
  wants.
- **Sizes and gutter from the design**, as G-9 allows for spacing. An application that changes its
  design would find its children in other lines.
- **CSS grid with twelve tracks.** Children without `columns` cannot share what is left of a line,
  and `justify` cannot center a line that is not full.

## Sources / Prior art

- Bootstrap 6, the pages [Grid](https://getbootstrap.com/docs/6.0/layout/grid/) and
  [Columns](https://getbootstrap.com/docs/6.0/layout/columns/), read for this ADR on 2027-01-02.
- A trial on 2027-01-02 in Chromium, Firefox, and WebKit, with a component that splits its width by
  container queries and no script:
  - equal and named columns, a nested row, and the change at a size stood the same in the three, to
    a tenth of a pixel;
  - twelve children of one column stayed in one line at four widths;
  - a row in a flex container or an absolute element without a width of its own was 0 px wide;
  - `align="center"` centered the text of a `div` and a `p`.
- A trial on 2027-01-02 with React 19.3.1, on the server and in Chromium: `cols="12 md:6"` was gone
  from a `div`, a `p`, and an `img`. `columns="12 md:6"` and `align-self` stayed on each of them.
  On the server, `span="12 md:6"` was gone from a `div` too.
- A second trial on 2027-01-02 in Chromium, Firefox, and WebKit, from left to right and back:
  - offsets, offsets per size, and `auto` stood the same in the three;
  - an offset as a plain margin was gone under `p { margin: 0 }` in the page, and held with
    `!important`;
  - six pairs of children that fill twelve columns with an offset stayed in one line at 192 widths
    each.
- React 19.3.1 on the server kept `offset="md:3 lg:0"` and `columns="12 md:auto"`.

## Consequences

- Positive:
  - one markup fits a phone and a wide screen, without CSS of the page;
  - the markup works in React as in plain HTML;
  - the row needs no script to split, so it follows a change of its width at once;
  - someone who knows Bootstrap knows the row.
- Negative / trade-offs:
  - Facet has two ways to arrange: `layout` on any element, and the row as an element. The
    description of the layouts must say when to use which;
  - the row has no width of its own from its content. In a container that is as wide as its content,
    such as a dialog, the page has to give the row a width, and the description must say so;
  - most dialogs are narrower than `sm`, so only the value without a size applies there;
  - a container query of the page for what stands in a row measures the row;
  - below the first size that is named, children without a `gap` touch each other;
  - what is wider than its column, such as a long word, reaches over the gutter;
  - a page cannot change an offset by a margin in its CSS, only by the attribute;
  - `auto` on a child that takes no width from its content, such as a row in a row, makes it 0 px
    wide.
- Follow-ups:
  - hiding a child at a size.

## Enforcement

The tests cite this ADR:

- `test/row.browser.test.ts`, in Chromium, Firefox, and WebKit, checks:
  - the width of the row, its children, and a row in a row (clauses 3 and 4);
  - each number of `columns`, `auto`, each size just below and at its width, wrong values, a data
    table, and children without `columns` (clauses 5, 6, and 7);
  - each offset, one per size, and one under a reset of the page (clause 14);
  - gutter, lines, and `gap` (clauses 8 and 9);
  - each value of `align`, `align-self`, and `justify`, also from right to left (clauses 10 and 11);
  - the height, the CSS of the page, the untouched children, the order of the keyboard, and changes
    (clauses 12, 13, 15, and 16);
  - equal places in every design and without one (clause 2).
- `test/architecture.test.ts`: the row lies in its category with its tag, and no design has an entry
  for it (clauses 1 and 2).
- `test/spec.test.ts`: the page of the row in the catalog shows the sketch with a text alternative
  (clause 17).
