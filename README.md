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
  framework and installs once, across all components: per component a template and styles, the
  design's specification of sizes and states, and its theme, a stylesheet of its color roles. The
  application switches the presets of the theme at any time at run time. A design holds no logic.

![An application imports its components from the Facet framework, which registers the tags and
holds behavior, binding, frames and internal parts. Apart from it, the application loads one
design, Material 3, Compact, Carbon, a derived one or one of its own, which plugs into every
component. The application switches the theme of the design at run time. Without a design the
components render headless.](docs/framework-and-designs.svg)

> **Status:** this is the architecture Facet is moving to. The framework and each design are
> packages of their own, and the framework registers the tags. The catalog does not yet show the
> components without a design.

Once the code has moved, you can:

- use one of the three designs: Material 3, a compact design for workspaces, or
  [Carbon](https://carbondesignsystem.com);
- give a single component a look of its own, or derive a design from one of them;
- build a design of your own outside Facet;
- use no design at all: the components then render headless, with every part named for
  `::part()`, and you bring the styles and colors.

Every design has the same components, with the same tags, properties and events
([DSGN-designs-share-one-interface](docs/adr/DSGN-designs-share-one-interface.md)): button, icon
button, segmented button, chip, text field, text area, number field, select, option field, date
field, date range field, time field, color field, file field, checkbox, checkbox area, file area,
chip area, switch, radio area, slider, range slider, list, tree, data table, tabs, breadcrumbs,
entry list, menu, dialog, tooltip, snackbar, badge, tag, progress and theme editor. To change the
design, you install another one. The rest of your code stays the same.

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
bun add https://github.com/hivevm/facet/releases/download/v0.1.0/hivevm-facet-0.1.0.tgz \
  https://github.com/hivevm/facet/releases/download/v0.1.0/hivevm-facet-compact-0.1.0.tgz
# or: npm install with the same two addresses
```

Use the address of a version: the lock file of your project keeps the checksum of the file, and an
address that later serves another file fails the next install. To update, install the address of the
next version. Or build the files yourself:

```sh
# in this repository: creates the file of the framework and one per design
bun run pack
# in your project (or npm install)
bun add ../facet/hivevm-facet-0.1.0.tgz ../facet/hivevm-facet-material-0.1.0.tgz   # Material 3
# or: … ../facet/hivevm-facet-compact-0.1.0.tgz
# or: … ../facet/hivevm-facet-carbon-0.1.0.tgz   # Carbon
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
| button | `variant="elevated"` | like `outlined`; `tonal` is a neutral filled button in the color of the text ([DSGN-compact-for-workspaces](docs/adr/DSGN-compact-for-workspaces.md)) |
| button | `size` | one size |
| icon button | `variant="filled"`, `"tonal"`, `"outlined"` | like `standard` |
| text field, text area, number field, select, option field, date field, date range field, time field, color field, file field, chip area, checkbox area, radio area | `variant="filled"` | like `outlined` |
| chip | `variant="elevated"` | like `outlined` |
| tabs | `variant="secondary"` | like `primary` |

Carbon shows the values in its own way, see
[DSGN-same-tags-every-design](docs/adr/DSGN-same-tags-every-design.md): the button variants are
primary, secondary, tertiary and ghost, the fields have one look.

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
[DSGN-themes-and-presets](docs/adr/DSGN-themes-and-presets.md).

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
[ACC-wcag-aa-everywhere](docs/adr/ACC-wcag-aa-everywhere.md). `aria-label`, `aria-labelledby`,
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
attributes on the page of each field.

**Errors** from your application or server: `field.error = 'Already taken'`. The field is invalid
until you set `error` to an empty string.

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

All properties, events and keys of a component are on its page in the catalog (`bun run dev`), its
theme under "Themes" below. The pickers that fields open (calendar, date range, time picker, color
picker, option list) have their own pages under "Pickers".

### Extend a component
For other colors, override the variables of the theme in your CSS. For your own behavior or look,
extend the class and register it with a tag of your own:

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
import { SelectElement } from '@hivevm/facet/select/element';

export class MySelect extends SelectElement {
  static styles = [css`[part="field"] { border: 1px solid; }`];
  // The icons the binding names by their meaning, drawn in a box of 24 × 24.
  protected designIcon(name: string): unknown {
    return ({ expand: svg`<path d="M7 10l5 5 5-5z"/>`, collapse: svg`<path d="M7 14l5-5 5 5z"/>` } as Record<string, unknown>)[name];
  }
}
customElements.define('my-select', MySelect);
```

The behavior alone is in `<name>/behavior`, without Lit and without the DOM, for example
`SelectBehavior` for your own element or for tests.

- Rely on properties, events, public methods such as `show()`, on `behavior` and on `texts`.
  Everything else marked `protected` or `private` can change with any version.
- Errors of a behavior are codes, for example `{ code: 'required' }`. `this.texts.problem(error)`
  writes them in the language of the page, `this.texts.messages` has every other text.
- Your own styles depend on the design, because the parts inside a component can differ. Check them
  again after changing the design.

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
[OPS-tests-in-two-gate-jobs](docs/adr/OPS-tests-in-two-gate-jobs.md)). The screen reader check with
NVDA and VoiceOver has a pipeline of its own: every two months, and by hand with Actions, "Screen
readers", "Run workflow", or `gh workflow run screen-readers.yml`
([ACC-checked-by-machines](docs/adr/ACC-checked-by-machines.md)).

## Structure
How the parts work together, and how to add a design or a component:
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

- components/<category>: the components by category, actions, values, views, containers and others,
  see [CMP-component-categories](docs/adr/CMP-component-categories.md) and
  [CMP-component-categories](docs/adr/CMP-component-categories.md); fields are named `field-<type>`,
  areas `area-<type>` ([CMP-field-and-area-names](docs/adr/CMP-field-and-area-names.md))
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
The switch in the app bar shows the whole catalog in the Material, the compact or the Carbon design:
components, measurements, colors and themes. Every page also lets you select a theme and switch
between light, dark and system.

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

- **Template release:** v0.18.0 — the release of [NUC](https://github.com/hivevm/nuc) this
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
