/**
 * The presets of each design for the packages and the browser bundles (DSGN-themes-from-palettes):
 * themes.css, beside theme.css, with every preset of the catalog under :root[data-h5-theme="<id>"].
 * The colors are computed here, at build time, as the theme page of the catalog shows them; the
 * color library stays a development dependency (DSGN-themes-from-palettes). A page switches all
 * components at once by the attribute on <html>.
 */
import type { NamedTheme, ThemeSystem } from '../catalog/themes/common';
import { materialThemes } from '../catalog/themes/material';
import { compactThemes } from '../catalog/themes/compact';
import { carbonThemes } from '../catalog/themes/carbon';

export const THEME_SYSTEMS: Record<string, ThemeSystem<NamedTheme>> = {
  material: materialThemes as unknown as ThemeSystem<NamedTheme>,
  compact: compactThemes as unknown as ThemeSystem<NamedTheme>,
  carbon: carbonThemes as unknown as ThemeSystem<NamedTheme>,
};

/**
 * The value of data-h5-theme for a preset: its name in lower case, words joined by "-". Stays from
 * release to release.
 */
export const presetId = (name: string) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The presets of a design, in the order of the catalog, with their ids. */
export const presetsOf = (design: string) => THEME_SYSTEMS[design]!.presets.map((theme) => ({ id: presetId(theme.name), theme }));

/**
 * themes.css of a design: each preset as its theme file, scoped to the attribute. Without the
 * attribute, theme.css applies.
 */
export function presetsCss(design: string): string {
  const system = THEME_SYSTEMS[design]!;
  const presets = presetsOf(design).map(({ id, theme }) => system.toCss(theme)
    .replace('/* Behind each color: its tonal palette and tone, in light and dark */\n', '')
    .replace(/^:root \{$/m, `:root[data-h5-theme="${id}"] {`));
  return `/* The presets of the ${design} design. Load after theme.css and set one on the root: <html data-h5-theme="${presetsOf(design)[0]!.id}">. */
/*
 * Without the attribute, the theme of theme.css applies. Behind each color: its tonal palette and
 * tone, in light and dark.
 */
/* Presets: ${presetsOf(design).map(({ id }) => id).join(', ')} */
${presets.join('\n')}`;
}
