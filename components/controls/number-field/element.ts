/** Binding of the number field: properties, events, form, keyboard and ARIA. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { NumberFieldBehavior, type NumberFieldConfig, type Reaction } from './behavior';
import { FieldElement } from '../../shared/control-element';

export abstract class NumberFieldElement extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: {},
    min: {},
    max: {},
    step: { type: Number },
    locale: {},
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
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
    super();
    this.variant = variant;
    this.value = '';
    this.min = '';
    this.max = '';
    this.step = 1;
    this.locale = '';
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  private push() {
    const { value, min, max, required, disabled } = this;
    const config: Partial<NumberFieldConfig> = {
      value, min, max, required, disabled, step: Number.isFinite(this.step) ? this.step : 0, locale: this.locale || this.texts.lang, customError: this.error,
    };
    const s = this.behavior.state;
    if ((Object.keys(config) as (keyof NumberFieldConfig)[]).some((key) => s[key] !== config[key])) this.behavior.configure(config);
  }

  willUpdate() { this.push(); }

  updated() {
    this.submit(this.value);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem, this.behavior.hint), this.renderRoot.querySelector<HTMLInputElement>('.control'));
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  render() {
    const { error, text } = this.behavior.state, { min, max } = this.behavior.limits, n = this.behavior.number;
    const message = this.texts.problem(error, this.behavior.hint) || this.supporting;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          role="spinbutton" inputmode=${min !== undefined && min >= 0 ? 'decimal' : 'text'}
          aria-valuenow=${n ?? nothing} aria-valuemin=${min ?? nothing} aria-valuemax=${max ?? nothing} aria-valuetext=${text || nothing}
          ?required=${this.required} aria-required=${this.required} aria-invalid=${!!error} aria-describedby="support"
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @blur=${() => this.behavior.commit()} @keydown=${this.onKey}>
        <label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${message || this.required ? '' : 'empty'}" aria-live="polite">${message}</div>`;
  }

  private onInput(e: Event) {
    e.stopPropagation();
    this.push();
    this.behavior.input((e.target as HTMLInputElement).value);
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
      this.behavior.commit();
      // The form checks and sends what the update passes on to it.
      this.updateComplete.then(() => this.internals.form?.requestSubmit());
    }
  }
}
