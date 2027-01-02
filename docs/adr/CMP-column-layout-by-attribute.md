# CMP-column-layout-by-attribute: The column layout stands the children of a container one below the other

- **Status:** 🟡 proposed
- **Date:** 2027-01-02
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/layouts/layout-column/`, `components/shared/layouts/column.ts`, `designs/*/layouts/layout-column.*`, `docs/layout-column.svg`
- **Supersedes:** [CMP-column-layout](CMP-column-layout.md)

## Context

The maintainer asks for a relative or column layout as the second layout manager of
[CMP-layout-on-any-element](CMP-layout-on-any-element.md), for G-9. It stands a series of items one
below the other, without anchors. The maintainer describes it:

- an item that is not visible, or that has no height, is not rendered at all;
- an item has no layout attribute but its height;
- a column with a height, from the layout around it or from an attribute, scrolls up and down. The
  scroll bar shows only when the content is higher than the column;
- a column never scrolls to the side.

Asked about what the description leaves open, the maintainer decided:

- its name is column;
- an item is as wide as the column;
- an attribute `gap` sets the distance between the items. An item without a height leaves no gap.

The record before this one decided that for an element `h5-layout-column`. Now any element can be
the column, and of the attributes of a child only `height` has a meaning in it. The rest is restated
here.

![Three sketches of the column layout. Items stand one below the other, as wide as the column, with
a gap between them. An item that is hidden or has no height takes no place and leaves no second gap.
A column with a height scrolls up and down when its items are higher, never to the
side.](../layout-column.svg)

## Decision

We will stand the items of the column layout one below the other, each as wide as the column. The
column scrolls up and down where it has a height and its items are higher.

1. **Name.** The layout manager is `column`. A container takes it with `layout="column"`.
2. **Width.** An item must be as wide as the column, also an image, a field, or a button. A `width`
   in the CSS of the page wins.
3. **Height.** An item is as high as its content, or as its attribute `height` says. It must not
   shrink where the column has less room. A `height` in the CSS of the page wins.
4. **No other attribute.** The column reads no other attribute of an item. `anchor`, `top`, `left`,
   `right`, `bottom`, and `width` have no effect in it.
5. **Gap.** The attribute `gap` of the container sets the distance between two items. Without it,
   the distance is 0.
6. **Nothing for what is not there.** An item that is not displayed, or that is 0 px high, must take
   no place and leave no gap. Once it gets a height, it must stand in its place with its gap. An
   item with `visibility: hidden` keeps its place, as everywhere in CSS.
7. **Values.** `height` and `gap` take what a distance of
   [CMP-anchor-layout-with-size §5](CMP-anchor-layout-with-size.md) takes, except a negative one. A
   number means pixels, and a calculation such as `50%-8px` may be given. A percentage is one of the
   height of the column. Where the column has no height of its own, a percentage has no effect. A
   wrong value is ignored.
8. **The height of the column.** The column has a height where the layout around it, the CSS of the
   page, or its own attribute `height` gives it one. Without one, it is as high as its items and
   does not scroll. In a dialog or a tab, the height comes from the CSS of the page alone.
9. **Scrolling.** With a height, the column must scroll up and down, with a scroll bar only while
   its items are higher. It must never scroll to the side: what is wider than the column is cut
   off. While it scrolls, it must be reached and scrolled with the keyboard in every browser.
10. **Focus.** In a dialog and a tab, the focus ring of an item must be seen whole, also at the edge
    of the column. In an element of the page, the padding of that element is the room for the ring.
    The description must say so.
11. **Description.** The description of the layout must show the sketch `docs/layout-column.svg`,
    also in the catalog. Its text alternative must say what the sketch shows.

**Out of scope:**

- items side by side, and more than one column;
- an item that takes the room that is left;
- where items stand when they are lower than the column: they stand at its top.

## Latitude

None.

## Alternatives considered

- **Room for the focus ring in every container.** The layout would have to change the margin and the
  padding of an element that the page lays out itself.
- **`width` on an item too.** The maintainer gives only `height` a meaning here. A `width` in the
  CSS of the page still wins.
- **The name relative**, the counterpart of absolute. It says nothing about a column, and a row
  would be relative too.
- **Each item as wide as its content.** Fields and lists in a column then end at different places.
- **No gap.** Simpler, but every page would write margins, and the layout sets them to 0.
- **The gap of CSS alone.** An item that is displayed but 0 px high leaves two gaps, which the
  maintainer does not want. So the layout has to observe the height of the items.
- **Margins that collapse**, as between paragraphs. An item without a height then leaves no gap
  without any observing. But every item must become a block, which changes how a button or a field
  of Facet is displayed, and shows an item that is hidden by its attribute.
- **Removing an item without a height from the display.** It is what the description says word for
  word. But an item that is not displayed has no height to observe, so it would never come back.
- **A column that always scrolls**, also without a height. It has nothing to scroll then.

## Sources / Prior art

- The `Column` of Qt Quick, which skips items that are not visible or have no size, and the column
  layouts of Ext JS, recalled and not read again for this ADR.
- [`gap`](https://developer.mozilla.org/en-US/docs/Web/CSS/gap) and
  [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver) of the
  platform, recalled and not read again for this ADR.
- A trial on 2027-01-02 in Chromium, Firefox, and WebKit: items, gaps, heights, and an item that
  gets a height later stand the same in the three. A column that scrolls and holds nothing that
  takes the focus is reached with Tab in Chromium and Firefox, not in WebKit.

## Consequences

- Positive:
  - a series of items needs no CSS and no anchors;
  - a column in an item of the anchor layout is the part of a page that scrolls;
  - an item can come and go without a gap left behind.
- Negative / trade-offs:
  - the layout observes the size of every item, which a very long column pays for;
  - an image is stretched to the width of the column, unless the page gives it a width;
  - what is wider than the column is cut off without a way to reach it. The description must say
    that such an item needs a scroll bar of its own (WCAG 1.4.10);
  - `gap` and `height` have an effect on a container only with a layout that reads them;
  - in an element without a padding, the edge of the column cuts off a focus ring. So the page has
    to give it one.
- Follow-ups:
  - a row, and an item that takes the room that is left.

## Enforcement

The tests cite this ADR:

- a test of the manager without a browser: what it reads from `height` and `gap`, with calculations
  and wrong values (clauses 3, 4, 5, and 7);
- `test/layouts.browser.test.ts`, in Chromium, Firefox, and WebKit:
  - the places of items of each kind, in a `div`, a dialog, and a tab (clauses 1 to 5);
  - items that are hidden, empty, and filled later (clause 6);
  - a column without a height, with one of each origin, and a percentage in both (clauses 7 and 8);
  - scrolling by keyboard, and no scrolling to the side (clause 9);
  - the focus ring of an item at each edge, in a dialog, a tab, and a `div` with a padding
    (clause 10);
- `test/spec.test.ts`: the page of the layout in the catalog shows the sketch with a text
  alternative (clause 11).
