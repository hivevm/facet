/**
 * Themes of the Carbon design: the IBM color palette, steps 10 (light) to 100 (dark), and white as
 * step 0. A theme chooses the accent family and the pair of Carbon themes for light and dark mode.
 * Every role is a fixed step, as in the themes of Carbon. No DOM.
 */
import { BASELINE, isReservedBy, rootCss, type ThemeSystem } from './common';

/** The IBM color palette, steps 10 to 100. */
const STEPS = {
  gray: ['#f4f4f4', '#e0e0e0', '#c6c6c6', '#a8a8a8', '#8d8d8d', '#6f6f6f', '#525252', '#393939', '#262626', '#161616'],
  blue: ['#edf5ff', '#d0e2ff', '#a6c8ff', '#78a9ff', '#4589ff', '#0f62fe', '#0043ce', '#002d9c', '#001d6c', '#001141'],
  purple: ['#f6f2ff', '#e8daff', '#d4bbff', '#be95ff', '#a56eff', '#8a3ffc', '#6929c4', '#491d8b', '#31135e', '#1c0f30'],
  cyan: ['#e5f6ff', '#bae6ff', '#82cfff', '#33b1ff', '#1192e8', '#0072c3', '#00539a', '#003a6d', '#012749', '#061727'],
  teal: ['#d9fbfb', '#9ef0f0', '#3ddbd9', '#08bdba', '#009d9a', '#007d79', '#005d5d', '#004144', '#022b30', '#081a1c'],
  magenta: ['#fff0f7', '#ffd6e8', '#ffafd2', '#ff7eb6', '#ee5396', '#d02670', '#9f1853', '#740937', '#510224', '#2a0a18'],
  red: ['#fff1f1', '#ffd7d9', '#ffb3b8', '#ff8389', '#fa4d56', '#da1e28', '#a2191f', '#750e13', '#520408', '#2d0709'],
  green: ['#defbe6', '#a7f0ba', '#6fdc8c', '#42be65', '#24a148', '#198038', '#0e6027', '#044317', '#022d0d', '#071908'],
  yellow: ['#fcf4d6', '#fddc69', '#f1c21b', '#d2a106', '#b28600', '#8e6a00', '#684e00', '#483700', '#302400', '#1c1500'],
} as const;
type Family = keyof typeof STEPS;

/**
 * Families for the accent: interactive elements, focus and selection. Red, green and yellow are
 * taken by errors, success and warnings.
 */
export const ACCENTS = { blue: 'Blue', purple: 'Purple', cyan: 'Cyan', teal: 'Teal', magenta: 'Magenta' } as const;
export type Accent = keyof typeof ACCENTS;

/** Pairs of the Carbon themes: light mode, dark mode. */
export const PAIRINGS = { 'white-g100': 'White and Gray 100', 'g10-g90': 'Gray 10 and Gray 90' } as const;
export type Pairing = keyof typeof PAIRINGS;

export interface CarbonTheme { name: string; accent: Accent; pairing: Pairing }

export const CARBON_PALETTES = ['gray', 'accent', 'red', 'green', 'yellow'] as const;
type Palette = (typeof CARBON_PALETTES)[number];
type Source = [palette: Palette, step: number];

/**
 * Palette and step of every role in the four Carbon themes White, Gray 10, Gray 90 and Gray 100, in
 * the order of designs/carbon/theme.css. The names are those of the Carbon tokens, shortened where
 * there is only one of a kind: layer for layer-01, field for field-01.
 */
