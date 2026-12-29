/**
 * Binding of the snackbar: properties, methods, events, focus, live region and the markup that
 * carries them. A renderer adds the look.
 */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { DURATION, SnackbarBehavior } from './behavior';
import { Texts } from '../../shared/texts';
import { FacetElement } from '../../shared/facet-element';

export abstract class SnackbarElement extends FacetElement {
  static properties: PropertyDeclarations = {
    message: {},
    action: {},
    duration: { type: Number },
  };
  declare message: string;
  /** Label of the action. Empty: no action. */
  declare action: string;
  declare duration: number;

  private returnTo: HTMLElement | null = null;
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected behavior = new SnackbarBehavior((reaction) => {
    this.requestUpdate();
    this.emit(reaction);
  });

  constructor() {
    super();
    this.message = '';
    this.action = '';
    this.duration = DURATION;
  }

  /**
   * Buttons of the same design. With part="action" and the label from the property action, and with
   * part="close" and an aria-label.
   */
  protected abstract actionButton(): TemplateResult;
  protected abstract closeButton(): TemplateResult;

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
    super.updated();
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
          <span class="place" @click=${() => this.behavior.activate()}>${this.actionButton()}</span>
          <span class="place" @click=${() => this.close()}>${this.closeButton()}</span>` : nothing}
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
}
