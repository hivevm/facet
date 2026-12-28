# DSGN-theme-editor: `h5-theme-editor` computes own colors in the application, by the tones of the theme

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/others/theme-editor/`, `components/shared/tones.ts`, `components/shared/image-colors.ts`, the palettes and roles a design names for its themes

## Context

Themes are computed in the catalog and the build only, with a color library that is a development
dependency ([DSGN-themes-and-presets §7](DSGN-themes-and-presets.md)). An application that lets
its users choose their own colors had no way to do so at run time. Its colors must keep the
contrasts of the theme file (Q-1), and the editor must work in every design (G-1) and with the
presets a page may choose ([DSGN-themes-and-presets §8](DSGN-themes-and-presets.md)).

## Decision

We will offer `<h5-theme-editor>`, which gives palettes of the design own colors in the
application and computes every role from the tone its theme file names.

1. **The palettes of the design.** Material has eight palettes, Compact and Carbon five each, the
   colors of states included ([DSGN-tones-by-meaning §5](DSGN-tones-by-meaning.md)). Each design
   names them in `scheme` of its specification (`components/others/theme-editor/spec/design*.json`):
   the role behind each palette (`key`), and palette and tone of every color role.
2. **An own color replaces one palette.** Every role of that palette takes its tone from the
   theme file again, in light and dark. Palettes without an own color keep the colors of the
   theme file, which may be any theme of the catalog.
3. **Tones in the package.** `components/shared/tones.ts` computes the tonal palette without a
   dependency. A tone is the lightness L* of CIELAB, as in Material; where a tone cannot show the
   chroma in sRGB, the chroma is reduced. Contrast depends on the tone only, so the contrasts of
   the theme file stay, whatever color is chosen. Hue and chroma are those of CIELAB, not of HCT
   as in the catalog, so the same color gives slightly different tones there.
4. **Calm neutrals.** The neutral palettes have a largest chroma (`maxChroma`), so surfaces stay
   calm.
5. **A source color.** A source color derives the palettes that have a rule (`derive`: a turn of
   the hue and a chroma) in `scheme`.
   - Material follows tonal spot: primary as chosen, secondary chroma 16, tertiary turned by 60°
     with chroma 24, neutral chroma 6, neutral variant chroma 8.
   - Compact: accent as chosen, neutral chroma 6.
   - Carbon: accent as chosen, gray chroma 4.

   The result is an own color per palette, so `value` and storing stay as they are. A derived
   theme is close to, but not the same as, the theme page of the catalog.
6. **Colors of an image.** `components/shared/image-colors.ts` counts pixels in buckets of 4 bits
   per channel and scores them as Material does, by the share of similar hues and a chroma close
   to 48, without its quantizer. The binding reduces the image to 128 × 128 pixels in a canvas.
7. **Target and value.** The editor sets the roles as custom properties on `target`, by default
   the root of the page, and removes them again. `value` holds the own colors only, `css` a file
   to load after the theme file. Storing them is up to the application.
8. **With the presets.** The own colors are inline styles on the target, so they stay over any
   preset. A palette without an own color shows the colors of the preset: the editor reads them
   again when `data-h5-theme` or the class of the root changes. After loading or replacing a theme
   file, the application calls `refresh()`.
9. **Steps.** A scheme may have `steps`, the tone of every step its roles name. Carbon numbers the
   steps of the IBM palette from 0 (white) to 100 (dark), the opposite of tones; gray 60 is tone
   47, for example. The editor computes each role from the tone of its step and shows the steps.
   Roles that are white in dark mode, such as focus and tertiary, name `accent 0`: step 0 is
   white in every family.
10. **A first version that stays.** One color per palette, derived from a source color or an
    image, in the tones of the theme. Its properties stay; what follows adds to it.

**Out of scope:** the settings of the theme page (the source color, style, and contrast of
Material, the tint of the grays of Compact), the presets as a start, and storing and naming
themes in the editor. The editor offers no choice of the tint of the grays.

## Latitude

None.

## Alternatives considered

- **The color library of Material in the package.** It would give the tones of the catalog
  exactly, but grow every package; the editor computes in CIELAB without a dependency.
- **The quantizer of Material for images.** Buckets of 4 bits per channel are enough for a
  handful of source colors.
- **Storing themes in the editor**, as the theme page does. Left to the application for now.

## Sources / Prior art

- [Material 3 color system](https://m3.material.io/styles/color/system/how-the-system-works),
  its tonal spot style and the scoring of
  [material-color-utilities](https://github.com/material-foundation/material-color-utilities).
- The IBM color palette of [Carbon](https://carbondesignsystem.com/elements/color/overview/).
- CIELAB, as defined by the CIE.

## Consequences

- Positive: an application offers own colors whose contrasts are those of the theme file, in
  every design, over any preset.
- Negative / trade-offs: the editor and the catalog give slightly different tones for the same
  color.
- Follow-ups: the settings of the theme page in the editor, which would need the full color
  science of Material in the package, or the rules of its styles in `tones.ts`; the presets of
  the design as a start; storing and naming themes in the editor.

## Enforcement

`test/theme-editor.test.ts` verifies that the scheme of every design names palette and tone of
every role as its theme file, Carbon's steps, the tonal palettes, the low chroma of neutrals,
the contrast with every own color, the derivation from a source color, and the colors of an
image. `test/themes.browser.test.ts` ("the theme editor follows a preset chosen on the root, and
its own colors stay over it, in every design") verifies clause 8 in a browser.
