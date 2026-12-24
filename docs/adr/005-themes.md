# ADR 005: Themes
Status: accepted (2026-12-24)

- Material components use the color roles `--md-sys-color-*` only (other designs: ADR 006). A theme is a CSS file that sets all roles for light and dark.
- The package ships the Material 3 baseline with Google's fixed values. Computing it from its source color yields slightly different tones.
- Themes belong to a design. Each design has its own roles, settings and presets (`catalog/themes/<design>.ts`):
  Material computes all roles from a source color, compact from an accent color and a tint for the grays.
- The lightness of the compact roles is the same in all themes, so contrasts are kept.
- Further themes are computed with `@material/material-color-utilities`, in the catalog only.
  The library is a development dependency and not part of the package.
