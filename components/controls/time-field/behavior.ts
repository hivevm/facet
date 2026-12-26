/** State, actions and reactions. Without Lit, without DOM. Typing, checks and choosing: shared/picker.ts. */
import { EMPTY, PickerBehavior, type PickerConfig, type PickerState, type Reaction } from '../../shared/picker';
import { formatTime, isTime, pad, toTime } from '../../shared/pickers/time-picker/behavior';

export type { Reaction };
export { isTime, pad };
export interface TimeFieldState extends PickerState {
  /** Minutes between two suggestions. */
  step: number;
  /** Index of the suggestion that the keyboard is on, or -1. */
  active: number;
}

export class TimeFieldBehavior extends PickerBehavior<TimeFieldState> {
  constructor(notify?: (reaction?: Reaction) => void, private now: () => Date = () => new Date()) {
    super({ ...EMPTY, step: 30, active: -1 }, notify);
  }

  configure(patch: Partial<PickerConfig & Pick<TimeFieldState, 'step'>>) {
    super.configure(patch);
    if (this.state.open && this.state.active >= this.times.length) this.update({ active: this.times.length - 1 });
  }

  /** Suggested times within the limits. */
  get times(): string[] {
    const step = Math.max(1, Math.round(this.state.step) || 30);
    return Array.from({ length: Math.ceil(1440 / step) }, (_, i) => toTime(i * step)).filter((t) => this.allowed(t));
  }
  label(value: string): string { return this.format(value); }

  /** While the list is open, the active suggestion follows what is typed. */
  input(text: string) {
    super.input(text);
    if (this.state.open && this.state.value) this.update({ active: this.near(this.state.value) });
  }

  /** Moves the active suggestion, stops at both ends. */
  move(steps: number) {
    if (this.state.open) this.update({ active: Math.max(0, Math.min(this.times.length - 1, this.state.active + steps)) });
  }

  pick(index = this.state.active) {
    const value = this.times[index];
    if (value) this.choose(value);
  }

  /** Chooses any time, not only a suggested one: from the time picker. */
  confirm(value: string) { if (isTime(value)) this.choose(value); }
  /** Where the list starts: at the value, otherwise at the current time. */
  get start(): string {
    const now = this.now();
    return this.state.value || toTime(now.getHours() * 60 + now.getMinutes());
  }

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

  /** Without a value: the next suggestion from now on. */
  protected opening() { return { active: this.near(this.start) }; }

  open() { if (this.times.length) super.open(); }

  private near(value: string): number {
    const { times } = this, at = times.findIndex((t) => t >= value);
    return at < 0 ? times.length - 1 : at;
  }
}
