## Purpose
A tooltip explains an element with a few words, as soon as the pointer or the keyboard focus rests
on it.

## Usage
- Use it above all for icon buttons, whose meaning is otherwise not written anywhere.
- It does not appear on touch. Never put something in it that people need in order to continue.
- It surrounds exactly one element that can have the focus. For plain text it would not be reachable
  with the keyboard.
- An icon button still needs its `aria-label`. If the tooltip says the same, it is not announced
  twice.
- Only text. For buttons or links, use a menu or a dialog.

```html
<h5-tooltip text="Edit">
  <h5-icon-button aria-label="Edit"><svg>…</svg></h5-icon-button>
</h5-tooltip>
```

## Inside components
Buttons inside a component that show an icon alone have this tooltip already, with the same behavior
and look: the segments of a [segmented button](../../controls/segmented-button/segmented-button.md)
with an icon alone, the clear button and the picker button of the fields, the month buttons of the
calendar and the button that removes a [chip](../../controls/chip/chip.md). It shows their name, on
pointing and on keyboard focus, and is not announced a second time. Its part is `tooltip`. See
[ARCH-views-render-into-host](../../../docs/adr/ARCH-views-render-into-host.md).
