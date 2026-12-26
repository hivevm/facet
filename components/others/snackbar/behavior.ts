/** State, actions and reactions. Without Lit, without DOM. */
export interface SnackbarState {
  message: string;
  /** Label of the action. Empty: no action. */
  action: string;
  /** Time in ms until the message closes by itself. Ignored with an action. */
  duration: number;
  open: boolean;
}
export type Reaction = 'action' | 'closed';
export const DURATION = 4000;

export class SnackbarBehavior {
  state: SnackbarState = { message: '', action: '', duration: DURATION, open: false };
  private timer: ReturnType<typeof setTimeout> | undefined;
  private held = false;

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<Omit<SnackbarState, 'open'>>) {
    Object.assign(this.state, patch);
    this.notify();
  }

  /** Shows the message. Replaces one that is still open. */
  show() {
    this.state.open = true;
    this.start();
    this.notify();
  }

  close() {
    if (!this.state.open) return;
    clearTimeout(this.timer);
    this.state.open = this.held = false;
    this.notify();
    this.notify('closed');
  }

  /** The action was chosen. */
  activate() {
    if (!this.state.open) return;
    this.notify('action');
    this.close();
  }

  /** Keeps the message open while someone is reading or using it. */
  hold(held: boolean) {
    this.held = held;
    this.start();
  }

  private start() {
    clearTimeout(this.timer);
    if (this.state.open && !this.held && !this.state.action) this.timer = setTimeout(() => this.close(), this.state.duration);
  }
}
