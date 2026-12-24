/** State, actions and reactions. Without Lit, without DOM. */
export interface DialogState {
  open: boolean;
  /** Needs a decision: a press outside does not close it. */
  alert: boolean;
  /** How it was closed last. Empty: without a decision. */
  returnValue: string;
}
export type Reaction = 'closed';

export class DialogBehavior {
  state: DialogState = { open: false, alert: false, returnValue: '' };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<Pick<DialogState, 'alert'>>) { Object.assign(this.state, patch); }

  show() {
    if (this.state.open) return;
    Object.assign(this.state, { open: true, returnValue: '' });
    this.notify();
  }

  /** Closes it with the value of an action. Without a value: canceled. */
  close(value = '') {
    if (!this.state.open) return;
    Object.assign(this.state, { open: false, returnValue: value });
    this.notify();
    this.notify('closed');
  }

  /** A press outside of the dialog. */
  dismiss() { if (!this.state.alert) this.close(); }
}
