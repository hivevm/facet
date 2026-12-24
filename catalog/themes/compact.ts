/** Themes of the compact design: one accent color and a tint for the grays. No DOM. */
import { Hct, TonalPalette, argbFromHex, hexFromArgb } from '@material/material-color-utilities';
import { isHex, isReservedBy, rootCss, type ThemeSystem } from './common';

/** Tint of surfaces, text and outlines: hue and chroma. Accent: takes the hue of the accent color. */
export const NEUTRALS = {
  warm: ['Warm', 120, 3.5],
  pure: ['Pure gray', 0, 0],
  cool: ['Cool', 260, 5],
  accent: ['Accent tint', undefined, 6],
} as const;
export type Neutral = keyof typeof NEUTRALS;

export interface CompactTheme { name: string; accent: string; neutral: Neutral }

/** Lightness of every role in light and dark, taken from theme/compact.css. It is the same in all themes, so contrasts are kept. */
const TONES: Record<string, [palette: 'neutral' | 'accent', light: number, dark: number]> = {
  surface: ['neutral', 100, 11.7],
  'on-surface': ['neutral', 11.7, 94.4],
  'on-surface-muted': ['neutral', 48, 67.3],
  outline: ['neutral', 90.9, 28.8],
  'outline-strong': ['neutral', 57, 51.9],
  fill: ['neutral', 90.9, 20.8],
  raised: ['neutral', 100, 36.5],
  accent: ['accent', 52.6, 56.8],
  'accent-strong': ['accent', 44.7, 44.7],
  track: ['neutral', 57, 51.9],
};
/** Not affected by a theme. */
const FIXED: Record<string, [light: string, dark: string]> = { 'on-accent': ['#ffffff', '#ffffff'], error: ['#c5221f', '#f28b82'] };

/** All color roles, in the order of theme/compact.css. */
export const COMPACT_ROLES = ['surface', 'on-surface', 'on-surface-muted', 'outline', 'outline-strong', 'fill', 'raised',
  'accent', 'accent-strong', 'on-accent', 'error', 'track'];

const preset = (name: string, accent: string, neutral: Neutral): CompactTheme => ({ name, accent, neutral });
export const COMPACT_PRESETS: CompactTheme[] = [
  preset('Slate', '#4a6fa5', 'cool'), preset('Forest', '#2e7d4f', 'warm'), preset('Violet', '#7a5af5', 'accent'), preset('Clay', '#c15f3c', 'warm'),
];

/** Role name to [light, dark]. */
export function compactColors({ accent, neutral }: CompactTheme): Record<string, [light: string, dark: string]> {
  const { hue, chroma } = Hct.fromInt(argbFromHex(accent));
  const [, tint, strength] = NEUTRALS[neutral];
  const palettes = {
    accent: TonalPalette.fromHueAndChroma(hue, chroma),
    // A gray accent color has no hue that could tint anything.
    neutral: TonalPalette.fromHueAndChroma(tint ?? hue, Math.min(strength, tint === undefined ? chroma : strength)),
  };
  // Not palette.tone(): it is meant for whole numbers.
  const color = (name: 'neutral' | 'accent', tone: number) =>
    (tone === 100 ? '#ffffff' : hexFromArgb(Hct.from(palettes[name].hue, palettes[name].chroma, tone).toInt()));
  return Object.fromEntries(COMPACT_ROLES.map((role) => {
    if (FIXED[role]) return [role, FIXED[role]];
    const [name, light, dark] = TONES[role]!;
    return [role, [color(name, light), color(name, dark)]];
  }));
}

export const compactThemes: ThemeSystem<CompactTheme> = {
  file: 'compact.css',
  presets: COMPACT_PRESETS,
  toCss: (theme) => rootCss(`Compact theme: accent ${theme.accent}, neutrals ${theme.neutral}`, '--h5-compact-', compactColors(theme)),
  parse(data) {
    if (typeof data !== 'object' || data === null) return undefined;
    const { name, accent, neutral } = data as Record<string, unknown>;
    if (typeof name !== 'string' || !name.trim() || isReservedBy(COMPACT_PRESETS, name.trim()) || !isHex(accent)) return undefined;
    if (typeof neutral !== 'string' || !Object.hasOwn(NEUTRALS, neutral)) return undefined;
    return { name: name.trim(), accent, neutral: neutral as Neutral };
  },
};
