## Purpose
A theme editor lets people put together their own theme in an application: they choose one color for
each tonal palette of the design, and every color role follows with its tone. Material has eight
palettes (primary, secondary, tertiary, error, success, warning, neutral, neutral variant), Compact
five (accent, neutral, error, success, warning) and Carbon five (accent, gray, red, green, yellow).

## Deriving from one color or an image
Above the palettes, a source color derives all palettes at once, as Material does from its source
color: primary takes it as it is, secondary a calmer, tertiary a turned hue, the neutrals a faint
tint. In Compact and Carbon, the accent takes it and the grays get its tint. The colors of errors
and other states keep theirs. After that, every palette can still be changed on its own.

**From image** takes up to four colors of an image, the most fitting first, and derives the palettes
from the best one. The others are shown beside it and can be chosen instead. The image stays in the
browser.

## Usage
- Use it in the settings of an application. It changes the page at once, so people see the result
  while they choose.
- A palette without an own color keeps the colors of the theme file. Every palette can be reset on
  its own, or all of them at once.
- Give it a `label`, or an `aria-label` if a heading next to it already names it.
- The tones of every role are those of the theme file, so text keeps its contrast. A color close to
  its neighbors is still possible: try the result.

## Storing a theme
The editor sets the roles of the own colors on `target`, by default the root of the page. `value`
contains the own colors only, for example `{ primary: '#006a6a' }`. Store it, and set it again when
the application starts:

```js
const editor = document.querySelector('h5-theme-editor');
editor.value = JSON.parse(localStorage.getItem('theme') ?? '{}');
editor.addEventListener('change', () => localStorage.setItem('theme', JSON.stringify(editor.value)));
```

Without an editor on the page, `css` gives the same as a file, to load after the theme file. With
`target = null`, the editor changes nothing and the application uses `css` or `value` itself, for
example for a preview in a part of the page.

## With presets
A page that offers the presets of the design (`themes.css`, see the README) can show the editor
beside them. Own colors stay over any preset; a palette without one shows the colors of the preset,
and the editor follows when the page changes `data-h5-theme` or the class of the root. After the
application loads or replaces a theme file, call `editor.refresh()`, so that the editor reads its
colors again.

## Next steps
This is the first version: its properties, `value`, `css`, `target` and `refresh()`, stay. Planned,
but not part of it yet:

- Settings of the design besides the colors: the source color and style of Material, the tint of the
  compact grays, contrast levels.
- Choosing which palettes can be changed, and the presets of the design to start from.
- The styles of Material for deriving (vibrant, expressive, …), not only tonal spot.
- Saving and naming themes, as the theme page of the catalog does.
- Checking that neighboring colors, for example primary and tertiary, can be told apart.
