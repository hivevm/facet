/** State, actions and reactions. Without Lit, without DOM. */
export interface TooltipState { text: string; open: boolean }

/**
 * Pause in ms before a resting pointer shows it, and before it disappears. In between, the pointer
 * can move onto the tooltip.
 */
export const SHOW_DELAY = 500, HIDE_DELAY = 150;

export class TooltipBehavior {
  /** Only one tooltip is visible at a time. */
  private static current?: TooltipBehavior;
  state: TooltipState = { text: '', open: false };
  private timer: ReturnType<typeof setTimeout> | undefined;
  private hovered = false;
  private focused = false;

  constructor(private notify: () => void = () => {}) {}

  configure(patch: Partial<Pick<TooltipState, 'text'>>) {
    Object.assign(this.state, patch);
    if (!this.state.text) this.dismiss();
  }

  /** The pointer is on the element or on the tooltip. */
  enter() {
    this.hovered = true;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.show(), SHOW_DELAY);
  }
  leave() {
    this.hovered = false;
    clearTimeout(this.timer);
    if (!this.focused) this.timer = setTimeout(() => this.dismiss(), HIDE_DELAY);
  }

  /** The element got the keyboard focus. */
  focus() {
    this.focused = true;
    this.show();
  }
  blur() {
    this.focused = false;
    if (!this.hovered) this.dismiss();
  }

  /** Closes it at once, until the pointer or the focus comes back. */
  dismiss() {
    clearTimeout(this.timer);
    if (TooltipBehavior.current === this) TooltipBehavior.current = undefined;
    this.set(false);
  }

  private show() {
    clearTimeout(this.timer);
    if (!this.state.text) return;
    if (TooltipBehavior.current !== this) TooltipBehavior.current?.dismiss();
    TooltipBehavior.current = this;
    this.set(true);
  }

  private set(open: boolean) {
    if (this.state.open === open) return;
    this.state.open = open;
    this.notify();
  }
}
