# Architecture — Facet

> The system **as it stands today**: the parts it is built from, what each is responsible for, and
> how they fit together. It holds no rule and no decision. It names the ADR behind each structural
> choice; where it disagrees with an accepted ADR, the ADR is right and this document is stale. It
> is updated in the same change as the structure it describes
> ([NUC-documents-are-fixed](adr/NUC-documents-are-fixed.md)).
>
> **Last design revision:** 2026-12-28, due after 150 changes. The number is this project's to set
> ([NUC-design-is-revised §4](adr/NUC-design-is-revised.md)).

Facet separates what a component does from how it looks. Every component has one implementation of
its behavior and binding. Each design (Material 3, compact, Carbon) adds a renderer on top, which
extends the binding and registers the tag. An application installs the package of one design.

[ARCH-framework-and-designs](adr/ARCH-framework-and-designs.md) states the target: the application
uses the framework directly, the framework registers the tags, and one design plugs in across all
components. Without a design the components render headless.

![An application imports its components from the Facet framework, which registers the tags and
holds behavior, binding, frames and internal parts. Apart from it, the application loads one
design, Material 3, Compact, Carbon, a derived one or one of its own, which plugs into every
component. The application switches the theme of the design at run time. Without a design the
components render headless.](framework-and-designs.svg)

Where the code stands apart from the target today:

- The design is on top for every component that is not on the design plugin yet: its renderer
  subclasses the binding and registers the tag (see "Layers"). Those listed in "Design plugin" are
  on it already and render headless without a design.
- The framework has no package of its own. It ships inside each design's package, and a design
  reaches only `<name>/behavior` and `<name>/element` from outside (see "Packages").
- Only some components have a `frame.ts`. Others repeat their structure in each renderer.
- The looks of a design are not entry points, so a design cannot be derived from another.
- There are no layout components yet.

This page is the overview. The reasons behind it are in the [architecture decisions](adr/), above
all [ARCH-behavior-apart-from-looks](adr/ARCH-behavior-apart-from-looks.md) and
[DSGN-same-tags-every-design](adr/DSGN-same-tags-every-design.md). Every component meets WCAG 2.2 AA
in every design, see [ACC-wcag-aa-everywhere](adr/ACC-wcag-aa-everywhere.md).

## Layers

```mermaid
flowchart BT
  behavior["Behavior<br>behavior.ts<br>state, actions, reactions"]
  element["Binding<br>element.ts<br>properties, events, form, keyboard, ARIA, markup,<br>the headless look of frame.ts"]
  tag["Tag<br>tag.ts<br>&lt;h5-dialog&gt;"]
  material["Material entry<br>designs/material/containers/dialog.ts"]
  compact["Compact entry<br>designs/compact/containers/dialog.ts"]
  carbon["Carbon entry<br>designs/carbon/containers/dialog.ts"]
  element -->|uses| behavior
  tag -->|extends| element
  material -.->|draws| element
  compact -.->|draws| element
  carbon -.->|draws| element
  materialSpec["designs/material/containers/dialog.json<br>+ designs/material/theme.css"] -.-> material
  compactSpec["designs/compact/containers/dialog.json<br>+ designs/compact/theme.css"] -.-> compact
  carbonSpec["designs/carbon/containers/dialog.json<br>+ designs/carbon/theme.css"] -.-> carbon
```

The framework registers the tag; the one design the application installs gives the entry that draws
it (see "Design plugin").

| Layer | File | Knows | Shared by all designs |
|---|---|---|---|
| Behavior | `components/<category>/<name>/behavior.ts`, described in `spec/behavior.json` beside it | neither Lit nor the DOM | yes |
| Binding | `components/<category>/<name>/element.ts` | the behavior, Lit, the browser | yes |
| Renderer or entry | `designs/<design>/<category>/<name>.ts` | the binding and its own design specification | no |
| Design specification | `designs/<design>/<category>/<name>.json` | color roles by name | no |
| Theme | `designs/<design>/theme.css` (not per component) | color values | no |
| Texts | `components/shared/messages.ts` (not per component) | every text, in English and the languages a project adds | yes |

The framework is `components/`; every file of a design is in its package, `designs/<design>/`
([ARCH-framework-and-designs](adr/ARCH-framework-and-designs.md) §9), a workspace of the
repository with a `package.json` of its own:

