/** State, actions and reactions. Without Lit, without DOM. */
import type { Problem } from '../../shared/problem';
import { FieldBehavior, type FieldConfig, type FieldState, type Reaction } from '../../shared/field';

export type { Reaction };

export interface FieldNumberState extends FieldState {
  /**
   * The number as JavaScript writes it, for example 1234.5, regardless of the locale. Empty: none,
   * or the text is not a number.
   */
  value: string;
  /** Limits, in the format of the value. Empty: none. */
  min: string | number;
  max: string | number;
  /**
   * Allowed numbers are min, or 0, plus a multiple of step. 0 or less: any number, the arrow keys
   * move by 1.
   */
  step: number;
}
export type FieldNumberConfig = FieldConfig & Pick<FieldNumberState, 'min' | 'max' | 'step'>;

/** Digits after the decimal point of a number as JavaScript writes it. */
const decimals = (n: number) => {
  const [, fraction = '', exponent = '0'] = /^-?\d*(?:\.(\d+))?(?:e([-+]\d+))?$/.exec(String(n)) ?? [];
  return Math.max(0, fraction.length - Number(exponent));
};
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Reads and writes numbers in the format of a locale, with Latin digits. */
export class NumberFormat {
  private group: string;
  private decimal: string;

  constructor(readonly locale: string) {
    const parts = new Intl.NumberFormat(locale, { numberingSystem: 'latn' }).formatToParts(12345.6);
    this.group = parts.find((p) => p.type === 'group')?.value ?? ',';
    this.decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  }

  /** fraction: digits after the decimal point that are always written. */
  format(value: number, fraction = 0): string {
    return new Intl.NumberFormat(this.locale, { numberingSystem: 'latn', minimumFractionDigits: fraction, maximumFractionDigits: 20 }).format(value);
  }

  /**
   * The number of a text, or undefined. Group separators are optional, but only accepted between
   * groups of three digits.
   */
  parse(text: string): number | undefined {
    // Minus signs, and the spaces that locales use as group separator.
    const t = text.trim().replace(/[\u2212\u2012\u2013]/g, '-').replace(/[\s\u00a0\u202f]/g, ' ');
    const space = /\s/.test(this.group);
    const group = space ? ' ' : /^['’]$/.test(this.group) ? `['’]` : escape(this.group);
    const decimal = escape(this.decimal);
    const match = new RegExp(`^([-+]?)(?:(\\d{1,3}(?:${group}\\d{3})+|\\d+)(?:${decimal}(\\d*))?|${decimal}(\\d+))$`).exec(t);
    if (!match) return undefined;
    const [, sign, whole = '', fraction = '', only = ''] = match;
    const n = Number(`${sign}${whole.replace(/\D/g, '') || '0'}.${fraction || only || '0'}`);
    return Number.isFinite(n) ? n : undefined;
  }
}

export class FieldNumberBehavior extends FieldBehavior<FieldNumberState> {
  private numbers = new NumberFormat('en');

  constructor(notify?: (reaction?: Reaction) => void) {
    super({ value: '', text: '', min: '', max: '', step: 1, locale: 'en', required: false, disabled: false, touched: false, customError: '', error: null }, notify);
  }

  configure(patch: Partial<FieldNumberConfig>) { super.configure(patch); }

  /**
   * Moves by a number of steps, to the next allowed number, within the limits. Infinity: to the
   * maximum, -Infinity: to the minimum. Without a number, it starts at the minimum, or at 0.
   */
  stepBy(steps: number) {
    if (this.locked) return;
    const { min, max } = this.limits;
    const current = this.parse(this.state.text) ?? '';
    let next: number;
    if (steps === Infinity || steps === -Infinity) {
      const limit = steps > 0 ? max : min;
      if (limit === undefined) return;
      next = limit;
    } else if (!current) next = min ?? (max !== undefined && max < 0 ? max : 0);
    else if (this.state.step <= 0) next = this.round(Number(current) + steps, decimals(Number(current)));
    else {
      const step = this.state.step > 0 ? this.state.step : 1, base = min ?? 0;
      const at = (Number(current) - base) / step, exact = Math.abs(at - Math.round(at)) < 1e-9;
      const index = exact ? Math.round(at) + steps : steps > 0 ? Math.ceil(at) + steps - 1 : Math.floor(at) + steps + 1;
      next = this.round(base + index * step);
    }
    if (min !== undefined && next < min) next = min;
    if (max !== undefined && next > max) next = max;
    const value = String(next);
    this.change(value, this.format(value));
    this.commit();
  }

  /** The number, for screen readers. */
  get number(): number | undefined { return this.state.value ? Number(this.state.value) : undefined; }

  /** Limits as numbers. */
  get limits(): { min?: number; max?: number } {
    const read = (limit: unknown) => {
      const text = typeof limit === 'number' || typeof limit === 'string' ? String(limit).trim() : '';
      return text !== '' && Number.isFinite(Number(text)) ? Number(text) : undefined;
    };
    return { min: read(this.state.min), max: read(this.state.max) };
  }

  /** Example of the format, for the message of a text that is not a number. */
  get hint(): string { return this.numbers.format(this.state.step > 0 && decimals(this.state.step) ? 1234.5 : 1234, this.fraction); }

  /** Limits and step. Empty and wrong texts are checked by the field. */
  protected check(value: string): Problem | null {
    const n = Number(value), { min, max } = this.limits, { step } = this.state;
    if (min !== undefined && n < min) return { code: 'tooSmall', limit: this.numbers.format(min) };
    if (max !== undefined && n > max) return { code: 'tooLarge', limit: this.numbers.format(max) };
    if (step > 0) {
      const at = (n - (min ?? 0)) / step;
      if (Math.abs(at - Math.round(at)) > 1e-9) return { code: 'step', step: this.numbers.format(step) };
    }
    return null;
  }

  /**
   * Digits after the decimal point that are always written: those of the step, for example 2 for
   * amounts with a step of 0.01.
   */
  private get fraction(): number { return this.state.step > 0 && this.state.step < 1 ? decimals(this.state.step) : 0; }

  /** Without the errors of floating point numbers, such as 0.1 + 0.2. */
  private round(n: number, more = 0): number {
    const digits = Math.min(20, Math.max(more, decimals(this.state.step > 0 ? this.state.step : 1), decimals(this.limits.min ?? 0)));
    return Number(n.toFixed(digits));
  }

  /** The number of a text, as JavaScript writes it. */
  protected parse(text: string): string | undefined {
    const n = this.numbers.parse(text);
    return n === undefined ? undefined : String(n);
  }

  protected format(value: string): string { return value ? this.numbers.format(Number(value), this.fraction) : ''; }

  protected normalize(value: string): string {
    const n = value.trim() === '' ? NaN : Number(value);
    return Number.isFinite(n) ? String(n) : '';
  }

  protected localized() { this.numbers = new NumberFormat(this.state.locale); }
  /** A new step changes the digits after the decimal point. */
  protected reformats(patch: Partial<FieldNumberState>) { return patch.step !== undefined; }
}
