/** State, actions and reactions. Without Lit, without DOM. Typing, checks and choosing: shared/picker.ts. Dates are calculated in UTC, so that no time zone shifts them. */
import { EMPTY, PickerBehavior, dateFormat, type DateFields, type PickerConfig, type PickerState, type Reaction } from '../../shared/picker';

export type { Reaction };
export interface DateFieldState extends PickerState {
  /** Day that the keyboard is on in the calendar. Its month is the one shown. */
  active: string;
  /** Day that is chosen in the calendar, but not confirmed yet. */
  draft: string;
  /** What the calendar shows: the days of a month, or a choice of months or years. */
  view: View;
}
export type View = 'days' | 'months' | 'years';
/** outside: belongs to the month before or after. */
export interface Day { date: string; day: number; disabled: boolean; outside: boolean }
export interface Choice { value: number; label: string; selected: boolean; disabled: boolean }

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
    super({ ...EMPTY, active: '', draft: '', view: 'days' }, notify);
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

  /** Chooses a day without closing the calendar. Completed with confirm(). */
  select(date: string) { if (this.state.open && isDate(date) && this.allowed(date)) this.update({ draft: date, active: date }); }
  get canConfirm(): boolean { return !!this.state.draft && this.allowed(this.state.draft); }
  confirm() { if (this.canConfirm) this.pick(this.state.draft); }

  /** While the calendar is open, it follows what is typed. */
  input(text: string) {
    super.input(text);
    if (this.state.open && this.state.value) this.update(this.opening());
  }

  /** Shows months or years to choose from, or the days again. */
  show(view: View) { if (this.state.open) this.update({ view }); }

  /** Months of the shown year. value: distance to the shown month, for moveMonths(). */
  get months(): Choice[] {
    const { active } = this.state, year = active.slice(0, 5), current = Number(active.slice(5, 7));
    return Array.from({ length: 12 }, (_, i) => {
      const month = year + pad(i + 1);
      return { value: i + 1 - current, label: dateFormat(this.state.locale, { month: 'long' }).format(time(`${month}-01`)), selected: i + 1 === current, disabled: !this.within(month) };
    });
  }
  /** Years within the limits, otherwise from 1900 to 2100, at most 150 before and after the shown one. value: distance in months. */
  get years(): Choice[] {
    const { active, min, max } = this.state, current = Number(active.slice(0, 4));
    const from = Math.max(isDate(min) ? Number(min.slice(0, 4)) : Math.min(1900, current), current - 150);
    const to = Math.min(isDate(max) ? Number(max.slice(0, 4)) : Math.max(2100, current), current + 150);
    return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => ({ value: (from + i - current) * 12, label: String(from + i), selected: from + i === current, disabled: false }));
  }
  /** Completes the choice of a month or year. */
  jump(months: number) {
    this.moveMonths(months);
    this.show('days');
  }

  /** Moves the active day in the open calendar. It stays within the limits. */
  move(days: number) { this.go(addDays(this.state.active, days)); }
  moveMonths(months: number) { this.go(addMonths(this.state.active, months)); }
  /** To the first (-1) or last (1) day of the week. */
  moveInWeek(end: 1 | -1) {
    const at = this.column(this.state.active);
    this.move(end < 0 ? -at : 6 - at);
  }

  /** Whether there is a day to choose in an earlier (-1) or later (1) month, or year (-12, 12). */
  canMove(months: number): boolean {
    const { active, min, max } = this.state, length = Math.abs(months) < 12 ? 7 : 4, shown = active.slice(0, length);
    return months < 0 ? shown > (min || FIRST).slice(0, length) : shown < (max || LAST).slice(0, length);
  }

  /** Weeks of the shown month, always six, so that the calendar keeps its height. null: before the first or after the last year. */
  get weeks(): (Day | null)[][] {
    const first = `${this.state.active.slice(0, 8)}01`, before = this.column(first), start = time(first) - before * DAY;
    return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, column) => {
      const ms = start + (week * 7 + column) * DAY;
      if (ms < time(FIRST) || ms > time(LAST)) return null;
      const date = iso(ms);
      return { date, day: Number(date.slice(8)), disabled: !this.allowed(date), outside: date.slice(0, 7) !== first.slice(0, 7) };
    }));
  }

  /** Names of the weekdays in the order of the locale, short and in full. */
  get weekdays(): { short: string; long: string }[] {
    const { locale } = this.state, short = dateFormat(locale, { weekday: 'narrow' }), long = dateFormat(locale, { weekday: 'long' });
    // 2024-01-01 was a Monday.
    return Array.from({ length: 7 }, (_, i) => time('2024-01-01') + (i + this.firstDay - 1) * DAY).map((ms) => ({ short: short.format(ms), long: long.format(ms) }));
  }
  get title(): string { return dateFormat(this.state.locale, { month: 'long', year: 'numeric' }).format(time(this.state.active)); }
  /** Parts of the title for separate buttons. */
  get month(): string { return dateFormat(this.state.locale, { month: 'short' }).format(time(this.state.active)); }
  get year(): string { return String(Number(this.state.active.slice(0, 4))); }
  /** The day chosen in the calendar, for example Wed, May 14. */
  get headline(): string {
    const { draft, locale } = this.state;
    return draft && dateFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(time(draft));
  }
  /** Date in words, for screen readers. */
  name(date: string): string { return dateFormat(this.state.locale, { dateStyle: 'full' }).format(time(date)); }

  /** For example MM/DD/YYYY: the order and separators of the locale, with the names of the fields. */
  hint(fields: DateFields): string {
    const names: Record<string, string> = { ...fields };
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

  protected opening() { return { active: this.limit(this.state.value || this.today), draft: this.state.value, view: 'days' as const }; }

  private go(date: string) { if (this.state.open) this.update({ active: this.limit(date) }); }

  /** Whether a month (yyyy-mm) contains days within the limits. */
  private within(month: string) {
    const { min, max } = this.state;
    return !(min && month < min.slice(0, 7)) && !(max && month > max.slice(0, 7));
  }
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
