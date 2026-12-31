/**
 * Themes of the compact design: tonal palettes from one accent color and a tint for the grays. No
 * DOM.
 */
import { Hct, TonalPalette, argbFromHex, hexFromArgb } from '@material/material-color-utilities';
import { BASELINE, STATUS, isHex, isReservedBy, reference, rootCss, type ThemeSystem } from './common';

/**
 * Tint of surfaces, text and outlines: hue and chroma. Accent: takes the hue of the accent color.
 */
export const NEUTRALS = {
  warm: ['Warm', 120, 3.5],
  pure: ['Pure gray', 0, 0],
  // Between pure gray and warm: grays that are nearly without tint.
  soft: ['Soft warm', 120, 1.5],
  cool: ['Cool', 260, 5],
  accent: ['Accent tint', undefined, 6],
} as const;
export type Neutral = keyof typeof NEUTRALS;

export interface CompactTheme { name: string; accent: string; neutral: Neutral }

export const COMPACT_PALETTES = ['accent', 'neutral', 'error', 'success', 'warning'] as const;
type Palette = (typeof COMPACT_PALETTES)[number];

/**
 * Palette and tone of every role in light and dark, in the order of designs/compact/theme.css.
 * Steps of ten, except the three surfaces and the lines and controls that stand out from them
 * (DSGN-compact-suits-workspaces). The same in all themes, so contrasts are kept: white text needs
 * tone 40 or less, at 50 it has a contrast of 4.48 only.
 */
const SOURCES: Record<string, [palette: Palette, light: number, dark: number]> = {
  /** Below the page: a side bar, a code block, a well. */
  sunken: ['neutral', 95, 11],
  /** The page. */
  surface: ['neutral', 97, 15],
  /** On the page: a panel, a card, a dialog, a menu. In dark, the surfaces rise in this order. */
  container: ['neutral', 99, 20],
  'on-surface': ['neutral', 10, 90],
  'on-surface-muted': ['neutral', 40, 70],
  outline: ['neutral', 90, 30],
  'outline-strong': ['neutral', 55, 55],
  fill: ['neutral', 90, 25],
  raised: ['neutral', 100, 40],
  accent: ['accent', 50, 60],
  'accent-strong': ['accent', 40, 40],
  'on-accent': ['accent', 100, 100],
  error: ['error', 40, 70],
  /**
   * An action that destroys: the container of a filled button, as accent-strong
   * (DSGN-tones-by-meaning).
   */
  'error-strong': ['error', 40, 40],
  'on-error': ['error', 100, 100],
  success: ['success', 40, 70],
  warning: ['warning', 40, 70],
  track: ['neutral', 55, 55],
};
export const COMPACT_ROLES = Object.keys(SOURCES);

/** The settings of designs/compact/theme.css. */
export const COMPACT_BASELINE: CompactTheme = { name: BASELINE, accent: '#c15f3c', neutral: 'warm' };

const preset = (name: string, accent: string, neutral: Neutral): CompactTheme => ({ name, accent, neutral });
export const COMPACT_PRESETS: CompactTheme[] = [
  preset('Blue', '#2f7de1', 'warm'), preset('Slate', '#4a6fa5', 'cool'), preset('Forest', '#2e7d4f', 'warm'), preset('Violet', '#7a5af5', 'accent'),
  preset('Cobalt', '#2f7de1', 'soft'),
];

/** Without a theme: the baseline. */
export function compactPalettes({ accent, neutral }: CompactTheme = COMPACT_BASELINE): Record<Palette, (tone: number) => string> {
  const { hue, chroma } = Hct.fromInt(argbFromHex(accent));
  const [, tint, strength] = NEUTRALS[neutral];
  const palette = (hue: number, chroma: number) => {
    const tones = TonalPalette.fromHueAndChroma(hue, chroma);
    return (tone: number) => hexFromArgb(tones.tone(tone));
  };
  return {
    accent: palette(hue, chroma),
    // A gray accent color has no hue that could tint anything.
    neutral: palette(tint ?? hue, Math.min(strength, tint === undefined ? chroma : strength)),
    // The same red in all themes.
    error: palette(25, 84),
    // As in Material: a green and an amber of their own.
    success: palette(...STATUS.success),
    warning: palette(...STATUS.warning),
  };
}

const perRole = (value: (palette: Palette, tone: number) => string) => Object.fromEntries(Object.entries(SOURCES).map(
  ([role, [palette, light, dark]]) => [role, [value(palette, light), value(palette, dark)] as [light: string, dark: string]]));

/** Role name to [light, dark]. */
export function compactColors(theme: CompactTheme) {
  const palettes = compactPalettes(theme);
  return perRole((palette, tone) => palettes[palette](tone));
}

export const compactThemes: ThemeSystem<CompactTheme> = {
  file: 'compact.css',
  presets: COMPACT_PRESETS,
  toCss: (theme) => rootCss(`Compact theme: accent ${theme.accent}, neutrals ${theme.neutral}`, '--h5-compact-', compactColors(theme), perRole(reference)),
  palettes: compactPalettes,
  parse(data) {
    if (typeof data !== 'object' || data === null) return undefined;
    const { name, accent, neutral } = data as Record<string, unknown>;
    if (typeof name !== 'string' || !name.trim() || isReservedBy(COMPACT_PRESETS, name.trim()) || !isHex(accent)) return undefined;
    if (typeof neutral !== 'string' || !Object.hasOwn(NEUTRALS, neutral)) return undefined;
    return { name: name.trim(), accent, neutral: neutral as Neutral };
  },
};
