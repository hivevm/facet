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
its behavior, binding and headless frame, and registers its tag. Each design (Material 3, compact,
Carbon) gives every component an entry: its styles, icons and options. An application installs the
package of one design.

[ARCH-framework-and-designs](adr/ARCH-framework-and-designs.md) states the target: the application
uses the framework directly, the framework registers the tags, and one design plugs in across all
components. Without a design the components render headless.

![An application imports its components from the Facet framework, which registers the tags and
holds behavior, binding, frames and internal parts. Apart from it, the application loads one
design, Material 3, Compact, Carbon, a derived one or one of its own, which plugs into every
component. The application switches the theme of the design at run time. Without a design the
components render headless.](framework-and-designs.svg)

This page is the overview. The reasons behind it are in the [architecture decisions](adr/), above
all [ARCH-framework-and-designs](adr/ARCH-framework-and-designs.md) and
[DSGN-designs-share-one-interface](adr/DSGN-designs-share-one-interface.md). Every component
meets WCAG 2.2 AA in every design, see
[ACC-wcag-in-the-framework](adr/ACC-wcag-in-the-framework.md).

## Framework or design

Every file of a component or a design belongs to one side; the build, the catalog, and the tests
belong to neither. The framework decides what a component does, the same in every
design; a design decides how it looks. The framework lies in `components/` until the next
normalization moves it to `framework/` ([ARCH-framework-folder](adr/ARCH-framework-folder.md)).

| Folder or file | Side | Holds |
|---|---|---|
| `components/<category>/<name>/behavior.ts`, `spec/behavior.json` | framework | the state, actions, reactions and rules |
| `components/<category>/<name>/element.ts`, `tag.ts` | framework | properties, events, form, keyboard, ARIA, markup; the tag |
| `components/<category>/<name>/frame.ts`, `view.ts` | framework | the structure in every design, and the headless look |
| `components/<category>/<name>/<name>.md` | framework | purpose, usage, attributes: what holds in every design, naming none |
| `components/<category>/<category>.md`, `components/controls/<group>.md` | framework | a category or group, where it may compare the designs |
| `components/shared/`, `components/shared/pickers/<picker>/` | framework | base classes, parts, texts, pickers; their descriptions as above |
| `designs/<design>/<category>/<name>.ts` | design | the entry: styles, icons, options, defaults |
| `designs/<design>/<category>/<name>.json` | design | the specification of the look: sizes, colors, anatomy, states |
| `designs/<design>/pickers/<picker>.json` | design | the specification of the look of a picker |
| `designs/<design>/<category>/<name>.md`, `pickers/<picker>.md` | design | its variants and its look, beside the framework's description |
| `designs/<design>/*.ts`, `theme.css`, `package.json` | design | the shared looks, icons, the design, its colors, its package |

The catalog shows the same split. The page of a component or a picker in a design has two tabs.
"Framework", from the framework's description, behavior and keyboard, is the same in every design.
The other, named as the design, has the demo in it and comes from the design's description and
specification. A page without a design has a demo and the framework's part. `test/spec.test.ts`
checks both, and that the framework's part names no design.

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
| Entry | `designs/<design>/<category>/<name>.ts` | the frames, `shared/css`, `shared/design`, the types of the bindings, and its own design specification | no |
| Design specification | `designs/<design>/<category>/<name>.json` | color roles by name | no |
| Theme | `designs/<design>/theme.css` (not per component) | color values | no |
| Texts | `components/shared/messages.ts` (not per component) | every text, in English and the languages a project adds | yes |

The framework is `components/`; every file of a design is in its package, `designs/<design>/`
([ARCH-framework-and-designs §9](adr/ARCH-framework-and-designs.md)), a workspace of the
repository with a `package.json` of its own:

| In `designs/<design>/` | Contains |
|---|---|
| `<category>/<name>.ts` | the entry of a component |
| `<category>/<name>.json` | its design specification ([ARCH-spec-beside-its-code](adr/ARCH-spec-beside-its-code.md)) |
| `<category>/<name>.md` | what the design says of its drawing, beside the component's `<name>.md`: its variants and its look |
| `pickers/<picker>.json`, `pickers/<picker>.md` | the same for a picker, which has no category |
| `css.ts`, `icons.ts`, `field.ts`, … | the looks that several components share, and the icons |
| `design.ts` | the design with all its entries |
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
| Design: `designs/<design>/` | the public parts of the framework: neutral looks, `components/shared/design.ts`, and types; and only its own design and specification. Nothing in `components/` imports it. |
| Catalog: `catalog/`, `demo.ts` | everything. Nothing else imports it. |

