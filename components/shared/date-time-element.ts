/**
 * Common binding of date field and time field: limits, locale, the hint of the format and the icon
 * of the button. The field: field-element.ts.
 */
import { html, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import type { DateTimeBehavior, DateTimeConfig, DateTimeState } from './picker';
import { PickerFieldElement, type InputAttributes } from './field-element';

/**
 * Icons of the design, in a box of 24 × 24. open: on the button that opens the calendar or the
 * times.
 */
export interface PickerIcons { open: SVGTemplateResult }

export abstract class DateTimeElement<S extends DateTimeState = DateTimeState> extends PickerFieldElement<S> {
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
  /** Icons of the design, see PickerIcons. */
  protected abstract readonly icons: PickerIcons;

  constructor(variant: DateTimeElement['variant']) {
    super(variant);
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

  protected trigger() { return html`<svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.open}</svg>`; }

  /** Expected format, in the language of the page. */
  protected get hint() { return this.behavior.hint(this.texts.messages.dateFields); }
}
