/** State and actions of the clock in the time dialog: a time that is set on a dial or typed, and only a draft until it is confirmed. Without Lit, without DOM. */
import { dateFormat } from '../../shared/picker';
import { isTime, pad } from './behavior';

export type Unit = 'hour' | 'minute';
export interface ClockState {
  hour: number;
  minute: number;
  /** What the dial sets. */
  unit: Unit;
  /** Limits (HH:MM). Empty: none. */
  min: string;
  max: string;
  locale: string;
  /** What is in the two inputs. Not always a number while someone types. */
  text: Record<Unit, string>;
}
/** Number on the dial. Positions in percent of its size. */
export interface Mark { value: number; label: string; x: number; y: number; disabled: boolean }

const COUNT = { hour: 24, minute: 60 };
/** Distance of the numbers from the center, relative to the size of the dial. Hours from 12 on have a ring of their own with 24 hours. */
const OUTER = 101 / 256, INNER = 69 / 256;

export class ClockBehavior {
  state: ClockState = { hour: 0, minute: 0, unit: 'hour', min: '', max: '', locale: 'en', text: { hour: '', minute: '' } };

  constructor(private notify: () => void = () => {}) {}

  /** Begins anew, at the closest time within the limits. */
  start(value: string, { min, max, locale }: Pick<ClockState, 'min' | 'max' | 'locale'>) {
    Object.assign(this.state, { min: isTime(min) ? min : '', max: isTime(max) ? max : '', locale, unit: 'hour' });
    this.to(value);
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

  /** The time, or empty while an input is incomplete. */
  get value(): string {
    const { hour, minute } = this.state;
    return this.valid('hour') && this.valid('minute') ? `${pad(hour)}:${pad(minute)}` : '';
  }
  get allowed(): boolean { return !!this.value && this.within(this.value, this.value); }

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
    if (this.value) this.to(`${pad(hour)}:${pad(this.state.minute)}`); else this.update({ hour });
  }

  /** Press on the dial. x and y: distance from the center, relative to its size. exact: every minute, otherwise only the printed ones. */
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

  private update(patch: Partial<ClockState>) {
    Object.assign(this.state, patch);
    this.notify();
  }
}

const place = (turn: number, radius: number) =>
  ({ x: 50 + Math.sin(turn * 2 * Math.PI) * radius * 100, y: 50 - Math.cos(turn * 2 * Math.PI) * radius * 100 });
