/**
 * Common binding of date field and time field: limits, locale, the hint of the format and the icon
 * `open` of the design on the button. The field: field-element.ts.
 */
import { html, type PropertyDeclarations } from 'lit';
import type { DateTimeBehavior, DateTimeConfig, DateTimeState } from './picker';
import { PickerFieldElement, type InputAttributes } from './field-element';

export abstract class DateTimeElement<S extends DateTimeState = DateTimeState> extends PickerFieldElement<S> {
  /** The icons this class and the fields it extends read; each subclass's component has them. */
  declare protected readonly designIcon: (name: 'clear' | 'open') => unknown;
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

  protected abstract behavior: DateTimeBehavior<S>;
  constructor() {
    super();
    this.min = '';
    this.max = '';
    this.locale = '';
  }

  protected config(): Partial<S> {
    const { min, max } = this;
    const locale = this.locale || this.texts.lang;
    return { ...super.config(), min, max, locale } satisfies Partial<DateTimeConfig> as Partial<S>;
  }

  /** The expected format, until something is typed. */
  protected inputAttributes(): InputAttributes { return { ...super.inputAttributes(), placeholder: this.hint }; }

  protected trigger() { return html`<svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('open')}</svg>`; }

  /** Expected format, in the language of the page. */
  protected get hint() { return this.behavior.hint(this.texts.messages.dateFields); }
}
