/** What the catalog needs to know about the themes of a design. Everything else differs per design. No DOM. */
export interface NamedTheme { name: string }
export interface ThemeSystem<T extends NamedTheme> {
  /** File in theme/ that a theme replaces. */
  file: string;
  presets: T[];
  /** Checks data of unknown origin, such as browser storage. */
  parse(data: unknown): T | undefined;
  /** A complete theme file. */
  toCss(theme: T): string;
}

/** The fixed values of the theme file, not computed. */
export const BASELINE = 'Baseline';

export const isReservedBy = (presets: NamedTheme[], name: string) =>
  [BASELINE, ...presets.map((p) => p.name)].some((n) => n.toLowerCase() === name.toLowerCase());

export const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

/** Declarations in the format of the files in theme/. */
export const rootCss = (comment: string, prefix: string, colors: Record<string, [light: string, dark: string]>) => `/* ${comment} */
:root {
  color-scheme: light dark;
${Object.entries(colors).map(([role, [light, dark]]) => `  ${prefix}${role}: ${light === dark ? light : `light-dark(${light}, ${dark})`};`).join('\n')}
}
`;
