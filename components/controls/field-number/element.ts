/**
 * Binding of the number field: adds limits, step, locale, keyboard and ARIA to the common part of
 * the fields. The entry of the installed design draws it; without one, it renders headless.
 */
import { type PropertyDeclarations } from 'lit';
import { FieldNumberBehavior, type FieldNumberConfig, type FieldNumberState } from './behavior';
import { TypedFieldElement, type InputAttributes } from '../../shared/field-element';
import { fieldNumberHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class FieldNumberElement extends TypedFieldElement<FieldNumberState> {
  protected static readonly component = 'field-number';
  declare protected readonly designIcon: DesignIcon<'field-number'>;
  /** Without a design: the headless number field. An entry of the installed design replaces it. */
  static styles = fieldNumberHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    min: {},
    max: {},
    step: { type: Number },
    locale: {},
  };
  /**
   * The number as JavaScript writes it, for example 1234.5, regardless of what the field shows.
   * Empty: none.
   */
  declare value: string;
  /** Limits, as a number or its text. Empty: none. */
  declare min: string | number;
  declare max: string | number;
  /** Allowed numbers are min, or 0, plus a multiple of step. "any" or 0: every number. */
  declare step: number;
  /** Decides how numbers are written. Without it: the language of the page. */
  declare locale: string;

  protected behavior = new FieldNumberBehavior((reaction) => this.react(reaction));

  constructor() {
    super();
    this.min = '';
    this.max = '';
    this.step = 1;
    this.locale = '';
  }

  protected config() {
    const { min, max } = this;
    const step = Number.isFinite(this.step) ? this.step : 0, locale = this.locale || this.texts.lang;
    return { ...super.config(), min, max, step, locale } satisfies Partial<FieldNumberConfig>;
  }

  protected get hint() { return this.behavior.hint; }

  /** A spin button, with the number and the limits. */
  protected inputAttributes(): InputAttributes {
    const { text } = this.behavior.state, { min, max } = this.behavior.limits;
    return {
      role: 'spinbutton', inputmode: min !== undefined && min >= 0 ? 'decimal' : 'text', autocomplete: 'off', spellcheck: false,
      valuenow: this.behavior.number, valuemin: min, valuemax: max, valuetext: text,
    };
  }

  protected onKey(e: KeyboardEvent) {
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

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'field-number': { defaults: 'variant'; icons: 'clear' };
  }
}
