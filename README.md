# HiveVM Facet

[![Checks](https://github.com/hivevm/facet/actions/workflows/checks.yml/badge.svg)](https://github.com/hivevm/facet/actions/workflows/checks.yml)
[![Release](https://img.shields.io/github/v/release/hivevm/facet)](https://github.com/hivevm/facet/releases/latest)
[![License](https://img.shields.io/github/license/hivevm/facet)](LICENSE)

> For agent instructions, see [`AGENTS.md`](AGENTS.md), the single source of truth for all coding
> agents.

Facet is a framework of accessible web components. A design plugs into it and gives every
component its look ([ARCH-framework-and-designs](docs/adr/ARCH-framework-and-designs.md)):

- **The framework defines what a component does.** It registers the tags `h5-*` and holds the
  behavior and state, the binding to properties, events, the form, the keyboard, focus and ARIA,
  and the presentation that is the same in every design: the shape and arrangement of the parts,
  containers and layouts among them. Parts that several components need, such as the pickers,
  are built once and reused, also where no application uses them on their own.
- **A design defines how it looks.** It is a plugin that the application loads apart from the
  framework and installs once, across all components: per component its styles, icons and
  options, the design's specification of sizes and states, and its theme, a stylesheet of its color
  roles. The application switches the presets of the theme at any time at run time. A design holds
  no logic.

![An application imports its components from the Facet framework, which registers the tags and
holds behavior, binding, frames and internal parts. Apart from it, the application loads one
design, Material 3, Compact, Carbon, a derived one or one of its own, which plugs into every
component. The application switches the theme of the design at run time. Without a design the
components render headless.](docs/framework-and-designs.svg)

You can:

- use one of the three designs: Material 3, a compact design for workspaces, or
  [Carbon](https://carbondesignsystem.com), see [Install](#install);
- give a single component a look of its own, or derive a design from one of them, see
  [Replace an entry](#replace-an-entry) and [Derive a design](#derive-a-design);
- build a design of your own outside Facet, see [A design of your own](#a-design-of-your-own);
- use no design at all: the components then render headless, with every part named for
  `::part()`, and you bring the styles and colors, see [Without a design](#without-a-design).

Every design has the same components, with the same tags, properties and events
([DSGN-designs-share-one-interface](docs/adr/DSGN-designs-share-one-interface.md)): button, icon
button, segmented button, chip, text field, text area, number field, select, option field, date
field, date range field, time field, color field, file field, checkbox, checkbox area, file area,
chip area, switch, radio area, slider, range slider, list, tree, data table, tabs, breadcrumbs,
entry list, menu, dialog, tooltip, snackbar, badge, tag, progress and theme editor. To
change the design, you install another one. The rest of your code stays the same.

## Name
**Facet** (intended npm package `@hivevm/facet`, tag prefix `h5-`).

A facet is one of several faces of the same body. That is how the library is built:

- Every component has one behavior and can show different faces (design variants) on top of it.
- Specification, measurements and demo are further views of the same component.
- The name is short, abstract and not tied to a technology or a design system.

Note: There are other projects named Facet, including a web component library by Pulumi.
The name is therefore always used together with HiveVM. A trademark check is still pending.

## Using Facet
The components are custom elements. They work in every application framework and without one:
import them once, set data as properties, listen to events.

### Install
Install the framework, `@hivevm/facet`, and the package of one design, `@hivevm/facet-<design>`,
of the same version: the design names the framework as a peer dependency. Facet is not on npm yet.
Each [release](https://github.com/hivevm/facet/releases) has the package file of the framework,
`hivevm-facet-<version>.tgz`, and of every design, `hivevm-facet-<design>-<version>.tgz`, which
npm and Bun install from their addresses:

```sh
bun add https://github.com/hivevm/facet/releases/download/v0.2.0/hivevm-facet-0.2.0.tgz \
  https://github.com/hivevm/facet/releases/download/v0.2.0/hivevm-facet-compact-0.2.0.tgz
# or: npm install with the same two addresses
```

Use the address of a version: the lock file of your project keeps the checksum of the file, and an
address that later serves another file fails the next install. To update, install the address of the
next version. Or build the files yourself:

```sh
# in this repository: creates the file of the framework and one per design
bun run pack
# in your project (or npm install)
bun add ../facet/hivevm-facet-0.2.0.tgz ../facet/hivevm-facet-material-0.2.0.tgz   # Material 3
# or: … ../facet/hivevm-facet-compact-0.2.0.tgz
# or: … ../facet/hivevm-facet-carbon-0.2.0.tgz   # Carbon
```

Import the theme of the design once, install the design once, and import every component that you
use. The import registers its tag:

```js
import '@hivevm/facet-compact/theme.css';
import { install } from '@hivevm/facet/design';
import { compact } from '@hivevm/facet-compact';
import '@hivevm/facet/field-text';   // <h5-field-text>
import '@hivevm/facet/select';       // <h5-select>

install(compact);
```

Every design has the same tags, properties and events. To change the design, install the package
of another one and the line `install(…)` names it; the rest of your code stays as it is. A page
has one design at a time.

All designs accept the same values. Compact has fewer looks and shows the closest one:

| Component | Value | In compact |
|---|---|---|
| button | `variant="elevated"` | like `outlined`; `tonal` is a neutral filled button in the color of the text ([DSGN-compact-suits-workspaces](docs/adr/DSGN-compact-suits-workspaces.md)) |
| button | `size` | one size |
| icon button | `variant="filled"`, `"tonal"`, `"outlined"` | like `standard` |
| text field, text area, number field, select, option field, date field, date range field, time field, color field, file field, chip area, checkbox area, radio area | `variant="filled"` | like `outlined` |
| chip | `variant="elevated"` | like `outlined` |
| tabs | `variant="secondary"` | like `primary` |

Carbon shows the values in its own way, see
[DSGN-designs-share-one-interface](docs/adr/DSGN-designs-share-one-interface.md): the button
variants are primary, secondary, tertiary and ghost, the fields have one look.

Without a `variant`, each design uses its own default: a button is `filled` in Material and Carbon
and `outlined` in compact.

With the npm package, a bundler such as Vite or Bun resolves the imports; without one, use the
browser bundle below. Current browsers only, see
[OPS-current-browsers](docs/adr/OPS-current-browsers.md).

### Typeface
Each design brings its typeface: Roboto in Material, Inter in compact, IBM Plex Sans in Carbon, as
variable fonts in woff2 with their licence, the SIL Open Font License 1.1 (`fonts/*-OFL.txt`). IBM
Plex Sans comes unchanged from IBM, with the Reserved Font Name "Plex". `theme.css` imports
`typeface.css`, which declares them, so nothing else is needed, and nothing is loaded from another
host. A browser loads only the files of the scripts on a page, for example Latin. If you replace the
`theme.css` of the package, keep its first line, `@import url("typeface.css");`.

`--h5-compact-typeface`, `--h5-carbon-typeface` and `--md-ref-typeface-plain` remain for a typeface
of your own, for example that of your brand. The files of the design are then not loaded. See
[OPS-framework-and-design-packages](docs/adr/OPS-framework-and-design-packages.md).

### Presets
`theme.css` is the baseline of the design. `themes.css`, in the package and in the browser bundle,
adds the presets of the catalog, each in light and dark. A page loads it after `theme.css` and
chooses a preset with an attribute on the root; it can change it at any time, and every component
follows at once. Without the attribute, `theme.css` applies.

| Design | `data-h5-theme` |
|---|---|
| Material | `teal`, `green`, `blue`, `orange` |
| Compact | `blue`, `slate`, `forest`, `violet`, `cobalt` |
| Carbon | `gray`, `purple`, `teal`, `magenta` |

```js
import '@hivevm/facet-compact/theme.css';
import '@hivevm/facet-compact/themes.css';
document.documentElement.dataset.h5Theme = 'cobalt';   // delete it for the baseline
```

The names stay from release to release, so a page may store the choice of its user. The colors are
those of the theme page of the catalog. See
[DSGN-themes-from-palettes](docs/adr/DSGN-themes-from-palettes.md).

### Replace an entry
A design is an object with an entry per component: its `styles`, and where it needs them the
`defaults` of properties the page does not set, the `icons` the component names by their meaning,
and `options`. Its type is `Entry<'<name>'>` of `@hivevm/facet/design`, which knows the defaults,
icons and options of each component, so that a misspelt one does not compile. Every design package
exports its entries one by one, `@hivevm/facet-<design>/<name>`; the three of the entry list come
from `<design>/entry-list`. To change one component on every page, install a copy of the design with
that entry replaced, here with rounder buttons:

```ts
import { css } from 'lit';
import { install } from '@hivevm/facet/design';
import { compact } from '@hivevm/facet-compact';
import { button } from '@hivevm/facet-compact/button';

install({
  ...compact,
  button: { ...button, styles: [button.styles, css`button { border-radius: 16px; }`] },
});
```

For a look that does not start from the design, build the entry on the frame of the component,
`@hivevm/facet/<name>/frame`, the structure that every design shares. The entry then has to meet
WCAG 2.2 AA itself (focus, states, contrast, a target of at least 24 px, forced colors); the tests
of Facet check only its own designs:

```ts
import { css } from 'lit';
import type { Entry } from '@hivevm/facet/design';
import { buttonFrame } from '@hivevm/facet/button/frame';

export const button: Entry<'button'> = {
  styles: [buttonFrame, css`
    button { justify-content: center; gap: 8px; min-height: 32px; padding: 0 16px; border: 0;
      border-radius: 16px; background: #00658f; color: white; font: inherit; }
    button:focus-visible { outline: 2px solid #00658f; outline-offset: 2px; }
    :host([disabled]) button { opacity: .45; }
    @media (forced-colors: active) { button { border: 1px solid ButtonText; } }
  `],
};
```

### Derive a design
A derived design is such a composition in a module of its own. The looks that several entries of a
design share are entry points too, `@hivevm/facet-<design>/looks/<look>`, such as the color roles of
Compact in `looks/css`:

```ts
import { css } from 'lit';
import type { Design } from '@hivevm/facet/design';
import { compact } from '@hivevm/facet-compact';
import { badge } from '@hivevm/facet-compact/badge';
import { button } from '@hivevm/facet-compact/button';
import { color } from '@hivevm/facet-compact/looks/css';

/** Compact, with filled, round buttons and badges in its warning color. */
export const brand: Design = {
  ...compact,
  button: { ...button, defaults: { variant: 'filled' }, styles: [button.styles, css`button { border-radius: 16px; }`] },
  badge: { ...badge, styles: [badge.styles, css`[part~="small"] { background: ${color('warning')}; }`] },
};
```

The application installs it as any other, `install(brand)`, and loads the theme of Compact. Its own
colors are set after it, for example `:root { --h5-compact-accent: #00658f; }`, or chosen with a
[preset](#presets).

### A design of your own
A design of your own is a package of its own that exports a `Design`: an entry per component, under
the name its binding gives as `static component`, mostly the name of its folder, such as `badge` or
`field-text`; the entry list has three, `entry-list`, `entry` and `entry-group`. Each entry builds
on the frame of its component and on `@hivevm/facet/css`. A component without an entry renders
headless. The package names `@hivevm/facet` as a peer dependency of the version it was built for,
and Lit. The designs of Facet, in `designs/`, are built that way: `designs/compact/design.ts` lists
every entry.

### Without a design
Import the components and install nothing. Each one renders headless, as the framework draws it:
the controls and colors of the system (`Canvas`, `CanvasText`, `Highlight`, …), light or dark as the
`color-scheme` of the page, at least 24 px high, also in forced colors. A state that a design shows
with an icon, such as a checked checkbox, is shown by shape. Every part is named for `::part()`, so
your CSS gives the look:

```js
import '@hivevm/facet/button';
import '@hivevm/facet/select';
```

```css
h5-button::part(button) { border-radius: 4px; }
h5-button::part(button):focus-visible { outline: 2px solid #00658f; }
```

The parts of a component are named in the markup of its binding,
`components/<category>/<name>/element.ts`; under "No design" the catalog shows every component
without a design. Headless, the theme editor has one palette and sets `--h5-accent` on its target,
for your CSS to use. The release has a browser bundle without a design too,
`facet-headless-<version>.tar.gz`.

### Without a bundler
Each release has, per design, a self-contained browser bundle: ES modules that a browser loads as
they are, with Lit included. Download `facet-<design>-<version>.tar.gz` from the release, check it
against the `SHA256SUMS` of the release, unpack it and serve it with your page. The files are served
from your own server: GitHub serves release assets as downloads, which a browser does not run as
scripts.

```sh
sha256sum -c --ignore-missing SHA256SUMS && tar -xzf facet-compact-0.2.0.tar.gz
cd facet-compact-0.2.0 && sha256sum -c SHA256SUMS   # every file of the bundle
```

```html
<link rel="stylesheet" href="facet-compact-0.2.0/theme.css">
<script type="module" src="facet-compact-0.2.0/facet.js"></script>
<!-- or only some: -->
<script type="module" src="facet-compact-0.2.0/select.js"></script>
<script type="module" src="facet-compact-0.2.0/dialog.js"></script>
```

Each release also has its files without the version, `facet-<design>.tar.gz`,
`facet-headless.tar.gz`, `hivevm-facet.tgz` and `hivevm-facet-<design>.tgz`, so that a script can
fetch the newest one from an address that stays,
`https://github.com/hivevm/facet/releases/latest/download/facet-compact.tar.gz`. It points to the
newest release that is not a pre-release (such as `v0.1.0-rc.1`): pre-releases only have the
addresses of their version. Check what it fetched against the `SHA256SUMS` of the same address, and
keep the files with your project.

`facet.js` registers every component, `<name>.js` one of them. What they share, Lit among it, lies
in `chunks/`, so that a tag is registered and Lit loaded once, whichever entries a page loads. The
files are not minified, so that a copy can be read. Licences of facet, Lit and the typeface are in
the bundle. `bun build.ts browser` builds the bundles in `dist/browser` and the archives in
`dist/release`; `bun build.ts release` all assets of a release, with the package files.

Do not load the bundle and the npm package on the same page: both register the same tags, and there
would be two copies of Lit. The bundle is also no way to extend a component with `css` from `lit`:
that needs the npm package, which shares Lit with your project.

Every component meets [WCAG 2.2](https://www.w3.org/TR/WCAG22/), level AA, in every design and
theme: keyboard, screen readers, contrast, target size and forced colors. Your page is up to you:
give every field a `label` or `aria-label`, see
[ACC-wcag-in-the-framework](docs/adr/ACC-wcag-in-the-framework.md). `aria-label`, `aria-labelledby`,
`aria-describedby` and `aria-description` on a component reach the control in its shadow root, also
with ids of your page: a field without `label` is named by them, and a text beside a control
describes it, after its own supporting text. See
[ACC-names-from-page](docs/adr/ACC-names-from-page.md).

### Bind data
| Component | Property | Events |
|---|---|---|
| text field, text area, date field, time field, color field | `value` | `input` while typing or choosing, `change` when completed |
| date range field | `start`, `end` | `input` while typing or choosing, `change` when completed or when the end is chosen |
| number field | `value` (number as text, `1234.5`) | `input` when the number changes, `change` when completed |
| option field | `value`; with `multiple` also `values` (array) | `input`, then `change` on selection or when left |
| select | `value`; with `multiple` also `values` (array) | `input`, then `change` on selection |
| radio area, segmented button, tabs | `value` | `input`, then `change` on selection |
| slider | `value` (number) | `input` while dragging, `change` on release |
| range slider | `start`, `end` (numbers) | `input` while dragging, `change` on release |
| checkbox, switch | `checked` | `input`, then `change` |
| checkbox area | `value` (array) | `input`, then `change` |
| chip area | `values` (array), `value` (the first one) | `input`, then `change` when a value is added or removed |
| file field | `file` (a `File` or `null`) | `input`, then `change`, when the file is chosen, replaced or removed |
| general field | `value`, of the kind its `type` has | those of the component inside |
| file area | `files` (array of `File`) | `input`, then `change`, on every file added or removed |
| list | `value`, `values` (array) | `input`, then `change` on selection |
| tree | `value`, `values` (array), `items`, `expanded` (array) | `input`, then `change` on selection; `toggle` when a node is expanded or collapsed |
| data table | `values` (array of row keys), `value`; `sortKey`, `sortDirection`, `page`; data in `columns`, `rows` | `input`, then `change` on selection; `sort` and `page` when they change |
| chip | `selected` | `input`, then `change`; `remove` |
| progress, badge | `value` | none |
| tag | none, the text is its content | none |
| menu | none | `action`, with `event.detail.value` |
| entry list | none; `current` on an entry, set by the page; `open` on a group that folds | `action`, with `event.detail.value`; cancelable, then a link is not followed; `toggle` from a group that folds |
| breadcrumbs | none | `action`, with `event.detail.value` and `index`; cancelable, then a link is not followed |
| dialog | `returnValue`, after `show()` | `closed` |
| snackbar | none, open it with `show("Saved")` | `action`, `closed` |
| theme editor | `value` (own colors by palette, `{ primary: "#006a6a" }`), `css` to read | `input` while choosing, `change` when completed or reset |

```js
const field = document.querySelector('h5-field-text');
field.value = user.name;                                             // data to field
field.addEventListener('change', () => { user.name = field.value; }); // field to data
```

Setting a property does not trigger an event. The value of date and time fields always has the
format `2025-05-14` or `14:30`, that of a number field `1234.5` and that of a color field `#6750a4`,
regardless of how it is shown. It is empty while the input is not complete, or not a value of the
field.

**Lists** are `<option>` children. They can change at any time:

```js
select.replaceChildren(...countries.map(({ name, code }) => new Option(name, code)));
```

**Forms** treat the fields like native ones, with `name`, `required`, validation, reset and
`FormData`:

```html
<form>
  <h5-field-text name="name" label="Name" required></h5-field-text>
  <h5-field-date name="arrival" label="Arrival" min="2025-05-01"></h5-field-date>
  <h5-button type="submit">Save</h5-button>
</form>
```

A reset of the form returns every field to its attribute `value` (for the date range field `start`
and `end`), as a native `<input>` does, and empties a field without one. Text field and text area
returned to empty before.

The form learns a value as soon as it is set, as with a native control: a script may set `value` (or
`checked`, `values`, `start`, `end`, `files`, `file`) and call `form.requestSubmit()` or
`checkValidity()` right after, without waiting for the component to update
([ARCH-form-value-at-once](docs/adr/ARCH-form-value-at-once.md)).

The fields that type text take `readonly`, as a native input: the value is shown, can be selected
and is sent, but not changed, and the field stays in the tab order. The text field takes `pattern`,
explained by `title` in its message, and every typed field passes `spellcheck`, `autocapitalize`,
`autocomplete` and `inputmode` on to its input. There is no `placeholder`: an example belongs in the
supporting text. See [CMP-read-only-and-hints](docs/adr/CMP-read-only-and-hints.md) and the
attributes on the page of each field, under "Framework" in the catalog.

**Errors** from your application or server: `field.error = 'Already taken'`. The field is invalid
until you set `error` to an empty string.

**Forms built from data** take the general field. `<h5-field>` creates the field, area or select of
its `type` and passes the properties on. Import it and each component that the data may ask for:

```js
import '@hivevm/facet/field';
import '@hivevm/facet/field-number';

const field = document.createElement('h5-field');
Object.assign(field, { type: 'number', name: 'guests', label: 'Guests', settings: { min: 1 } });
document.querySelector('form')?.append(field);
```

Its types and the `value` of each stand on its page in the catalog, see
[CMP-field-by-type](docs/adr/CMP-field-by-type.md). In a form written by hand, take the component
itself.

### Arrange components
The attribute `layout` arranges the children of any element, the same in every design, once the page
has imported the layout, `@hivevm/facet/layout-anchor` or `@hivevm/facet/layout-column`. Your CSS
wins over it. The anchor layout ties each child to the sides it names, for a page that fills the
window:

```html
<body layout="anchor" style="margin: 0; height: 100dvh">
  <header anchor="top left right" height="3.5rem">…</header>
  <main anchor="fill" top="3.5rem" style="overflow: auto; outline-offset: -3px" tabindex="0">…</main>
  <h5-button anchor="bottom:16 right:16">Add</h5-button>
</body>
```

A child may also have a `width` and a `height`. The container takes no height from its children, so
give it one. The dialog and the tabs take `layout` for their content.

![Four sketches of the anchor layout. An item has four anchors, one per side of the container.
Without anchors, or with fill, it covers the container. Tied on one side of an axis it keeps the
size of its content, tied on both it is stretched between them. Put together, a bar, a navigation,
and a content that scrolls by itself fill the window.](docs/layout-anchor.svg)

The column layout stands its children one below the other, each as wide as the column. A child that
is hidden or empty leaves no gap. With a height, the column scrolls up and down:

```html
<div layout="column" gap="16" height="20rem">
  <h5-field-text label="Name"></h5-field-text>
  <h5-field-text label="Street"></h5-field-text>
</div>
```

![Three sketches of the column layout. Without a height, the column ends with its last item: each
item is as wide as the column and as high as its content, with the gap between them. An item that is
hidden or has no height takes no place and leaves no second gap. With a height, the column scrolls
up and down while its items are higher, never to the side.](docs/layout-column.svg)

The row is a component, `@hivevm/facet/row`. It splits its width into twelve columns, and each child
names in `columns` how many it takes, also per width of the row: `sm` from 576 px, `md` from 768,
`lg` from 1024, `xl` from 1280, `2xl` from 1536. Children without `columns` share what is left, and
`auto` is as wide as the content. `offset` leaves columns empty before a child, also per width.

```html
<h5-row gap="16">
  <h5-field-text columns="12 md:8" label="Street"></h5-field-text>
  <h5-field-text columns="12 md:4" label="Number"></h5-field-text>
</h5-row>
```

`gap` is the distance between the lines. `align` and `justify` place the children in them, and
`align-self` one child. The row takes the width of its container and none from its children,
so in a dialog your CSS gives it one: `h5-dialog > h5-row { width: 30rem; max-width: 100% }`.

![Four sketches of the row. Twelve equal columns with a gutter of 24 pixels between them, and below
them children that take 3, 6, and 3 columns, a child of 8 columns beside one that takes what is
left, and children that share the row equally. The same three children with columns 12, md:6, and
lg:4 stand below each other in a narrow row, two in a line in a medium row, and three in a line in a
wide row. Children of different heights at the start, in the center, and at the end of a line, and
two children in the center of the row and at its two ends. A child of 4 columns after 4 empty ones,
two children of 4 columns with 2 empty ones before each, and a child as wide as its content beside
one that takes what is left.](docs/layout-row.svg)

### Languages
The components show their own texts, such as "Required field", "Cancel" or the names of buttons for
screen readers, in the language of the page: the `lang` of the component or of the closest element
around it, otherwise the language of the browser. English is built in. Add other languages once,
before or after the components are shown:

```js
import { defineMessages } from '@hivevm/facet/messages';

defineMessages('de', {
  required: 'Pflichtfeld',
  tooLong: (max) => `Höchstens ${max} Zeichen`,
  format: (example) => `Format: ${example}`,
  dateFields: { day: 'TT', month: 'MM', year: 'JJJJ' },
  cancel: 'Abbrechen',
  // …
});
defineMessages('de-CH', { /* only what differs from de */ });
```

Missing texts come from the base language (`de` for `de-CH`), then from English, and
`defineMessages('en', …)` changes the English ones. With TypeScript, `Messages` names every text.
Dates, times and numbers are written by `Intl` in the format of the locale, that needs no table.

### React
From version 19 on. `onInput` and `onChange` work as usual:

```jsx
<h5-field-text label="Name" value={name} onInput={(e) => setName(e.currentTarget.value)} />
<h5-checkbox aria-label="Active" checked={active} onChange={(e) => setActive(e.currentTarget.checked)} />
<h5-select label="Country" value={code} onChange={(e) => setCode(e.currentTarget.value)}>
  {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
</h5-select>
```

With TypeScript, add this file once, for example as `facet.d.ts`. It covers all components that you
import:

```ts
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type Facet = {
  [Tag in keyof HTMLElementTagNameMap as Tag extends `h5-${string}` ? Tag : never]:
    DetailedHTMLProps<HTMLAttributes<HTMLElementTagNameMap[Tag]>, HTMLElementTagNameMap[Tag]>
    & Partial<Omit<HTMLElementTagNameMap[Tag], keyof HTMLElement>> & { name?: string };
};
declare module 'react' {
  namespace JSX { interface IntrinsicElements extends Facet {} }
}
```

### Vue
Tell the compiler that the tags are custom elements:
`isCustomElement: (tag) => tag.startsWith('h5-')` in `compilerOptions`
([Vue documentation](https://vuejs.org/guide/extras/web-components.html)).

```html
<h5-field-text label="Name" v-model="name"></h5-field-text>
<h5-checkbox aria-label="Active" :checked="active" @change="active = $event.target.checked"></h5-checkbox>
<h5-select label="Country" :value="code" @change="code = $event.target.value">
  <option v-for="c in countries" :key="c.code" :value="c.code">{{ c.name }}</option>
</h5-select>
```

### Angular
Add `CUSTOM_ELEMENTS_SCHEMA` to the `schemas` of the component:

```html
<h5-field-text label="Name" [value]="name" (input)="name = $any($event.target).value"></h5-field-text>
```

### Svelte
From version 5 on, no configuration is needed. `bind:value` is only for native fields, so set the
property and listen to the event:

```svelte
<h5-field-text label="Name" value={name} oninput={(e) => (name = e.currentTarget.value)}></h5-field-text>
<h5-checkbox aria-label="Active" checked={active} onchange={(e) => (active = e.currentTarget.checked)}></h5-checkbox>
<h5-select label="Country" value={code} onchange={(e) => (code = e.currentTarget.value)}>
  {#each countries as c (c.code)}<option value={c.code}>{c.name}</option>{/each}
</h5-select>
```

### TypeScript
Types are part of the package. Importing a component also makes its tag known:

```ts
import '@hivevm/facet/slider';
import type { MenuActionDetail } from '@hivevm/facet/menu';

const slider = document.querySelector('h5-slider')!;   // H5Slider
slider.value = 40;
```

All properties, events and keys of a component are on its page in the catalog (`bun run dev`),
under "Framework", its look under the name of the design, its theme under "Themes" below. The
pickers that fields open (calendar, date range, time picker, color picker, option list) have their
own pages under "Pickers".

### Extend a component
For other colors, override the variables of the theme in your CSS. For another look of every
`h5-<name>` of the page, replace its entry in the design, see [Replace an entry](#replace-an-entry).
For your own behavior or look under a tag of your own, extend the class and register it:

```ts
import { H5FieldText } from '@hivevm/facet/field-text';

export class EmailField extends H5FieldText {
  constructor() {
    super();
    this.label = 'Email';
    this.addEventListener('change', () => {
      this.error = !this.value || this.value.includes('@') ? '' : 'Not an email address';
    });
  }
}
customElements.define('my-email-field', EmailField);

// TypeScript only: makes the tag known
declare global {
  interface HTMLElementTagNameMap { 'my-email-field': EmailField }
}
```

To change styles, add your own to those of the component. This needs Lit in your project
(`bun add lit`):

```ts
import { css } from 'lit';
import { H5Button } from '@hivevm/facet/button';

export class SaveButton extends H5Button {
  static styles = [...H5Button.styles, css`button { border-radius: 4px; }`];
}
customElements.define('my-save-button', SaveButton);
```

A subclass can also use the behavior of the component, `this.behavior`: its `state` and its actions,
for example `select(index)` of the select.

```ts
import { H5Select } from '@hivevm/facet/select';

export class CountrySelect extends H5Select {
  get isOpen() { return this.behavior.state.open; }
}
```

For a look of your own, which does not start from the design you installed, extend the binding
`<name>/element`. It has the behavior, properties, events, form, keyboard, ARIA and markup, and its
headless look as its styles, but no icons. Unlike `@hivevm/facet/select`, it does not register
`h5-select`:

```ts
import { css, svg } from 'lit';
import type { DesignIcon } from '@hivevm/facet/design';
import { SelectElement } from '@hivevm/facet/select/element';

export class MySelect extends SelectElement {
  static styles = [css`[part="field"] { border: 1px solid; }`];
  // The icons of the select by their meaning, drawn in a box of 24 × 24.
  protected override readonly designIcon: DesignIcon<'select'> = (name) =>
    ({ expand: svg`<path d="M7 10l5 5 5-5z"/>`, collapse: svg`<path d="M7 14l5-5 5 5z"/>` })[name];
}
customElements.define('my-select', MySelect);
```

The behavior alone is in `<name>/behavior`, without Lit and without the DOM, for example
`SelectBehavior` for your own element or for tests.

- Rely on properties, events, public methods such as `show()`, on `behavior` and on `texts`.
  Everything else marked `protected` or `private` can change with any version.
- Errors of a behavior are codes, for example `{ code: 'required' }`. `this.texts.problem(error)`
  writes them in the language of the page, `this.texts.messages` has every other text.
- Your own styles come after those of the design, whose selectors and sizes differ from design to
  design. Check them again after changing the design.

## Developing Facet
Prerequisites: Docker or Podman and an editor with dev container support.

1. Unpack the zip and open the folder in VS Code
2. Choose "Reopen in Container"
3. Press F5 to start the demo ("Demo" in "Run and Debug"); the browser opens by itself. Shift+F5
   stops it. Without VS Code: `bun run dev`, then open http://localhost:3001

## Build, Test & Run

- **Build:** `bun run build` (the packages in `dist/`), `bun build.ts release` (every asset of a
  release)
- **Test:** `bun test`
- **Lint:** `bun run typecheck`
- **Run:** `bun run dev`, then open http://localhost:3001

In detail:

```sh
bun run dev          # catalog with demo (restart after changes to .md files)
bun test             # behavior and specification; with browsers also the tests
                     # in Chromium, Firefox and WebKit (*.browser.test.ts)
bunx playwright-core install chromium-headless-shell firefox webkit
                     # the browsers for those, once; each one missing is skipped
bun run typecheck    # check TypeScript
bun run build:demo   # standalone HTML files in catalog/dist
bun run build        # the packages of the three designs in dist/
bun run pack         # the same, and their package files (.tgz) in this folder
bun build.ts browser # browser bundles in dist/browser, release archives and
                     # SHA256SUMS in dist/release
bun build.ts release # every asset of a release in dist/release: bundles and package
                     # files, also without the version, and SHA256SUMS
```

On GitHub every pull request and every push to `main` runs `nuc gate` without a browser; for a
pull request that is ready for review a second job runs the tests in all three browsers
(`.github/workflows/checks.yml`,
[OPS-tests-in-two-gate-jobs](docs/adr/OPS-tests-in-two-gate-jobs.md)). There, a virtual screen
reader goes through the items of issue #30 in Chromium
([ACC-checked-by-tools](docs/adr/ACC-checked-by-tools.md)). The screen reader check with
NVDA and VoiceOver has a pipeline of its own: every two months, and by hand with Actions, "Screen
readers", "Run workflow", or `gh workflow run screen-readers.yml`
([ACC-checked-by-tools](docs/adr/ACC-checked-by-tools.md)). How to run it on your own
machine, or to check by hand: [test/screen-reader/README.md](test/screen-reader/README.md).

## Structure
How the parts work together, and how to add a design or a component:
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

- components/<category>: the components by purpose, controls, views, widgets and containers,
  see [CMP-control-groups](docs/adr/CMP-control-groups.md); fields are named
  `field-<type>`, areas `area-<type>`
  ([CMP-field-and-area-names](docs/adr/CMP-field-and-area-names.md))
- components/<category>/<name>/spec/behavior.json: the specification of the behavior
- components/<category>/<name>/behavior.ts: state, actions, reactions
- components/<category>/<name>/element.ts: binding of the behavior to the element (properties,
  events, form, keyboard)
- components/shared: the base classes of the categories and common parts of similar components, for
  example of select and menu
- designs/material, designs/compact, designs/carbon: the package of each design, a workspace of the
  repository: per component `<category>/<name>.ts` (rendering with Lit) and `<category>/<name>.json`
  (anatomy, colors, states, measurements), the looks that its components share, its icons, and
  `theme.css`
- build.ts: builds one package per design, including its package.json; build/: the browser bundles
  and the typeface of each design
- designs/<design>/theme.css: the only places with color values (Material 3 baseline, compact
  design, Carbon White and Gray 100)
- catalog/themes: computes further themes for each design, demo only
- docs/adr: architecture decisions

## Themes
The switch in the app bar shows the whole catalog in the compact, the Material or the Carbon design:
components, measurements, colors and themes. Every page also lets you select a theme and switch
between light, dark and system. The start page of a design shows every component under its name,
in its variants. The menu leads to it and to the theme page.

Themes belong to a design. The theme page configures your own:
- Material: source color, style, contrast and optional own colors
- Compact: accent color and tint of the grays
- Carbon: accent family and the pair of Carbon themes, White and Gray 100 or Gray 10 and Gray 90

Every color is a tone of a tonal palette, in Carbon a step of the IBM color palette. The theme page
shows which one, and the CSS names it behind each color:

```css
--md-sys-color-primary: light-dark(#6750a4, #d0bcff); /* primary 40, primary 80 */
```

The presets are also in the packages and bundles, as `themes.css`, see Presets above. Saved themes
stay in the browser. To ship one, replace `designs/material/theme.css`, `designs/compact/theme.css`
or `designs/carbon/theme.css` with the exported CSS.

In an application, `<h5-theme-editor>` lets people change the colors themselves: one color per
palette of the design, eight in Material, five in compact and five in Carbon. It keeps the tones (in
Carbon the steps) of the theme file, see [DSGN-theme-editor](docs/adr/DSGN-theme-editor.md).

## References
- [Material Design 3](https://m3.material.io): design system
- [Material Web on GitHub](https://github.com/material-components/material-web): Google's web
  components for Material 3
- [Material Web catalog](https://material-web.dev): documentation and demos, model for the structure
  of our catalog
- [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/): model for
  the theme page
- [Material Color Utilities](https://github.com/material-foundation/material-color-utilities):
  computes the color roles

## Template

- **Template release:** v0.19.0 — the release of [NUC](https://github.com/hivevm/nuc) this
  repository carries; a project moves the line when it takes up a later one
  ([NUC-releases-are-semver-tags §5](docs/adr/NUC-releases-are-semver-tags.md)).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the workflow (specification- and ADR-driven, small
reviewable changes), the project layout, the Dev Container, the coding agents, the git hooks, the
integration branches, and the repository settings, and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
for the community standards we expect of everyone taking part. Security issues: please follow
[`SECURITY.md`](SECURITY.md) instead of opening a public issue.

## License

Released under the Apache License 2.0. See [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).
