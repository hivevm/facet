## Purpose
The anchor layout ties each item to the sides of its container: to the top, the right, the bottom
or the left, each at a distance.

![Four sketches of the anchor layout. An item has four anchors, one per side of the container.
Without anchors, or with fill, it covers the container. Tied on one side of an axis it keeps the
size of its content, tied on both it is stretched between them. Put together, a bar, a navigation,
and a content that scrolls by itself fill the window.](../../../docs/layout-anchor.svg)

## Usage
- Set `layout="anchor"` on the element that holds the items, such as a `div` or the `body`. Its
  direct children are the items.
- Use it for the frame of a page that fills the window and does not scroll as a whole: a bar, a
  navigation, the content beside it, a button in a corner.
- Do not use it for content that flows, such as text or a form. Nothing wraps: in a narrow window or
  with enlarged text, items can cover each other, and people then cannot read or reach them (WCAG
  1.4.4 and 1.4.10). Give a distance that has to grow with the text in `rem`.
- The container takes no height from its items. Give it one in your CSS, or it shows nothing. The
  items lie over its padding.
- The container does not scroll and cuts off what lies beyond its edge, unless your CSS allows it
  with `overflow: visible`. An item that may be longer than its place scrolls by itself, with
  `overflow: auto` in your CSS. A focus ring at the edge is cut off too: keep what takes the focus a
  few pixels away from it, or draw its ring inside with a negative `outline-offset`.
- A later item lies above an earlier one. Write the items in the order in which they are read: the
  keyboard and screen readers follow it, wherever the items stand.

## Anchors
| Markup | Place |
|---|---|
| no attribute, or `anchor="fill"` | the whole container |
| `anchor="top right"` | in the upper right corner, as large as its content |
| `anchor="top:16 right:16"` | the same, 16 px away from both sides |
| `anchor="left right bottom"` | a bar at the bottom, as high as its content |
| `top="16" right="16"` | as `anchor="top:16 right:16"` |
| `anchor="fill" top="56"` | everything but the upper 56 px |
| `anchor="left:10%+5px"` | 5 px further right than a tenth of the width |
| `anchor="bottom right" width="200" height="25%"` | in the lower right corner, 200 px wide and a quarter as high as the container |
| `width="200"` | a strip at the left, 200 px wide and as high as the container |

A distance is a number in pixels, or a CSS length or percentage such as `2rem` or `10%`, also a
negative one. A percentage is one of the container. An item that is not tied in an axis stands at
its start: at the top, and where a line of text begins.

`width` and `height` take the same values, but no negative ones. Without them, the sides decide the
size. An item tied on both sides that has a size stands at the left or at the top. A `width` or
`height` in your CSS wins.

A distance may also be calculated, as with `calc()` in CSS: with `+`, `-`, `*`, `/` and
parentheses, such as `10%+5px`. In `anchor`, write it without spaces or put it in parentheses,
`left:calc(10% + 5px)`. A number you add means pixels, one you multiply with stays a number. Other
functions of CSS, such as `min()` or `var()`, are not known.

```html
<body layout="anchor" style="margin: 0; height: 100dvh">
  <header anchor="top left right" height="3.5rem">…</header>
  <nav anchor="top:3.5rem left bottom" width="15rem">…</nav>
  <main anchor="fill" top="3.5rem" left="15rem" style="overflow: auto; outline-offset: -3px" tabindex="0">…</main>
</body>
```

## In a dialog and in tabs
The dialog and the tabs arrange their content the same way. They need a size from your CSS, as the
items give none:

```html
<h5-dialog id="map" headline="Place" layout="anchor">
  <iframe title="Map" src="…"></iframe>
  <h5-button anchor="bottom:16 right:16">Center</h5-button>
</h5-dialog>
<style>#map::part(container) { width: 32rem; height: 24rem; }</style>
```
