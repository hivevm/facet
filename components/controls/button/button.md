## Purpose
A button triggers exactly one action.

## Usage
- **filled**: most important action, ideally only once per view
- **tonal**, **elevated**, **outlined**: secondary actions
- **text**: low-emphasis actions, for example in dialogs
- Do not use for navigation; that is what links are for.
- The text names the button. Where it is not clear alone, for example "Delete" in a list,
  `aria-label` names it instead.
- **Tone**: `tone="error"` for an action that destroys or cannot be undone, such as Remove or End.
  It colors what the variant colors: the container of `filled` and `tonal`, the label of the others,
  the outline of `outlined`. The label still says what happens; the color only supports it, and a
  dialog that asks first is up to the page. Any other tone is none. A toggle takes no tone. See
  [DSGN-tones-by-meaning](../../../docs/adr/DSGN-tones-by-meaning.md).
- **Toggle**: `toggle` makes it a button that is on or off, `pressed` says which, as the icon button
  ([CMP-toggles-and-filled-icon-buttons](../../../docs/adr/CMP-toggles-and-filled-icon-buttons.md)):
  a press, Enter and
  Space flip it and fire `change`; `preventDefault()` in the listener keeps it as it was. Screen
  readers hear its state (`aria-pressed`). For an action that is on or off and is named by a word,
  such as Remote: `<h5-button toggle>Remote</h5-button>`. Keep the text the same in both states.
