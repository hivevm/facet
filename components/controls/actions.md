## Purpose
Actions trigger something when they are pressed: button, icon button and chip. Take a button by
default, an icon button where space is tight and people know the icon, and a chip for suggestions
that depend on the content.

## In common
- **Press.** A press, Enter and Space give `click`, once. `disabled` stops it, like a native button.
  For a link to another page, take a link.
- **Name.** The text names a button and a chip. An icon button always needs its `aria-label`.
- **On or off.** Each can also hold a state, and then fires `change` when a press flips it: button
  and icon button with `toggle`, in `pressed`, the chip with `selectable`, in `selected`. The chip
  fires `input` before it, the buttons have no `input`. Only the chip sends its state with the form
  ([CMP-buttons-and-icon-buttons](../../docs/adr/CMP-buttons-and-icon-buttons.md)).
- **Forms.** `type="submit"` on a button or an icon button sends the form, `type="reset"` resets it.
  The chip has no `type`.
- **Tone.** `tone="error"` on a button or an icon button is for an action that destroys, such as
  Remove ([DSGN-tones-by-meaning](../../docs/adr/DSGN-tones-by-meaning.md)). The chip has none.
- **Entered values.** With `removable`, a chip stands for something that was entered, and its button
  asks to remove it. Unless it is also `selectable`, only that button can be pressed. The [chip
  area](area-chip/area-chip.md) shows its values this way.

## Builds on
`ControlElement` in `components/shared/control-element.ts`. Button and icon button share
`ButtonBehavior`, see
[CMP-buttons-and-icon-buttons](../../docs/adr/CMP-buttons-and-icon-buttons.md). The chip shares the
toggle of checkbox and switch, `ToggleBehavior`.
