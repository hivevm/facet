# ADR 005: Themes
Status: accepted (2026-12-24, changed 2026-12-25: tonal palettes in every design)

- Material components use the color roles `--md-sys-color-*` only (other designs: ADR 006). A theme is a CSS file that sets all roles for light and dark.
- The package ships the Material 3 baseline with Google's fixed values. Computing it from its source color yields slightly different tones.
- Themes belong to a design. Each design has its own roles, settings and presets (`catalog/themes/<design>.ts`):
  Material computes all roles from a source color, compact from an accent color and a tint for the grays.
- In every design, each color role is a tone of a tonal palette. A palette is one hue in all tones, from 0 (black) to 100 (white).
  Material has six palettes: primary, secondary, tertiary, error, neutral and neutral variant. Compact has three: accent, neutral and error.
- Theme files name palette and tone behind each color, for example `/* primary 40, primary 80 */` for light and dark. The theme page reads
  them from there. Tones are rounded: with a higher contrast or some styles, Material computes tones in between.
- Compact uses steps of ten, so most colors are found in the palettes shown. Its three surfaces and the lines and controls on them use tones
  in between since ADR 021, as Material, which prescribes tones such as neutral 98.
- The tones of the compact roles are the same in all themes, so contrasts are kept. `theme/compact.css` is computed like any other theme.
- Further themes are computed with `@material/material-color-utilities`, in the catalog only.
  The library is a development dependency and not part of the package.
