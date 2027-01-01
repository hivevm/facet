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
| [ACC-checked-by-machines](ACC-checked-by-machines.md) | axe-core checks every rendered component, real screen readers the items of issue #30 | `test/axe.browser.test.ts`, `test/browser/fixture.ts`, `test/screen-reader/`, `.github/workflows/screen-readers.yml`, every new component and popup | 🟢 |
| [ACC-names-from-page](ACC-names-from-page.md) | A component's control takes its name and description from the page | `components/shared/aria.ts`, `components/shared/facet-element.ts`, `test/aria.browser.test.ts`, every component whose control is in its shadow root | 🟢 |
| [ACC-virtual-screen-reader](ACC-virtual-screen-reader.md) | The items of issue #30 with a virtual screen reader in the browser tests | `test/virtual-screen-reader.browser.test.ts`, `test/browser/virtual-screen-reader.ts`, `test/screen-reader/items.ts`, `test/screen-reader/serve.ts`, `test/screen-reader/README.md`, `package.json` | 🟢 |
| [ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md) | The framework holds WCAG 2.2 AA, a design keeps its colors and does not break it | `components/`, `designs/`, `test/theme.test.ts`, `test/spec.test.ts`, `test/forced-colors.browser.test.ts`, `test/architecture.test.ts`, every component, frame, design entry, design specification, and theme | 🟢 |
| [ARCH-design-entry-shape](ARCH-design-entry-shape.md) | A design entry has one shape, typed per component by the framework | `components/shared/design.ts`, `components/shared/facet-element.ts`, `components/shared/icon.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `designs/`, `test/architecture.test.ts`, `test/badge.browser.test.ts`, every new component, every new design | 🟢 |
| [ARCH-form-value-at-once](ARCH-form-value-at-once.md) | A component gives the form its value as soon as a property is set | `components/shared/facet-element.ts`, `test/browser/`, `test/*.browser.test.ts`, `package.json`, every form-associated component | 🟢 |
| [ARCH-framework-and-designs](ARCH-framework-and-designs.md) | The framework defines what a component does, a design plugs in its look | `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `components/*/*/tag.ts`, `components/shared/`, `designs/`, every new component, every new design | 🟢 |
| [ARCH-spec-beside-its-code](ARCH-spec-beside-its-code.md) | A specification is JSON beside the code it specifies, checked against a schema | `components/*/*/spec/`, `components/shared/pickers/*/spec/`, `designs/*/*/*.json`, `spec-schema/`, `test/spec.test.ts`, `package.json`, every new component, every new design | 🟢 |
| [ARCH-texts-and-languages](ARCH-texts-and-languages.md) | Every text is in one table, and the binding writes it in the page's language | `components/shared/messages.ts`, `components/shared/texts.ts`, `components/shared/problem.ts`, `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/shared/<design>/`, every text a component shows or announces | 🟢 |
| [ARCH-views-render-into-host](ARCH-views-render-into-host.md) | Pickers and tooltips of a part are views in the component's shadow root | `components/shared/pickers/`, `components/others/tooltip/view.ts`, `components/others/tooltip/frame.ts`, `components/shared/<design>/`, `components/shared/control-element.ts`, `components/shared/field-parts.ts`, every part of a component drawn by code it shares with others | 🟢 |
| [CMP-breadcrumbs-and-entry-list](CMP-breadcrumbs-and-entry-list.md) | Breadcrumbs and an entry list lead to other places, as widgets | `components/widgets/breadcrumbs/`, `components/widgets/entry-list/`, `components/navigation/`, `h5-breadcrumbs`, `h5-entry-list`, `h5-entry`, `h5-entry-group`, new components that lead to another place | 🟡 |
| [CMP-categories-by-purpose](CMP-categories-by-purpose.md) | Every component is a control, a view, a widget, a container, or a layout | `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/controls/fields.md`, `components/controls/areas.md`, `designs/<design>/<category>/<name>.ts`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new component, a move between categories, `components/values/`, `components/actions/`, `components/others/`, `components/navigation/`, `components/values/fields.md`, `components/values/areas.md` | 🟡 |
| [CMP-component-categories](CMP-component-categories.md) | Every component is in one category, its folder | `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/values/fields.md`, `components/values/areas.md`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `catalog/generate.ts`, a new component, a move between categories | 🟢 |
| [CMP-entry-icon](CMP-entry-icon.md) | An entry shows an icon of the page before its title, sized by the design | `components/navigation/entry-list/`, `designs/*/navigation/entry-list.*`, `test/entry-list.browser.test.ts`, the icon of `h5-entry` | 🟢 |
| [CMP-entry-list-roving](CMP-entry-list-roving.md) | With roving, an entry list is one stop of the Tab key | `components/navigation/entry-list/`, `test/entry-list.browser.test.ts`, `test/entry-list.test.ts`, the order of Tab in `h5-entry-list` | 🟢 |
| [CMP-field-and-area-names](CMP-field-and-area-names.md) | A field is named field-, an area area-, then what it takes | `components/values/field-*/`, `components/values/area-*/`, `test/field-*.test.ts`, `test/area-*.test.ts`, the tags, entry points, and classes of the fields and areas, a new field or area | 🟢 |
| [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) | The fields share one behavior, one binding per group, and one anatomy | `components/values/field-*/`, `components/values/area-text/`, `components/values/area-file/`, `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/picker.ts`, `components/shared/file.ts`, `components/shared/control-element.ts`, `components/shared/field-element.ts`, `components/shared/text-element.ts`, `components/shared/date-time-element.ts`, `components/shared/options-field-element.ts`, `components/shared/field-parts.ts`, `components/shared/<design>/field.ts`, `components/shared/<design>/picker-field.ts`, a new field | 🟢 |
| [CMP-icon-button-matches-button](CMP-icon-button-matches-button.md) | The button and the icon button stay two components, aligned where they share a meaning | `components/actions/button/`, `components/actions/icon-button/`, `components/actions/actions.md`, the names, sizes, variants, and disabled looks of an action | 🟢 |
| [CMP-menu-end-text](CMP-menu-end-text.md) | A menu item shows a short text at the end of its line, read as its description | `components/others/menu/`, `designs/*/others/menu.*`, `test/menu-items.browser.test.ts`, the end text of an item of `h5-menu` | 🟢 |
| [CMP-menu-lines](CMP-menu-lines.md) | A menu shows lines of text and separators between its items, and keeps its place | `components/others/menu/`, `designs/*/others/menu.*`, `test/menu.test.ts`, `test/menu-items.browser.test.ts`, the lines, separators, and changing items of `h5-menu` | 🟢 |
| [CMP-menu-nests-and-hovers](CMP-menu-nests-and-hovers.md) | The menu holds submenus, checkable items, and icons, and opens a submenu on hover | `components/others/menu/`, the markup, keyboard, pointer, and placement of `h5-menu` and its submenus | 🟢 |
| [CMP-menu-shortcuts](CMP-menu-shortcuts.md) | A menu item takes a key of its own that chooses it while the menu is open | `components/others/menu/`, `designs/*/others/menu.*`, `test/menu.test.ts`, `test/menu-items.browser.test.ts`, the shortcut of an item of `h5-menu` | 🟢 |
| [CMP-navigation-category](CMP-navigation-category.md) | Breadcrumbs and an entry list lead to other places, in a category navigation | `components/navigation/`, `h5-breadcrumbs`, `h5-entry-list`, `h5-entry`, `h5-entry-group`, new components that lead to another place | 🟢 |
| [CMP-read-only-and-hints](CMP-read-only-and-hints.md) | Fields take readonly, a pattern, and the input hints, but no placeholder | `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/values/field-*/`, `components/values/area-text/`, the specifications and descriptions of the fields | 🟢 |
| [CMP-segment-icons](CMP-segment-icons.md) | A segment of a segmented button shows the icon inside its option | `components/values/segmented-button/`, the icons, names, and tooltips of segments | 🟢 |
| [CMP-text-completions](CMP-text-completions.md) | A text field or area offers the completions the page gives as options | `components/shared/text-element.ts`, `components/shared/completions.ts`, `components/shared/field-element.ts`, `components/shared/pickers/option-list/frame.ts`, `components/values/field-text/`, `components/values/area-text/`, `designs/*/values/field-text.*`, `designs/*/values/area-text.*`, `designs/*/option-list.ts`, `test/text-completions.browser.test.ts`, `test/completions.test.ts`, the completions of `h5-field-text` and `h5-area-text` | 🟢 |
| [CMP-text-suggestion](CMP-text-suggestion.md) | An empty text field or area shows a suggested text that Tab takes | `components/shared/text-element.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/values/field-text/`, `components/values/area-text/`, `designs/*/values/field-text.*`, `designs/*/values/area-text.*`, `test/text-suggestion.browser.test.ts`, the suggestion of `h5-field-text` and `h5-area-text` | 🟢 |
| [CMP-toggles-and-filled-icon-buttons](CMP-toggles-and-filled-icon-buttons.md) | The button and the icon button toggle, and the icon button is filled in every design | `components/actions/button/`, `components/actions/icon-button/`, `components/actions/actions.md`, `designs/*/actions/button.*`, `designs/*/actions/icon-button.*`, the toggle and the variants of an action | 🟢 |
| [DSGN-compact-suits-workspaces](DSGN-compact-suits-workspaces.md) | Compact is tuned for calm, text-heavy workspaces | `designs/compact/`, `catalog/themes/compact.ts`, the colors and surfaces of Compact | 🟢 |
| [DSGN-designs-share-one-interface](DSGN-designs-share-one-interface.md) | Every design draws the same components and shows each value its own way | `designs/`, `catalog/`, adding a design or a component's look | 🟢 |
| [DSGN-theme-editor](DSGN-theme-editor.md) | `h5-theme-editor` computes own colors in the application, by the tones of the theme | `components/others/theme-editor/`, `components/shared/tones.ts`, `components/shared/image-colors.ts`, the palettes and roles a design names for its themes | 🟢 |
| [DSGN-themes-from-palettes](DSGN-themes-from-palettes.md) | Themes are tonal palettes per design, and the presets ship in `themes.css` | `designs/*/theme.css`, `catalog/themes/`, `catalog/theme-page.ts`, `build/themes.ts`, `themes.css` of every package and bundle, adding a color role, a theme, or a preset | 🟢 |
| [DSGN-tones-by-meaning](DSGN-tones-by-meaning.md) | A tone names a meaning, never a color, on tags and on actions | `components/others/tag/`, the `tone` of `components/actions/button/` and `components/actions/icon-button/`, `data-tone` of `components/others/menu/`, the roles for success, warning, and error in `theme/` and `catalog/themes/` | 🟢 |
| [OPS-bun-typescript-and-lit](OPS-bun-typescript-and-lit.md) | Bun builds and tests Facet, written in TypeScript with Lit | `package.json`, `bun.lock`, `tsconfig.json`, `build.ts`, `build/`, `test/`, `nuc.toml`, `.github/workflows/` | 🟢 |
| [OPS-current-browsers](OPS-current-browsers.md) | Facet supports the current browsers only | `components/`, `theme/`, every use of a feature of the web platform | 🟢 |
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
| [ACC-wcag-aa-everywhere](ACC-wcag-aa-everywhere.md) | Every component meets WCAG 2.2 AA in every design and theme | `components/`, `theme/`, `test/theme.test.ts`, `test/spec.test.ts`, `test/forced-colors.browser.test.ts`, every component, renderer, design specification, and theme | ⚪ |
| [ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md) | A behavior holds the state, a renderer only draws it | `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/*/*/renderers/`, `components/shared/`, every new component | ⚪ |
| [ARCH-spec-in-json](ARCH-spec-in-json.md) | The specification of a component is JSON, checked against a schema | `components/*/*/spec/`, `components/shared/pickers/*/spec/`, `spec-schema/`, `test/spec.test.ts`, `package.json`, every new component | ⚪ |
| [CMP-buttons-and-toggles](CMP-buttons-and-toggles.md) | The button and the icon button toggle, and the icon button is filled in every design | `components/actions/button/`, `components/actions/icon-button/`, `components/actions/actions.md`, the toggle and the variants of an action | ⚪ |
| [DSGN-compact-for-workspaces](DSGN-compact-for-workspaces.md) | Compact is tuned for calm, text-heavy workspaces | `theme/compact.css`, `catalog/themes/compact.ts`, `components/*/*/renderers/compact.ts`, `components/*/*/spec/design.compact.json`, `components/shared/compact/`, the colors and surfaces of Compact | ⚪ |
| [DSGN-same-tags-every-design](DSGN-same-tags-every-design.md) | Every design registers the same tags and draws them its own way | `components/*/*/renderers/`, `components/*/*/spec/design*.json`, `components/shared/<design>/`, `theme/`, `catalog/`, adding a design or a component's look | ⚪ |
| [DSGN-themes-and-presets](DSGN-themes-and-presets.md) | Themes are tonal palettes per design, and the presets ship in `themes.css` | `theme/`, `catalog/themes/`, `catalog/theme-page.ts`, `build/themes.ts`, `themes.css` of every package and bundle, adding a color role, a theme, or a preset | ⚪ |
| [OPS-dev-container-on-bun](OPS-dev-container-on-bun.md) | The Dev Container builds on the Bun image and reaches no container engine | `.devcontainer/` | ⚪ |
| [OPS-package-per-design](OPS-package-per-design.md) | One package and one browser bundle per design, each with its typeface | `build.ts`, `build/browser.ts`, `build/typeface.ts`, `package.json`, the npm packages and browser bundles of every design | ⚪ |
| [OPS-release-assets](OPS-release-assets.md) | A release carries the archives and package files, also under a name that stays | `.github/workflows/release.yml`, `build.ts`, `build/browser.ts`, `README.md`, every release | ⚪ |
