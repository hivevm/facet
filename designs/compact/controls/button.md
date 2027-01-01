## Purpose
A button triggers exactly one action.

## Usage
- **outlined**: default
- **tonal**: neutral and filled, in the color of the text. The main action of a view in a calm
  workspace UI
- **filled**: in the accent, for the one action with a meaning of its own, such as Send. Ideally
  only once per view
- **text**: low-emphasis actions
- `elevated` is accepted and looks like `outlined`. There is only one `size`.
- Meant for dense interfaces that are mostly used with a mouse. For touch, use the Material design.
- **Tone**: `tone="error"` for an action that destroys, such as Remove: `filled` and `tonal` in a
  red container, `outlined` and `text` with a red label. See
  [DSGN-tones-by-meaning](../../../docs/adr/DSGN-tones-by-meaning.md).
- **Toggle**: `toggle` and `pressed`, as the icon button. On, it is in the accent with an outline
  that stands out from the page; off, `filled` and `tonal` look `outlined`, so that on and off are
  never taken for each other.
