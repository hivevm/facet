# ADR 005: Themes
Status: accepted (2026-12-24)

- Material components use the color roles `--md-sys-color-*` only (other designs: ADR 006). A theme is a CSS file that sets all roles for light and dark.
- The package ships the Material 3 baseline with Google's fixed values. Computing it from its source color yields slightly different tones.
- Further themes are computed from a source color with `@material/material-color-utilities`, in the catalog only.
  The library is a development dependency and not part of the package.
