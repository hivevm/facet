/**
 * What the catalog needs to know about the themes of a design. Everything else differs per design.
 * No DOM.
 */
export interface NamedTheme { name: string }
export interface ThemeSystem<T extends NamedTheme> {
  /** File in theme/ that a theme replaces. */
  file: string;
  presets: T[];
  /** Checks data of unknown origin, such as browser storage. */
  parse(data: unknown): T | undefined;
  /** A complete theme file. */
  toCss(theme: T): string;
  /** Tonal palettes by name: the color of a tone. Undefined: those of the baseline. */
  palettes(theme?: T): Record<string, (tone: number) => string>;
  /** Tones of the palettes as the theme page shows them, by default TONES. */
  steps?: readonly number[];
  /** What a tone is, for the theme page. */
  scale?: string;
}

/** The fixed values of the theme file, not computed. */
export const BASELINE = 'Baseline';

export const isReservedBy = (presets: NamedTheme[], name: string) =>
  [BASELINE, ...presets.map((p) => p.name)].some((n) => n.toLowerCase() === name.toLowerCase());

export const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

/**
 * Hue and chroma of the colors of a state (DSGN-tones-by-meaning): the same in every theme, as the
 * red of an error, so that they are never taken for each other. Not harmonized with the source
 * color: that would move the amber of a warning towards the red of an error.
 */
export const STATUS = { success: [145, 48], warning: [75, 60] } as const;

/** Tones that are shown of a palette, from white (100) to black (0). */
export const TONES = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];

/**
 * Where a color comes from: palette and tone, for example "primary 40". Material shows the
 * lightness of a color as its tone.
 */
export const reference = (palette: string, tone: number) => `${palette} ${Math.round(tone)}`;

type Pair = [light: string, dark: string];
const same = (pair: Pair) => pair[0] === pair[1];

/**
 * Declarations in the format of the files in theme/. Every color is followed by its palette and
 * tone.
 */
export const rootCss = (comment: string, prefix: string, colors: Record<string, Pair>, references: Record<string, Pair>) => `/* ${comment} */
/* Behind each color: its tonal palette and tone, in light and dark */
:root {
  color-scheme: light dark;
${Object.entries(colors).map(([role, pair]) => {
    const value = same(pair) ? pair[0] : `light-dark(${pair.join(', ')})`, from = references[role]!;
    return `  ${prefix}${role}: ${value}; /* ${same(from) ? from[0] : from.join(', ')} */`;
  }).join('\n')}
}
`;

/** Colors and references of a theme file, by role. */
export function readCss(css: string): Record<string, { colors: Pair; references: Pair }> {
  const line = /--(?:md-sys-color|h5-compact|h5-carbon)-([a-z-]+): (?:light-dark\()?(#\w+)(?:, (#\w+)\))?; \/\* ([a-z-]+ \d+)(?:, ([a-z-]+ \d+))? \*\//g;
  return Object.fromEntries([...css.matchAll(line)].map(([, role, light, dark = light, from, fromDark = from]) =>
    [role!, { colors: [light!, dark!], references: [from!, fromDark!] }]));
}

export const label = (key: string) => key.split('-').map((word) => word[0]!.toUpperCase() + word.slice(1)).join(' ');