| In `designs/<design>/` | Contains |
|---|---|
| `<category>/<name>.ts` | the entry or the renderer of a component |
| `<category>/<name>.json` | its design specification ([ARCH-spec-beside-its-code](adr/ARCH-spec-beside-its-code.md)) |
| `<category>/<name>.md` | the description of its drawing, where it differs from the component's `<name>.md` |
| `pickers/<picker>.json`, `pickers/<picker>.md` | the same for a picker, which has no category |
| `css.ts`, `icons.ts`, `field.ts`, … | the looks that several components share, and the icons |
| `design.ts`, `plugin.ts` | the design with all its entries, and the bridge that installs it |
| `theme.css` | the colors |
| `package.json` | the workspace `@hivevm/facet-<design>` |

`build/places.ts` tells the build, the catalog and the tests where these files are.

Dependencies point in one direction only: a behavior never knows its element, an element never knows
its designs. `test/architecture.test.ts` checks every import:

| A file of the layer | may import |
|---|---|
| Behavior: `behavior.ts` and every file that says "Without Lit, without DOM" | behaviors only, no package. It also has to compile without the DOM. |
| Binding: `element.ts`, `tag.ts`, the bindings in `components/shared`, `components/shared/design.ts` | behaviors, bindings, neutral looks (the headless look of the frame), Lit |
| Neutral look: `frame.ts`, `components/shared/css.ts` | neutral looks, Lit |
| Design: `designs/<design>/` | all of the above, and only its own design and specification. Nothing in `components/` imports it. |
| Catalog: `catalog/`, `demo.ts` | everything. Nothing else imports it. |

### What happens on a key press
1. The binding receives the event and calls an action of the behavior, for example `move(1)`.
2. The behavior changes its state and reports it, with a reaction such as `change` if there is one.
3. The binding updates its properties, dispatches the reaction as an event and renders again.
4. The styles of the renderer show the new state.

## Design plugin

The badge, the button, the icon button, and the toggles, choices, sliders and progress of the
values (checkbox, switch, segmented button, checkbox area, radio area, slider, range slider,
progress), the text, number and file fields and areas (text field, text area, number field, file
field, file area), the chip, the fields with a picker (date field, date range field, time field,
color field), the choices of options (select, option field, chip area), the menu, the views (list,
tree, data table), the containers (dialog, tabs) and the navigation (breadcrumbs, entry list) are on
the design plugin of
[ARCH-framework-and-designs](adr/ARCH-framework-and-designs.md). The others follow, see
`docs/plan/design-plugin/`. A renderer that is not on it yet and shows a component that is, such as
a button, a chip or the menu of the breadcrumbs, imports the plugin of its design,
`designs/<design>/plugin`, which registers it; the layer test checks it.

