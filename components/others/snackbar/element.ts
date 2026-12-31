/**
 * Binding of the snackbar: properties, methods, events, focus, live region and the markup that
 * carries them. The entry of the installed design draws it; without one, it renders headless. Icon
 * of the design by its meaning: close on the close button. Option: buttons, the look of the action
 * button, as `buttons: { action: { variant, size } }`, the shape of the pickers' option.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { DURATION, SnackbarBehavior } from './behavior';
import { Texts } from '../../shared/texts';
import { FacetElement } from '../../shared/facet-element';
import { iconOr } from '../../shared/icon';
import { snackbarHeadless } from './frame';
import type { DesignIcon, DesignOption } from '../../shared/design';

/** The look of a button of the snackbar: the variant and size of h5-button, its own where none. */
export interface SnackbarButton { variant?: string; size?: string }
/** The looks of the buttons of the snackbar: the action. */
export interface SnackbarButtons { action?: SnackbarButton }

export abstract class SnackbarElement extends FacetElement {
  protected static readonly component = 'snackbar';
  declare protected readonly designIcon: DesignIcon<'snackbar'>;
  declare protected readonly option: DesignOption<'snackbar'>;
  /** Without a design: the headless snackbar. An entry of the installed design replaces it. */
  static styles = snackbarHeadless;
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

  /** The button of the action, with the label from the property action. */
  private actionButton() {
    const { variant, size } = this.option('buttons', {}).action ?? {};
    return html`<h5-button part="action" variant=${variant ?? nothing} size=${size ?? nothing}>${this.action}</h5-button>`;
  }

  /** The close button, named by its aria-label; a glyph without a design. */
  private closeButton() {
    return html`<h5-icon-button part="close" aria-label=${this.texts.messages.close}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${iconOr(this.designIcon('close'), '×')}</svg>
    </h5-icon-button>`;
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

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    snackbar: { icons: 'close'; options: { buttons: SnackbarButtons } };
  }
}
