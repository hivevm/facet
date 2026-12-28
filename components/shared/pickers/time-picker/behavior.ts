/**
 * State, actions and reactions of the time picker: a time that is set on a dial or typed, and only
 * a draft until it is confirmed. Without Lit, without DOM.
 */
import { dateFormat } from '../../picker';
import type { Problem } from '../../problem';

export type Unit = 'hour' | 'minute';
export type Mode = 'dial' | 'input';
/** input and change on OK, cancel on Cancel. */
export type Reaction = 'input' | 'change' | 'cancel';

export interface TimePickerConfig {
  /** The chosen time, HH:MM in 24 hours. Empty: none. */
  value: string;
  /** Limits (HH:MM). Empty: none. */
  min: string;
  max: string;
  locale: string;
  disabled: boolean;
}
export interface TimePickerState extends TimePickerConfig {
  /** The draft. */
  hour: number;
  minute: number;
  /** What the dial sets. */
  unit: Unit;
  /** What is in the two inputs. Not always a number while someone types. */
  text: Record<Unit, string>;
}
/** Number on the dial. Positions in percent of its size. */
export interface Mark { value: number; label: string; x: number; y: number; disabled: boolean }

/** HH:MM in 24 hours. */
export const isTime = (text: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
export const pad = (n: number) => String(n).padStart(2, '0');
export const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
/** A time as it is written in the language of the locale, with 12 or 24 hours. */
export function formatTime(locale: string, value: string): string {
  // Some locales put a narrow no-break space before AM and PM. It would be hard to type.
  return isTime(value) ? dateFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(Date.parse(`1970-01-01T${value}Z`)).replace(/\s/g, ' ') : value;
}

const COUNT = { hour: 24, minute: 60 };
/**
 * Distance of the numbers from the center, relative to the size of the dial. Hours from 12 on have
 * a ring of their own with 24 hours.
 */
const OUTER = 101 / 256, INNER = 69 / 256;

export class TimePickerBehavior {
  state: TimePickerState = {
    value: '', min: '', max: '', locale: 'en', disabled: false, hour: 0, minute: 0, unit: 'hour', text: { hour: '', minute: '' },
  };

  /** now: for tests, the current time. */
  constructor(private notify: (reaction?: Reaction) => void = () => {}, private now: () => Date = () => new Date()) {}

  /**
   * Value and limits from the application or the field. The draft begins anew at the value,
   * otherwise at the current time.
   */
  configure(patch: Partial<TimePickerConfig>) {
    const s = this.state, before = { value: s.value, min: s.min, max: s.max, locale: s.locale };
    if (patch.value !== undefined) s.value = isTime(patch.value) ? patch.value : '';
    if (patch.min !== undefined) s.min = isTime(patch.min) ? patch.min : '';
    if (patch.max !== undefined) s.max = isTime(patch.max) ? patch.max : '';
    if (patch.locale !== undefined) s.locale = Intl.DateTimeFormat.supportedLocalesOf(patch.locale).length ? patch.locale : 'en';
    if (patch.disabled !== undefined) s.disabled = patch.disabled;
    if ((Object.keys(before) as (keyof typeof before)[]).some((key) => before[key] !== s[key])) this.start();
    else this.notify();
  }

  /** Begins anew, at the value or the current time, the closest one within the limits. */
  start() {
    const now = this.now();
    this.state.unit = 'hour';
    this.to(this.state.value || toTime(now.getHours() * 60 + now.getMinutes()));
  }

  /** Whether the locale counts to twelve, with a switch for the half of the day. */
  get twelve(): boolean { return !!dateFormat(this.state.locale, { hour: 'numeric' }).resolvedOptions().hour12; }
  get period(): 'am' | 'pm' { return this.state.hour < 12 ? 'am' : 'pm'; }
  /** Names of the halves in the language of the locale. */
  get periods(): { value: 'am' | 'pm'; label: string }[] {
    const format = dateFormat(this.state.locale, { hour: 'numeric', hour12: true });
    return (['am', 'pm'] as const).map((value, i) => ({
      value, label: format.formatToParts((9 + i * 12) * 3_600_000).find((p) => p.type === 'dayPeriod')?.value ?? value.toUpperCase(),
    }));
  }

  /** The time of the draft, or empty while an input is incomplete. */
  get draft(): string {
    const { hour, minute } = this.state;
    return this.valid('hour') && this.valid('minute') ? `${pad(hour)}:${pad(minute)}` : '';
  }
  /** Whether OK takes the draft over. */
  get canConfirm(): boolean { return !this.state.disabled && !!this.draft && !this.beyond(this.draft); }

  /** OK: the draft becomes the value. */
  accept() {
    if (!this.canConfirm) return;
    this.state.value = this.draft;
    this.notify('input');
    this.notify('change');
  }
  /** Cancel: the value stays. */
  cancel() { this.notify('cancel'); }

  /** Problem of a time that is not within the limits. */
  beyond(value: string): Problem | null {
    const { min, max, locale } = this.state;
    if (min && value < min) return { code: 'before', limit: formatTime(locale, min) };
    if (max && value > max) return { code: 'after', limit: formatTime(locale, max) };
    return null;
  }

  /** Whether an input contains a possible number. */
  valid(unit: Unit): boolean { return this.parse(unit, this.state.text[unit]) !== undefined; }

  show(unit: Unit) { this.update({ unit }); }

  /** Whether the limits leave something of an hour, or allow a minute. */
  available(unit: Unit, n: number): boolean {
    const hour = pad(this.state.hour);
    return unit === 'hour' ? this.within(`${pad(n)}:00`, `${pad(n)}:59`) : this.within(`${hour}:${pad(n)}`, `${hour}:${pad(n)}`);
  }

  set(n: number, unit = this.state.unit) {
    if (!this.available(unit, n)) return;
    const { hour, minute } = this.state;
    this.to(unit === 'hour' ? `${pad(n)}:${pad(minute)}` : `${pad(hour)}:${pad(n)}`);
  }

  /** Forward or back, continues at the other end and skips what the limits exclude. */
  step(steps: number, unit = this.state.unit) {
    const count = COUNT[unit], sign = Math.sign(steps);
    let n = (this.state[unit] + steps + count) % count;
    for (let i = 0; i < count && !this.available(unit, n); i++) n = (n + sign + count) % count;
    this.set(n, unit);
  }

  hasPeriod(period: 'am' | 'pm'): boolean { return period === 'am' ? this.within('00:00', '11:59') : this.within('12:00', '23:59'); }
  setPeriod(period: 'am' | 'pm') {
    if (period === this.period || !this.hasPeriod(period)) return;
    const hour = (this.state.hour + 12) % 24;
    // What is being typed stays.
    if (this.draft) this.to(`${pad(hour)}:${pad(this.state.minute)}`); else this.update({ hour });
  }

  /**
   * Press on the dial. x and y: distance from the center, relative to its size. exact: every
   * minute, otherwise only the printed ones.
   */
  point(x: number, y: number, exact: boolean) {
    const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
    if (this.state.unit === 'minute') return this.set(exact ? Math.round(turn * 60) % 60 : (Math.round(turn * 12) % 12) * 5);
    const late = this.twelve ? this.period === 'pm' : Math.hypot(x, y) < (OUTER + INNER) / 2;
    this.set((Math.round(turn * 12) % 12) + (late ? 12 : 0));
  }

  /** Where the hand points to: angle in degrees, the rest in percent of the size of the dial. */
  get hand(): { angle: number; length: number; x: number; y: number } {
    const { unit } = this.state, n = this.state[unit];
    const turn = unit === 'hour' ? (n % 12) / 12 : n / 60, radius = this.radius(unit, n);
    return { angle: turn * 360, length: radius * 100, ...place(turn, radius) };
  }
  get marks(): Mark[] {
    const { unit } = this.state, offset = this.twelve && this.period === 'pm' ? 12 : 0;
    const values = unit === 'minute' ? Array.from({ length: 12 }, (_, i) => i * 5) : Array.from({ length: this.twelve ? 12 : 24 }, (_, i) => i + offset);
    return values.map((value) => ({
      value, label: unit === 'hour' && this.twelve ? String(value % 12 || 12) : value % 12 && unit === 'hour' ? String(value) : pad(value),
      disabled: !this.available(unit, value), ...place(unit === 'hour' ? (value % 12) / 12 : value / 60, this.radius(unit, value)),
    }));
  }

  /** Typing. The time follows as soon as the number is possible. */
  type(unit: Unit, text: string) {
    const digits = text.replace(/\D/g, '').slice(0, 2), n = this.parse(unit, digits);
    this.update({ text: { ...this.state.text, [unit]: digits }, ...(n === undefined ? {} : { [unit]: n }) });
  }
  /** Completes an input, 7 becomes 07. */
  complete(unit: Unit) { if (this.valid(unit)) this.update({ text: { ...this.state.text, [unit]: this.format(unit) } }); }

  private radius(unit: Unit, n: number) { return unit === 'hour' && !this.twelve && n >= 12 ? INNER : OUTER; }

  private parse(unit: Unit, text: string): number | undefined {
    if (!text) return undefined;
    const n = Number(text);
    if (unit === 'minute') return n < 60 ? n : undefined;
    if (!this.twelve) return n < 24 ? n : undefined;
    return n >= 1 && n <= 12 ? (n % 12) + (this.period === 'pm' ? 12 : 0) : undefined;
  }
  private format(unit: Unit) {
    const { hour, minute } = this.state;
    return pad(unit === 'minute' ? minute : this.twelve ? hour % 12 || 12 : hour);
  }

  private within(from: string, to: string) {
    const { min, max } = this.state;
    return !(min && to < min) && !(max && from > max);
  }

  private to(value: string) {
    const { min, max } = this.state;
    const [hour, minute] = (min && value < min ? min : max && value > max ? max : value).split(':').map(Number) as [number, number];
    Object.assign(this.state, { hour, minute });
    this.update({ text: { hour: this.format('hour'), minute: this.format('minute') } });
  }

  private update(patch: Partial<TimePickerState>) {
    Object.assign(this.state, patch);
    this.notify();
  }
}

const place = (turn: number, radius: number) =>
  ({ x: 50 + Math.sin(turn * 2 * Math.PI) * radius * 100, y: 50 - Math.cos(turn * 2 * Math.PI) * radius * 100 });
