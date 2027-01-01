# CMP-categories-by-purpose: Every component is a control, a view, a widget, a container, or a layout

- **Status:** 🟢 accepted
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/controls/fields.md`, `components/controls/areas.md`, `designs/<design>/<category>/<name>.ts`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new component, a move between categories, `components/values/`, `components/actions/`, `components/others/`, `components/navigation/`, `components/values/fields.md`, `components/values/areas.md`
- **Supersedes:** [CMP-component-categories](CMP-component-categories.md)

## Context

CMP-component-categories put every component into one of six categories, its folder: actions,
values, views, containers, navigation, and others. The cut followed what a component holds: an
action has no value, a value has one. It kept a category others for what fit nowhere yet.

The maintainer now sorts the components by their purpose on a page. Someone who builds a page
asks first whether a thing enters or shows one datum, shows many data, does a task of its own,
organizes areas, or arranges other components. The old cut answers none of these directly:

- Two buttons stood in a category of their own, apart from the nineteen values.
- Others held seven components of four kinds: an action, marks, overlays, and an editor.
- Navigation held two components for one task, finding one's way.
- No category took the layout components that G-9 asks for. ARCH-framework-and-designs leaves
  open which of them exist and in which category.

"Component" stays the word for every visual object of Facet, as the glossary says. So a
category cannot be named components. The category for components with a task of their own is
named widgets.

The difference between an action and a value stays in the base classes (clause 2). There the
form needs it (G-2). The folder shows the purpose (Q-4).

## Decision

We will put every component into exactly one of five categories by its purpose, which is its
folder: controls, views, widgets, containers, and layouts.

1. **Categories.** Every component lies in `components/<category>/<name>`. Its design entries lie
   in `designs/<design>/<category>/<name>.ts`. The categories are:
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
2. **Base classes.** The base classes of the bindings lie in `components/shared`. They follow the
   behavior, not the category.
   - `FacetElement` is the root of all of them: the internals, the events of the reactions, value
     and validity in the form. Every binding builds on it.
   - `ControlElement` adds the form and `disabled`. The controls that trigger an action or take a
     value build on it. Progress, badge, and tag only show, and build on `FacetElement`.
   - `FieldElement` adds label, supporting text, error, and `required`. The fields and areas build
     on it, as [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) details.
   - `ViewElement` has the label and the selection, `value` and `values`. Every view builds on it.
3. **Behavior wins.** The class follows the behavior, the folder follows the category. Where they
   differ, the behavior wins. The tabs are a container. They share the choice of one option with
   the segmented button and the radio area (`ChoiceElement`).
4. **Containers.** The containers have no base class of their own while tabs and dialog share no
   behavior. One follows once containers share behavior.
5. **Not in the package.** The category is not part of the package. The entry points stay
   `@hivevm/facet/<name>`, so a component can change its category without breaking an
   application. A move to a category changes no tag, property, event, or markup. An import between
   components in different categories has one level more.
6. **Groups among the controls.** The catalog shows two groups among the controls:
   - **Fields**: text field, number field, option field, date field, date range field, time field,
     color field, file field.
   - **Areas**: text area, file area, chip area, checkbox area, radio area. The file area takes as
     much room as a text area, not one line, and holds several files.

   The other controls stand beside the groups. Each group is described in
   `components/controls/<group>.md`, with what its components have in common. Each group has a
   page in the catalog. The navigation and the page of the controls link it. How fields and
   areas are named is decided in [CMP-field-and-area-names](CMP-field-and-area-names.md).
7. **Groups only in the catalog.** The groups are the list `GROUPS` in `catalog/generate.ts`, the
   one list beside the folders. The folders stay `components/controls/<name>`, so a group can
   change without moving a component. The catalog fails when a component named in a group is not
   in that category.
8. **Catalog.** The catalog groups its navigation by category and takes the category from the
   folder. There is no second list of categories.
   - Each category has a page, from `components/<category>/<category>.md`, with what its
     components have in common.
   - The categories appear in the order controls, views, widgets, containers, layouts.
   - A category without a component has no page and no entry in the navigation.

**Out of scope:**
- the layers inside a component, which
  [ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md) decides;
- what a field shares with the other fields, which
  [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) decides;
- which layout components exist;
- what the breadcrumbs and the entry list do, which
  [CMP-breadcrumbs-and-entry-list](CMP-breadcrumbs-and-entry-list.md) decides.

## Latitude

None.

## Alternatives considered

- **The six categories as they were** — actions, values, views, containers, navigation, others.
  They sort by what a component holds, not by its purpose on a page. A category of two buttons,
  a category of leftovers, and no place for layouts.
- **One category `controls` only in the catalog**, with the folders as they were. The catalog
  would need a second list of categories, which drifts from the folders.
- **A category named components** for the components with a task of their own. "Component" is the
  word for every visual object, so every sentence would have to say which one it means.
- **A category named patterns** for them, as the patterns of Carbon. A pattern there is a
  recurring solution built from components, not a component with a tag of its own.
- **A category overlays** for menu, tooltip, snackbar, and dialog. What they share is how they
  appear, not their purpose. The dialog organizes areas; the menu triggers actions; the tooltip
  and the snackbar do a task.
- **The menu among the controls**, as it triggers actions. It holds several actions and opens and
  closes itself, a task of its own.
- **A folder `components/layouts` now**, empty until the first layout component. An empty
  category would have a page with nothing on it.
- **One category `controls`** in the first cut of CMP-component-categories, beside the old ones.
  It held 22 components of two kinds. This ADR takes the name with another cut: every control,
  with the difference between action and value in the base classes.

## Sources / Prior art

- The categories of Material 3: actions, communication, containment, navigation, selection, and
  text inputs, as CMP-component-categories cites them.
- The component index of Carbon, as CMP-component-categories cites it, and its separate section
  of patterns, which are built from components.
- The native form controls of HTML, which the controls that take a value follow in `name`,
  `disabled`, validity, and reset.
- None of these was consulted again for this ADR. What it says of the patterns of Carbon is
  recalled, not verified.

## Consequences

- Positive:
  - a component's folder tells its purpose on a page (Q-4);
  - the form code lives once, in the base classes (G-2);
  - an application never sees a category;
  - the layout components of G-9 have a category.
- Negative / trade-offs:
  - every component outside views and containers moves, with its design entries, imports, tests,
    and the texts that name its path;
  - the *Applies to* of accepted ADRs names the old folders, such as `components/values/`. They
    stay as written, since nobody may rewrite an accepted ADR. The binding ADRs sensor then misses
    them for a moved path, until a normalization restates them. While this ADR is proposed, its
    *Applies to* names the old folders, so the sensor finds it for them;
  - the catalog no longer shows whether a control has a value; its page says so;
  - the groups are a second list, held true only by the catalog.
- Follow-ups:
  - which layout components exist, and their names;
  - whether the base classes become entry points of the package;
  - a normalization that restates the *Applies to* of the ADRs with the new folders.

## Enforcement

`test/architecture.test.ts` holds clauses 1 to 3. One test checks that every component is in a
category whose folder is one of the five. Another checks that every binding builds on
`FacetElement` and every view on `ViewElement`. `catalog/generate.ts` fails a build whose groups
name a component outside its category.

**Not mechanically decidable:** into which category a new component goes, by its purpose. The
maintainer decides it in review.
