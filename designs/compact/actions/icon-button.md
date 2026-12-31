## Purpose
An icon button triggers one action and shows only an icon, for example to close a dialog.

## Usage
- **standard**: default, without a visible container
- **filled**: in the accent, for the one action of a view that is an icon alone, such as Send.
  `tonal` and `outlined` are accepted and look `standard`. A toggle looks `standard` while it is
  off, so that on stays distinct.
- **Tone**: `tone="error"` for an action that destroys, such as Stop: the icon in red, or the
  container of `filled`. See [DSGN-tones-by-meaning](../../../docs/adr/DSGN-tones-by-meaning.md).
- Use it only for icons that people know. Otherwise use a button with a label.
- It always needs a name for screen readers:
  `<h5-icon-button aria-label="Close"><svg>…</svg></h5-icon-button>`.
- States such as `aria-expanded` are set on the element itself.
- **Toggle**: `toggle` makes it a button that is on or off, `pressed` says which. A press, Enter and
  Space flip it and fire `change`; `preventDefault()` in the listener keeps it as it was, for a page
  that holds the state itself. Screen readers hear a toggle button and its state (`aria-pressed`).
  An icon in the slot `pressed` replaces the icon while it is on:
  `<h5-icon-button toggle aria-label="Pin"><svg>…</svg><svg slot=pressed>…</svg></h5-icon-button>`.
  The state is not sent with a form. Keep the `aria-label` the same in both states: the state is
  announced on its own. See
  [CMP-toggles-and-filled-icon-buttons](../../../docs/adr/CMP-toggles-and-filled-icon-buttons.md).

- There is only one `size`.
