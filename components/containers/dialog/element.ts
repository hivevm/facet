/**
 * Binding of the dialog: properties, methods, events, focus, ARIA and the markup that carries them.
 * The entry of the installed design draws it; without one, it renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { DialogBehavior } from './behavior';
import { isOutside } from '../../shared/outside';
import { FacetElement } from '../../shared/facet-element';
import { LayoutArea } from '../../shared/layout-area';
import { dialogHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/** The native <dialog> keeps the focus inside, blocks the page behind it and returns the focus. */
export abstract class DialogElement extends FacetElement {
  protected static readonly component = 'dialog';
  declare protected readonly designIcon: DesignIcon<'dialog'>;
  /** Without a design: the headless dialog. An entry of the installed design replaces it. */
  static styles = dialogHeadless;
  static properties: PropertyDeclarations = {
    headline: {},
    alert: { type: Boolean },
    layout: {},
    hasActions: { state: true },
  };
  declare headline: string;
  /**
   * For decisions that must not be missed: announced as an alert, a press outside does not close
   * it.
   */
  declare alert: boolean;
  /**
   * The layout that arranges the content, such as "anchor" (CMP-layout-on-any-element). It has an
   * effect once the application has imported it, `@hivevm/facet/layout-<name>`.
   */
  declare layout: string;
  declare hasActions: boolean;

  private readonly area = new LayoutArea(this, () => this.layout);

  /**
   * Whether the current press started outside. Selecting text beyond the edge must not close the
   * dialog.
   */
  private outside = false;
  protected behavior = new DialogBehavior((reaction) => {
    // At once: when closed is reported, the focus is back.
    this.sync();
    // Does not bubble, like the native event close. Otherwise a dialog would also report those
    // inside of it.
    if (reaction) this.dispatchEvent(new Event(reaction));
  });

  constructor() {
    super();
    this.headline = '';
    this.alert = false;
    this.layout = '';
    this.hasActions = false;
  }

  get open() { return this.behavior.state.open; }
  get returnValue() { return this.behavior.state.returnValue; }

  show() { this.behavior.show(); }
  close(value = '') { this.behavior.close(value); }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.close();
  }

  updated() {
    super.updated();
    this.sync();
  }

  private sync() {
    const box = this.renderRoot?.querySelector('dialog');
    if (!box || this.open === box.open) return;
    if (!this.open) box.close();
    else if (this.isConnected) {
      box.showModal();
      this.querySelector<HTMLElement>('[autofocus]')?.focus();
    }
  }

  render() {
    return html`<dialog part="container" role=${this.alert ? 'alertdialog' : nothing} aria-labelledby="headline" aria-describedby=${this.alert ? 'content' : nothing}
      @cancel=${this.onCancel} @close=${this.onClose}
      @pointerdown=${(e: PointerEvent) => { this.outside = isOutside(e); }} @click=${this.onClick}>
      <h2 part="headline" id="headline">${this.headline}</h2>
      <div part="content" id="content" class=${this.area.className}><slot></slot></div>
      <div part="actions" ?hidden=${!this.hasActions} @click=${this.onAction}><slot name="actions" @slotchange=${this.onSlot}></slot></div>
    </dialog>`;
  }

  /**
   * The native dialog closed. The browser reports it as a task of its own, after the closing: a
   * dialog shown again before the report arrives is open, and stays so. A native dialog that
   * closed by itself, without cancel, and was shown again by an update before its report arrived
   * would stay open too. Accepted: no such path is known here.
   */
  private onClose(e: Event) {
    if (!(e.currentTarget as HTMLDialogElement).open) this.close();
  }

  /** Escape. Also comes from fields inside, for example for files. */
  private onCancel(e: Event) {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    this.close();
  }

  private onClick(e: MouseEvent) {
    if (!this.outside || !isOutside(e)) return;
    this.outside = false;
    this.behavior.configure({ alert: this.alert });
    this.behavior.dismiss();
  }

  /** An action with a value closes the dialog, one without does not. */
  private onAction(e: Event) {
    const value = (e.target as Element).closest('[value]')?.getAttribute('value');
    if (value != null && !e.defaultPrevented) this.close(value);
  }

  private onSlot(e: Event) { this.hasActions = (e.target as HTMLSlotElement).assignedElements().length > 0; }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    dialog: { };
  }
}
