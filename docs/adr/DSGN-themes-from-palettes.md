# DSGN-themes-from-palettes: Themes are tonal palettes per design, and the presets ship in `themes.css`

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `designs/*/theme.css`, `catalog/themes/`, `catalog/theme-page.ts`, `build/themes.ts`, `themes.css` of every design's package and browser bundle, adding a color role, a theme, or a preset

## Context

A component takes its colors from roles that a theme file sets. So a project can replace the
theme without touching a component (G-5). Each design has its own roles
([DSGN-designs-share-one-interface §4](DSGN-designs-share-one-interface.md)). Contrast must hold
in every theme, light and dark (Q-1). A theme whose roles are tones of palettes keeps its
contrasts, whatever hue it takes.

A package and a browser bundle used to carry one theme, `theme.css`, the baseline of the design.
The presets of the catalog reached a project only in two ways:

- by copying them from the theme page;
- by the theme editor, whose rules differ slightly from the catalog's.

A page could not offer its users a choice of colors that Facet had already designed. Each project
that wanted one kept a copy in step with the releases by hand (issue #33).

## Decision

We will build every theme from its design's tonal palettes, and ship the presets in `themes.css`,
switched by one attribute on the root.

1. **Roles only.** A component must use the color roles of its design only:
   - `--md-sys-color-*` in Material;
   - `--h5-compact-*` in Compact;
   - `--h5-carbon-*` in Carbon.

   A theme is a CSS file. It must set every role of its design for light and dark.
2. **Themes per design.** Each design has its own roles, settings, and presets, in
   `catalog/themes/<design>.ts`.
   - Material computes every role from a source color, with a style and a contrast level.
   - Compact computes them from an accent color and a tint of the grays.
   - Carbon computes them from an accent family and a pair of Carbon themes
     ([DSGN-designs-share-one-interface §8](DSGN-designs-share-one-interface.md)).
3. **Tonal palettes.** In every design, each role must be a tone of a tonal palette. A tonal
   palette has one hue in every tone, from 0 (black) to 100 (white).
   - Material has eight palettes: primary, secondary, tertiary, error, success, warning, neutral,
     and neutral variant.
   - Compact has five: accent, neutral, error, success, and warning.
   - Carbon names the steps of the IBM palette ([DSGN-theme-editor §9](DSGN-theme-editor.md)).

   Success and warning are those of [DSGN-tones-by-meaning §5](DSGN-tones-by-meaning.md).
4. **Palette and tone named.** A theme file must name the palette and tone behind each color,
   such as `/* primary 40, primary 80 */` for light and dark. The theme page reads them from
   there. Tones are rounded: with a higher contrast or some styles, Material computes tones in
   between.
5. **Compact's tones.** Compact uses steps of ten. So most of its colors are found in the palettes
   the theme page shows.
   - Its three surfaces, and the lines and controls that must stand out from them, use tones in
     between, as Material does
     ([DSGN-compact-suits-workspaces §3](DSGN-compact-suits-workspaces.md)).
   - The tones of the roles must be the same in every theme of Compact. So its contrasts are
     kept.
6. **Baselines.** The Material package ships the Material 3 baseline with Google's fixed values.
   Computing it from its source color would yield slightly different tones.
   `designs/compact/theme.css` and `designs/carbon/theme.css` must be computed like any other
   theme of their design.
7. **Color science at build time only.** The catalog and the build compute further themes with
   `@material/material-color-utilities`. It must stay a development dependency. The packages
   carry only CSS.
8. **`themes.css`.** The package of every design, such as `@hivevm/facet-compact/themes.css`,
   and its browser bundle must have `themes.css` beside `theme.css`.
   - It holds every preset of the catalog, light and dark, each under
     `:root[data-h5-theme="<id>"]`.
   - Nothing in it may apply without the attribute. So `theme.css` stays the baseline, also when
     a theme of the project replaces it.
   - A page switches every component at once by the attribute on `<html>`, without loading
     anything again. The selector is more specific than `:root`, so the order of the two files
     does not matter.
   - The presets of a design stay in one file: all of them are a few KB (Material about 19 KB,
     uncompressed).
9. **Computed at build time.** `build/themes.ts` must compute `themes.css` from
   `catalog/themes/*` with the same `toCss` as the theme page. So the colors are those the
   catalog shows.
10. **Stable ids.** The id of a preset is its name in lower case:
    - Material: `teal`, `green`, `blue`, `orange`;
    - Compact: `blue`, `slate`, `forest`, `violet`, `cobalt`;
    - Carbon: `gray`, `purple`, `teal`, `magenta`.

    A page may store the choice of its user. A release may add a preset. A release must not
    rename or remove one without a major version.
11. **Cobalt and Soft warm.** Compact's preset Cobalt has the accent of Blue, `#2f7de1`, with
    grays nearly without tint.
    - Its tint of the grays, *Soft warm* (hue 120, chroma 1.5), lies between *Pure gray* and
      *Warm* (chroma 3.5). The theme page offers it among the tints.
    - The tones stay those of Compact.
    - It gives a project that used plain grays and this blue its former look, as one choice among
      the others (issue #33).

**Out of scope:**

- the roles each design defines for its components, which their specifications and the theme
  files hold;
- the theme editor in applications, which [DSGN-theme-editor](DSGN-theme-editor.md) decides.

## Latitude

None.

## Alternatives considered

- **Material themes for every design.** Compact and Carbon would lose their own roles and looks.
  Each design has its own roles instead.
- **Six palettes in Material, three in Compact.** This was the first form, before success and
  warning became roles of every theme.
- **One file per preset.** All presets of a design are a few KB, so the split is not worth it.
- **Presets only in the catalog.** A project copied them from the theme page and kept them in step
  by hand.
- **The color library in the packages.** It would grow every package for what the build can
  compute once.
- **The themes in `theme/`, and `themes.css` in the one package of Facet**, as
  the earlier decision had it. The decision was the same. The theme files moved to
  `designs/<design>/theme.css`, and `themes.css` to the package of each design, when a design
  became a plugin with a package of its own
  ([OPS-framework-and-design-packages](OPS-framework-and-design-packages.md)).

## Sources / Prior art

- [Material 3 color roles](https://m3.material.io/styles/color/roles) and
  [material-color-utilities](https://github.com/material-foundation/material-color-utilities).
- [Carbon themes](https://carbondesignsystem.com/elements/themes/overview/).
- Issue #33.

## Consequences

- Positive: a project replaces a theme without touching a component (G-5). A page offers the
  presets of its design by one attribute. Contrasts depend on tones, not on hues.
- Negative / trade-offs: a computed theme differs slightly from the fixed baseline of Material.
  A new preset in the catalog reaches the packages with the next build. It needs its id in the
  test of the ids.
- Follow-ups:
  - The README has a section "Presets". The README of each bundle says how to choose one.
  - The theme editor follows a preset chosen on the root
    ([DSGN-theme-editor §8](DSGN-theme-editor.md)).
  - In Compact, the container of dialogs, menus, and cards takes the tint of the preset in light
    too ([DSGN-compact-suits-workspaces §2](DSGN-compact-suits-workspaces.md)).

## Enforcement

`test/theme.test.ts` checks four things:

- components use defined roles only (clause 1);
- baseline and computed themes define the same roles (clauses 1 and 2);
- theme files name palette and tone of every color correctly (clauses 3 and 4);
- the theme files of Compact and Carbon are the computed baselines (clause 6).

The first and the third cite this ADR. The others check it without citing it.

`test/themes.test.ts` checks clauses 8 to 11:

- the ids of the presets ("the ids of the presets stay from release to release", clause 10);
- that `themes.css` has every preset with the catalog's colors (clauses 8 and 9);
- that each preset sets every role of its design, and nothing outside the attribute (clause 8);
- Cobalt's grays (clause 11).

`test/browser-bundle.test.ts` checks clause 8: "each bundle has the presets of its design in
themes.css …".

`test/themes.browser.test.ts` checks clause 8 in a browser: "data-h5-theme on the root shows each
preset as the theme page of the catalog does …".
