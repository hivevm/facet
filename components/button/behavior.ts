/** State, actions and reactions. Without Lit. See spec/behavior.json. */
export type ButtonType = 'button' | 'submit' | 'reset';
export interface ButtonState { disabled: boolean; type: ButtonType }

export class ButtonBehavior {
  state: ButtonState = { disabled: false, type: 'button' };

  constructor(private react: (reaction: 'submit' | 'reset') => void = () => {}) {}

  configure(patch: Partial<ButtonState>) { Object.assign(this.state, patch); }

  /** false: the click must not be passed on. */
  activate(): boolean {
    if (this.state.disabled) return false;
    if (this.state.type !== 'button') this.react(this.state.type);
    return true;
  }
}
