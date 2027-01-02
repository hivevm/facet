# CMP-categories-by-purpose: Every component is a control, a view, a widget, a container, or a layout

- **Status:** ⚪ superseded by CMP-control-groups
- **Date:** 2027-01-02
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/controls/fields.md`, `components/controls/areas.md`, `designs/<design>/<category>/<name>.ts`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `components/shared/choice-field.ts`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new component, a move between categories

## Context

Facet has more than thirty components. A reader and an agent must find a component's parts by
its folder (Q-4). A flat `components/<name>` does not show which components belong together.
Components that behave alike would also repeat the same code, above all for the form:
`formAssociated`, `attachInternals`, `disabled`, value, and validity. A component in a form must
behave as a native control (G-2).

Someone who builds a page asks first what a component is for:

- does it enter or show one datum, or trigger one action;
- does it show many data;
- does it do a task of its own;
- does it organize areas;
- does it arrange other components.

The categories answer these questions, one each. G-9 asks for layout components, and
[ARCH-framework-and-designs §1](ARCH-framework-and-designs.md) puts them in the framework; their
category is the fifth. Which layout components exist is still open.

"Component" is the word for every visual object of Facet, as the glossary says. So no category
can be named components. The category for components with a task of their own is named widgets.

An action and a value differ in what matters most to one who uses them: a value, the events
`input` and `change`, an entry in the form, validation, and `required`. That difference lives in
the base classes, where the form needs it (G-2). The folder shows the purpose (Q-4).

## Decision

We will put every component into exactly one of five categories by its purpose, which is its
folder: controls, views, widgets, containers, and layouts.

1. **Categories.** Every component must lie in `components/<category>/<name>`. Its design entries
   must lie in `designs/<design>/<category>/<name>.ts`. The categories are:
   - **controls** enter or show one datum, or trigger one action. They are button, icon button,
     segmented button, checkbox, switch, slider, range slider, select, progress, chip, badge,
     tag, and the fields and areas of clause 6.
   - **views** show many data and select in them: list, tree, data table.
   - **widgets** do a task of their own: breadcrumbs, entry list, menu, tooltip, snackbar, theme
     editor. A search form would join them.
   - **containers** are complex components that organize several areas: tabs, dialog.
   - **layouts** arrange components inside a container, such as absolute, relative, columns, or a
     grid. The folder `components/layouts` comes with the first layout component.

   There is no category others. A new component must go into one of the five.
2. **Base classes.** The base classes of the bindings must lie in `components/shared`. They
   follow the behavior, not the category.
   - `FacetElement` is the root of all of them: the internals, the events of the reactions, value
     and validity in the form. Every binding must build on it.
   - `ControlElement` adds the form and `disabled`. The controls that trigger an action or take a
     value build on it. Progress, badge, and tag only show, and build on `FacetElement`.
   - `FieldElement` adds label, supporting text, error, and `required`. The fields and areas build
     on it, as [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) details.
   - `ViewElement` has the label and the selection, `value` and `values`. Every view must build on
     it.
3. **Behavior wins.** The class follows the behavior, and the folder follows the category. Where
   they differ, the behavior wins. The tabs are a container. They share the choice of one option
   with the segmented button and the radio area (`ChoiceElement`).
4. **Containers.** The containers have no base class of their own while tabs and dialog share no
   behavior. One follows once containers share behavior.
5. **Not in the package.** The category is not part of the package.
   - The entry points stay `@hivevm/facet/<name>`, so a component can change its category
     without breaking an application.
   - A move to a category must change no tag, property, event, or markup.
   - An import between components in different categories has one level more.
6. **Groups among the controls.** The catalog shows two groups among the controls:
   - **Fields**: text field, number field, option field, date field, date range field, time field,
     color field, file field.
   - **Areas**: text area, file area, chip area, checkbox area, radio area. The file area takes as
     much room as a text area, not one line, and holds several files.

   The other controls stand beside the groups. Each group is described in
   `components/controls/<group>.md`, with what its components have in common. Each group has a
   page in the catalog. The navigation and the page of the controls link it.
   [CMP-field-and-area-names](CMP-field-and-area-names.md) decides how fields and areas are named.
7. **Groups only in the catalog.** The groups are the list `GROUPS` in `catalog/generate.ts`, the
   one list beside the folders. The folders stay `components/controls/<name>`, so a group can
   change without moving a component. The catalog must fail when a component named in a group is
   not in that category.
8. **Catalog.** The catalog groups its navigation by category and takes the category from the
   folder. There must be no second list of categories.
   - Each category has a page, from `components/<category>/<category>.md`, with what its
     components have in common.
   - The categories appear in the order controls, views, widgets, containers, layouts.
   - A category without a component has no page and no entry in the navigation.

**Out of scope:**
- the layers inside a component, which
  [ARCH-framework-and-designs](ARCH-framework-and-designs.md) decides;
- what a field shares with the other fields, which
  [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) decides;
- which layout components exist;
- what the breadcrumbs and the entry list do, which
  [CMP-entry-list-and-breadcrumbs](CMP-entry-list-and-breadcrumbs.md) decides.

## Latitude

None.

## Alternatives considered

- **Six categories by what a component holds** — actions, values, views, containers,
  navigation, and others, as the earlier decision had them. They did not stand:
  - two buttons stood in a category of their own, apart from the nineteen values;
  - others held seven components of four kinds: an action, marks, overlays, and an editor;
  - navigation held two components for one task, finding one's way;
  - the layout components of G-9 had no category.
- **One category `controls` beside the old ones**, the first cut of the earlier decision. It
  held 22 components of two kinds, and hid whether a control has a value. This ADR takes the name
  with another cut: every control, with the difference between action and value in the base
  classes.
- **One category `controls` only in the catalog**, with the folders as they were. The catalog
  would need a second list of categories, which drifts from the folders.
- **A category named components** for the components with a task of their own. "Component" is the
  word for every visual object, so every sentence would have to say which one it means.
- **A category named patterns** for them, as the patterns of Carbon. A pattern there is a
  recurring solution built from components, not a component with a tag of its own.
- **A category overlays** for menu, tooltip, snackbar, and dialog. What they share is how they
  appear, not their purpose. The dialog organizes areas, the menu triggers actions, and the
  tooltip and the snackbar do a task.
- **The menu among the controls**, as it triggers actions. It holds several actions and opens and
  closes itself, a task of its own.
- **A folder `components/layouts` now**, empty until the first layout component. An empty
  category would have a page with nothing on it.
- **The date, date range, and time field in a category of leftovers**, where they stood at first,
  not yet placed. They are fields, on the same base as the others.
- **A folder per group**, such as `components/controls/fields/<name>`. A group could then not
  change without moving its components, their imports, and their tests.
- **The category in the entry point**, such as `@hivevm/facet/controls/<name>`. A move between
  categories would break every application.
- **A list of categories beside the folders.** It would drift from the folders. Only the groups,
  which have no folder, need a list.
- **A base class for the containers now.** Tabs and dialog share no behavior, so it would hold
  nothing.

## Sources / Prior art

- The categories of Material 3: actions, communication, containment, navigation, selection, and
  text inputs.
- The component index of Carbon, and its separate section of patterns, which are built from
  components.
- The native form controls of HTML, which the controls that take a value follow in `name`,
  `disabled`, validity, and reset.
- What this ADR says of the patterns of Carbon is recalled, not verified.

## Consequences

- Positive:
  - a component's folder tells its purpose on a page (Q-4);
  - the form code lives once, in the base classes (G-2);
  - an application never sees a category;
  - the layout components of G-9 have a category.
- Negative / trade-offs:
  - an import across categories is one level longer;
  - the catalog does not show whether a control has a value; the page of the controls says so;
  - the groups are a second list, held true only by the catalog.
- Follow-ups:
  - which layout components exist, and their names;
  - whether the base classes become entry points of the package, for projects that build their
    own components on them.

## Enforcement

- `test/architecture.test.ts`, "every component is in a category", checks clause 1: every
  binding lies in a folder of one of the five categories.
- `test/architecture.test.ts`, "every binding builds on FacetElement, every view on ViewElement",
  checks clauses 2 and 3.
- `test/spec.test.ts`, "the start page of each design and headless shows every component under
  its name …", checks clause 8. The start page and the navigation show the categories in their
  order, and layouts, without a component, has no section and no entry.
- `catalog/generate.ts` fails a build whose groups name a component outside its category
  (clause 7).

**Not mechanically decidable:** into which category a new component goes, by its purpose. The
maintainer must decide it in review.
