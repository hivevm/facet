/** Color themes: computes all Material 3 color roles from one source color. No DOM. */
import { DynamicScheme, Hct, TonalPalette, Variant, argbFromHex, hexFromArgb } from '@material/material-color-utilities';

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

/** Fixed values from theme/material.css, not computed. */
export const BASELINE = 'Baseline';

const preset = (name: string, source: string): ThemeConfig =>
  ({ name, source, style: 'tonal-spot', contrast: 0, overrides: {} });
export const PRESETS: ThemeConfig[] = [
  preset('Teal', '#006a6a'), preset('Green', '#386a20'), preset('Blue', '#0b57d0'), preset('Orange', '#8b5000'),
];

export const isReserved = (name: string) =>
  [BASELINE, ...PRESETS.map((p) => p.name)].some((n) => n.toLowerCase() === name.toLowerCase());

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

/** Role name to [light, dark]. */
export function colors(config: ThemeConfig): Record<string, [light: string, dark: string]> {
  const light = scheme(config, false) as unknown as Record<string, number>;
  const dark = scheme(config, true) as unknown as Record<string, number>;
  return Object.fromEntries(ROLES.map((role) => {
    const key = role.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
    return [role, [hexFromArgb(light[key]!), hexFromArgb(dark[key]!)]];
  }));
}

export const PALETTES = ['primary', 'secondary', 'tertiary', 'neutral', 'neutral-variant'] as const;
export type Palette = (typeof PALETTES)[number];
export const TONES = [100, 99, 98, 95, 90, 80, 70, 60, 50, 40, 35, 30, 25, 20, 15, 10, 5, 0];

/** Tone 40 of the baseline palettes. The tones between Google's fixed values are computed from it. */
const BASELINE_KEYS: Record<Palette, string> = {
  primary: '#6750a4', secondary: '#625b71', tertiary: '#7d5260', neutral: '#605d64', 'neutral-variant': '#605d66',
};

/** Colors of every palette in the order of TONES. Without a config: the baseline. */
export function palettes(config?: ThemeConfig): Record<Palette, string[]> {
  const s = config && scheme(config, false);
  const source: Record<Palette, TonalPalette> = s ? {
    primary: s.primaryPalette, secondary: s.secondaryPalette, tertiary: s.tertiaryPalette,
    neutral: s.neutralPalette, 'neutral-variant': s.neutralVariantPalette,
  } : Object.fromEntries(PALETTES.map((p) => [p, TonalPalette.fromInt(argbFromHex(BASELINE_KEYS[p]))])) as Record<Palette, TonalPalette>;
  return Object.fromEntries(PALETTES.map((p) => [p, TONES.map((tone) => hexFromArgb(source[p].tone(tone)))])) as Record<Palette, string[]>;
}

/** A complete theme file in the format of theme/material.css. */
export function toCss(config: ThemeConfig): string {
  const { source, style, contrast } = config;
  const own = Object.entries(config.overrides).map(([k, v]) => `, ${k} ${v}`).join('');
  const lines = Object.entries(colors(config)).map(([role, [light, dark]]) =>
    `  --md-sys-color-${role}: ${light === dark ? light : `light-dark(${light}, ${dark})`};`);
  return `/* Material 3 scheme: source ${source}, style ${style}, contrast ${contrast}${own} */
:root {
  color-scheme: light dark;
${lines.join('\n')}
}
`;
}

const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

/** Checks data of unknown origin, such as browser storage. */
export function parseTheme(data: unknown): ThemeConfig | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const { name, source, style, contrast, overrides } = data as Record<string, unknown>;
  if (typeof name !== 'string' || !name.trim() || isReserved(name.trim()) || !isHex(source)) return undefined;
  if (typeof style !== 'string' || !Object.hasOwn(STYLES, style)) return undefined;
  if (!CONTRASTS.some(([, level]) => level === contrast)) return undefined;
  const own = (typeof overrides === 'object' && overrides !== null ? overrides : {}) as Record<string, unknown>;
  return {
    name: name.trim(), source, style: style as Style, contrast: contrast as number,
    overrides: Object.fromEntries(OVERRIDES.filter((k) => isHex(own[k])).map((k) => [k, own[k] as string])),
  };
}
