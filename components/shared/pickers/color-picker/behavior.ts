/**
 * State, actions and reactions. Without Lit, without DOM. A color chosen in one of four models:
 * HSV, RGB, HSL or CMYK. The color is a draft until OK.
 */

export type Model = 'hsv' | 'rgb' | 'hsl' | 'cmyk';
export const MODELS: Model[] = ['hsv', 'rgb', 'hsl', 'cmyk'];

/** A value of a model: its name in the texts, its largest value and its unit. */
export interface Channel { name: 'hue' | 'saturation' | 'brightness' | 'red' | 'green' | 'blue' | 'lightness' | 'cyan' | 'magenta' | 'yellow' | 'black'; max: number; unit: string }
const hue: Channel = { name: 'hue', max: 360, unit: '°' };
const part = (name: Channel['name']): Channel => ({ name, max: 100, unit: ' %' });
const byte = (name: Channel['name']): Channel => ({ name, max: 255, unit: '' });
export const CHANNELS: Record<Model, Channel[]> = {
  hsv: [hue, part('saturation'), part('brightness')],
  rgb: [byte('red'), byte('green'), byte('blue')],
  hsl: [hue, part('saturation'), part('lightness')],
  cmyk: [part('cyan'), part('magenta'), part('yellow'), part('black')],
};

/** Hue 0 to 360, saturation and brightness 0 to 100. */
export interface Hsv { h: number; s: number; v: number }
type Rgb = [number, number, number];

const hex = (rgb: Rgb) => `#${rgb.map((c) => Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16).padStart(2, '0')).join('')}`;
const rgbOf = (value: string): Rgb => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255) as Rgb;
/** Hue of a color, or the fallback for grey. */
function hueOf([r, g, b]: Rgb, fallback: number): number {
  const max = Math.max(r, g, b), range = max - Math.min(r, g, b);
  if (range === 0) return fallback;
  return max === r ? 60 * (((g - b) / range + 6) % 6) : max === g ? 60 * ((b - r) / range + 2) : 60 * ((r - g) / range + 4);
}

export function toHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return hex([channel(5), channel(3), channel(1)]);
}

/** Hue and saturation that a color does not have (grey, black) are taken from the fallback. */
export function toHsv(value: string, fallback: Hsv): Hsv {
  const rgb = rgbOf(value), max = Math.max(...rgb), range = max - Math.min(...rgb);
  return { h: hueOf(rgb, fallback.h), s: max === 0 ? fallback.s : (range / max) * 100, v: max * 100 };
}

/** The color of the values of a model, as #rrggbb. */
export function fromModel(model: Model, values: number[]): string {
  const [a = 0, b = 0, c = 0, d = 0] = values;
  switch (model) {
    case 'hsv': return toHex({ h: a, s: b, v: c });
    case 'rgb': return hex([a / 255, b / 255, c / 255]);
    case 'hsl': {
      const s = b / 100, l = c / 100, x = s * Math.min(l, 1 - l);
      const f = (n: number) => { const k = (n + a / 30) % 12; return l - x * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
      return hex([f(0), f(8), f(4)]);
    }
    case 'cmyk': {
      const k = 1 - d / 100;
      return hex([(1 - a / 100) * k, (1 - b / 100) * k, (1 - c / 100) * k]);
    }
  }
}

/**
 * The values of a color in a model. What a color does not have (the hue of grey, the inks of black)
 * comes from the fallback.
 */
export function toModel(model: Model, value: string, fallback: number[]): number[] {
  const rgb = rgbOf(value), max = Math.max(...rgb), min = Math.min(...rgb), range = max - min;
  const [fa = 0, fb = 0, fc = 0] = fallback;
  switch (model) {
    case 'hsv': { const { h, s, v } = toHsv(value, { h: fa, s: fb, v: 0 }); return [h, s, v]; }
    case 'rgb': return rgb.map((c) => c * 255);
    case 'hsl': {
      const l = (max + min) / 2;
      return [hueOf(rgb, fa), range === 0 ? fb : (range / (1 - Math.abs(2 * l - 1))) * 100, l * 100];
    }
    case 'cmyk': {
      if (max === 0) return [fa, fb, fc, 100];
      return [...rgb.map((c) => ((max - c) / max) * 100), (1 - max) * 100];
    }
  }
}

/** Color as #rrggbb, or undefined. The # is optional. */
export function parseHex(text: string): string | undefined {
  const digits = /^\s*#?([0-9a-f]{6})\s*$/i.exec(text)?.[1];
  return digits && `#${digits.toLowerCase()}`;
}

export interface ColorPickerState {
  /** The color of the field, as #rrggbb. Empty: none. */
  value: string;
  /** The color of the sliders, until OK. Empty: none chosen yet. */
  draft: string;
  /** In which model the sliders are. */
  model: Model;
  /**
   * What the sliders show, in the model. Stays when there is no color, so that they are where they
   * were, at first at black.
   */
  values: number[];
  disabled: boolean;
}
export type ColorPickerConfig = Pick<ColorPickerState, 'value' | 'disabled'>;
export type Reaction = 'change' | 'cancel';

export class ColorPickerBehavior {
  state: ColorPickerState = { value: '', draft: '', model: 'hsv', values: [0, 0, 0], disabled: false };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  /**
   * A color from the field. The draft starts anew there, the sliders follow it: grey and black keep
   * hue and saturation.
   */
  configure({ value, disabled }: Partial<ColorPickerConfig>) {
    if (disabled !== undefined) this.state.disabled = disabled;
    if (value !== undefined) {
      this.state.value = parseHex(value) ?? '';
      this.start();
    }
    this.notify();
  }

  /** Begins anew at the color of the field, whenever it opens. */
  start(model = this.state.model) {
    Object.assign(this.state, { draft: this.state.value });
    this.show(model);
    this.notify();
  }

  /** Shows the sliders of another model, for the same color. */
  show(model: Model) {
    const { draft, values } = this.state, before = this.state.model;
    // Hue and saturation pass between HSV and HSL, so that grey keeps them in both.
    const fallback = before === model ? values : before !== 'rgb' && before !== 'cmyk' && model !== 'rgb' && model !== 'cmyk' ? values : [];
    const next = draft ? toModel(model, draft, fallback) : before === model ? values : toModel(model, '#000000', fallback);
    Object.assign(this.state, { model, values: next });
    this.notify();
  }

  /** Sets one value of the model, within its limits. */
  pick(index: number, value: number) {
    const { model, values, disabled } = this.state, channel = CHANNELS[model][index];
    if (disabled || !channel || !Number.isFinite(value)) return;
    const next = values.slice();
    next[index] = Math.max(0, Math.min(channel.max, value));
    Object.assign(this.state, { values: next, draft: fromModel(model, next) });
    this.notify();
  }

  /** Whether OK is possible: a color is chosen. */
  get canConfirm() { return !this.state.disabled && !!this.state.draft; }

  /** OK: the draft goes to the field. */
  accept() { if (this.canConfirm) this.notify('change'); }

  /** Cancel: the field keeps its color. */
  cancel() { this.notify('cancel'); }
}
