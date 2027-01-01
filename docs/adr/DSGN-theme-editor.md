# DSGN-theme-editor: `h5-theme-editor` computes own colors in the application, by the tones of the theme

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/widgets/theme-editor/`, `designs/*/widgets/theme-editor.json`, `components/shared/tones.ts`, `components/shared/image-colors.ts`, the palettes and roles a design names for its themes

## Context

The catalog and the build compute themes with a color library that is a development dependency
([DSGN-themes-from-palettes §7](DSGN-themes-from-palettes.md)). So an application that lets its
users choose their own colors had no way to do so at run time. Three forces bind such colors:

- They must keep the contrasts of the theme file (Q-1).
- The editor must work in every design (G-1).
- The editor must work with the presets a page may choose
  ([DSGN-themes-from-palettes §8](DSGN-themes-from-palettes.md)).

## Decision

We will offer `<h5-theme-editor>`, which gives palettes of the design own colors in the
application and computes every role from the tone its theme file names.

1. **The palettes of the design.** Material has eight palettes, Compact and Carbon five each. The
   colors of states are among them ([DSGN-tones-by-meaning §5](DSGN-tones-by-meaning.md)).
   - Each design must name them in `scheme` of its specification,
     `designs/<design>/widgets/theme-editor.json`.
   - The scheme names the role behind each palette (`key`), and the palette and tone of every
     color role.
2. **An own color replaces one palette.** Every role of that palette takes its tone from the
   theme file again, in light and dark. Palettes without an own color keep the colors of the
   theme file. That file may be any theme of the catalog.
3. **Tones in the package.** `components/shared/tones.ts` must compute the tonal palette without a
   dependency.
   - A tone is the lightness L* of CIELAB, as in Material.
   - Where a tone cannot show the chroma in sRGB, the chroma is reduced.
   - Contrast depends on the tone only. So the contrasts of the theme file stay, whatever color is
     chosen.
   - Hue and chroma are those of CIELAB, not of HCT as in the catalog. So the same color gives
     slightly different tones there.
4. **Calm neutrals.** The neutral palettes must have a largest chroma (`maxChroma`). So surfaces
   stay calm.
5. **A source color.** A source color derives the palettes that have a rule in `scheme`. A rule
   (`derive`) is a turn of the hue and a chroma.
   - Material follows tonal spot: primary as chosen, secondary chroma 16, tertiary turned by 60°
     with chroma 24, neutral chroma 6, neutral variant chroma 8.
   - Compact: accent as chosen, neutral chroma 6.
   - Carbon: accent as chosen, gray chroma 4.

   The result is an own color per palette, so `value` and storing stay as they are. A derived
   theme is close to the theme page of the catalog, but not the same.
6. **Colors of an image.** `components/shared/image-colors.ts` counts pixels in buckets of 4 bits
   per channel.
   - It scores them as Material does: by the share of similar hues, and by a chroma close to 48.
   - It does so without Material's quantizer.
   - The binding reduces the image to 128 × 128 pixels in a canvas.
7. **Target and value.** The editor sets the roles as custom properties on `target`, by default
   the root of the page, and removes them again.
   - `value` holds the own colors only.
   - `css` holds a file to load after the theme file.
   - Storing them is up to the application.
8. **With the presets.** The own colors are inline styles on the target, so they stay over any
   preset.
   - A palette without an own color shows the colors of the preset. The editor must read them
     again when `data-h5-theme` or the class of the root changes.
   - After loading or replacing a theme file, the application must call `refresh()`.
9. **Steps.** A scheme may have `steps`, the tone of every step its roles name.
   - Carbon numbers the steps of the IBM palette from 0 (white) to 100 (dark), the opposite of
     tones. Gray 60 is tone 47, for example.
   - The editor computes each role from the tone of its step and shows the steps.
   - Roles that are white in dark mode, such as focus and tertiary, name `accent 0`. Step 0 is
     white in every family.
10. **A first version that stays.** The editor offers one color per palette, derived from a source
    color or an image, in the tones of the theme. Its properties must stay. What follows must add
    to it.

**Out of scope:**

- the settings of the theme page: the source color, style, and contrast of Material, and the tint
  of the grays of Compact. The editor offers no choice of the tint of the grays;
- the presets as a start;
- storing and naming themes in the editor.

## Latitude

None.

## Alternatives considered

- **The color library of Material in the package.** It would give the tones of the catalog
  exactly, but grow every package. The editor computes in CIELAB without a dependency.
- **The quantizer of Material for images.** Buckets of 4 bits per channel are enough for a
  handful of source colors.
- **Storing themes in the editor**, as the theme page does. It is left to the application for
  now.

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
- Follow-ups:
  - the settings of the theme page in the editor. They would need the full color science of
    Material in the package, or the rules of its styles in `tones.ts`;
  - the presets of the design as a start;
  - storing and naming themes in the editor.

## Enforcement

`test/theme-editor.test.ts` checks this ADR:

- "the scheme of every design names the palette and tone of every role, as its theme file"
  checks clause 1;
- "a source color derives every palette with a rule, error keeps its color" checks clause 5.

Tests in the same file check further clauses without citing the ADR:

- Carbon's steps (clause 9);
- the tonal palettes (clause 3);
- the low chroma of neutrals (clause 4);
- the contrast with every own color (clauses 2 and 3);
- the colors of an image (clause 6).

`test/themes.browser.test.ts` checks clause 8 in a browser: "the theme editor follows a preset
chosen on the root …".
