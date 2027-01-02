# Architecture Decision Records

This directory contains all Architecture Decision Records (ADRs) for this project. Accepted ADRs are
**binding** for humans and coding agents alike (see [`AGENTS.md`](../../AGENTS.md) in the repository
root). ADRs derive from the specification in [`docs/SPECIFICATION.md`](../SPECIFICATION.md).

## Mechanics

The rules live in three `NUC-` ADRs.
[NUC-decisions-are-proposed-then-accepted](NUC-decisions-are-proposed-then-accepted.md) decides
when an ADR is written, how it is developed, who flips its status, and that an accepted one is
immutable. [NUC-adrs-are-named-by-category](NUC-adrs-are-named-by-category.md) decides how it is
named, cited, superseded, and indexed. [NUC-base-is-fixed](NUC-base-is-fixed.md) decides the fixed
base. This section carries only the mechanics of the record;
the rules `docs/adr-` hold them.

- **File.** Copy [`template.md`](template.md) to `<CAT>-<slug>.md` and head it
  `# <CAT>-<slug>: <title>`, the category from the [list](#categories). The identifier follows
  [NUC-adrs-are-named-by-category §1](NUC-adrs-are-named-by-category.md).
- **Wording.** The *Decision* and the *Enforcement* follow the writing rule of
  [`AGENTS.md` §4](../../AGENTS.md#4-working-style).
- **Index.** The tables below follow
  [NUC-adrs-are-named-by-category §5](NUC-adrs-are-named-by-category.md). A row lets a reader
  route a change to the decisions that bind it without opening the file.
- **Supersession.** The successor's `Supersedes` field and the old ADR's status line
  `⚪ superseded by <CAT>-<slug>` name each other, as
  [NUC-adrs-are-named-by-category §4](NUC-adrs-are-named-by-category.md) says. One ADR that
  supersedes several shrinks the set an agent reads, while the old files stay until a
  normalization
  ([NUC-decisions-are-proposed-then-accepted §6](NUC-decisions-are-proposed-then-accepted.md)).
- **Normalization.** The rules are
  [NUC-decisions-are-proposed-then-accepted §8](NUC-decisions-are-proposed-then-accepted.md), and
  the order of work is the `normalize` skill, and `nuc remap` moves the references.
- **Citations.** What counts as a citation, and its form in Markdown, is
  [NUC-adrs-are-named-by-category §6](NUC-adrs-are-named-by-category.md).

## Index

**The base:** the template's `NUC-` ADRs in this directory, each named with its blob in
[`NUC.blobs`](NUC.blobs), as `AGENTS.md` is. They bind like any ADR in force, and a project
extends or narrows a clause in an ADR of its own, never edits one
([NUC-base-is-fixed §1](NUC-base-is-fixed.md)).

### Categories

The category of an identifier says what its decision is about
([NUC-adrs-are-named-by-category §2](NUC-adrs-are-named-by-category.md)). The fixed ones:

- **NUC** — the template's own ADRs, reserved to the template repository.
- **SEC** — security.
- **OPS** — build, release, deployment, and operation.
- **API** — interfaces the system offers and consumes, adapters among them.

The project's own follow here, each in the same form with one line on what it holds:

- **ARCH** — how a component is built: behavior, binding, renderer, specification, and views.
- **DSGN** — the designs, their themes, colors, and typefaces.
- **CMP** — the catalog: the categories and the interface of each component.
- **ACC** — accessibility and how it is checked.

**Status legend:** 🟢 accepted · 🟡 proposed · 🔴 rejected · ⚪ superseded

### Binding

The decisions in force: accepted, and proposed ones that bind the work implementing them. This
is the table a session reads.

| ADR | Title | Applies to | Status |
|-----|-------|------------|--------|
| [ACC-checked-by-tools](ACC-checked-by-tools.md) | axe-core and a virtual screen reader check every pull request, NVDA and VoiceOver the items of issue #30 | `test/axe.browser.test.ts`, `test/browser/fixture.ts`, `test/browser/virtual-screen-reader.ts`, `test/virtual-screen-reader.browser.test.ts`, `test/screen-reader/`, `.github/workflows/screen-readers.yml`, `package.json`, every new component and popup | 🟢 |
| [ACC-names-from-page](ACC-names-from-page.md) | A component's control takes its name and description from the page | `components/shared/aria.ts`, `components/shared/facet-element.ts`, `test/aria.browser.test.ts`, every component whose control is in its shadow root | 🟢 |
| [ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md) | The framework holds WCAG 2.2 AA, a design keeps its colors and does not break it | `components/`, `designs/`, `test/theme.test.ts`, `test/spec.test.ts`, `test/forced-colors.browser.test.ts`, `test/architecture.test.ts`, every component, frame, design entry, design specification, and theme | 🟢 |
| [ARCH-design-entry-shape](ARCH-design-entry-shape.md) | A design entry has one shape, typed per component by the framework | `components/shared/design.ts`, `components/shared/facet-element.ts`, `components/shared/icon.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `designs/`, `test/architecture.test.ts`, `test/design-types.test.ts`, `test/badge.browser.test.ts`, every new component, every new design | 🟢 |
| [ARCH-form-value-at-once](ARCH-form-value-at-once.md) | A component gives the form its value as soon as a property is set | `components/shared/facet-element.ts`, `test/browser/`, `test/*.browser.test.ts`, `package.json`, every form-associated component | 🟢 |
| [ARCH-framework-and-designs](ARCH-framework-and-designs.md) | The framework defines what a component does, a design plugs in its look | `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `components/*/*/tag.ts`, `components/shared/`, `designs/`, every new component, every new design | 🟢 |
| [ARCH-framework-folder](ARCH-framework-folder.md) | The framework's code lies in `framework/`, beside `designs/` | `components/`, `framework/`, the next normalization of the record, every path that names the folder of the framework | 🟢 |
| [ARCH-spec-beside-its-code](ARCH-spec-beside-its-code.md) | A specification is JSON beside the code it specifies, checked against a schema | `components/*/*/spec/`, `components/shared/pickers/*/spec/`, `designs/*/*/*.json`, `spec-schema/`, `test/spec.test.ts`, `package.json`, every new component, every new design | 🟢 |
| [ARCH-texts-and-languages](ARCH-texts-and-languages.md) | Every text is in one table, and the binding writes it in the page's language | `components/shared/messages.ts`, `components/shared/texts.ts`, `components/shared/problem.ts`, `components/*/*/behavior.ts`, `components/*/*/element.ts`, `designs/`, every text a component shows or announces | 🟢 |
| [ARCH-views-render-into-host](ARCH-views-render-into-host.md) | Pickers and tooltips of a part are views in the component's shadow root | `components/shared/pickers/`, `components/widgets/tooltip/view.ts`, `components/widgets/tooltip/frame.ts`, `designs/*/pickers/`, `designs/*/calendar.ts`, `designs/*/date-range.ts`, `designs/*/time-picker.ts`, `designs/*/color-picker.ts`, `designs/*/option-list.ts`, `designs/*/tooltip.ts`, `components/shared/control-element.ts`, `components/shared/field-parts.ts`, every part of a component drawn by code it shares with others | 🟢 |
| [CMP-anchor-layout-with-size](CMP-anchor-layout-with-size.md) | The anchor layout ties each item to the sides it names, and takes its width and height | `components/layouts/layout-anchor/`, `components/shared/layouts/anchor.ts`, `designs/*/layouts/layout-anchor.*`, `docs/layout-anchor.svg` | 🟢 |
| [CMP-buttons-and-icon-buttons](CMP-buttons-and-icon-buttons.md) | The button and the icon button stay two aligned components, both toggle, and the icon button is filled in every design | `components/controls/button/`, `components/controls/icon-button/`, `components/controls/controls.md`, `designs/*/controls/button.*`, `designs/*/controls/icon-button.*`, the names, sizes, variants, disabled looks, and toggle of a button or an icon button | 🟢 |
| [CMP-entry-list-and-breadcrumbs](CMP-entry-list-and-breadcrumbs.md) | Breadcrumbs and an entry list lead to other places, as widgets | `components/widgets/breadcrumbs/`, `components/widgets/entry-list/`, `designs/*/widgets/breadcrumbs.*`, `designs/*/widgets/entry-list.*`, `test/entry-list.browser.test.ts`, `test/entry-list.test.ts`, `test/breadcrumbs.browser.test.ts`, `test/breadcrumbs.test.ts`, `h5-breadcrumbs`, `h5-entry-list`, `h5-entry`, `h5-entry-group`, the icon of an entry, the order of Tab in an entry list, new components that lead to another place | 🟢 |
| [CMP-column-layout-by-attribute](CMP-column-layout-by-attribute.md) | The column layout stands the children of a container one below the other | `components/layouts/layout-column/`, `components/shared/layouts/column.ts`, `designs/*/layouts/layout-column.*`, `docs/layout-column.svg` | 🟢 |
| [CMP-control-groups](CMP-control-groups.md) | Every component has one category by its purpose, and every control one group | `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/controls/<group>.md`, `designs/<design>/<category>/<name>.ts`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `components/shared/choice-field.ts`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new component, a move between categories or groups | 🟢 |
| [CMP-field-and-area-names](CMP-field-and-area-names.md) | A field is named field-, an area area-, then what it takes | `components/controls/field-*/`, `components/controls/area-*/`, `designs/*/controls/field-*`, `designs/*/controls/area-*`, `test/field-*.test.ts`, `test/area-*.test.ts`, the tags, entry points, and classes of the fields and areas, a new field or area | 🟢 |
| [CMP-field-by-type](CMP-field-by-type.md) | `h5-field` creates the field of its type, for forms built from data | `components/controls/field/`, `components/controls/fields.md`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new field or area, a new property of a field or area | 🟢 |
| [CMP-fields-on-one-base](CMP-fields-on-one-base.md) | Every field has a tag of its own on one behavior, one binding per group, and one anatomy | `components/controls/field-*/`, `components/controls/area-text/`, `components/controls/area-file/`, `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/picker.ts`, `components/shared/file.ts`, `components/shared/control-element.ts`, `components/shared/field-element.ts`, `components/shared/text-element.ts`, `components/shared/date-time-element.ts`, `components/shared/options-field-element.ts`, `components/shared/field-parts.ts`, `designs/<design>/field.ts`, `designs/<design>/picker-field.ts`, a new field | 🟢 |
| [CMP-layout-by-attribute](CMP-layout-by-attribute.md) | `layout` on any element arranges its children, but for dialogs, popovers, and children without a box | `components/layouts/`, `components/shared/layouts/`, `components/containers/dialog/`, `components/containers/tabs/`, `designs/*/layouts/`, a new layout, a new container | 🟢 |
| [CMP-menu-items-and-submenus](CMP-menu-items-and-submenus.md) | A menu holds submenus, checkable items, icons, end texts, shortcuts, and lines, and opens a submenu on hover | `components/widgets/menu/`, `designs/*/widgets/menu.*`, `designs/*/menu.ts`, `test/menu.test.ts`, `test/menu-items.browser.test.ts`, the markup, items, lines, keyboard, pointer, and placement of `h5-menu` and its submenus | 🟢 |
| [CMP-read-only-and-hints](CMP-read-only-and-hints.md) | Fields take readonly, a pattern, and the input hints, but no placeholder | `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/controls/field-*/`, `components/controls/area-text/`, `designs/<design>/field.ts`, the specifications and descriptions of the fields | 🟢 |
| [CMP-row-with-offsets](CMP-row-with-offsets.md) | The row splits its width into twelve columns, with offsets and columns as wide as their content | `components/layouts/row/`, `components/layouts/layouts.md`, `designs/*/layouts/row.*`, `docs/layout-row.svg`, the breakpoints of a layout | 🟢 |
| [CMP-segment-icons](CMP-segment-icons.md) | A segment of a segmented button shows the icon inside its option | `components/controls/segmented-button/`, `designs/*/controls/segmented-button.*`, the icons, names, and tooltips of segments | 🟢 |
| [CMP-text-completions-and-suggestion](CMP-text-completions-and-suggestion.md) | A text field or area offers the page's completions and its suggestion | `components/shared/text-element.ts`, `components/shared/completions.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/shared/pickers/option-list/frame.ts`, `components/controls/field-text/`, `components/controls/area-text/`, `designs/*/controls/field-text.*`, `designs/*/controls/area-text.*`, `designs/*/option-list.ts`, `test/text-completions.browser.test.ts`, `test/completions.test.ts`, `test/text-suggestion.browser.test.ts`, the completions and the suggestion of `h5-field-text` and `h5-area-text` | 🟢 |
| [DSGN-compact-suits-workspaces](DSGN-compact-suits-workspaces.md) | Compact is tuned for calm, text-heavy workspaces | `designs/compact/`, `catalog/themes/compact.ts`, the colors and surfaces of Compact | 🟢 |
| [DSGN-designs-share-one-interface](DSGN-designs-share-one-interface.md) | Every design draws the same components and shows each value its own way | `designs/`, `catalog/`, adding a design or a component's look | 🟢 |
| [DSGN-theme-editor](DSGN-theme-editor.md) | `h5-theme-editor` computes own colors in the application, by the tones of the theme | `components/widgets/theme-editor/`, `designs/*/widgets/theme-editor.json`, `components/shared/tones.ts`, `components/shared/image-colors.ts`, the palettes and roles a design names for its themes | 🟢 |
| [DSGN-themes-from-palettes](DSGN-themes-from-palettes.md) | Themes are tonal palettes per design, and the presets ship in `themes.css` | `designs/*/theme.css`, `catalog/themes/`, `catalog/theme-page.ts`, `build/themes.ts`, `themes.css` of every design's package and browser bundle, adding a color role, a theme, or a preset | 🟢 |
| [DSGN-tones-by-meaning](DSGN-tones-by-meaning.md) | A tone names a meaning, never a color, on tags and on actions | `components/controls/tag/`, the `tone` of `components/controls/button/` and `components/controls/icon-button/`, `data-tone` of `components/widgets/menu/`, the roles for success, warning, and error in `designs/*/theme.css` and `catalog/themes/` | 🟢 |
| [OPS-bun-typescript-and-lit](OPS-bun-typescript-and-lit.md) | Bun builds and tests Facet, written in TypeScript with Lit | `package.json`, `bun.lock`, `tsconfig.json`, `build.ts`, `build/`, `test/`, `nuc.toml`, `.github/workflows/` | 🟢 |
| [OPS-current-browsers](OPS-current-browsers.md) | Facet supports the current browsers only | `components/`, `designs/`, every use of a feature of the web platform | 🟢 |
| [OPS-dev-container-without-shellcheck](OPS-dev-container-without-shellcheck.md) | The Dev Container builds on the Bun image, without ShellCheck, and reaches no container engine | `.devcontainer/` | 🟢 |
| [OPS-framework-and-design-packages](OPS-framework-and-design-packages.md) | One package for the framework, one per design, and a browser bundle per design | `build.ts`, `build/browser.ts`, `build/packages.ts`, `build/typeface.ts`, `package.json`, `designs/*/package.json`, the npm packages and browser bundles of the framework and of every design | 🟢 |
| [OPS-one-agent-and-a-review](OPS-one-agent-and-a-review.md) | One agent implements, a fresh session reviews, and the maintainer merges | every change, every session of an agent, `docs/adr/`, `docs/SPECIFICATION.md` | 🟢 |
| [OPS-release-carries-framework-and-designs](OPS-release-carries-framework-and-designs.md) | A release carries the framework and every design, also under a name that stays | `.github/workflows/release.yml`, `build.ts`, `build/browser.ts`, `build/packages.ts`, `README.md`, every release | 🟢 |
| [OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md) | The gate runs the tests twice, without and with the browsers | `.github/workflows/`, `nuc.toml`, `test/*.browser.test.ts` | 🟢 |

### Superseded and rejected

The record of what was decided against or replaced: read one when a change touches what it
governed, to learn why the current decision stands. A row moves here in the change that
flips its status.

| ADR | Title | Applies to | Status |
|-----|-------|------------|--------|
| [CMP-categories-by-purpose](CMP-categories-by-purpose.md) | Every component is a control, a view, a widget, a container, or a layout | `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/controls/fields.md`, `components/controls/areas.md`, `designs/<design>/<category>/<name>.ts`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `components/shared/choice-field.ts`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new component, a move between categories | ⚪ |
| [CMP-anchor-layout](CMP-anchor-layout.md) | The anchor layout ties each item to the sides of its container that it names | `components/layouts/layout-anchor/`, `components/shared/layouts/anchor.ts`, `designs/*/layouts/layout-anchor.*`, `docs/layout-anchor.svg` | ⚪ |
| [CMP-anchor-layout-with-calc](CMP-anchor-layout-with-calc.md) | The anchor layout ties each item to the sides it names, at a distance that may be calculated | `components/layouts/layout-anchor/`, `components/shared/layouts/anchor.ts`, `designs/*/layouts/layout-anchor.*`, `docs/layout-anchor.svg` | ⚪ |
| [CMP-column-layout](CMP-column-layout.md) | The column layout stands items one below the other, and scrolls when it has a height | `components/layouts/layout-column/`, `components/shared/layouts/column.ts`, `designs/*/layouts/layout-column.*`, `docs/layout-column.svg` | ⚪ |
| [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) | The fields share one behavior, one binding per group, and one anatomy | `components/controls/field-*/`, `components/controls/area-text/`, `components/controls/area-file/`, `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/picker.ts`, `components/shared/file.ts`, `components/shared/control-element.ts`, `components/shared/field-element.ts`, `components/shared/text-element.ts`, `components/shared/date-time-element.ts`, `components/shared/options-field-element.ts`, `components/shared/field-parts.ts`, `designs/<design>/field.ts`, `designs/<design>/picker-field.ts`, a new field | ⚪ |
| [CMP-layout-managers](CMP-layout-managers.md) | A layout manager arranges the children of a container, as an element or by `layout` | `components/layouts/`, `components/shared/layouts/`, `components/containers/dialog/`, `components/containers/tabs/`, a new layout, a new container | ⚪ |
| [CMP-layout-on-any-element](CMP-layout-on-any-element.md) | `layout` on any element arranges its children by a layout manager | `components/layouts/`, `components/shared/layouts/`, `components/containers/dialog/`, `components/containers/tabs/`, `designs/*/layouts/`, a new layout, a new container | ⚪ |
| [CMP-row-of-twelve-columns](CMP-row-of-twelve-columns.md) | The row is a component that splits its width into twelve columns | `components/layouts/row/`, `components/layouts/layouts.md`, `designs/*/layouts/row.*`, `docs/layout-row.svg`, the breakpoints of a layout | ⚪ |
| [CMP-row-with-columns-attribute](CMP-row-with-columns-attribute.md) | The row splits its width into twelve columns, and each child names its `columns` | `components/layouts/row/`, `components/layouts/layouts.md`, `designs/*/layouts/row.*`, `docs/layout-row.svg`, the breakpoints of a layout | ⚪ |
