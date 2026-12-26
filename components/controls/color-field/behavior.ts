/** State, actions and reactions. Without Lit, without DOM. A field whose value is a color, see shared/field.ts. */
import { FieldBehavior, type FieldConfig, type FieldState, type Reaction } from '../../shared/field';

export type { Reaction };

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

export interface ColorFieldState extends FieldState {
  /** Color as #rrggbb. Empty: none, or the text is not a color. */
  value: string;
  /** What the sliders show. Stays when there is no color, so that they open where they were, at first at black. */
  hsv: Hsv;
  open: boolean;
}
export type ColorFieldConfig = FieldConfig;
export const BLACK = '#000000';

export class ColorFieldBehavior extends FieldBehavior<ColorFieldState> {
  constructor(notify?: (reaction?: Reaction) => void) {
    super({
      value: '', text: '', hsv: { h: 0, s: 0, v: 0 }, open: false, locale: 'en', required: false, disabled: false, touched: false, customError: '', error: null,
    }, notify);
  }

  configure(patch: Partial<ColorFieldConfig>) {
    super.configure(patch);
    if (this.state.disabled) this.close();
  }

  /** Moves one or more of the sliders. */
  pick(patch: Partial<Hsv>) {
    if (this.state.disabled) return;
    const hsv = { ...this.state.hsv, ...patch }, value = toHex(hsv);
    this.state.hsv = hsv;
    this.change(value, value);
  }

  toggle() {
    if (!this.state.disabled) this.update({ open: !this.state.open });
  }
  close() { if (this.state.open) this.update({ open: false }); }

  reset(value: string) {
    this.close();
    super.reset(value);
  }

  /** Example of the format, for the problem format. */
  readonly hint = '#6750a4';

  protected parse(text: string) { return parseHex(text); }
  protected format(value: string) { return value; }
  protected normalize(value: string) { return parseHex(value) ?? ''; }

  /** The sliders follow a new color. Not the other way round: grey and black keep hue and saturation. */
  protected update(patch: Partial<ColorFieldState>) {
    const { value } = { ...this.state, ...patch };
    if (value && toHex(patch.hsv ?? this.state.hsv) !== value) patch = { ...patch, hsv: toHsv(value, patch.hsv ?? this.state.hsv) };
    super.update(patch);
  }
}
