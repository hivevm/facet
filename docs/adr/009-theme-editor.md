# ADR 009: Theme editor in applications
Status: draft (2026-12-25)

ADR 005 computes themes in the catalog only, with `@material/material-color-utilities`. `<h5-theme-editor>` brings own colors into applications.

- The palettes are those of the design: six in Material, three in compact. Each design names them, the role behind each one (`key`)
  and palette and tone of every color role, in `scheme` of its specification (`theme-editor/spec/design*.json`).
  `test/theme-editor.test.ts` checks that they are the tones of its theme file.
- An own color replaces one palette. Every role of it takes its tone from the theme file again, in light and dark. Palettes without an own color
  keep the colors of the theme file, which may be any theme of the catalog.
- The tonal palette is computed in the package, by `components/shared/tones.ts`, without a dependency. A tone is the lightness L* of CIELAB,
  as in Material; where a tone cannot show the chroma in sRGB, the chroma is reduced. Contrast depends on the tone only, so the contrasts
  of the theme file stay, whatever color is chosen (ADR 007). Hue and chroma are those of CIELAB, not of HCT as in the catalog,
  so the same color gives slightly different tones there. The color library stays a development dependency.
- The neutral palettes have a largest chroma (`maxChroma`), so surfaces stay calm.
- The editor sets the roles as custom properties on `target`, by default the root of the page, and removes them again.
  `value` contains the own colors only, `css` a file to load after the theme file. Storing them is up to the application.

## Open
- Source color, style and contrast of Material, the tint of the compact grays: the settings of the theme page are not yet in the editor.
  They would need the full color science of Material in the package, or the rules of its styles in `tones.ts`.
- Whether the editor should store and name themes itself, as the theme page does.
