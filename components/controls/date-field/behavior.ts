/**
 * State, actions and reactions. Without Lit, without DOM. Typing, checks and choosing: shared/picker.ts. The days to choose from:
 * shared/pickers/calendar/behavior.ts. Dates are calculated in UTC, so that no time zone shifts them.
 */
import { EMPTY, PickerBehavior, dateFormat, type DateFields, type PickerState, type Reaction } from '../../shared/picker';
import { isDate, today } from '../../shared/pickers/calendar/behavior';

export type { Reaction };
export { addDays, addMonths, isDate } from '../../shared/pickers/calendar/behavior';
export type DateFieldState = PickerState;

const time = (date: string) => Date.parse(`${date}T00:00Z`);
const pad = (n: number, digits = 2) => String(n).padStart(digits, '0');
const FIELD = { year: 'numeric', month: '2-digit', day: '2-digit' } as const;

export class DateFieldBehavior extends PickerBehavior<DateFieldState> {
  constructor(notify?: (reaction?: Reaction) => void, private now: () => Date = () => new Date()) {
    super({ ...EMPTY }, notify);
  }

  /** In the time zone of the person. */
  get today(): string { return today(this.now()); }

  /** A day from the calendar: the value, and the calendar closes. */
  pick(date: string) { if (isDate(date)) this.choose(date); }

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

  /** The calendar opens at the value, see shared/pickers/calendar/behavior.ts. */
  protected opening() { return {}; }
}
