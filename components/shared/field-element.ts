/**
 * Common binding of the fields on FieldBehavior (ADR 011): text field, text area, number, date, time and color field.
 * TypedFieldElement exchanges value and configuration with the behavior, gives the form value and validity, completes and resets;
 * PickerFieldElement adds opening and closing what a button opens beside the input.
 */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { isOutside } from './outside';
import type { FieldBehavior, FieldState, Reaction } from './field';
import { FieldElement } from './control-element';

export abstract class TypedFieldElement<S extends FieldState = FieldState> extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: {},
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /** In the format of the type, regardless of what the field shows. Empty: none, or the text is not a value. */
  declare value: string;

  protected abstract behavior: FieldBehavior<S>;

  constructor(variant: TypedFieldElement['variant']) {
    super();
    this.variant = variant;
    this.value = '';
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties that the behavior needs. A type adds its own. */
  protected config(): Partial<S> {
    const { value, required, disabled } = this;
    return { value, required, disabled, customError: this.error } as Partial<S>;
  }

  /** Properties to behavior, only if one of them differs. */
  protected push() {
    const config = this.config(), { state } = this.behavior;
    if ((Object.keys(config) as (keyof S)[]).some((key) => state[key] !== config[key])) this.behavior.configure(config);
  }

  willUpdate() { this.push(); }

  updated() {
    this.submit(this.value);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem, this.hint), this.input);
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  /** Example of the format in messages. Empty: the type has none. */
  protected get hint(): string { return ''; }

  protected get input() { return this.renderRoot.querySelector<HTMLInputElement | HTMLTextAreaElement>('.control')!; }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  protected onInput(e: Event) {
    e.stopPropagation();
    this.push();
    this.behavior.input((e.target as HTMLInputElement | HTMLTextAreaElement).value);
  }

  /** Enter: completes and sends the form. */
  protected enter() {
    this.behavior.commit();
    // The form checks and sends what the update passes on to it.
    this.updateComplete.then(() => this.internals.form?.requestSubmit());
  }

  protected labelText() { return html`<label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>`; }

  /** Supporting text or the problem, below the field. kept: keeps its room also without text. */
  protected support(kept = false) {
    const { error } = this.behavior.state, text = this.texts.problem(error, this.hint) || this.supporting;
    return html`<div part="support" id="support" class="${error ? 'error' : ''} ${text || this.required || kept ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }
}

/** Whether a node is the host or in it, also in the shadow roots of what it contains. */
export function holds(host: Element, node: Node | null): boolean {
  for (let at = node; at; at = at.parentNode ?? (at as ShadowRoot).host ?? null) if (at === host) return true;
  return false;
}

/** What a field with a picker needs of its behavior. */
export interface PickerFieldState extends FieldState { open: boolean }
export interface Opening { close(): void; toggle(): void }

export abstract class PickerFieldElement<S extends PickerFieldState = PickerFieldState> extends TypedFieldElement<S> {
  protected abstract behavior: FieldBehavior<S> & Opening;
  /** Whether what is open blocks the page, see dialog(). Decided anew every time it opens. */
  protected modal = false;
  private shown = false;
  private rendering = false;
  /** Whether the current press started outside of the dialog. */
  private outside = false;

  constructor(variant: PickerFieldElement['variant']) {
    super(variant);
    // Only fires here when the focus leaves the whole component.
    this.addEventListener('focusout', (e) => {
      // The page behind a modal dialog cannot get the focus, only another window.
      // An update may remove the element with the focus and then give the focus to another one.
      if (this.rendering || (this.shown && this.modal) || this.within(e)) return;
      this.behavior.close();
      this.behavior.commit();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.behavior.close();
  }

  /** Whether the focus stays in the component, for example in a picker. Browsers report that not at all, other environments do. */
  private within(e: FocusEvent) { return holds(this, e.relatedTarget as Node | null); }

  protected performUpdate() {
    this.rendering = true;
    try { super.performUpdate(); } finally { this.rendering = false; }
  }

  willUpdate() {
    super.willUpdate();
    const { open } = this.behavior.state;
    if (open !== this.shown) this.modal = open && this.blocks();
    this.shown = open;
  }

  updated() {
    super.updated();
    const { open } = this.behavior.state, popup = this.renderRoot.querySelector<HTMLElement>('[popover]')!;
    if (!this.isConnected) return;
    if (popup instanceof HTMLDialogElement && (popup.open || (open && this.modal))) {
      if (open && !popup.open) popup.showModal();
      else if (!open) popup.close();
    } else if (open !== popup.matches(':popover-open')) {
      popup.togglePopover(open);
      if (open) this.opened(popup);
    }
  }

  /** Whether it opens as a modal dialog. */
  protected blocks() { return false; }
  /** After it opened beside the field. */
  protected opened(_popup: HTMLElement) {}

  /**
   * Frame for a popup that can be modal. Everything in it is a draft until it is confirmed. Its name: the element labelledBy,
   * or label for content in the shadow root of a picker, which labelledBy cannot reach.
   */
  protected dialog(content: TemplateResult, labelledBy: string, label = ''): TemplateResult {
    const stop = (e: Event) => e.stopPropagation();
    return html`<dialog part="panel" id="popup" popover="manual" class=${this.modal ? 'modal' : ''}
      aria-labelledby=${label ? nothing : labelledBy} aria-label=${label || nothing}
      @cancel=${(e: Event) => { e.preventDefault(); this.behavior.close(); }} @close=${() => { if (this.modal) this.behavior.close(); }}
      @input=${stop} @change=${stop} @keydown=${this.onEscape}
      @pointerdown=${(e: PointerEvent) => { this.outside = this.modal && isOutside(e); }}
      @click=${(e: MouseEvent) => { if (this.outside && isOutside(e)) this.behavior.close(); }}>${content}</dialog>`;
  }

  protected onButton() { this.behavior.toggle(); }

  protected onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open) return;
    // Not further: a dialog around the field stays open.
    e.preventDefault();
    e.stopPropagation();
    this.behavior.close();
  }
}
