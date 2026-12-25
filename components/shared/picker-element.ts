/** Common binding of date field and time field: properties, events, form, the input with its button, opening and closing. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult, type TemplateResult } from 'lit';
import { isOutside } from './outside';
import type { PickerBehavior, PickerConfig, PickerState, Reaction } from './picker';
import { Texts } from './texts';

/** Icons of the design, in a box of 24 × 24. open: on the button that opens the calendar or the times. */
export interface PickerIcons { open: SVGTemplateResult }

export abstract class PickerElement<S extends PickerState = PickerState> extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    min: {},
    max: {},
    locale: {},
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  /** In the format of ISO 8601, regardless of what the field shows. */
  declare value: string;
  declare min: string;
  declare max: string;
  /** Decides how values are written. Without it: the language of the page. */
  declare locale: string;
  declare required: boolean;
  declare disabled: boolean;

  protected internals = this.attachInternals();
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected abstract behavior: PickerBehavior<S>;
  /** Whether what is open blocks the page, see dialog(). Decided anew every time it opens. */
  protected modal = false;
  private shown = false;
  private rendering = false;
  /** Whether the current press started outside of the dialog. */
  private outside = false;

  constructor(variant: PickerElement['variant']) {
    super();
    this.variant = variant;
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.min = '';
    this.max = '';
    this.locale = '';
    this.required = false;
    this.disabled = false;
    // Only fires here when the focus leaves the whole component.
    this.addEventListener('focusout', () => {
      // The page behind a modal dialog cannot get the focus, only another window.
      // An update may remove the element with the focus and then give the focus to another one.
      if (this.rendering || (this.shown && this.modal)) return;
      this.behavior.close();
      this.behavior.commit();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.behavior.close();
  }

  protected performUpdate() {
    this.rendering = true;
    try { super.performUpdate(); } finally { this.rendering = false; }
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /** Properties that the behavior needs. */
  protected config(): Partial<S> {
    const { value, min, max, required, disabled } = this;
    const locale = this.locale || this.texts.lang;
    return { value, min, max, required, disabled, locale, customError: this.error } satisfies PickerConfig as Partial<S>;
  }

  willUpdate() {
    const config = this.config();
    if ((Object.keys(config) as (keyof S)[]).some((key) => this.behavior.state[key] !== config[key])) this.behavior.configure(config);
    const { open } = this.behavior.state;
    if (open !== this.shown) this.modal = open && this.blocks();
    this.shown = open;
  }

  updated() {
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem, this.hint);
    this.internals.setFormValue(this.value);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('input'));
    const { open } = this.behavior.state, popup = this.renderRoot.querySelector<HTMLElement>('[popover]')!;
    if (!this.isConnected) return;
    if (popup instanceof HTMLDialogElement && (popup.open || (open && this.modal))) {
      if (open && !popup.open) popup.showModal();
      else if (!open) popup.close();
    } else if (open !== popup.matches(':popover-open')) popup.togglePopover(open);
  }

  /** Whether it opens as a modal dialog. */
  protected blocks() { return false; }

  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  /** What opens, with the attribute popover. */
  protected abstract popup(): TemplateResult;
  /** Frame for a popup that can be modal. Everything in it is a draft until it is confirmed. */
  protected dialog(content: TemplateResult, labelledBy: string): TemplateResult {
    const stop = (e: Event) => e.stopPropagation();
    return html`<dialog part="panel" id="popup" popover="manual" class=${this.modal ? 'modal' : ''} aria-labelledby=${labelledBy}
      @cancel=${(e: Event) => { e.preventDefault(); this.behavior.close(); }} @close=${() => { if (this.modal) this.behavior.close(); }}
      @input=${stop} @change=${stop} @keydown=${this.onEscape}
      @pointerdown=${(e: PointerEvent) => { this.outside = this.modal && isOutside(e); }}
      @click=${(e: MouseEvent) => { if (this.outside && isOutside(e)) this.behavior.close(); }}>${content}</dialog>`;
  }
  /** Icons of the design, see PickerIcons. */
  protected abstract readonly icons: PickerIcons;
  /** What the button does. */
  protected abstract get action(): string;
  /** Further attributes of input and button: kind of the popup, and the option the keyboard is on. */
  protected abstract readonly kind: 'dialog' | 'listbox';
  protected active(): string | undefined { return undefined; }

  render() {
    const { error, text, open } = this.behavior.state, combo = this.kind === 'listbox';
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          placeholder=${this.hint} ?required=${this.required} aria-invalid=${!!error} aria-describedby="support"
          role=${combo ? 'combobox' : nothing} aria-haspopup=${combo ? 'listbox' : nothing} aria-expanded=${combo ? open : nothing}
          aria-controls=${combo ? 'popup' : nothing} aria-activedescendant=${this.active() ?? nothing}
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}
          @keydown=${this.onKey}>
        <label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
        <button part="button" type="button" aria-label=${this.action} tabindex=${combo ? -1 : 0}
          aria-haspopup=${this.kind} aria-expanded=${open} aria-controls="popup"
          ?disabled=${this.disabled} @mousedown=${(e: Event) => { if (combo) e.preventDefault(); }} @click=${this.onButton} @keydown=${this.onEscape}>
          <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.open}</svg></button>
      </div>
      ${this.popup()}
      <div part="support" id="support" class="${error ? 'error' : ''} ${error || this.supporting || this.required ? '' : 'empty'}" aria-live="polite">${this.texts.problem(error, this.hint) || this.supporting}</div>`;
  }

  /** Expected format, in the language of the page. */
  protected get hint() { return this.behavior.hint(this.texts.messages.dateFields); }

  protected onButton() { this.behavior.toggle(); }

  protected onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.onEscape(e);
    if (e.key === 'ArrowDown' && !this.behavior.state.open) {
      e.preventDefault();
      this.behavior.open();
    } else if (e.key === 'Enter') {
      this.behavior.commit();
      // The form checks and sends what the update passes on to it.
      this.updateComplete.then(() => this.internals.form?.requestSubmit());
    }
  }

  protected onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open) return;
    // Not further: a dialog around the field stays open.
    e.preventDefault();
    e.stopPropagation();
    this.behavior.close();
  }
}