const SOURCES: Record<string, [white: Source, g10: Source, g90: Source, g100: Source]> = {
  background: [['gray', 0], ['gray', 10], ['gray', 90], ['gray', 100]],
  layer: [['gray', 10], ['gray', 0], ['gray', 80], ['gray', 90]],
  'layer-accent': [['gray', 20], ['gray', 20], ['gray', 70], ['gray', 80]],
  field: [['gray', 10], ['gray', 0], ['gray', 80], ['gray', 90]],
  'border-subtle': [['gray', 30], ['gray', 30], ['gray', 70], ['gray', 80]],
  'border-strong': [['gray', 50], ['gray', 50], ['gray', 50], ['gray', 60]],
  'text-primary': [['gray', 100], ['gray', 100], ['gray', 10], ['gray', 10]],
  'text-secondary': [['gray', 70], ['gray', 70], ['gray', 30], ['gray', 30]],
  'text-helper': [['gray', 60], ['gray', 60], ['gray', 40], ['gray', 40]],
  'text-placeholder': [['gray', 40], ['gray', 40], ['gray', 60], ['gray', 60]],
  'text-disabled': [['gray', 30], ['gray', 30], ['gray', 60], ['gray', 70]],
  'text-on-color': [['gray', 0], ['gray', 0], ['gray', 0], ['gray', 0]],
  'text-error': [['red', 60], ['red', 60], ['red', 40], ['red', 40]],
  'text-inverse': [['gray', 0], ['gray', 0], ['gray', 100], ['gray', 100]],
  'background-inverse': [['gray', 80], ['gray', 80], ['gray', 10], ['gray', 10]],
  interactive: [['accent', 60], ['accent', 60], ['accent', 40], ['accent', 50]],
  focus: [['accent', 60], ['accent', 60], ['accent', 0], ['accent', 0]],
  'focus-inset': [['gray', 0], ['gray', 0], ['gray', 100], ['gray', 100]],
  link: [['accent', 60], ['accent', 60], ['accent', 40], ['accent', 40]],
  'button-primary': [['accent', 60], ['accent', 60], ['accent', 60], ['accent', 60]],
  'button-secondary': [['gray', 80], ['gray', 80], ['gray', 60], ['gray', 60]],
  'button-tertiary': [['accent', 60], ['accent', 60], ['accent', 0], ['accent', 0]],
  // An action that destroys, as button-danger-primary of Carbon: red 60 in every theme
  // (DSGN-tones-by-meaning).
  'button-danger-primary': [['red', 60], ['red', 60], ['red', 60], ['red', 60]],
  'support-error': [['red', 60], ['red', 60], ['red', 40], ['red', 50]],
  'support-success': [['green', 50], ['green', 50], ['green', 40], ['green', 40]],
  // Carbon takes yellow 30 in all themes, on white it has a contrast of 1.68 only: light themes
  // take yellow 50 (DSGN-tones-by-meaning).
  'support-warning': [['yellow', 50], ['yellow', 50], ['yellow', 30], ['yellow', 30]],
  'toggle-off': [['gray', 50], ['gray', 50], ['gray', 60], ['gray', 60]],
  highlight: [['accent', 20], ['accent', 20], ['accent', 80], ['accent', 80]],
};
export const CARBON_ROLES = Object.keys(SOURCES);

/** The settings of designs/carbon/theme.css. */
export const CARBON_BASELINE: CarbonTheme = { name: BASELINE, accent: 'blue', pairing: 'white-g100' };

const preset = (name: string, accent: Accent, pairing: Pairing): CarbonTheme => ({ name, accent, pairing });
export const CARBON_PRESETS: CarbonTheme[] = [
  preset('Gray', 'blue', 'g10-g90'), preset('Purple', 'purple', 'white-g100'), preset('Teal', 'teal', 'g10-g90'), preset('Magenta', 'magenta', 'white-g100'),
];

/** A step of a family: 0 is white. */
const step = (family: Family, n: number) => (n === 0 ? '#ffffff' : STEPS[family][n / 10 - 1]!);

/** Without a theme: the baseline. */
export function carbonPalettes({ accent }: CarbonTheme = CARBON_BASELINE): Record<Palette, (step: number) => string> {
  return { gray: (n) => step('gray', n), accent: (n) => step(accent, n), red: (n) => step('red', n), green: (n) => step('green', n),
    yellow: (n) => step('yellow', n) };
}

/** The sources of light and dark mode in a pairing. */
const modes = (pairing: Pairing, sources: (typeof SOURCES)[string]) => (pairing === 'white-g100' ? [sources[0], sources[3]] : [sources[1], sources[2]]);

const perRole = (pairing: Pairing, value: (palette: Palette, step: number) => string) => Object.fromEntries(Object.entries(SOURCES).map(
  ([role, sources]) => [role, modes(pairing, sources).map(([palette, n]) => value(palette, n)) as [light: string, dark: string]]));

/** Role name to [light, dark]. */
export function carbonColors(theme: CarbonTheme) {
  const palettes = carbonPalettes(theme);
  return perRole(theme.pairing, (palette, n) => palettes[palette](n));
}

export const carbonThemes: ThemeSystem<CarbonTheme> = {
  file: 'carbon.css',
  presets: CARBON_PRESETS,
  toCss: (theme) => rootCss(`Carbon theme: accent ${theme.accent}, themes ${PAIRINGS[theme.pairing]}`, '--h5-carbon-', carbonColors(theme),
    perRole(theme.pairing, (palette, n) => `${palette} ${n}`)),
  palettes: carbonPalettes,
  steps: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
  scale: 'The steps of the IBM color palette run from 10 (light) to 100 (dark), gray 0 is white.',
  parse(data) {
    if (typeof data !== 'object' || data === null) return undefined;
    const { name, accent, pairing } = data as Record<string, unknown>;
    if (typeof name !== 'string' || !name.trim() || isReservedBy(CARBON_PRESETS, name.trim())) return undefined;
    if (typeof accent !== 'string' || !Object.hasOwn(ACCENTS, accent) || typeof pairing !== 'string' || !Object.hasOwn(PAIRINGS, pairing)) return undefined;
    return { name: name.trim(), accent: accent as Accent, pairing: pairing as Pairing };
  },
};
