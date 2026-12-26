/** Binding of the number field: adds limits, step, locale, keyboard and ARIA to the common part of the fields. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { NumberFieldBehavior, type NumberFieldConfig, type NumberFieldState } from './behavior';
import { TypedFieldElement } from '../../shared/field-element';

export abstract class NumberFieldElement extends TypedFieldElement<NumberFieldState> {
  static properties: PropertyDeclarations = {
    min: {},
    max: {},
    step: { type: Number },
    locale: {},
  };
  /** The number as JavaScript writes it, for example 1234.5, regardless of what the field shows. Empty: none. */
  declare value: string;
  declare min: string;
  declare max: string;
  /** Allowed numbers are min, or 0, plus a multiple of step. "any" or 0: every number. */
  declare step: number;
  /** Decides how numbers are written. Without it: the language of the page. */
  declare locale: string;

  protected behavior = new NumberFieldBehavior((reaction) => this.react(reaction));

  constructor(variant: NumberFieldElement['variant']) {
    super(variant);
    this.min = '';
    this.max = '';
    this.step = 1;
    this.locale = '';
  }

  protected config() {
    const { min, max } = this;
    const step = Number.isFinite(this.step) ? this.step : 0, locale = this.locale || this.texts.lang;
    return { ...super.config(), min, max, step, locale } satisfies Partial<NumberFieldConfig>;
  }

  protected get hint() { return this.behavior.hint; }

  render() {
    const { error, text } = this.behavior.state, { min, max } = this.behavior.limits, n = this.behavior.number;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          role="spinbutton" inputmode=${min !== undefined && min >= 0 ? 'decimal' : 'text'}
          aria-valuenow=${n ?? nothing} aria-valuemin=${min ?? nothing} aria-valuemax=${max ?? nothing} aria-valuetext=${text || nothing}
          ?required=${this.required} aria-required=${this.required} aria-invalid=${!!error} aria-describedby="support"
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @blur=${() => this.behavior.commit()} @keydown=${this.onKey}>
        ${this.labelText()}
      </div>
      ${this.support()}`;
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.push();
    const steps: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    const { min, max } = this.behavior.limits;
    // Home and End move the cursor where there is no limit.
    if (e.key === 'Home' && min !== undefined) steps.Home = -Infinity;
    if (e.key === 'End' && max !== undefined) steps.End = Infinity;
    if (Object.hasOwn(steps, e.key)) {
      e.preventDefault();
      this.behavior.stepBy(steps[e.key]!);
    } else if (e.key === 'Enter') {
      this.enter();
    }
  }
}
