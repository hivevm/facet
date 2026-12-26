## Purpose
Actions trigger exactly one action and have no value: button and icon button. See ADR 015.

## In common
- **Part of a form.** `type="submit"` sends the form, `type="reset"` resets it, `disabled` stops them, like a native button.
- **Events.** A press, Enter and Space give `click`. There is no `input` or `change`: an action changes no value.
- **Name.** The text names the button, an icon button needs its `aria-label`. `aria-haspopup`, `aria-expanded` and `aria-description` are set on the element.
- **Focus.** The button passes the focus to the native button inside; the icon button is the button itself (ADR 013).

## Builds on
`ControlElement` in `components/shared/control-element.ts`. Both share `ButtonBehavior`, see ADR 013.
