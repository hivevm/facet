/**
 * Tonal palettes from one color: the same hue in every tone, from 0 (black) to 100 (white). Without
 * Lit, without DOM. A tone is the lightness L* of CIELAB, as in the tones of Material. Contrast
 * depends on it alone, so colors of the same tones have the same contrasts, whatever their hue.
 * Where a tone cannot show the whole chroma in sRGB, the chroma is reduced, never the tone.
 */

type Rgb = [r: number, g: number, b: number];
export interface Lch { l: number; c: number; h: number }

const EPSILON = 216 / 24389;
const KAPPA = 24389 / 27;
/** White point D65. */
const WHITE = [0.95047, 1, 1.08883] as const;

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const f = (t: number) => (t > EPSILON ? Math.cbrt(t) : (KAPPA * t + 16) / 116);
const fInverse = (t: number) => (t ** 3 > EPSILON ? t ** 3 : (116 * t - 16) / KAPPA);

export const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

function fromHex(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => linear(c / 255)) as Rgb;
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(gamma(Math.min(1, Math.max(0, c))) * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** Lightness, chroma and hue (degrees) of a color #rrggbb. */
export function lch(hex: string): Lch {
  const [r, g, b] = fromHex(hex);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / WHITE[0]);
  const y = f(0.2126729 * r + 0.7151522 * g + 0.0721750 * b);
  const z = f((0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / WHITE[2]);
  const a = 500 * (x - y), bb = 200 * (y - z);
  return { l: 116 * y - 16, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}

/** The tone of a color, from 0 (black) to 100 (white). */
export const tone = (hex: string) => lch(hex).l;

/** Linear sRGB of a color in LCh. Outside of sRGB, channels are below 0 or above 1. */
function rgbOf({ l, c, h }: Lch): Rgb {
  const angle = (h * Math.PI) / 180, fy = (l + 16) / 116;
  const fx = fy + (c * Math.cos(angle)) / 500, fz = fy - (c * Math.sin(angle)) / 200;
  const x = fInverse(fx) * WHITE[0], y = (l > KAPPA * EPSILON ? fy ** 3 : l / KAPPA), z = fInverse(fz) * WHITE[2];
  return [
    3.2404542 * x - 1.5371385 * y - 0.4985314 * z,
    -0.9692660 * x + 1.8760108 * y + 0.0415560 * z,
    0.0556434 * x - 0.2040259 * y + 1.0572252 * z,
  ];
}

const inGamut = (rgb: Rgb) => rgb.every((c) => c >= -1e-6 && c <= 1 + 1e-6);

/** The color of a tone with this hue and at most this chroma. */
export function colorOf(l: number, c: number, h: number): string {
  if (l <= 0) return '#000000';
  if (l >= 100) return '#ffffff';
  if (inGamut(rgbOf({ l, c, h }))) return toHex(rgbOf({ l, c, h }));
  // The colors of a tone and hue in sRGB reach from gray to a largest chroma.
  let low = 0, high = c;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (inGamut(rgbOf({ l, c: mid, h }))) low = mid; else high = mid;
  }
  return toHex(rgbOf({ l, c: low, h }));
}

/**
 * Tonal palette of a color: the color of every tone. maxChroma: keeps grays calm, even if a strong
 * color is chosen.
 */
export function tonalPalette(hex: string, maxChroma = Infinity): (tone: number) => string {
  const { c, h } = lch(hex), chroma = Math.min(c, maxChroma);
  const cache = new Map<number, string>();
  return (t) => {
    let color = cache.get(t);
    if (!color) cache.set(t, color = colorOf(t, chroma, h));
    return color;
  };
}

/**
 * Below this chroma, a color counts as gray: its hue is chance, so palettes derived from it stay
 * gray as well.
 */
const GRAY = 5;
/** Tone of a derived color. Most hues show a medium chroma there. */
const DERIVED_TONE = 50;

/**
 * How a palette follows a source color: hue turned by degrees, and a chroma of its own. Without
 * chroma: that of the source.
 */
export interface Derivation { hue?: number; chroma?: number }

/**
 * Color that stands for a palette derived from a source color. Without turn and chroma: the source
 * itself.
 */
export function derive(source: string, { hue = 0, chroma }: Derivation): string {
  if (!hue && chroma === undefined) return source.toLowerCase();
  const { c, h } = lch(source);
  return colorOf(DERIVED_TONE, c < GRAY ? Math.min(c, chroma ?? c) : chroma ?? c, (h + hue + 360) % 360);
}
