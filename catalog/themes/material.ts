/** Themes of the Material design: computes all Material 3 color roles from one source color. No DOM. */
import { DynamicScheme, Hct, MaterialDynamicColors, TonalPalette, type DynamicColor, Variant, argbFromHex, hexFromArgb } from '@material/material-color-utilities';
import { isHex, isReservedBy, reference, rootCss, type ThemeSystem } from './common';

export const STYLES = {
  'tonal-spot': ['Tonal spot', Variant.TONAL_SPOT],
  neutral: ['Neutral', Variant.NEUTRAL],
  vibrant: ['Vibrant', Variant.VIBRANT],
  expressive: ['Expressive', Variant.EXPRESSIVE],
  fidelity: ['Fidelity', Variant.FIDELITY],
  content: ['Content', Variant.CONTENT],
  monochrome: ['Monochrome', Variant.MONOCHROME],
  rainbow: ['Rainbow', Variant.RAINBOW],
  'fruit-salad': ['Fruit salad', Variant.FRUIT_SALAD],
} as const;
export type Style = keyof typeof STYLES;

/** Contrast levels as defined by the color library, from -1 to 1. */
export const CONTRASTS = [['Standard', 0], ['Medium', 0.5], ['High', 1]] as const;

export const OVERRIDES = ['secondary', 'tertiary', 'error', 'neutral'] as const;
export type Override = (typeof OVERRIDES)[number];

export interface ThemeConfig {
  name: string;
  source: string;
  style: Style;
  contrast: number;
  /** Own colors that replace the palettes derived from the source color. */
  overrides: Partial<Record<Override, string>>;
}

const accent = (n: string) => [n, `on-${n}`, `${n}-container`, `on-${n}-container`];
const fixed = (n: string) => [`${n}-fixed`, `${n}-fixed-dim`, `on-${n}-fixed`, `on-${n}-fixed-variant`];

/** All color roles, in the order of theme/material.css. */
export const ROLES: string[] = [
  ...['primary', 'secondary', 'tertiary', 'error'].flatMap(accent),
  'surface', 'surface-dim', 'surface-bright',
  'surface-container-lowest', 'surface-container-low', 'surface-container',
  'surface-container-high', 'surface-container-highest', 'surface-variant',
  'on-surface', 'on-surface-variant', 'outline', 'outline-variant',
  'inverse-surface', 'inverse-on-surface', 'inverse-primary',
  ...['primary', 'secondary', 'tertiary'].flatMap(fixed),
  'shadow', 'scrim',
];

const preset = (name: string, source: string): ThemeConfig =>
  ({ name, source, style: 'tonal-spot', contrast: 0, overrides: {} });
export const PRESETS: ThemeConfig[] = [
  preset('Teal', '#006a6a'), preset('Green', '#386a20'), preset('Blue', '#0b57d0'), preset('Orange', '#8b5000'),
];

/** Surfaces stay calm even if a strong neutral color is chosen. */
const MAX_NEUTRAL_CHROMA = 12;

function scheme(config: ThemeConfig, isDark: boolean): DynamicScheme {
  const palette = (key: Override, maxChroma = Infinity) => {
    const hex = config.overrides[key];
    if (!hex) return undefined;
    const { hue, chroma } = Hct.fromInt(argbFromHex(hex));
    return TonalPalette.fromHueAndChroma(hue, Math.min(chroma, maxChroma));
  };
  return new DynamicScheme({
    sourceColorHct: Hct.fromInt(argbFromHex(config.source)),
    variant: STYLES[config.style][1],
    contrastLevel: config.contrast,
    isDark,
    secondaryPalette: palette('secondary'),
    tertiaryPalette: palette('tertiary'),
    errorPalette: palette('error'),
    neutralPalette: palette('neutral', MAX_NEUTRAL_CHROMA),
    neutralVariantPalette: palette('neutral', MAX_NEUTRAL_CHROMA),
  });
}

