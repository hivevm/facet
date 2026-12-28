/**
 * State, actions and reactions. Without Lit, without DOM. The days of a month to choose one, or
 * with range a start and an end, and months and years to jump. Dates are calculated in UTC, so that
 * no time zone shifts them.
 */
import { dateFormat } from '../../picker';

export type Reaction = 'input' | 'change' | 'cancel';
/** What the calendar shows: the days of a month, or a choice of months or years. */
export type View = 'days' | 'months' | 'years';
/** outside: belongs to the month before or after. */
export interface Day { date: string; day: number; disabled: boolean; outside: boolean }
export interface Choice { value: number; label: string; selected: boolean; disabled: boolean }
/** Where a day lies in the range. Empty: outside of it. */
export type Place = '' | 'start' | 'end' | 'between' | 'single';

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
  // Every 400 years the calendar repeats. That avoids years below 100, which Date.UTC understands
  // differently.
  return new Date(Date.UTC((year % 400) + 2000, month, 0)).getUTCDate();
};

const known = (locale: string) => { try { return !!Intl.getCanonicalLocales(locale)[0]; } catch { return false; } };

/** Today in the time zone of the person. */
export const today = (now: Date) => `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export interface CalendarState {
  /** The chosen day, yyyy-mm-dd. Empty: none. */
  value: string;
  /** With range: the first and the last day. */
  start: string;
  end: string;
  /** Chooses a start and an end instead of one day. */
  range: boolean;
  /** A chosen day is a draft until confirm(). */
  confirm: boolean;
  /** Limits, yyyy-mm-dd. Empty: none. */
  min: string;
  max: string;
  locale: string;
  disabled: boolean;
  /** Day that the keyboard is on. Its month is the one shown. */
  active: string;
  /** Day that is chosen, but not confirmed yet. */
  draft: string;
  view: View;
  /**
   * With range: start chosen while the end is still missing. Empty: the next day chosen is the
   * start.
   */
  anchor: string;
  /** With range: day under the pointer, it shows where the range would end. */
  preview: string;
}
export type CalendarConfig = Pick<CalendarState, 'value' | 'start' | 'end' | 'range' | 'confirm' | 'min' | 'max' | 'locale' | 'disabled'>;

export class CalendarBehavior {
  state: CalendarState;

  constructor(private notify: (reaction?: Reaction) => void = () => {}, private now: () => Date = () => new Date()) {
    this.state = {
      value: '', start: '', end: '', range: false, confirm: false, min: '', max: '', locale: 'en', disabled: false,
      active: '', draft: '', view: 'days', anchor: '', preview: '',
    };
    this.state.active = this.today;
  }

  /**
   * Properties of the application or the field. A new day moves the calendar there and drops a
   * draft or a start without an end. The active day stays within the limits.
   */
  configure({ value, start, end, ...patch }: Partial<CalendarConfig>) {
    const s = this.state;
    Object.assign(s, patch);
    if (!known(s.locale)) s.locale = 'en';
    const day = (date?: string) => (date !== undefined && isDate(date) ? date : '');
    const moved = [value !== undefined && day(value) !== s.value, start !== undefined && day(start) !== s.start, end !== undefined && day(end) !== s.end];
    if (value !== undefined) s.value = day(value);
    if (start !== undefined) s.start = day(start);
    if (end !== undefined) s.end = day(end);
    const at = s.range ? s.start || s.end : s.value;
    // A day that becomes empty keeps the calendar where it is.
    if (moved.some(Boolean) && at) Object.assign(s, { active: at, draft: s.value, view: 'days', anchor: '' });
    s.active = this.limit(s.active);
    this.notify();
  }

  get today(): string { return today(this.now()); }

  /**
   * A press on a day, or Enter on it. Confirm: a draft. Range: first the start, then the end.
   * Otherwise: the value.
   */
  press(date: string) {
    const s = this.state;
    if (s.disabled || !isDate(date) || !this.allowed(date)) return;
    if (s.confirm && !s.range) {
      this.update({ draft: date, active: date });
    } else if (!s.range) {
      this.choose({ value: date, active: date });
    } else if (!s.anchor || date < s.anchor) {
      this.update({ anchor: date, active: date });
    } else {
      this.choose({ start: s.anchor, end: date, anchor: '', active: date });
    }
  }

  get canConfirm(): boolean { return !!this.state.draft && this.allowed(this.state.draft); }
  /** OK: the draft becomes the value. */
  accept() { if (this.canConfirm && !this.state.disabled) this.choose({ value: this.state.draft }); }
  /** Cancel: the choice is given up. */
  cancel() { this.notify('cancel'); }

  /** The day under the pointer, or none. */
  hover(date: string) {
    if (!this.state.range || date === this.state.preview) return;
    this.update({ preview: date });
  }

  /** Shows months or years to choose from, or the days again. */
  show(view: View) { this.update({ view }); }

  /** Months of the shown year. value: distance to the shown month, for moveMonths(). */
  get months(): Choice[] {
    const { active } = this.state, year = active.slice(0, 5), current = Number(active.slice(5, 7));
    return Array.from({ length: 12 }, (_, i) => {
      const month = year + pad(i + 1);
      return { value: i + 1 - current, label: dateFormat(this.state.locale, { month: 'long' }).format(time(`${month}-01`)), selected: i + 1 === current, disabled: !this.within(month) };
    });
  }
  /**
   * Years within the limits, otherwise from 1900 to 2100, at most 150 before and after the shown
   * one. value: distance in months.
   */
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

  /** Moves the active day. It stays within the limits. */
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

  /**
   * Weeks of the shown month, always six, so that the calendar keeps its height. null: before the
   * first or after the last year.
   */
  get weeks(): (Day | null)[][] {
    const first = `${this.state.active.slice(0, 8)}01`, before = this.column(first), start = time(first) - before * DAY;
    return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, column) => {
      const ms = start + (week * 7 + column) * DAY;
      if (ms < time(FIRST) || ms > time(LAST)) return null;
      const date = iso(ms);
      return { date, day: Number(date.slice(8)), disabled: !this.allowed(date), outside: date.slice(0, 7) !== first.slice(0, 7) };
    }));
  }

  /**
   * Where a day lies in the range. While the end is chosen, the range reaches from the start to the
   * day under the pointer or the active day.
   */
  place(date: string): Place {
    const { anchor, start, end, preview, active } = this.state;
    let from = start, to = end;
    if (anchor) {
      const until = preview || active;
      from = anchor;
      to = until > anchor ? until : anchor;
    }
    if (!from || !to || to < from) return date === from || date === to ? 'single' : '';
    if (from === to) return date === from ? 'single' : '';
    return date === from ? 'start' : date === to ? 'end' : date > from && date < to ? 'between' : '';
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
  /** The day chosen as draft, for example Wed, May 14. */
  get headline(): string {
    const { draft, locale } = this.state;
    return draft && dateFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(time(draft));
  }
  /** Date in words, for screen readers. */
  name(date: string): string { return dateFormat(this.state.locale, { dateStyle: 'full' }).format(time(date)); }

  /** Whether a day is within the limits. */
  allowed(date: string): boolean {
    const { min, max } = this.state;
    return !(min && date < min) && !(max && date > max);
  }

  /** A day or a range is chosen: input, then change. */
  private choose(patch: Partial<CalendarState>) {
    this.update(patch);
    this.notify('input');
    this.notify('change');
  }

  private update(patch: Partial<CalendarState>) {
    Object.assign(this.state, patch);
    this.notify();
  }

  private go(date: string) { this.update({ active: this.limit(date) }); }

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
