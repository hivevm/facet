# CMP-anchor-layout-with-size: The anchor layout ties each item to the sides it names, and takes its width and height

- **Status:** 🟡 proposed
- **Date:** 2027-01-02
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/layouts/layout-anchor/`, `components/shared/layouts/anchor.ts`, `designs/*/layouts/layout-anchor.*`, `docs/layout-anchor.svg`
- **Supersedes:** [CMP-anchor-layout-with-calc](CMP-anchor-layout-with-calc.md)

## Context

The maintainer asks for the absolute or anchor layout as a layout manager of
[CMP-layout-on-any-element](CMP-layout-on-any-element.md), for G-9. Each item has four invisible
anchor lines: top, left, right, and bottom. It is often used for a page that fills the window and
does not scroll as a whole.

The maintainer decided:

- the attribute `anchor` names sides, each with a distance where one is wanted;
- without it, or with `fill`, an item covers the whole container;
- the sides can be given as attributes of their own instead;
- a distance is a number in pixels or a CSS length;
- a distance may also be calculated as in the `calc()` of CSS, such as `10%+5px`.

The record before this one decided that. Since then, the maintainer named the attributes of a child
anew: `anchor`, `top`, `left`, `right`, `bottom`, `width`, and `height`. So `anchors` becomes
`anchor`, which no release has had, and an item can name its size. The rest is restated here.

![Four sketches of the anchor layout. An item has four anchors, one per side of the container.
Without anchors, or with fill, it covers the container. Tied on one side of an axis it keeps the
size of its content, tied on both it is stretched between them. Put together, a bar, a navigation,
and a content that scrolls by itself fill the window.](../layout-anchor.svg)

## Decision

We will place each item of the anchor layout by the sides of its container that it names. It names
them in `anchor`, or in the attributes `top`, `right`, `bottom`, and `left`. Its `width` and
`height` set its size.

1. **Name.** The layout manager is `anchor`. A container takes it with `layout="anchor"`.
2. **`anchor`.** The value is `fill`, or a list of sides separated by spaces. The sides are `top`,
   `right`, `bottom`, and `left`. A side alone has a distance of 0. A colon and a distance after
   it set another, as in `top:16`.

   | Markup | Place |
   |---|---|
   | no attribute, or `anchor="fill"` | the whole container |
   | `anchor="top right"` | in the upper right corner, as large as its content |
   | `anchor="top:16 right:16"` | the same, 16 px away from both sides |
   | `anchor="left right bottom"` | a bar at the bottom, as high as its content |
   | `top="16" right="16"` | as `anchor="top:16 right:16"` |
   | `anchor="left:10%+5px"` | 5 px further right than a tenth of the width |

3. **Attributes of their own.** `top`, `right`, `bottom`, and `left` must each do the same as the
   side in `anchor`. Where both name a side, the attribute of its own wins. So
   `anchor="fill" top="56"` covers all but the upper 56 px. An item with one of these attributes
   and without `anchor` does not fill the container.
4. **Size per axis.** The sides of an axis decide the size of the item in it:
   - tied on both sides, the item is stretched between them, also an image, a field, or an
     `iframe`;
   - tied on one side, it is as large as its content;
   - tied on none, it is as large as its content and stands at the start of the axis. That is the
     top, and the side where a line of text begins.

   The attributes `width` and `height` set the size in their axis instead, and do not change the
   sides. An item tied on both sides then stands at the left or at the top. So `width="200"` alone
   is a strip 200 px wide at the left, as high as the container. A `width` or `height` in the CSS of
   the page wins.
5. **Distance.** A distance must be a number, which means pixels, or a CSS length or percentage,
   such as `2rem` or `10%`. A percentage is one of the container. A negative distance places the
   item beyond the side. `width` and `height` take the same values, except a negative one.

   A distance may also be a calculation of these:
   - It uses `+`, `-`, `*`, `/`, and parentheses, with the meaning they have in `calc()`. The
     word `calc` before a parenthesis may be there or not.
   - Spaces around `+` and `-` are not needed: `10%+5px` means `calc(10% + 5px)`.
   - A number that is added or subtracted means pixels. One that multiplies or divides is a plain
     number. So `10%+2*4` is 8 px more than `10%`.
   - In `anchor`, where spaces separate the sides, a calculation has spaces only inside
     parentheses, as in `left:calc(10% + 5px)`. An attribute of its own may have them anywhere.
   - A calculation that CSS does not allow, such as `2px*3px`, is a wrong value.
6. **Wrong values.** A side or a distance that is none of these must be ignored, and the rest of
   the value must still count. A side with an ignored distance still ties the item, at 0. Where the
   ignored one is in an attribute of its own, a distance in `anchor` for that side counts instead.
   An item whose `anchor` names no valid side fills the container. A wrong `width` or `height` has
   no effect.
7. **Sides of the screen.** `left` and `right` mean the sides of the screen, also where the text
   runs from right to left.
8. **The container.** It takes no height from its items, so the page must give it one. It must not
   scroll, and it cuts off what lies beyond its edge. Its items lie inside its border, over its
   padding. An item scrolls by itself where the page says so with `overflow`.
9. **Overlap.** Items may overlap. A later item lies above an earlier one.
10. **Description.** The description of the layout must show the sketch `docs/layout-anchor.svg`,
    also in the catalog. Its text alternative must say what the sketch shows.

**Out of scope:**

- other functions of CSS in a distance, such as `min()`, `clamp()`, or `var()`;
- a distance to another item instead of the container;
- anchors that change with the width of the window.

## Latitude

None.

## Alternatives considered

- **Keeping the name `anchors`.** It says that there are several. The maintainer names it `anchor`.
- **The size in the CSS of the page alone**, as before. An item in a corner with a size then needs
  an attribute and a style.
- **`anchor` names sides only**, distances always in attributes of their own. An item in a corner
  then needs three attributes.
- **Four values as in `inset`**, such as `16 16 auto auto`. Short, but nobody reads from it which
  sides are tied.
- **One length only**, as the first record of this layout decided. A distance that mixes a share of
  the container with a fixed part then needs CSS of the page.
- **Only the full form `calc(10% + 5px)`.** Nothing of its own to learn. But the maintainer names
  the short form, and the long one is hard to read in a list of sides.
- **Passing on every text in `calc()` unchecked.** No parser. But a text of the page would then
  reach the stylesheet, and one wrong value would drop the whole rule of the item.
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

- A second trial on 2027-01-01 in the three: `left` and a calculated `width` with a `calc()` inside
  another place the item the same.

## Consequences

- Positive:
  - a page that fills the window needs no CSS of its own for its frame;
  - an item says by itself where it stands, and a forgotten attribute still gives a full area.
- Negative / trade-offs:
  - the layout has a small parser of calculations of its own, which has to be tested;
  - the layout does not wrap: in a narrow window or with enlarged text, items can cover each
    other. The description must say so and name what it suits: the frame of a page, not the flow of
    its content (WCAG 1.4.4 and 1.4.10);
  - without a height from the page, the container shows nothing;
  - an image or a canvas has a `width` of its own in HTML, which here also places it;
  - a dialog or a panel with this layout needs a size from the page, as its items give none.
- Follow-ups:
  - whether an arrangement may change with the width of the window.

## Enforcement

The tests cite this ADR:

- a test of the manager without a browser (clauses 2, 3, 4, 5, and 6). It checks what the manager
  reads from `anchor` and the six attributes, with calculations and wrong values.
- `test/layouts.browser.test.ts`, in Chromium, Firefox, and WebKit:
  - the places of the table, and the sizes of clause 4 for each kind of element, also with
    `width` and `height`;
  - text from right to left (clause 7);
  - the container that does not scroll and cuts off (clause 8);
  - a later item above an earlier one (clause 9);
- `test/spec.test.ts`: the page of the layout in the catalog shows the sketch with a text
  alternative (clause 10).
