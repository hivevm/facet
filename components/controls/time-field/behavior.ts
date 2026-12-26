/** State, actions and reactions. Without Lit, without DOM. Typing, checks and choosing: shared/picker.ts. */
import { EMPTY, PickerBehavior, type PickerState, type Reaction } from '../../shared/picker';
import { formatTime, isTime, pad } from '../../shared/pickers/time-picker/behavior';

export type { Reaction };
export { isTime, pad };
export type TimeFieldState = PickerState;

export class TimeFieldBehavior extends PickerBehavior<TimeFieldState> {
  constructor(notify?: (reaction?: Reaction) => void) {
    super({ ...EMPTY }, notify);
  }

  /** Chooses the time of the time picker. */
  confirm(value: string) { if (isTime(value)) this.choose(value); }

  hint(): string { return this.format('09:30'); }

  protected valid(value: string) { return isTime(value); }
  protected format(value: string) {
    return formatTime(this.state.locale, value);
  }

  /** 9:30, 9.30, 930, 9:30 pm, 21:30. short: also 9 and 9 pm. */
  protected parse(text: string, short: boolean): string | undefined {
    const match = /^\s*(\d{1,2})(?:\s*[:.h]?\s*(\d\d))?\s*(?:([ap])\.?\s*m?\.?|h|uhr)?\s*$/i.exec(text);
    if (!match || (!match[2] && !short)) return undefined;
    const half = match[3]?.toLowerCase();
    let hour = Number(match[1]);
    if (half) {
      if (hour < 1 || hour > 12) return undefined;
      hour = (hour % 12) + (half === 'p' ? 12 : 0);
    }
    const time = `${pad(hour)}:${match[2] ?? '00'}`;
    return isTime(time) ? time : undefined;
  }

  protected opening() { return {}; }

  /** Only if there is a time within the limits. */
  open() { const { min, max } = this.state; if (!min || !max || min <= max) super.open(); }
}