| File | Contains |
|---|---|
| `components/shared/design.ts` | `DesignEntry` (the `styles` of one component; the `defaults` of its properties where the design's differ; `icons`, the icons the binding names by their meaning, such as `check` of the checkbox, as the content of an `<svg>` of 24 × 24 that the binding renders; `options`, choices the binding asks for by name, such as `circle` of the progress), `Design` (an entry per component name) and `install(design)`. An application installs one design once; installing it again does nothing, another one throws. |
| `components/shared/facet-element.ts` | `static component`, the name of the component in a design. When it is connected, the element takes the styles of the entry instead of those of the binding, and after them what a subclass adds to the binding's. Without an entry it renders headless, waits for `install` and takes them then. A subclass whose styles do not include all of the binding's keeps its own look. `static defaults` are the values of properties headless, such as the variant. The entry's replace them, for these properties only, even when the design is installed later, but never a value the page or a script set. `designIcon(name)` gives an icon of the entry, nothing headless; `option(name, own)` gives a choice of the entry or the binding's own. `designAdopted()` is called when the entry is adopted, also later; a binding that measures what it renders measures again there, as the breadcrumbs do. |
| `<name>/frame.ts` | the structure in every design, and the headless look: `currentColor` and system colors. |
| `<name>/element.ts` | the binding, with the headless look as `static styles`, and its markup: every part that any design draws, such as the touch target of the icon button and the state layer of the checkbox, which only Material draws, and the mark that only headless draws. A design hides the parts it does not draw. |
| `<name>/tag.ts` | the class `H5<Name>` on the binding, `customElements.define`, and the imports of the tags of the components its element renders in its shadow root, such as the chip of the file area, and the types its package entry exports, such as `MenuActionDetail` of the menu. Nothing else. |
| `designs/<design>/<category>/<name>.ts` | the entry of the design: the frame with the sizes of its specification, its colors, which parts it hides, its icons and options. No markup, no class, no tag. |
| `designs/<design>/design.ts` | the design, all its entries: for example `export const material: Design = { button, 'icon-button': iconButton, badge, … }`. |
| `designs/<design>/plugin.ts` | a bridge until the framework has a package of its own: installs the design and exports the tags, for the catalog, the packages and the bundles of a design. |

An entry can be replaced by composition, `install({ ...material, badge: mine })`, and a design
derived by spreading another one. Until the framework has a package of its own, only the headless
browser bundle exports `install`: a design's package installs its design when a component on the
plugin is imported. `test/design.test.ts` checks the registry, `test/badge.browser.test.ts` the
badge in every design, headless, with a design installed after it rendered and composed of
entries, and under subclasses. `test/actions.browser.test.ts` checks the button and the icon
button in every design and headless, and the defaults of a design installed later;
`test/values.browser.test.ts` the values on the plugin headless, their state shown by shape, the
icons and options of a design installed later, and the variant of each design.
`test/fields.browser.test.ts` the fields and the chip headless, and the icons of a design installed
later; `test/pickers.browser.test.ts` the fields with a picker headless, and the flow each design
chooses by its options; `test/options.browser.test.ts` select, option field, chip area and menu
headless; `test/views.browser.test.ts` list, tree and data table headless;
`test/containers.browser.test.ts` dialog, tabs, breadcrumbs and entry list headless.
`test/architecture.test.ts` fails on a role, ARIA, an event or focus in the entry of a component on
the plugin.

## Categories

Every component is in one of five categories, the folder `components/<category>/<name>`. Components
of a category behave alike, and their bindings share a base class in `components/shared`. See
[CMP-component-categories](adr/CMP-component-categories.md).

| Category | Components | Builds on |
|---|---|---|
| `actions`: trigger one action, without a value ([CMP-component-categories](adr/CMP-component-categories.md)) | button, icon button | `ControlElement`: part of a form, `disabled`. Both share `ButtonBehavior` ([CMP-icon-button-matches-button](adr/CMP-icon-button-matches-button.md)) |
| `values`: show one value or let people change it ([CMP-component-categories](adr/CMP-component-categories.md)) | segmented button, checkbox, checkbox area, switch, radio area, slider, range slider, text field, text area, number field, date field, date range field, time field, select, option field, color field, file field, file area, chip area, progress | `ControlElement`: part of a form, `disabled`, the focus goes inside. `FieldElement` adds `label`, `supporting`, `error` and `required`, the groups of [CMP-fields-share-anatomy](adr/CMP-fields-share-anatomy.md) the rest. Progress only shows a value and builds on `FacetElement` |
| `views`: show a set of data and select in it | list, tree, data table | `ViewElement`: `label`, `value` (the first selected entry), `values` (all of them), `disabled` |
| `containers`: organize other components | tabs, dialog | `FacetElement`. They have nothing else in common yet, tabs share the choice of an option with segmented button and radio area |
| `navigation`: lead to another place ([CMP-navigation-category](adr/CMP-navigation-category.md)) | breadcrumbs, entry list | `FacetElement` |
| `others`: not in a category yet | menu, tooltip, snackbar, theme editor, chip, badge, tag | `FacetElement`, the chip on `ControlElement` |

```mermaid
classDiagram
  LitElement <|-- FacetElement
  FacetElement <|-- ControlElement
  ControlElement <|-- FieldElement
  FieldElement <|-- TypedFieldElement
  TypedFieldElement <|-- PickerFieldElement
  PickerFieldElement <|-- DateTimeElement
  FieldElement <|-- OptionsFieldElement
  FacetElement <|-- ViewElement
  FacetElement <|-- ChoiceElement
  ChoiceElement <|-- ChoiceFieldElement
  FacetElement : internals
  FacetElement : emit(reaction)
  FacetElement : submit(value)
  FacetElement : validate(problem, anchor)
  ControlElement : formAssociated
  ControlElement : disabled
  FieldElement : label, supporting, error, required
  FieldElement : texts
  TypedFieldElement : variant, value
  TypedFieldElement : behavior FieldBehavior
  TypedFieldElement : render() one input
  PickerFieldElement : button, popup, opens and closes
  DateTimeElement : min, max, locale
  OptionsFieldElement : value, values, multiple, options, menu
  ViewElement : label, value, values, disabled
  ViewElement : texts
```

`FacetElement` is the root of every binding. It has `internals`, sends a reaction as an event that
bubbles (`emit`), gives the form its value, several values as an entry each under the attribute
`name` (`submit`), and its validity (`validate`). The category is the folder, not the import: the
packages stay flat, `@hivevm/facet/select`. `test/architecture.test.ts` checks that every component
is in a category, every binding builds on `FacetElement` and every view on `ViewElement`.

Every category is described in `components/<category>/<category>.md`: its purpose and what its
components have in common. The catalog makes a page of it, with a table of its components, their
purpose and the classes they build on, read from the sources. A new category needs this file and its
name in `CATEGORIES` of `catalog/generate.ts` and of `test/architecture.test.ts`.

## Packages

The build creates one package per design, with only its renderers and its theme. Both are named
`@hivevm/facet` and register the same tags, so a project chooses the design on installation and its
code does not depend on it. See [OPS-package-per-design](adr/OPS-package-per-design.md).

Besides the renderer (`@hivevm/facet/select`), every package contains the parts without a design:
`<name>/behavior`, `<name>/element` and, for date field and time field, `<name>/dialog`. They
register no tag. Other projects build their own designs or components on them, in the same way as a
renderer here. `test/architecture.test.ts` checks that only renderers and the `tag.ts` of a
component on the design plugin register tags. For such a component the package exports
`designs/<design>/plugin.js` under its name, `@hivevm/facet/badge`, which installs the design and
registers the tag. `buildBrowser('headless', …)` makes a browser bundle with only the components
on the design plugin and `install`, no theme and no font. The browser tests use it; the release does
not ship it yet.

Every binding keeps its behavior in `protected behavior`. Subclasses read its state and call its
actions, see "Extend a component" in the README.

## Texts

Behaviors report problems as codes (`shared/problem.ts`), bindings write them and every other text
with `protected texts`, in the language of the page. All texts are in `shared/messages.ts`, projects
add languages with `defineMessages` from `@hivevm/facet/messages`. See
[ARCH-texts-and-languages](adr/ARCH-texts-and-languages.md). A new text goes into `Messages` and
`en`, never into a behavior, a binding or a renderer.

## Shared parts

`components/shared` contains what is the same in every design. What belongs to one design is in
its package, `designs/<design>/`.

Components that behave alike share a base class:

| Shared part | Used by | Contains |
|---|---|---|
| `facet-element.ts` | every binding | internals, events, value and validity in the form, see "Categories" |
| `control-element.ts` | actions, values, chip | `ControlElement` and `FieldElement`: label, supporting text and its line below the field (`supportText`), own error, `required` |
| `view-element.ts` | list, tree, data table | label and the selection with `value` and `values` |
| `toggle.ts`, `toggle-element.ts` | checkbox, switch | on and off |
| `field-element.ts` | text field, text area, number field, date field, time field, color field | `TypedFieldElement`: the binding of `FieldBehavior`, value, form value and validity, completing, reset, and the field with one input: a field gives the attributes of the input and what is before, after and below it (group A of [CMP-fields-share-anatomy](adr/CMP-fields-share-anatomy.md); the text area writes its own). `PickerFieldElement` (date, time and color field) adds the button, what it opens as a popover or a modal dialog, and its keys (group B, [CMP-fields-share-anatomy](adr/CMP-fields-share-anatomy.md)) |
| `text.ts`, `text-element.ts` | text field, text area | `TextBehavior` on `FieldBehavior`: typed text, checks, `maxlength` and its counter |
| `field.ts` | text field, text area, number field, date field, time field, color field; file field, file area | `CheckedBehavior`: what every field checks, in the same order (own error, format, required, the type), and when a problem is shown. `FieldBehavior` on it: a value typed as text, read and written in the format of the type, completing and reset. File field and file area are on `CheckedBehavior` ([CMP-fields-share-anatomy](adr/CMP-fields-share-anatomy.md)) |
| `file.ts` | file field, file area | `FileBehavior` on `CheckedBehavior`: files described by name, size and type, `accept` and the largest size, adding, removing and clearing. The file field takes one file |
| `pickers/<picker>/` | date field, date range field, time field, color field, select, option field | the pickers calendar, date range, time picker, color picker and option list, which are no elements but parts of the field that opens them ([ARCH-views-render-into-host](adr/ARCH-views-render-into-host.md)). Each one like a component: `behavior.ts` (not the option list), `view.ts` that renders into the shadow root of the field, `spec/` and its description. `pickers.md` describes what they have in common |
| `picker.ts` | date field, time field, color field | `PickerBehavior`: a field whose value can also be chosen from what a button opens: opening, closing, a choice that completes. `DateTimeBehavior` on it, for date and time field: within `min` and `max`, the hint of the format ([CMP-fields-share-anatomy](adr/CMP-fields-share-anatomy.md)) |
| `date-time-element.ts` | date field, time field | `min`, `max`, `locale`, the hint of the format and the icon of the button |
| `field-parts.ts` | text field, number field, option field, date field, date range field, time field, color field, file field | the parts beside the input of every field: the icon of the slot `leading-icon`, the clear button and the button of a picker ([CMP-fields-share-anatomy](adr/CMP-fields-share-anatomy.md)). Looks: `sideStyles` and `compactSideStyles` in `designs/<design>/field.ts` |
| `options-field-element.ts` | select, option field, chip area | `OptionsFieldElement`: `value`, `values`, `multiple`, the options from `<option>` children, form value and validity, reset and the menu with the option list (group C of [CMP-fields-share-anatomy](adr/CMP-fields-share-anatomy.md)). Each one writes its field |
| `choice.ts`, `choice-element.ts` | segmented button, radio area, tabs | one of several visible options |
| `choice-field.ts` | segmented button, radio area | adds the form to a choice |
| `list.ts` | select, menu, option field, list, tree | open list: active option, moving, searching by typing. The tree moves among its visible nodes, the menu has one for itself and each open submenu ([CMP-menu-nests-and-hovers](adr/CMP-menu-nests-and-hovers.md)) |
| `option.ts`, `options.ts` | select, option field, menu, segmented button, radio area, checkbox area, list, tree, tabs | an option, and reading it from `<option>` children. The menu reads its items, submenus and checkable groups itself (`readMenu`, [CMP-menu-nests-and-hovers](adr/CMP-menu-nests-and-hovers.md)) |
| `tones.ts` | theme editor | tonal palettes of a color, with the same tones and contrasts in every hue, see [DSGN-theme-editor](adr/DSGN-theme-editor.md) |

Where designs choose a value in different ways, the framework holds each flow, and the entry of a
design chooses one by its options ([ARCH-framework-and-designs](adr/ARCH-framework-and-designs.md)
§8). In Material, the date field confirms a day of the calendar with OK (option `confirms`), opens
it as a modal dialog in narrow windows (`narrow`, a media query), and the time field opens the time
picker in a modal dialog (`modal`). The compact and the Carbon design take a day over at once, and
open the time picker in a panel beside the field. Cancel and OK are the framework's,
`components/shared/pickers/actions.ts`; the option `buttons` gives only the variant of the two
buttons. The icons of a picker come from the entry; headless, `iconOr()` draws a glyph in their
place. The styles of the entry draw the panel or dialog around the picker, with the sizes and colors
of its specification.

Looks are shared within a design, in `designs/material/`, `designs/compact/` and `designs/carbon/`:
`css.ts` (its color roles), `icons.ts`, `field.ts`, `picker-field.ts` and `menu.ts`, the looks of
the pickers `calendar.ts`, `date-range.ts`, `time-picker.ts`, `color-picker.ts` and
`option-list.ts`, for Material also `picker-dialog.ts` and `toggle.ts`, for compact and Carbon
`panel.ts`. A look of a picker takes its sizes and colors from the specification of the picker;
`calendar.ts` and `time-picker.ts` also give its icons, such as `calendarIcons` and
`timePickerIcons`. `picker-dialog.ts` (Material) and `panel.ts` (compact, Carbon) give the look
of Cancel and OK, such as `pickerButtons`. `components/shared/css.ts` has what every design uses,
such as `px()`. Where only the sizes differ between designs, a component has a `frame.ts`, for
example dialog, slider and chip. The date range field reuses the date field: two of its behaviors
for the inputs, and the calendar with `range`. Its looks use `field.ts` and `picker-field.ts`.

Icons and breakpoints belong to the design. A binding names the icons it needs by their meaning, for
example `expand` and `collapse` of the select with `designIcon(name)`, and the entry gives them from
`icons.ts` of its design: `icons: { expand: icons.arrowDown, … }`. Icons are drawn in a box of
24 × 24. In the same way, the renderer of the date field with confirmation sets `narrow`, the
windows in which the calendar opens as a modal dialog, from `modalBelow` in its specification.
`test/architecture.test.ts` checks that behaviors, bindings and neutral looks contain no icons and
no sizes of windows.

## Design or variant?

- A **design** is a complete look with its own color roles, theme and package, for example compact.
- A **variant** is an alternative within a design, for example `filled` and `outlined`. It is
  selected with the property `variant`.

Tags, properties, their values and events are the same in every design. The allowed values of
`variant` are therefore in `element.ts`. Where a design has no look of its own for one of them, its
renderer shows the closest one.

## Extending

### Add a variant to a design
1. Add the value to the type of `variant` in `element.ts`.
2. Add it to `variants` in the design specification, with its color roles.
3. Add styles to the renderer, if the generated ones are not enough.
4. Check how the other designs show it, and add it to the table in the README if they show it like
   another one.

### Add a design
1. Create its package, `designs/<design>/` with a `package.json`, and `designs/<design>/theme.css`
   with its color roles, for light and dark. Test their contrasts in `test/theme.test.ts`
   ([ACC-wcag-aa-everywhere](adr/ACC-wcag-aa-everywhere.md)).
2. For every component, add `designs/<design>/<category>/<name>.json` and
   `designs/<design>/<category>/<name>.ts`, shared looks in `designs/<design>/`, the icons in
   `designs/<design>/icons.ts`. For a
   component on the design plugin, the file is its entry and the design adds it to its `design.ts`;
   for one not on it yet, the renderer extends the class from `element.ts`, gives the binding its
   `icons`, and registers the same tag and class name as the other designs.
3. Add the design to `DESIGNS` in `build/places.ts`, from which the build creates its package and
   the tests check it, and in `test/browser/page.ts` and `test/screen-reader/items.ts`, and a list
   of its components, `catalog/<design>.ts`.
4. Add it to `LOOKS`, `NAMES`, `COLORS` and `THEME_FILES` in `catalog/generate.ts`, with its pages
   and a theme page, to `themes` in `catalog/shell.ts`, and its settings to `EDITORS` in
   `catalog/theme-page.ts`. A design can come in steps: pages that it does not have yet lead to
   their category, and the test of its components names the missing ones
   ([DSGN-same-tags-every-design](adr/DSGN-same-tags-every-design.md)).

An entry can be as small as this. The behavior, keyboard, form and ARIA are the binding's:

```ts
export const menu: DesignEntry = {
  icons: { check: icons.check, submenu: icons.next },
  styles: [compactMenuStyles(sizes, colors), menuFrame(sizes), css`…`],
};
```

### Add a component
1. Choose its category and create `components/<category>/<name>`. Check whether a shared part
   already covers its behavior.
2. Write `behavior.ts` with tests in `test/`, and `spec/behavior.json`.
3. Write `element.ts`, on the base class of its category (see "Categories"). Use native elements
   where they already bring the behavior, for example `<dialog>` and popovers. Roles, states and
   keys follow the ARIA Authoring Practices, see
   [ACC-wcag-aa-everywhere](adr/ACC-wcag-aa-everywhere.md) for the criteria of WCAG that the binding
   covers. Errors of the behavior are codes, its texts go into `shared/messages.ts`
   ([ARCH-texts-and-languages](adr/ARCH-texts-and-languages.md)).
4. Add specification and renderer for every design.
5. Add the description `<name>.md`, `demo.ts`, the page in `catalog/generate.ts` and the imports in
   `catalog/material.ts`, `catalog/compact.ts` and `catalog/carbon.ts`. The build finds the entry
   points by itself.
6. Use it in the catalog, where it replaces something native or built by hand.
7. Try it with the keyboard only, with a screen reader, with forced colors and with text enlarged to
   200%, in every design.

`bun test` checks the specifications against their schema, that all color roles exist, that every
design has all components with the same tags, the imports between the layers, categories and base
classes, contrasts in every theme and target sizes of at least 24 px. The section "Measurements" of
each catalog page compares the rendered component with its specification.

## Limits

- **Markup belongs to the binding.** A design arranges its parts with CSS, but cannot replace them.
  The binding renders every part that any design draws, for example the mark of the segmented button
  or the dot of the radio area, and a design hides the parts it does not draw. Icons come from the
  entry of the design, `designIcon()`, see above; a renderer not on the design plugin yet gives its
  own.
- **A page shows one design only.** Two designs cannot register the same tag.
- **Components inside of components have the design of their renderer.** The Material snackbar
  contains Material buttons.
- **The catalog names its designs.** `catalog/generate.ts`, `catalog/shell.ts` and
  `catalog/theme-page.ts` list them, see "Add a design". The switch in the app bar leads to the same
  page in every design. The components themselves are not affected.
