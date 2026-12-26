## Purpose
A theme editor lets people put together their own theme in an application: they choose one color for each tonal palette of the design,
and every color role follows with its tone. Material has six palettes (primary, secondary, tertiary, error, neutral, neutral variant),
compact three (accent, neutral, error).

## Usage
- Use it in the settings of an application. It changes the page at once, so people see the result while they choose.
- A palette without an own color keeps the colors of the theme file. Every palette can be reset on its own, or all of them at once.
- Give it a `label`, or an `aria-label` if a heading next to it already names it.
- The tones of every role are those of the theme file, so text keeps its contrast. A color close to its neighbors is still possible: try the result.

## Storing a theme
The editor sets the roles of the own colors on `target`, by default the root of the page. `value` contains the own colors only,
for example `{ primary: '#006a6a' }`. Store it, and set it again when the application starts:

```js
const editor = document.querySelector('h5-theme-editor');
editor.value = JSON.parse(localStorage.getItem('theme') ?? '{}');
editor.addEventListener('change', () => localStorage.setItem('theme', JSON.stringify(editor.value)));
```

Without an editor on the page, `css` gives the same as a file, to load after the theme file. With `target = null`, the editor changes
nothing and the application uses `css` or `value` itself, for example for a preview in a part of the page.

## Next steps
This is a draft. Left for later:

- Settings of the design besides the colors: the source color and style of Material, the tint of the compact grays, contrast levels.
- Choosing which palettes can be changed, and presets to start from.
- Saving and naming themes, as the theme page of the catalog does.
- Checking that neighboring colors, for example primary and tertiary, can be told apart.
