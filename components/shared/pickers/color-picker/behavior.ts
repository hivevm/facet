/** State, actions and reactions. Without Lit, without DOM. A color chosen by hue, saturation and brightness. */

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

export interface ColorPickerState {
  /** Color as #rrggbb. Empty: none. */
  value: string;
  /** What the sliders show. Stays when there is no color, so that they are where they were, at first at black. */
  hsv: Hsv;
  disabled: boolean;
}
export type ColorPickerConfig = Pick<ColorPickerState, 'value' | 'disabled'>;
export type Reaction = 'input' | 'change';

export class ColorPickerBehavior {
  state: ColorPickerState = { value: '', hsv: { h: 0, s: 0, v: 0 }, disabled: false };
  /** The color when a slider was released the last time. A different one is reported with change. */
  private committed = '';

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  /** A color from the application. The sliders follow it, not the other way round: grey and black keep hue and saturation. */
  configure({ value, disabled }: Partial<ColorPickerConfig>) {
    if (disabled !== undefined) this.state.disabled = disabled;
    if (value !== undefined) {
      this.state.value = this.committed = parseHex(value) ?? '';
      this.follow();
    }
    this.notify();
  }

  /** Moves one or more of the sliders. */
  pick(patch: Partial<Hsv>) {
    if (this.state.disabled) return;
    const hsv = { ...this.state.hsv, ...patch }, value = toHex(hsv), changed = value !== this.state.value;
    Object.assign(this.state, { hsv, value });
    this.notify(changed ? 'input' : undefined);
  }

  /** A slider was released. */
  commit() {
    if (this.state.disabled || this.state.value === this.committed) return;
    this.committed = this.state.value;
    this.notify('change');
  }

  private follow() {
    const { value, hsv } = this.state;
    if (value && toHex(hsv) !== value) this.state.hsv = toHsv(value, hsv);
  }
}
