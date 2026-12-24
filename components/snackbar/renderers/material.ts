import { LitElement, css, html, nothing } from 'lit';
import design from '../spec/design.json';
import { DURATION, SnackbarBehavior } from '../behavior';
import { color, px } from '../../shared/field';
import '../../button/renderers/material';
import '../../icon-button/renderers/material';

const d = design.sizes.default;
const { container, text, action, icon } = design.variants.action;

export class H5Snackbar extends LitElement {
  static properties = {
    message: {},
    action: {},
    duration: { type: Number },
  };
  declare message: string;
  /** Label of the action. Empty: no action. */
  declare action: string;
  declare duration: number;

  private returnTo: HTMLElement | null = null;
  private behavior = new SnackbarBehavior((reaction) => {
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });

  constructor() {
    super();
    this.message = '';
    this.action = '';
    this.duration = DURATION;
  }

  get open() { return this.behavior.state.open; }

  show(message = this.message, { action = '', duration = DURATION }: { action?: string; duration?: number } = {}) {
    Object.assign(this, { message, action, duration });
    this.behavior.configure({ message, action, duration });
    this.behavior.show();
  }

  close() { this.behavior.close(); }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.close();
  }

  updated() {
    const { open } = this.behavior.state, box = this.renderRoot.querySelector<HTMLElement>('[part="container"]')!;
    if (!this.isConnected || open === box.matches(':popover-open')) return;
    const focused = box.matches(':focus-within');
    box.togglePopover(open);
    if (!open && focused) this.returnTo?.focus();
  }

  render() {
    // The live region is always there, otherwise screen readers would miss the message.
    return html`<span class="live" role="status">${this.open ? this.message : ''}</span>
      <div part="container" popover="manual" class=${this.action ? 'with-action' : ''}
        @pointerenter=${() => this.behavior.hold(true)} @pointerleave=${(e: Event) => this.behavior.hold((e.currentTarget as Element).matches(':focus-within'))}
        @focusin=${this.onFocus} @focusout=${() => this.behavior.hold(false)} @keydown=${this.onKey}>
        <span part="message" aria-hidden="true">${this.message}</span>
        ${this.action ? html`
          <h5-button part="action" variant="text" size="s" @click=${() => this.behavior.activate()}>${this.action}</h5-button>
          <h5-icon-button part="close" aria-label="Close" @click=${() => this.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"></path></svg>
          </h5-icon-button>` : nothing}
      </div>`;
  }

  private onFocus(e: FocusEvent) {
    this.behavior.hold(true);
    const from = e.relatedTarget as HTMLElement | null;
    if (from && !this.renderRoot.contains(from)) this.returnTo = from;
  }

  private onKey(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    this.close();
  }

  static styles = css`
    :host { display: contents; }
    .live { position: fixed; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    [part="container"] {
      position: fixed; inset: auto 0 ${px(d.margin)}; margin: 0 auto; border: 0; box-sizing: border-box; align-items: center; gap: ${px(d.gap)};
      width: fit-content; min-width: min(${px(d.minWidth)}, 100vw - ${px(2 * d.margin)}); max-width: min(${px(d.maxWidth)}, 100vw - ${px(2 * d.margin)});
      min-height: ${px(d.height)}; padding: 0 ${px(d.padding)}; border-radius: ${px(d.radius)};
      background: ${color(container)}; color: ${color(text)};
      box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15);
      font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
      /* The buttons use these roles. On the inverse surface they need the inverse colors. */
      --md-sys-color-primary: ${color(action)}; --md-sys-color-secondary: ${color(action)}; --md-sys-color-on-surface-variant: ${color(icon)};
    }
    [part="container"]:popover-open { display: flex; }
    [part="container"].with-action { padding-right: ${px(d.paddingClose)}; }
    [part="message"] { flex: 1; min-width: 0; padding: ${px((d.height - d.lineHeight) / 2)} 0; overflow-wrap: anywhere; }
    [part="action"], [part="close"] { flex: none; }
    @media (prefers-reduced-motion: no-preference) {
      [part="container"]:popover-open { transition: opacity .15s, translate .15s; }
      @starting-style { [part="container"]:popover-open { opacity: 0; translate: 0 8px; } }
    }
    @media (forced-colors: active) { [part="container"] { border: 1px solid CanvasText; } }
  `;
}

customElements.define('h5-snackbar', H5Snackbar);