const camel = (role: string) => role.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

/** Role name to [light, dark]. */
export function colors(config: ThemeConfig): Record<string, [light: string, dark: string]> {
  const light = scheme(config, false) as unknown as Record<string, number>;
  const dark = scheme(config, true) as unknown as Record<string, number>;
  return Object.fromEntries(ROLES.map((role) => {
    const key = camel(role);
    return [role, [hexFromArgb(light[key]!), hexFromArgb(dark[key]!)]];
  }));
}

export const PALETTES = ['primary', 'secondary', 'tertiary', 'error', 'neutral', 'neutral-variant'] as const;
export type Palette = (typeof PALETTES)[number];

const own = (s: DynamicScheme): Record<Palette, TonalPalette> => ({
  primary: s.primaryPalette, secondary: s.secondaryPalette, tertiary: s.tertiaryPalette, error: s.errorPalette,
  neutral: s.neutralPalette, 'neutral-variant': s.neutralVariantPalette,
});

const dynamic = new MaterialDynamicColors() as unknown as Record<string, () => DynamicColor>;
/** Role name to the palette and tone of its color in [light, dark]. */
export function references(config: ThemeConfig): Record<string, [light: string, dark: string]> {
  const schemes = [scheme(config, false), scheme(config, true)] as const;
  return Object.fromEntries(ROLES.map((role) => {
    const color = dynamic[camel(role)]!();
    const [light, dark] = schemes.map((s) => {
      const used = color.palette(s), name = PALETTES.find((p) => own(s)[p] === used)!;
      return reference(name, color.getTone(s));
    });
    return [role, [light!, dark!]];
  }));
}

/** Tone 40 of the baseline palettes. The tones between Google's fixed values are computed from it. */
const BASELINE_KEYS: Record<Palette, string> = {
  primary: '#6750a4', secondary: '#625b71', tertiary: '#7d5260', error: '#b3261e', neutral: '#605d64', 'neutral-variant': '#605d66',
};

/** Without a config: the baseline. */
export function palettes(config?: ThemeConfig): Record<Palette, (tone: number) => string> {
  const s = config && own(scheme(config, false));
  return Object.fromEntries(PALETTES.map((name) => {
    const palette = s ? s[name] : TonalPalette.fromInt(argbFromHex(BASELINE_KEYS[name]));
    return [name, (tone: number) => hexFromArgb(palette.tone(tone))];
  })) as Record<Palette, (tone: number) => string>;
}

/** A complete theme file in the format of theme/material.css. */
export function toCss(config: ThemeConfig): string {
  const { source, style, contrast } = config;
  const extra = Object.entries(config.overrides).map(([k, v]) => `, ${k} ${v}`).join('');
  return rootCss(`Material 3 scheme: source ${source}, style ${style}, contrast ${contrast}${extra}`, '--md-sys-color-', colors(config), references(config));
}

/** Checks data of unknown origin, such as browser storage. */
export function parseTheme(data: unknown): ThemeConfig | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const { name, source, style, contrast, overrides } = data as Record<string, unknown>;
  if (typeof name !== 'string' || !name.trim() || isReservedBy(PRESETS, name.trim()) || !isHex(source)) return undefined;
  if (typeof style !== 'string' || !Object.hasOwn(STYLES, style)) return undefined;
  if (!CONTRASTS.some(([, level]) => level === contrast)) return undefined;
  const own = (typeof overrides === 'object' && overrides !== null ? overrides : {}) as Record<string, unknown>;
  return {
    name: name.trim(), source, style: style as Style, contrast: contrast as number,
    overrides: Object.fromEntries(OVERRIDES.filter((k) => isHex(own[k])).map((k) => [k, own[k] as string])),
  };
}

export const materialThemes: ThemeSystem<ThemeConfig> = { file: 'material.css', presets: PRESETS, parse: parseTheme, toCss, palettes };
