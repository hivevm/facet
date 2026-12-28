# ADR 009: Theme editor in applications
Status: accepted (2026-12-25, draft; accepted 2026-12-28 as the first version for 0.1.0)

ADR 005 computes themes in the catalog only, with `@material/material-color-utilities`. `<h5-theme-editor>` brings own colors into applications.

- The palettes are those of the design: eight in Material, five in Compact and in Carbon, with the colors of states of ADR 023.
  Each design names them, the role behind each one (`key`) and palette and tone of every color role, in `scheme` of its specification
  (`theme-editor/spec/design*.json`).
  `test/theme-editor.test.ts` checks that they are the tones of its theme file.
- An own color replaces one palette. Every role of it takes its tone from the theme file again, in light and dark. Palettes without an own color
  keep the colors of the theme file, which may be any theme of the catalog.
- The tonal palette is computed in the package, by `components/shared/tones.ts`, without a dependency. A tone is the lightness L* of CIELAB,
  as in Material; where a tone cannot show the chroma in sRGB, the chroma is reduced. Contrast depends on the tone only, so the contrasts
  of the theme file stay, whatever color is chosen (ADR 007). Hue and chroma are those of CIELAB, not of HCT as in the catalog,
  so the same color gives slightly different tones there. The color library stays a development dependency.
- The neutral palettes have a largest chroma (`maxChroma`), so surfaces stay calm.
- A source color derives the palettes that have a rule (`derive`: a turn of the hue and a chroma) in `scheme`. Material follows tonal spot:
  primary as chosen, secondary chroma 16, tertiary +60° with chroma 24, neutral 6, neutral variant 8. Compact: accent as chosen, neutral chroma 6.
  Carbon: accent as chosen, gray chroma 4.
  The result is an own color per palette, so `value` and storing stay as they are. Hue and chroma are those of CIELAB, so a derived theme
  is close to, but not the same as, the theme page of the catalog.
- Colors of an image (`shared/image-colors.ts`): pixels counted in buckets of 4 bits per channel, scored as in Material by the share of
  similar hues and a chroma close to 48, without its quantizer. The binding reduces the image to 128 × 128 pixels in a canvas.
- The editor sets the roles as custom properties on `target`, by default the root of the page, and removes them again.
  `value` contains the own colors only, `css` a file to load after the theme file. Storing them is up to the application.
- **With the presets of ADR 032.** The own colors are inline styles on the target, so they stay over any preset. A palette without an own color
  shows the colors of the preset: the editor reads them again when `data-h5-theme` or the class of the root changes. After loading or replacing
  a theme file, the application calls `refresh()`. `test/themes.browser.test.ts` checks both in every design.

## Later
The first version is the scope above: one color per palette, derived from a source color or an image, the tones of the theme. It is complete
in itself and its properties stay; what follows adds to it.
- Source color, style and contrast of Material, the tint of the grays of Compact: the settings of the theme page are not yet in the editor.
  They would need the full color science of Material in the package, or the rules of its styles in `tones.ts`.
- The presets of the design (ADR 032) as a start.
- Whether the editor should store and name themes itself, as the theme page does.

Addendum (2026-12-26, ADR 018): a scheme may have `steps`, the tone of every step that its roles name. Carbon numbers the steps of the
IBM palette from 0 (white) to 100 (dark), the opposite of tones; the editor computes each role from the tone of its step and shows the steps.
