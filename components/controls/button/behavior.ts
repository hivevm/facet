/** State, actions and reactions. Without Lit. See spec/behavior.json. */
export type ButtonType = 'button' | 'submit' | 'reset';
export type ButtonReaction = 'change' | 'submit' | 'reset';
/**
 * A meaning, never a color (DSGN-tones-by-meaning): error for an action that destroys or cannot be
 * undone. Any other value is none.
 */
export type ButtonTone = 'error';
/**
 * toggle: the button is on or off, pressed says which (CMP-toggles-and-filled-icon-buttons).
 * Without toggle,
 * pressed means nothing.
 */
export interface ButtonState { disabled: boolean; type: ButtonType; toggle: boolean; pressed: boolean }

export class ButtonBehavior {
  state: ButtonState = { disabled: false, type: 'button', toggle: false, pressed: false };

  constructor(private react: (reaction: ButtonReaction) => void = () => {}) {}

  configure(patch: Partial<ButtonState>) { Object.assign(this.state, patch); }

  /**
   * false: the click must not be passed on. A toggle flips first and reports change, then the form
   * reacts.
   */
  activate(): boolean {
    if (this.state.disabled) return false;
    if (this.state.toggle) {
      this.state.pressed = !this.state.pressed;
      this.react('change');
    }
    if (this.state.type !== 'button') this.react(this.state.type);
    return true;
  }

  /** Takes back the flip of activate, when the page prevents its change. */
  revert() { if (this.state.toggle) this.state.pressed = !this.state.pressed; }
}
