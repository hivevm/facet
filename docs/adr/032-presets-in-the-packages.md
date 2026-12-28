# ADR 032: The presets of each design in its packages and bundles
Status: accepted (2026-12-28). Issue #33.

A package and a browser bundle carried one theme, `theme.css`, the baseline of the design (ADR 022). The presets of the catalog, four per design,
reached a project only by copying them from the theme page, or by the theme editor, whose rules differ slightly from the catalog's (ADR 009).
A page could not offer its users a choice of colors that facet has already designed, and each project that wanted one kept a copy in step
with the releases by hand.

## Decisions
- **One file, `themes.css`, beside `theme.css`**, in every package (`@hivevm/facet/themes.css`) and browser bundle. It has every preset of the
  catalog, light and dark, each under `:root[data-h5-theme="<id>"]`. Nothing in it applies without the attribute, so `theme.css` stays the
  baseline, also a theme of the project's own that replaces it. A page switches every component at once by the attribute on `<html>`,
  without loading anything again. The selector is more specific than `:root`, so the order of the two files does not matter.
  All presets of a design are a few KB (Material about 19 KB, uncompressed), so they are not split into files of their own.
- **Computed at build time**, by `build/themes.ts` from `catalog/themes/*`: the same `toCss` as the theme page, so the colors are those the
  catalog shows. The color library stays a development dependency (ADR 005); the packages carry only the CSS.
- **Stable ids.** The id is the name of the preset in lower case: Material `teal`, `green`, `blue`, `orange`; Compact `blue`, `slate`,
  `forest`, `violet`, `cobalt`; Carbon `gray`, `purple`, `teal`, `magenta`. A page may store the choice of its user. A preset may be added
  in a release; one is not renamed or removed without a major version.
- **Compact gains Cobalt**: the accent of Blue, `#2f7de1`, with grays nearly without tint. A new tint of the grays, *Soft warm* (hue 120,
  chroma 1.5), lies between *Pure gray* and *Warm* (chroma 3.5); the theme page of the catalog offers it among the tints of the grays.
  `<h5-theme-editor>` has no choice of the tint (ADR 009). The tones stay those of Compact, so contrasts are kept. It gives a project
  that used plain grays and this blue before facet its former look, as one choice among the others (issue #33).

## Tests
- `test/themes.test.ts`: the ids; each preset of themes.css has the colors of the catalog and sets every role of its design; the file has no rule
  outside the attribute; Cobalt's grays lie within 4 of 255 per channel of the grays asked for, at their tones.
- `test/browser-bundle.test.ts`: every bundle has `themes.css` and its README names the ids.
- `test/themes.browser.test.ts`: in every design, the attribute shows each preset as the theme page does, in a button, a switch and a field,
  and removing it shows the baseline again.

## Consequences
- The README has a section "Presets"; the README of each bundle says how to choose one.
- A new preset in the catalog reaches the packages with the next build, and needs its id in the test.
- The theme editor follows a preset chosen on the root, and its own colors stay over it (ADR 009).
- In Compact, the container of dialogs, menus and cards takes the tint of the preset in light too (issue #37, ADR 021).
