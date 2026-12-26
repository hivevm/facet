/** State, actions and reactions. Without Lit, without DOM. */
import { custom, type Problem } from '../../shared/problem';

/** Hue 0 to 360, saturation and brightness 0 to 100. */
export interface Hsv { h: number; s: number; v: number }

export function toHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    const value = (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

/** Hue and saturation that a color does not have (grey, black) are taken from the fallback. */
export function toHsv(hex: string, fallback: Hsv): Hsv {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b), range = max - Math.min(r, g, b);
  const h = range === 0 ? fallback.h
    : max === r ? 60 * (((g - b) / range + 6) % 6)
    : max === g ? 60 * ((b - r) / range + 2)
    : 60 * ((r - g) / range + 4);
  return { h, s: max === 0 ? fallback.s : (range / max) * 100, v: max * 100 };
}

/** Color as #rrggbb, or undefined. The # is optional. */
export function parseHex(text: string): string | undefined {
  const digits = /^\s*#?([0-9a-f]{6})\s*$/i.exec(text)?.[1];
  return digits && `#${digits.toLowerCase()}`;
}

export interface ColorFieldState {
  /** Last valid color. */
  value: string;
  /** What is in the input, possibly not a color yet. */
  text: string;
  hsv: Hsv;
  open: boolean;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';
export const BLACK = '#000000';

export class ColorFieldBehavior {
  state: ColorFieldState = {
    value: BLACK, text: BLACK, hsv: { h: 0, s: 0, v: 0 }, open: false, disabled: false, touched: false, customError: '', error: null,
  };
  private committed = BLACK;

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure({ value, ...patch }: Partial<Pick<ColorFieldState, 'value' | 'disabled' | 'customError'>>) {
    if (value !== undefined && value !== this.state.value) this.set(value);
    this.update(patch);
    if (this.state.disabled) this.close();
  }

  /** Typing. The value follows as soon as the text is a color. */
  input(text: string) {
    if (this.state.disabled) return;
    const value = parseHex(text) ?? this.state.value;
    const changed = value !== this.state.value;
    this.update({ text, value, hsv: changed ? toHsv(value, this.state.hsv) : this.state.hsv });
    if (changed) this.notify('input');
  }

  /** Moves one or more of the sliders. */
  pick(patch: Partial<Hsv>) {
    if (this.state.disabled) return;
    const hsv = { ...this.state.hsv, ...patch };
    const value = toHex(hsv), changed = value !== this.state.value;
    this.update({ hsv, value, text: value });
    if (changed) this.notify('input');
  }

  /** Completes the input. */
  commit() {
    if (this.state.disabled) return;
    const { value, text } = this.state;
    const changed = value !== this.committed;
    this.committed = value;
    this.update({ touched: true, text: parseHex(text) ?? text });
    if (changed) this.notify('change');
  }

  toggle() {
    if (!this.state.disabled) this.update({ open: !this.state.open });
  }
  close() { if (this.state.open) this.update({ open: false }); }

  reset(value: string) {
    this.close();
    this.set(value);
    this.update({ touched: false });
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    return custom(this.state.customError) ?? (parseHex(this.state.text) ? null : { code: 'format' });
  }

  /** Example of the format, for the problem format. */
  readonly hint = '#6750a4';

  private set(value: string) {
    const hex = parseHex(value);
    this.committed = hex ?? value;
    this.update({ value: hex ?? value, text: hex ?? value, hsv: hex ? toHsv(hex, this.state.hsv) : this.state.hsv });
  }

  private update(patch: Partial<ColorFieldState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
