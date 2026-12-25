/** State, actions and reactions. Without Lit, without DOM. Typing, checks and choosing: shared/picker.ts. Dates are calculated in UTC, so that no time zone shifts them. */
import { EMPTY, PickerBehavior, dateFormat, type PickerConfig, type PickerState, type Reaction } from '../shared/picker';

export type { Reaction };
export interface DateFieldState extends PickerState {
  /** Day that the keyboard is on in the calendar. Its month is the one shown. */
  active: string;
}
export interface Day { date: string; day: number; disabled: boolean }

const DAY = 86_400_000;
const time = (date: string) => Date.parse(`${date}T00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const pad = (n: number, digits = 2) => String(n).padStart(digits, '0');
const FIRST = '0001-01-01', LAST = '9999-12-31';

/** yyyy-mm-dd that really exists, not 2025-02-30. */
export const isDate = (text: string) =>
  /^\d{4}-\d\d-\d\d$/.test(text) && text >= FIRST && !Number.isNaN(time(text)) && iso(time(text)) === text;

export function addDays(date: string, days: number): string {
  const ms = time(date) + days * DAY;
  return ms < time(FIRST) ? FIRST : ms > time(LAST) ? LAST : iso(ms);
}
/** Same day in another month, or its last day. */
export function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  const count = year * 12 + month - 1 + months;
  if (count < 12) return FIRST;
  if (count >= 120_000) return LAST;
  const first = `${pad(Math.floor(count / 12), 4)}-${pad((count % 12) + 1)}-01`;
  return iso(time(first) + (Math.min(day, daysIn(first)) - 1) * DAY);
}
const daysIn = (date: string) => {
  const [year, month] = date.split('-').map(Number) as [number, number];
  // Every 400 years the calendar repeats. That avoids years below 100, which Date.UTC understands differently.
  return new Date(Date.UTC((year % 400) + 2000, month, 0)).getUTCDate();
};

const FIELD = { year: 'numeric', month: '2-digit', day: '2-digit' } as const;

export class DateFieldBehavior extends PickerBehavior<DateFieldState> {
  constructor(notify?: (reaction?: Reaction) => void, private now: () => Date = () => new Date()) {
    super({ ...EMPTY, active: '' }, notify);
    this.state.active = this.today;
  }

  configure(patch: Partial<PickerConfig>) {
    super.configure(patch);
    this.update(this.state.open ? { active: this.limit(this.state.active) } : this.opening());
  }

  /** In the time zone of the person. */
  get today(): string {
    const now = this.now();
    return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }

  pick(date = this.state.active) { if (isDate(date)) this.choose(date); }

  /** Moves the active day in the open calendar. It stays within the limits. */
  move(days: number) { this.go(addDays(this.state.active, days)); }
  moveMonths(months: number) { this.go(addMonths(this.state.active, months)); }
  /** To the first (-1) or last (1) day of the week. */
  moveInWeek(end: 1 | -1) {
    const at = this.column(this.state.active);
    this.move(end < 0 ? -at : 6 - at);
  }

  /** Whether there is a day to choose in an earlier (-1) or later (1) month. */
  canMove(step: 1 | -1): boolean {
    const { active, min, max } = this.state, month = active.slice(0, 7);
    return step < 0 ? month > (min || FIRST).slice(0, 7) : month < (max || LAST).slice(0, 7);
  }

  /** Weeks of the shown month, always six, so that the calendar keeps its height. null: belongs to another month. */
  get weeks(): (Day | null)[][] {
    const first = `${this.state.active.slice(0, 8)}01`, before = this.column(first), count = daysIn(first);
    return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, column) => {
      const day = week * 7 + column - before + 1;
      if (day < 1 || day > count) return null;
      const date = first.slice(0, 8) + pad(day);
      return { date, day, disabled: !this.allowed(date) };
    }));
  }

  /** Names of the weekdays in the order of the locale, short and in full. */
  get weekdays(): { short: string; long: string }[] {
    const { locale } = this.state, short = dateFormat(locale, { weekday: 'narrow' }), long = dateFormat(locale, { weekday: 'long' });
    // 2024-01-01 was a Monday.
    return Array.from({ length: 7 }, (_, i) => time('2024-01-01') + (i + this.firstDay - 1) * DAY).map((ms) => ({ short: short.format(ms), long: long.format(ms) }));
  }
  get title(): string { return dateFormat(this.state.locale, { month: 'long', year: 'numeric' }).format(time(this.state.active)); }
  /** Date in words, for screen readers. */
  name(date: string): string { return dateFormat(this.state.locale, { dateStyle: 'full' }).format(time(date)); }

  /** For example MM/DD/YYYY. */
  get hint(): string {
    const names: Record<string, string> = { day: 'DD', month: 'MM', year: 'YYYY' };
    return dateFormat(this.state.locale, FIELD).formatToParts(0).map((p) => names[p.type] ?? p.value).join('');
  }

  protected valid(value: string) { return isDate(value); }
  protected format(value: string) { return isDate(value) ? dateFormat(this.state.locale, FIELD).format(time(value)) : value; }

  /** Order of the locale with any separators, or yyyy-mm-dd. short: also years with two digits, or none for the current year. */
  protected parse(text: string, short: boolean): string | undefined {
    if (isDate(text.trim())) return text.trim();
    if (/\p{L}/u.test(text)) return undefined;
    const numbers = text.split(/\D+/).filter(Boolean);
    const order = dateFormat(this.state.locale, FIELD).formatToParts(0).map((p) => p.type as string).filter((type) => ['day', 'month', 'year'].includes(type));
    const thisYear = Number(this.today.slice(0, 4));
    if (short && numbers.length === 2) numbers.splice(order.indexOf('year'), 0, pad(thisYear, 4));
    if (numbers.length !== 3) return undefined;
    const part = (type: string) => numbers[order.indexOf(type)]!;
    let year = part('year');
    if (short && year.length === 2) {
      // At most 20 years ahead, otherwise the last century is meant.
      const century = Math.floor(thisYear / 100) * 100, full = century + Number(year);
      year = pad(full > thisYear + 20 ? full - 100 : full, 4);
    }
    const date = `${year}-${part('month').padStart(2, '0')}-${part('day').padStart(2, '0')}`;
    return isDate(date) ? date : undefined;
  }

  protected opening() { return { active: this.limit(this.state.value || this.today) }; }

  private go(date: string) { if (this.state.open) this.update({ active: this.limit(date) }); }

  private limit(date: string): string {
    const { min, max } = this.state;
    return isDate(min) && date < min ? min : isDate(max) && date > max ? max : date;
  }

  /** 1: Monday, 7: Sunday. */
  private get firstDay(): number {
    const locale = new Intl.Locale(this.state.locale) as Intl.Locale & { getWeekInfo?(): { firstDay: number }; weekInfo?: { firstDay: number } };
    return (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 1;
  }
  /** Column of a day in the calendar, from 0. */
  private column(date: string): number { return (new Date(time(date)).getUTCDay() - this.firstDay + 7) % 7; }
}