### What happens on a key press
1. The binding receives the event and calls an action of the behavior, for example `move(1)`.
2. The behavior changes its state and reports it, with a reaction such as `change` if there is one.
3. The binding updates its properties, dispatches the reaction as an event and renders again.
4. The styles of the installed design's entry, or the headless frame, show the new state.

## Design plugin

Every component is on the design plugin of
[ARCH-framework-and-designs](adr/ARCH-framework-and-designs.md): the framework registers its tag,
the installed design gives its entry, and without one it renders headless.

| File | Contains |
|---|---|
| `components/shared/design.ts` | `Components`, into which the `element.ts` of each component declares what a design may give it, and `Entry<'<name>'>`, the entry of one component, typed by that declaration (the `styles` of one component; the `defaults` of its properties where the design's differ; `icons`, the icons the binding names by their meaning, such as `check` of the checkbox, as the content of an `<svg>` of 24 × 24 that the binding renders; `options`, choices the binding asks for by name, such as `buttons` of a picker), `Design` (an entry per component name) and `install(design)`. An application installs one design once; installing it again does nothing, another one throws. |
| `components/shared/facet-element.ts` | `static component`, the name of the component in a design. When it is connected, the element takes the styles of the entry instead of those of the binding, and after them what a subclass adds to the binding's. Without an entry it renders headless, waits for `install` and takes them then. A subclass whose styles do not include all of the binding's keeps its own look. `static defaults` are the values of properties headless, such as the variant. The entry's replace them, for these properties only, even when the design is installed later, but never a value the page or a script set. `designIcon(name)` gives an icon of the entry, nothing headless; `option(name, own)` gives a choice of the entry or the binding's own. Both take no name until a class declares them for its component, `DesignIcon<'<name>'>` and `DesignOption<'<name>'>` of `shared/design.ts`, so that a binding reads only what its component declares. `designAdopted()` is called when the entry is adopted, also later; a binding that measures what it renders measures again there, as the breadcrumbs do. |
| `<name>/frame.ts` | the structure in every design, and the headless look: `currentColor` and system colors. A size the binding needs to draw, such as the circle of the progress, the frame gives the host as a custom property, which the binding reads when it is connected or takes a design. |
| `<name>/element.ts` | the binding, with the headless look as `static styles`, and its markup: every part that any design draws, such as the touch target of the icon button and the state layer of the checkbox, which only Material draws, and the mark that only headless draws. A design hides the parts it does not draw. |
| `<name>/tag.ts` | the class `H5<Name>` on the binding, `customElements.define`, and the imports of the tags of the components its element renders in its shadow root, such as the chip of the file area, and the types its package entry exports, such as `MenuActionDetail` of the menu. Nothing else. |
| `designs/<design>/<category>/<name>.ts` | the entry of the design: the frame with the sizes of its specification, its colors, which parts it hides, its icons and options. No markup, no class, no tag. |
| `designs/<design>/design.ts` | the design, all its entries: for example `export const material: Design = { button, 'icon-button': iconButton, badge, … }`. |

An entry can be replaced by composition, `install({ ...material, badge: mine })`, and a design
derived by spreading another one. An option that gives the look of `h5-button`s inside a component
has one shape: `buttons: { <name>: { variant, size? } }`, as of the pickers, the snackbar and the
theme editor. Headless, the theme editor has one palette and sets `--h5-accent` on its target, for
the page's own CSS. An application installs a design with `install` from `@hivevm/facet/design`,
and the headless browser bundle exports it too; a design's browser bundle installs its design.
`test/design.test.ts` checks the registry, `test/badge.browser.test.ts` the
badge in every design, headless, with a design installed after it rendered and composed of
entries, and under subclasses. `test/actions.browser.test.ts` checks the button and the icon
button in every design and headless, and the defaults of a design installed later;
`test/values.browser.test.ts` the value controls on the plugin headless, their state shown by
shape, the icons and options of a design installed later, and the variant of each design.
`test/fields.browser.test.ts` the fields and the chip headless, and the icons of a design installed
later; `test/pickers.browser.test.ts` the fields with a picker headless, and the flow each design
chooses by its options; `test/options.browser.test.ts` select, option field, chip area and menu
headless; `test/views.browser.test.ts` list, tree and data table headless;
`test/containers.browser.test.ts` dialog, tabs, breadcrumbs and entry list headless;
`test/others.browser.test.ts` tooltip, snackbar, tag and theme editor headless, and the options
of a design reaching them.
`test/architecture.test.ts` fails on a role, ARIA, an event or focus in the entry of a component on
the plugin.

## Categories

Every component is in one of five categories by its purpose, the folder
`components/<category>/<name>`. The base classes in `components/shared` follow the behavior, not the
category. The groups of the controls, such as actions, are only in the catalog, the list `GROUPS` in
`catalog/generate.ts`. See [CMP-control-groups](adr/CMP-control-groups.md).

| Category | Components | Builds on |
|---|---|---|
| `controls`: enter or show one datum, or trigger one action ([CMP-control-groups](adr/CMP-control-groups.md)) | **Actions**: button, icon button, chip. **Fields**: general field, which holds another one ([CMP-field-by-type](adr/CMP-field-by-type.md)), text, number, option, date, date range, time, color and file field. **Areas**: text, file, chip, checkbox and radio area. **Choices**: checkbox, switch, segmented button, select, slider, range slider. **Indicators**: progress, badge, tag | `ControlElement`: part of a form, `disabled`, the focus goes inside. Button and icon button share `ButtonBehavior` ([CMP-buttons-and-icon-buttons](adr/CMP-buttons-and-icon-buttons.md)). `FieldElement` adds `label`, `supporting`, `error` and `required`, the field groups A to C of [CMP-fields-on-one-base](adr/CMP-fields-on-one-base.md) the rest. Progress, badge and tag only show and build on `FacetElement` |
| `views`: show a set of data and select in it | list, tree, data table | `ViewElement`: `label`, `value` (the first selected entry), `values` (all of them), `disabled` |
| `widgets`: do a task of their own ([CMP-control-groups](adr/CMP-control-groups.md)) | breadcrumbs, entry list ([CMP-entry-list-and-breadcrumbs](adr/CMP-entry-list-and-breadcrumbs.md)), menu, tooltip, snackbar, theme editor | `FacetElement` |
| `containers`: organize other components | tabs, dialog | `FacetElement`. They have nothing else in common yet, tabs share the choice of an option with segmented button and radio area |
| `layouts`: arrange components in a container ([CMP-layout-by-attribute](adr/CMP-layout-by-attribute.md)) | anchor layout ([CMP-anchor-layout-with-size](adr/CMP-anchor-layout-with-size.md)), column layout ([CMP-column-layout-by-attribute](adr/CMP-column-layout-by-attribute.md)) | a layout manager each, no component and no tag, see "Layouts" |
| the same | row ([CMP-row-with-offsets](adr/CMP-row-with-offsets.md)) | `FacetElement` |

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
name in `TITLES` of `catalog/generate.ts` and in `CATEGORIES` of `test/architecture.test.ts`.

## Packages

`build/packages.ts` builds the framework as the package `@hivevm/facet` and each design as
`@hivevm/facet-<design>`, which names the framework as a peer dependency of its own version. Neither
bundles Lit, and a design contains no part of the framework, so a page has one copy of each. See
[OPS-framework-and-design-packages](adr/OPS-framework-and-design-packages.md).

| Package | Entry points |
|---|---|
| `@hivevm/facet` | `<name>`, which registers the tag of the component, such as `@hivevm/facet/select`; `<name>/behavior`, `<name>/element`, `<name>/frame` and `<name>/view`, which register no tag; `pickers/<picker>/{behavior,frame,view}`; `shared/<file>`, the base classes and what several components share; `design` (`install`, `Entry`, `Components`, `Design`, `DesignEntry`), `css`, `messages` and `picker-actions`. `frameworkEntry()` of `build/packages.ts` gives the rule. |
| `@hivevm/facet-<design>` | the design as the main entry point, such as `compact`; `<name>`, its entry of a component; `looks/<look>`, the looks its entries share; `theme.css`, `themes.css`, `typeface.css` and `fonts/` |

An application installs both and writes `install(compact)` once; without a design it installs the
framework alone. Other projects build their own components on the bindings, and their own designs
as a `Design` of entries on the frames. A design of Facet imports from the framework only what is
an entry point of its package: the build fails otherwise, and `test/architecture.test.ts` checks
that only the `tag.ts` of the framework registers tags, one for every component.
`test/packages.test.ts` installs the package files in a project of its own, which type-checks,
builds and renders in a browser, with the design and without, and type-checks the examples of the
README there.

`build/browser.ts` makes a browser bundle per design and one headless, with every component and,
headless, `install`; the release carries them all, and the package files.

Every binding keeps its behavior in `protected behavior`. Subclasses read its state and call its
actions, see "Extend a component" in the README.

## Texts

Behaviors report problems as codes (`shared/problem.ts`), bindings write them and every other text
with `protected texts`, in the language of the page. All texts are in `shared/messages.ts`, projects
add languages with `defineMessages` from `@hivevm/facet/messages`. See
[ARCH-texts-and-languages](adr/ARCH-texts-and-languages.md). A new text goes into `Messages` and
`en`, never into a behavior, a binding or a design.

## Layouts

A layout manager holds an arrangement: which attributes of a child it reads, and where the child
goes ([CMP-layout-by-attribute](adr/CMP-layout-by-attribute.md)). It is no component: any
element takes it with `layout="<name>"`, and so do the dialog and the tabs for their content:

| File | Contains |
|---|---|
| `components/shared/layouts/<name>.ts` | the manager, without Lit and the DOM, so that its reading of the attributes is tested without a browser |
| `components/shared/layout.ts` | `LayoutManager`; `layouts`, the managers the application has imported; `pageRules()` and `slottedRules()`, the CSS rules of a manager for children with given attributes, in the page and in a shadow root; `MARK`, the attributes that a layout sets |
| `components/shared/layout-page.ts` | `arrangePage()`: one stylesheet and one observer for all elements of the page with a `layout` |
| `components/shared/layout-area.ts` | `LayoutArea`, a controller of Lit, which does the same for the area in the shadow root of the dialog and the tabs |
| `components/shared/layout-size.ts` | what both measure: children that are 0 px high, and whether the children are higher than the container |
| `components/layouts/layout-<name>/` | `layout.ts`, the entry point that adds the manager to `layouts`; its description, `spec/behavior.json`, and `demo.ts` |

A rule finds its children by the values of their attributes,
`[data-facet-layout="anchor"] > [anchor="top right"]:not([top])…`. So no `style` and no class is
written. The rules for the page lie in the cascade layer `facet-layout`, in which where an element
stands as a child wins over what it is as a container. A value that the manager does not know never
reaches the stylesheet, and the values in a selector are escaped. Without a manager that is known,
the dialog and the tabs have no class `arranged` and no stylesheet of it.

CSS alone does not do all that the column needs, so a manager may ask for a measurement:

- `empty`: the rules for a child that is 0 px high. The heights of the children are then observed.
- `scroll`: the rules for a container while its children are higher. It is a tab stop meanwhile.
- `room`: pixels around the children for their focus ring, as an area that scrolls cuts it off. Only
  the dialog and the tabs have it. It lies outside the area, and is left out where it would make the
  page itself scroll.

`test/layout.test.ts` checks the managers and their rules, `test/layouts.browser.test.ts` the places
in every engine and design.

To add a layout manager, write it, its folder with `layout.ts`, and its page in `UNDRAWN` of
`catalog/generate.ts`, and import it in `catalog/tags.ts`. A design has no entry for it.

The row, `h5-row`, is a component and no layout manager
([CMP-row-with-offsets](adr/CMP-row-with-offsets.md)). Its children are slotted, so the styles of
`components/layouts/row/frame.ts` alone place them: a rule `::slotted([columns~="md:6"])` per value,
in a container query per size that measures the row. An `offset` is a margin in the same way, but
important, so that a reset of the page does not remove it. It names no `static component`, as no
design has an entry for it. Its page stands in `UNDRAWN` too. `test/row.browser.test.ts` checks the
places in every engine and design.

## The general field
`h5-field` creates the component of its `type` as its child in the page
([CMP-field-by-type](adr/CMP-field-by-type.md)). `components/controls/field/behavior.ts` holds the
table `TYPES`, from a type to its tag and to the kind of its value, and which settings pass.
`element.ts` creates the component once it is registered, and passes every property on in its
setter. It imports no other component, and no design has an entry for it, so its page stands in
`UNDRAWN` of `catalog/generate.ts`. A new control with `label`, `supporting`, `error` and `required`
needs a row in `TYPES`, which `test/architecture.test.ts` checks. `test/field.browser.test.ts`
checks each type in a form, in every engine and design.

## Shared parts

`components/shared` contains what is the same in every design. What belongs to one design is in
its package, `designs/<design>/`.

Components that behave alike share a base class:

| Shared part | Used by | Contains |
|---|---|---|
| `facet-element.ts` | every binding | internals, events, value and validity in the form, see "Categories". A binding that writes two properties back from its behavior does so in `together()`, or the first passes the old value of the second on |
| `control-element.ts` | actions, values, chip | `ControlElement` and `FieldElement`: label, supporting text and its line below the field (`supportText`), own error, `required` |
| `view-element.ts` | list, tree, data table | label and the selection with `value` and `values` |
| `toggle.ts`, `toggle-element.ts` | checkbox, switch | on and off |
| `field-element.ts` | text field, text area, number field, date field, time field, color field | `TypedFieldElement`: the binding of `FieldBehavior`, value, form value and validity, completing, reset, and the field with one input: a field gives the attributes of the input and what is before, after and below it (group A of [CMP-fields-on-one-base](adr/CMP-fields-on-one-base.md); the text area writes its own). `PickerFieldElement` (date, time and color field) adds the button, what it opens as a popover or a modal dialog, and its keys (group B, [CMP-fields-on-one-base](adr/CMP-fields-on-one-base.md)) |
| `text.ts`, `text-element.ts` | text field, text area | `TextBehavior` on `FieldBehavior`: typed text, checks, `maxlength` and its counter; `TextElement` adds the suggestion ([CMP-text-completions-and-suggestion](adr/CMP-text-completions-and-suggestion.md)) and the completions |
| `completions.ts` | text field, text area | `CompletionsBehavior` on `ListBehavior`: the options the page gives, whether their list shows, the option marked ([CMP-text-completions-and-suggestion](adr/CMP-text-completions-and-suggestion.md)) |
| `field.ts` | text field, text area, number field, date field, time field, color field; file field, file area | `CheckedBehavior`: what every field checks, in the same order (own error, format, required, the type), and when a problem is shown. `FieldBehavior` on it: a value typed as text, read and written in the format of the type, completing and reset. File field and file area are on `CheckedBehavior` ([CMP-fields-on-one-base](adr/CMP-fields-on-one-base.md)) |
| `file.ts` | file field, file area | `FileBehavior` on `CheckedBehavior`: files described by name, size and type, `accept` and the largest size, adding, removing and clearing. The file field takes one file |
| `pickers/<picker>/` | date field, date range field, time field, color field, select, option field | the pickers calendar, date range, time picker, color picker and option list, which are no elements but parts of the field that opens them ([ARCH-views-render-into-host](adr/ARCH-views-render-into-host.md)). Each one like a component: `behavior.ts` (not the option list), `view.ts` that renders into the shadow root of the field, `spec/` and its description. `pickers.md` describes what they have in common |
| `picker.ts` | date field, time field, color field | `PickerBehavior`: a field whose value can also be chosen from what a button opens: opening, closing, a choice that completes. `DateTimeBehavior` on it, for date and time field: within `min` and `max`, the hint of the format ([CMP-fields-on-one-base](adr/CMP-fields-on-one-base.md)) |
| `date-time-element.ts` | date field, time field | `min`, `max`, `locale`, the hint of the format and the icon of the button |
| `field-parts.ts` | text field, number field, option field, date field, date range field, time field, color field, file field | the parts beside the input of every field: the icon of the slot `leading-icon`, the clear button and the button of a picker ([CMP-fields-on-one-base](adr/CMP-fields-on-one-base.md)). Looks: `sideStyles` and `compactSideStyles` in `designs/<design>/field.ts` |
| `options-field-element.ts` | select, option field, chip area | `OptionsFieldElement`: `value`, `values`, `multiple`, the options from `<option>` children, form value and validity, reset and the menu with the option list (group C of [CMP-fields-on-one-base](adr/CMP-fields-on-one-base.md)). Each one writes its field |
| `choice.ts`, `choice-element.ts` | segmented button, radio area, tabs | one of several visible options |
| `choice-field.ts` | segmented button, radio area | adds the form to a choice |
| `list.ts` | select, menu, option field, list, tree | open list: active option, moving, searching by typing. The tree moves among its visible nodes, the menu has one for itself and each open submenu ([CMP-menu-items-and-submenus](adr/CMP-menu-items-and-submenus.md)) |
| `option.ts`, `options.ts` | select, option field, menu, segmented button, radio area, checkbox area, list, tree, tabs | an option, and reading it from `<option>` children. The menu reads its items, submenus and checkable groups itself (`readMenu`, [CMP-menu-items-and-submenus](adr/CMP-menu-items-and-submenus.md)) |
| `aria.ts` | every binding with a control in its shadow root | names and descriptions from the page reach that control ([ACC-names-from-page](adr/ACC-names-from-page.md)) |
| `texts.ts` | every binding with texts | `Texts`, the texts of `messages.ts` in the language of the page, see "Texts" |
| `icon.ts` | calendar, time picker, data table, snackbar, breadcrumbs, entry list, theme editor | `iconOr()`: the icon of the design, or headless a glyph in its place |
| `layout.ts`, `layout-area.ts`, `layout-page.ts`, `layout-size.ts`, `layouts/anchor.ts`, `layouts/column.ts` | layouts; dialog, tabs | the layout managers and what applies them, see "Layouts" |
| `length.ts` | anchor layout, column layout, row | `cssLength()`: reads a length, a percentage or a calculation such as `10%+5px` from a text of the page, and gives CSS that is safe in a stylesheet. `positive()`: the same for a size or a gap |
| `reveal.ts`, `outside.ts` | list, tree; dialog | scrolling an item into view without scrolling the page; a press beside a dialog |
| `image-colors.ts` | theme editor | the colors of an image that suit as a source color |
| `tones.ts` | theme editor | tonal palettes of a color, with the same tones and contrasts in every hue, see [DSGN-theme-editor](adr/DSGN-theme-editor.md) |

Where designs choose a value in different ways, the framework holds each flow, and the entry of a
design chooses one by its options
([ARCH-framework-and-designs §8](adr/ARCH-framework-and-designs.md)). In Material, the date field
confirms a day of the calendar with OK (option `confirms`), opens it as a modal dialog in narrow
windows (`narrow`, a media query), and the time field opens the time picker in a modal dialog
(`modal`). The compact and the Carbon design take a day over at once, and open the time picker in a
panel beside the field. Cancel and OK are the framework's, `components/shared/pickers/actions.ts`;
the option `buttons` gives only the variant of the two buttons. The icons of a picker come from the
entry; headless, `iconOr()` draws a glyph in their place. The styles of the entry draw the panel or
dialog around the picker, with the sizes and colors of its specification.

Looks are shared within a design, in `designs/material/`, `designs/compact/` and `designs/carbon/`:
`css.ts` (its color roles), `icons.ts`, `field.ts`, `picker-field.ts` and `menu.ts`, the looks of
the pickers `calendar.ts`, `date-range.ts`, `time-picker.ts`, `color-picker.ts` and
`option-list.ts`, for Material also `picker-dialog.ts` and `toggle.ts`, for compact and Carbon
`panel.ts`. A look of a picker takes its sizes and colors from the specification of the picker;
`calendar.ts` and `time-picker.ts` also give its icons, such as `calendarIcons` and
`timePickerIcons`. `picker-dialog.ts` (Material) and `panel.ts` (compact, Carbon) give the look
of Cancel and OK, such as `pickerButtons`. `components/shared/css.ts` has what every design uses,
such as `px()`. Every component has a `frame.ts`: what every design draws the same, with the sizes
as parameters, and its headless look. The date range field reuses the date field: two of its
behaviors for the inputs, and the calendar with `range`. Its looks use `field.ts` and
`picker-field.ts`.

Icons and breakpoints belong to the design. A binding names the icons it needs by their meaning, for
example `expand` and `collapse` of the select with `designIcon(name)`, and the entry gives them from
`icons.ts` of its design: `icons: { expand: icons.arrowDown, … }`. Icons are drawn in a box of
24 × 24. In the same way, the entry of the date field with confirmation sets `narrow`, the
windows in which the calendar opens as a modal dialog, from `modalBelow` in its specification.
`test/architecture.test.ts` checks that behaviors, bindings and neutral looks contain no icons and
no sizes of windows.

## Design or variant?

- A **design** is a complete look with its own color roles, theme and package, for example compact.
- A **variant** is an alternative within a design, for example `filled` and `outlined`. It is
  selected with the property `variant`.

Tags, properties, their values and events are the same in every design. The allowed values of
`variant` are therefore in `element.ts`. Where a design has no look of its own for one of them, its
entry shows the closest one.

## Extending

### Add a variant to a design
1. Add the value to the type of `variant` in `element.ts`.
2. Add it to `variants` in the design specification, with its color roles.
3. Add styles to the entry, if the generated ones are not enough.
4. Check how the other designs show it, and add it to the table in the README if they show it like
   another one.

### Add a design
1. Create its package, `designs/<design>/` with a `package.json`, and `designs/<design>/theme.css`
   with its color roles, for light and dark. Test their contrasts in `test/theme.test.ts`
   ([ACC-wcag-in-the-framework](adr/ACC-wcag-in-the-framework.md)).
2. For every component, add `designs/<design>/<category>/<name>.json` and
   `designs/<design>/<category>/<name>.ts`, shared looks in `designs/<design>/`, the icons in
   `designs/<design>/icons.ts`. The file is the entry of the component, and the design adds
   it to its `design.ts`. It registers no tag; the framework does.
3. Add the design to `DESIGNS` in `build/places.ts`, from which the build creates its package and
   the tests check it, and in `test/browser/page.ts` and `test/screen-reader/items.ts`, and its
   catalog entry, `catalog/<design>.ts`, which imports `catalog/tags.ts` and installs the design.
4. Add it to `LOOKS`, `NAMES`, `COLORS` and `THEME_FILES` in `catalog/generate.ts`, with its pages
   and a theme page, to `themes` in `catalog/shell.ts`, and its settings to `EDITORS` in
   `catalog/theme-page.ts`. A design can come in steps: pages that it does not have yet lead to
   their category, and the test of its components names the missing ones
   ([DSGN-designs-share-one-interface](adr/DSGN-designs-share-one-interface.md)).

An entry can be as small as this. The behavior, keyboard, form and ARIA are the binding's:

```ts
export const menu: Entry<'menu'> = {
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
   [ACC-wcag-in-the-framework](adr/ACC-wcag-in-the-framework.md) for the criteria of WCAG that
   the binding covers. Errors of the behavior are codes, its texts go into `shared/messages.ts`
   ([ARCH-texts-and-languages](adr/ARCH-texts-and-languages.md)). At its end it declares in
   `Components` what a design may give it, and `shared/design.ts` imports its types; its class
   declares its hooks typed for the component, `designIcon`, and `option` where it has options
   ([ARCH-design-entry-shape](adr/ARCH-design-entry-shape.md)).
4. Write `frame.ts`, its headless look, and `tag.ts`, which registers its tag. Add specification
   and entry for every design.
5. Add the description `<name>.md`, `demo.ts`, the page in `catalog/generate.ts` and the import of
   its tag in `catalog/tags.ts`. Its headless page follows from the page of Compact. Data a sample
   needs that HTML cannot hold, such as files, goes into `catalog/samples.ts`. The build finds the
   entry points by itself.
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
  entry of the design, `designIcon()`, see above.
- **A page shows one design only.** Two designs cannot register the same tag.
- **Components inside of components have the design that is installed.** The Material snackbar
  contains Material buttons, with the options its entry gives them.
- **The catalog names its designs.** `catalog/generate.ts`, `catalog/shell.ts` and
  `catalog/theme-page.ts` list them, see "Add a design". Every page registers all tags,
  `catalog/tags.ts`, and installs its design once, `catalog/<design>.ts`; a headless page installs
  none, `catalog/headless.ts`, and has no theme and no specification. The start page of
  a design, and headless, shows every component under its name; `catalog/samples.ts` fills the
  samples that HTML cannot and keeps the theme editor to its own sample. The menu leads to it and,
  in a design, to its theme page.
  The switch in the app bar leads to the same page in every design and headless. The components
  themselves are not affected.
