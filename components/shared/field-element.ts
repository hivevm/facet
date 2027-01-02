/**
 * Common binding of the fields on FieldBehavior (CMP-fields-on-one-base): text field, text area,
 * number, date, time and color field. TypedFieldElement exchanges value and configuration with the
 * behavior, gives the form value and validity, completes and resets, and writes the field with one
 * input (group A of CMP-fields-on-one-base); PickerFieldElement adds the button and what it opens
 * beside the input (group B).
 */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { isOutside } from './outside';
import type { FieldBehavior, FieldState, Reaction } from './field';
import type { PickerFieldState } from './picker';
import { FieldElement } from './control-element';
import { clearButton, leading, sides, trailing } from './field-parts';
import type { AriaTarget } from './aria';
import { TEXT } from './facet-element';

/**
 * Hints of a native input that the page gives on the element and that reach its input
 * (CMP-read-only-and-hints). They are attributes, not properties: spellcheck, autocapitalize and
 * inputMode are properties of every element already, which write these attributes.
 */
export const INPUT_HINTS = ['spellcheck', 'autocapitalize', 'autocomplete', 'inputmode'] as const;

/** Attributes of the input that differ between the fields. One that is not given is not set. */
export interface InputAttributes {
  role?: string;
  inputmode?: string;
  autocomplete?: string;
  spellcheck?: boolean;
  autocapitalize?: string;
  placeholder?: string;
  maxlength?: number;
  /** Default: the supporting text. */
  describedby?: string;
  valuenow?: number;
  valuemin?: number;
  valuemax?: number;
  valuetext?: string;
  /**
   * A list of completions: its id, whether it shows, the option marked
   * (CMP-text-completions-and-suggestion).
   */
  controls?: string;
  expanded?: boolean;
  activedescendant?: string;
}

export abstract class TypedFieldElement<S extends FieldState = FieldState> extends FieldElement {
  /** The icons this class reads itself; the component of each subclass has them. */
  declare protected readonly designIcon: (name: 'clear') => unknown;
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: TEXT,
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /**
   * In the format of the type, regardless of what the field shows. Empty: none, or the text is not
   * a value.
   */
  declare value: string;
  /**
   * Shown, focusable and sent with the form, but not changed and not checked, as a native readonly
   * input (CMP-read-only-and-hints). No clear button, no picker.
   */
  declare readOnly: boolean;

  protected abstract behavior: FieldBehavior<S>;
  constructor() {
    super();
    this.value = '';
    this.readOnly = false;
  }

