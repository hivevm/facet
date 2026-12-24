/** State, actions and reactions of controls that are on or off. Without Lit, without DOM. */
export interface ToggleState { checked: boolean; disabled: boolean }
export type ToggleReaction = 'input' | 'change';

export class ToggleBehavior<S extends ToggleState = ToggleState> {
  constructor(public state: S, private react: (reaction: ToggleReaction) => void = () => {}) {}

  configure(patch: Partial<S>) { Object.assign(this.state, patch); }

  /** false: disabled, the click must not be passed on. */
  toggle(): boolean {
    if (this.state.disabled) return false;
    this.state.checked = !this.state.checked;
    this.toggled();
    this.react('input');
    this.react('change');
    return true;
  }

  reset(checked: boolean) { this.state.checked = checked; }

  /** For further state that depends on a toggle, before the reactions. */
  protected toggled() {}
}
