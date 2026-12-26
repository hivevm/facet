/** Common binding of date field and time field: limits, locale, the input with its button, and the keyboard. Opening and closing: field-element.ts. */
import { html, nothing, type PropertyDeclarations, type SVGTemplateResult, type TemplateResult } from 'lit';
import type { PickerBehavior, PickerConfig, PickerState } from './picker';
import { PickerFieldElement } from './field-element';

/** Icons of the design, in a box of 24 × 24. open: on the button that opens the calendar or the times. */
export interface PickerIcons { open: SVGTemplateResult }

export abstract class DateTimeElement<S extends PickerState = PickerState> extends PickerFieldElement<S> {
  static properties: PropertyDeclarations = {
    min: {},
    max: {},
    locale: {},
  };
  /** In the format of ISO 8601, regardless of what the field shows. */
  declare value: string;
  declare min: string;
  declare max: string;
  /** Decides how values are written. Without it: the language of the page. */
  declare locale: string;

  protected abstract behavior: PickerBehavior<S>;

  constructor(variant: DateTimeElement['variant']) {
    super(variant);
    this.min = '';
    this.max = '';
    this.locale = '';
  }

  protected config(): Partial<S> {
    const { min, max } = this;
    const locale = this.locale || this.texts.lang;
    return { ...super.config(), min, max, locale } satisfies Partial<PickerConfig> as Partial<S>;
  }

  /** What opens, with the attribute popover. */
  protected abstract popup(): TemplateResult;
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
          aria-controls=${combo ? 'listbox' : nothing} aria-activedescendant=${this.active() ?? nothing}
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}
          @keydown=${this.onKey}>
        ${this.labelText()}
        <button part="button" type="button" aria-label=${this.action} tabindex=${combo ? -1 : 0}
          aria-haspopup=${this.kind} aria-expanded=${open} aria-controls="popup"
          ?disabled=${this.disabled} @mousedown=${(e: Event) => { if (combo) e.preventDefault(); }} @click=${this.onButton} @keydown=${this.onEscape}>
          <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.open}</svg></button>
      </div>
      ${this.popup()}
      ${this.support()}`;
  }

  /** Expected format, in the language of the page. */
  protected get hint() { return this.behavior.hint(this.texts.messages.dateFields); }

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
}