  static get observedAttributes() { return [...super.observedAttributes, ...INPUT_HINTS]; }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if ((INPUT_HINTS as readonly string[]).includes(name)) this.requestUpdate();
  }

  /**
   * The hints of the input: those of the element, otherwise those of the field, see INPUT_HINTS.
   */
  protected hints(a: InputAttributes = {}) {
    const own = (name: (typeof INPUT_HINTS)[number]) => this.getAttribute(name);
    return {
      spellcheck: own('spellcheck') ?? (a.spellcheck === undefined ? undefined : String(a.spellcheck)),
      autocapitalize: own('autocapitalize') ?? a.autocapitalize, autocomplete: own('autocomplete') ?? a.autocomplete, inputmode: own('inputmode') ?? a.inputmode,
    };
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties that the behavior needs. A type adds its own. */
  protected config(): Partial<S> {
    const { value, required, disabled, readOnly } = this;
    return { value, required, disabled, readOnly, customError: this.error } as Partial<S>;
  }

  /** Properties to behavior, only if one of them differs. */
  protected push() {
    const config = this.config(), { state } = this.behavior;
    if ((Object.keys(config) as (keyof S)[]).some((key) => state[key] !== config[key])) this.behavior.configure(config);
  }

  willUpdate() { this.push(); }

  protected formState() {
    this.submit(this.value);
    this.validate(this.disabled || this.readOnly ? '' : this.texts.problem(this.behavior.problem, this.hint), this.input);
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

  /**
   * The field with one input (CMP-fields-on-one-base): before it the icon of the slot
   * leading-icon, after it the buttons (CMP-fields-on-one-base). See InputAttributes and the
   * parts beforeInput, afterInput, buttons, popup and below. The text area writes its own.
   */
  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('.control'), named: !!this.label }];
  }

  render() {
    const { error, text } = this.behavior.state, a = this.inputAttributes(), h = this.hints(a), buttons = this.buttons(), side = sides(this, buttons.length);
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''} ${side.classes} ${this.fieldClasses()}" style=${side.style}>
        ${leading(this, () => this.requestUpdate())}
        ${this.beforeInput()}
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} ?readonly=${this.readOnly} ?required=${this.required}
          role=${a.role ?? nothing} inputmode=${h.inputmode ?? nothing} autocomplete=${h.autocomplete ?? nothing}
          spellcheck=${h.spellcheck ?? nothing} autocapitalize=${h.autocapitalize ?? nothing}
          placeholder=${a.placeholder || nothing} maxlength=${a.maxlength ?? nothing}
          aria-valuenow=${a.valuenow ?? nothing} aria-valuemin=${a.valuemin ?? nothing} aria-valuemax=${a.valuemax ?? nothing}
          aria-valuetext=${a.valuetext || nothing} aria-invalid=${error ? 'true' : 'false'} aria-describedby=${a.describedby ?? 'support'}
          aria-autocomplete=${a.controls ? 'list' : nothing} aria-controls=${a.controls ?? nothing}
          aria-expanded=${a.expanded === undefined ? nothing : String(a.expanded)} aria-activedescendant=${a.activedescendant || nothing}
          @input=${this.onInput} @change=${this.onChange} @focus=${this.onFocus} @blur=${this.onBlur} @keydown=${this.onKey}>
        ${this.afterInput()}
        ${trailing(buttons, this.tooltip)}
        ${this.labelText()}
      </div>
      ${this.popup()}
      ${this.below()}`;
  }

  /** See InputAttributes. */
  protected inputAttributes(): InputAttributes { return {}; }
  /** Further classes of the field. */
  protected fieldClasses(): string { return ''; }
  /** In the field, before and after the input. */
  protected beforeInput(): unknown { return nothing; }
  protected afterInput(): unknown { return nothing; }
  /**
   * The buttons after the input: clear, when there is a value and the field is not required. A
   * field with a picker adds its button.
   */
  protected buttons(): TemplateResult[] {
    return this.clearable ? [clearButton(this.texts.messages.clear, this.designIcon('clear'), () => this.onClear())] : [];
  }
  /** Whether the field offers to clear its value. */
  protected get clearable() { return !this.required && this.behavior.canClear; }
  /** The focus stays in the input. */
  protected onClear() {
    this.input.focus();
    this.push();
    this.behavior.clear();
  }
  /** What opens beside the field. */
  protected popup(): unknown { return nothing; }
  /** Below the field: the supporting text or the problem. */
  protected below(): unknown { return this.support(); }

  /** Enter completes and sends the form. A field adds its keys. */
  protected onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.isComposing) this.enter();
  }

  /** The input takes the focus. */
  protected onFocus() {}
  /** Leaving the input completes it. */
  protected onBlur() { this.behavior.commit(); }
  /** Only the field reports change, see react(). */
  protected onChange(e: Event) { e.stopPropagation(); }

  protected labelText() { return html`<label part="label" for="input">${this.labelContent}</label>`; }

  /** Supporting text or the problem, below the field. kept: keeps its room also without text. */
  protected support(kept = false) {
    return this.supportText(this.behavior.state.error, this.required || kept, this.hint);
  }
}

/** Whether a node is the host or in it, also in the shadow roots of what it contains. */
export function holds(host: Element, node: Node | null): boolean {
  for (let at = node; at; at = at.parentNode ?? (at as ShadowRoot).host ?? null) if (at === host) return true;
  return false;
}

export type { PickerFieldState };
/** What a field with a picker needs of its behavior. */
export interface Opening { open(): void; close(): void; toggle(): void }

export abstract class PickerFieldElement<S extends PickerFieldState = PickerFieldState> extends TypedFieldElement<S> {
  protected abstract behavior: FieldBehavior<S> & Opening;
  /** Whether what is open blocks the page, see dialog(). Decided anew every time it opens. */
  protected modal = false;
  private shown = false;
  private rendering = false;
  /** Whether the current press started outside of the dialog. */
  private outside = false;

  constructor() {
    super();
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

  /**
   * Whether the focus stays in the component, for example in a picker. Browsers report that not at
   * all, other environments do.
   */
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
    const { open } = this.behavior.state, popup = this.renderRoot.querySelector<HTMLElement>('#popup')!;
    if (!this.isConnected) return;
    if (popup instanceof HTMLDialogElement && (popup.open || (open && this.modal))) {
      if (open && !popup.open) popup.showModal();
      else if (!open) popup.close();
    } else if (open !== popup.matches(':popover-open')) {
      popup.togglePopover(open);
      if (open) this.opened(popup);
    }
  }

  /** Name of the button, what it does. */
  protected abstract get action(): string;
  /** Content of the button: an icon, or the swatch of the color. */
  protected abstract trigger(): unknown;

  protected inputAttributes(): InputAttributes { return { autocomplete: 'off', spellcheck: false }; }

  /** After the clear button, the button that opens what is beside the field, with the id popup. */
  protected buttons() {
    if (this.readOnly) return super.buttons();
    return [...super.buttons(), html`<button part="button" type="button" aria-label=${this.action} data-tooltip=${this.action} aria-haspopup="dialog" aria-expanded=${this.behavior.state.open}
      aria-controls="popup" ?disabled=${this.disabled} @click=${this.onButton} @keydown=${this.onEscape}>${this.trigger()}</button>`];
  }

  /**
   * The input completes on change and when the focus leaves the whole field, not when it moves into
   * the picker.
   */
  protected onBlur() {}
  protected onChange(e: Event) {
    e.stopPropagation();
    this.behavior.commit();
  }

  /** ArrowDown opens, Escape closes. */
  protected onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.onEscape(e);
    if (e.key === 'ArrowDown' && !this.behavior.state.open) {
      e.preventDefault();
      this.behavior.open();
    } else if (e.key === 'Enter') {
      this.enter();
    }
  }

  /** Whether it opens as a modal dialog. */
  protected blocks() { return false; }
  /** After it opened beside the field. */
  protected opened(_popup: HTMLElement) {}

  /**
   * Frame for a popup that can be modal. Everything in it is a draft until it is confirmed. Its
   * name: the element labelledBy, or label for content in the shadow root of a picker, which
   * labelledBy cannot reach.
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

  /** Closes. From the picker, the focus goes back to the button; in the input, it stays there. */
  protected onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open) return;
    // Not further: a dialog around the field stays open.
    e.preventDefault();
    e.stopPropagation();
    const inPicker = !!(this.renderRoot as ShadowRoot).activeElement?.closest('#popup');
    this.behavior.close();
    if (inPicker) this.find('button').focus();
  }
}
