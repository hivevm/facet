## Purpose
An icon button triggers one action and shows only an icon, for example in an app bar.

## Usage
- **standard**: default, for example in app bars
- **filled**, **tonal**, **outlined**: when the action needs more emphasis
- **Tone**: `tone="error"` for an action that destroys, such as End: the icon in the error color,
  and the container of `filled` and `tonal`. Any other tone is none, a toggle takes none. See
  [DSGN-tones-by-meaning](../../../docs/adr/DSGN-tones-by-meaning.md).
- `size` from `xs` to `xl`, as the button, `s` by default. A larger one for the main action of a
  view, for example beside a button of the same size.
- Use it only for icons that people know. Otherwise use a button with a label.
- It always needs a name for screen readers:
  `<h5-icon-button aria-label="Menu"><svg>…</svg></h5-icon-button>`.
- States such as `aria-expanded` are set on the element itself.
- **Toggle**: `toggle` makes it a button that is on or off, `pressed` says which. A press, Enter and
  Space flip it and fire `change`; `preventDefault()` in the listener keeps it as it was, for a page
  that holds the state itself. Screen readers hear a toggle button and its state (`aria-pressed`).
  An icon in the slot `pressed` replaces the icon while it is on:
  `<h5-icon-button toggle aria-label="Pin"><svg>…</svg><svg slot=pressed>…</svg></h5-icon-button>`.
  The state is not sent with a form. Keep the `aria-label` the same in both states: the state is
  announced on its own. See
  [CMP-toggles-and-filled-icon-buttons](../../../docs/adr/CMP-toggles-and-filled-icon-buttons.md).

