# CMP-anchor-layout: The anchor layout ties each item to the sides of its container that it names

- **Status:** ⚪ superseded by CMP-anchor-layout-with-calc
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/layouts/layout-anchor/`, `components/shared/layouts/anchor.ts`, `designs/*/layouts/layout-anchor.*`, `docs/layout-anchor.svg`

## Context

The maintainer asks for the absolute or anchor layout as the first layout manager of
[CMP-layout-managers](CMP-layout-managers.md), for G-9. Each item has four invisible anchor lines:
top, left, right, and bottom. It is often used for a page that fills the window and does not
scroll as a whole.

The maintainer decided:

- the attribute `anchors` names sides, each with a distance where one is wanted;
- without it, or with `fill`, an item covers the whole container;
- the sides can be given as attributes of their own instead;
- a distance is a number in pixels or a CSS length.

![Four sketches of the anchor layout. An item has four anchors, one per side of the container.
Without anchors, or with fill, it covers the container. Tied on one side of an axis it keeps the
size of its content, tied on both it is stretched between them. Put together, a bar, a navigation,
and a content that scrolls by itself fill the window.](../layout-anchor.svg)

## Decision

We will place each item of the anchor layout by the sides of its container that it names. It names
them in `anchors`, or in the attributes `top`, `right`, `bottom`, and `left`.

1. **Name.** The layout manager is `anchor`. Its element is `h5-layout-anchor`, and a container
   takes it with `layout="anchor"`.
2. **`anchors`.** The value is `fill`, or a list of sides separated by spaces. The sides are `top`,
   `right`, `bottom`, and `left`. A side alone has a distance of 0. A colon and a distance after
   it set another, as in `top:16`.

   | Markup | Place |
   |---|---|
   | no attribute, or `anchors="fill"` | the whole container |
   | `anchors="top right"` | in the upper right corner, as large as its content |
   | `anchors="top:16 right:16"` | the same, 16 px away from both sides |
   | `anchors="left right bottom"` | a bar at the bottom, as high as its content |
   | `top="16" right="16"` | as `anchors="top:16 right:16"` |

3. **Attributes of their own.** `top`, `right`, `bottom`, and `left` must each do the same as the
   side in `anchors`. Where both name a side, the attribute of its own wins. So
   `anchors="fill" top="56"` covers all but the upper 56 px. An item with one of these attributes
   and without `anchors` does not fill the container.
4. **Size per axis.** The sides of an axis decide the size of the item in it:
   - tied on both sides, the item is stretched between them, also an image, a field, or an
     `iframe`;
   - tied on one side, it is as large as its content;
   - tied on none, it is as large as its content and stands at the start of the axis. That is the
     top, and the side where a line of text begins.

   A `width` or `height` in the CSS of the page wins.
5. **Distance.** A distance must be a number, which means pixels, or a CSS length or percentage,
   such as `2rem` or `10%`. A percentage is one of the container. A negative distance places the
   item beyond the side.
6. **Wrong values.** A side or a distance that is none of these must be ignored, and the rest of
   the value must still count. An item whose `anchors` names no valid side fills the container.
7. **Sides of the screen.** `left` and `right` mean the sides of the screen, also where the text
   runs from right to left.
8. **The container.** `h5-layout-anchor` must fill the element around it. It takes no size from its
   items, so the page must give that element a height. It must not scroll, and it cuts off what
   lies beyond its edge. An item scrolls by itself where the page says so with `overflow`.
9. **Overlap.** Items may overlap. A later item lies above an earlier one.
10. **Description.** The description of the layout must show the sketch `docs/layout-anchor.svg`,
    also in the catalog. Its text alternative must say what the sketch shows.

**Out of scope:** a distance to another item instead of the container; anchors that change with
the width of the window.

## Latitude

None.

## Alternatives considered

- **`anchors` names sides only**, distances always in attributes of their own. An item in a corner
  then needs three attributes.
- **Four values as in `inset`**, such as `16 16 auto auto`. Short, but nobody reads from it which
  sides are tied.
- **Distances in pixels only.** Simple to check, but a distance then does not grow with enlarged
  text (WCAG 1.4.4).
- **Steps of spacing from the design**, such as `m`. Every design would need such steps first.
- **`start` and `end` instead of `left` and `right`.** They turn with the direction of the text.
  The maintainer names left and right; the two can be added later without a change to these.
- **CSS anchor positioning.** It ties a box to another box. Here the container is the only
  reference, for which `inset` is enough.
- **The name absolute.** It says how CSS does it. Anchor says what an item names.

## Sources / Prior art

- [`inset`](https://developer.mozilla.org/en-US/docs/Web/CSS/inset) and
  [absolute positioning](https://drafts.csswg.org/css-position-3/#abspos-layout) of CSS.
- Anchor layout of Ext JS and GWT and `AnchorPane` of JavaFX, recalled and not read again for this
  ADR.
- [WCAG 2.2, 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).
- A trial on 2027-01-01 in Chromium, Firefox, and WebKit: `div`, image, button, input, text area,
  select, and `iframe` take the places of clause 4, the same in the three.

## Consequences

- Positive:
  - a page that fills the window needs no CSS of its own for its frame;
  - an item says by itself where it stands, and a forgotten attribute still gives a full area.
- Negative / trade-offs:
  - the layout does not wrap: in a narrow window or with enlarged text, items can cover each
    other. The description must say so and name what it suits: the frame of a page, not the flow of
    its content (WCAG 1.4.4 and 1.4.10);
  - without a height around it, the layout is 0 px high and shows nothing;
  - a dialog or a panel with this layout needs a size from the page, as its items give none.
- Follow-ups:
  - whether an arrangement may change with the width of the window.

## Enforcement

The tests come with the component and cite this ADR:

- a test of the manager without a browser: what it reads from `anchors` and the four attributes,
  with wrong values (clauses 2, 3, 5, and 6);
- `test/layouts.browser.test.ts`, in Chromium, Firefox, and WebKit:
  - the places of the table, and the sizes of clause 4 for each kind of element;
  - text from right to left (clause 7);
  - the container that fills and does not scroll (clause 8);
  - a later item above an earlier one (clause 9);
- `test/spec.test.ts`: the page of the layout in the catalog shows the sketch with a text
  alternative (clause 10).
