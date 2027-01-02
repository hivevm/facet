# CMP-control-groups: Every component has one category by its purpose, and every control one group

- **Status:** 🟡 proposed
- **Date:** 2027-01-02
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/controls/<group>.md`, `designs/<design>/<category>/<name>.ts`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `components/shared/choice-field.ts`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new component, a move between categories or groups
- **Supersedes:** [CMP-categories-by-purpose](CMP-categories-by-purpose.md)

## Context

A reader and an agent must find a component's parts by its folder (Q-4). Components that behave
alike must not repeat the same code, above all for the form, where a control behaves as a native
one (G-2). CMP-categories-by-purpose answered both with five categories and a few base classes.

Two things in it no longer fit:

- **Half of the controls had no group.** The catalog showed fields and areas as groups. Twelve
  other controls stood beside them as "Other controls": the button next to the slider and the badge.
  A name like "other" does not help someone who looks for a component.
- **The layouts exist now.** It left open which ones there are, and expected only components. Two
  of the three are attributes without an element
  ([CMP-layout-by-attribute](CMP-layout-by-attribute.md)), and the row is a
  component without an entry in a design ([CMP-row-with-offsets](CMP-row-with-offsets.md)).

Someone who looks for a control asks what it does for the user. Does it trigger something, take an
entry, let the user choose, or only show? Actions and values stay one category. Both are single
controls, and the base classes hold what differs between them.

## Decision

We will put every component into one of five categories, its folder, and every control into one of
five groups, shown only in the catalog.

1. **Categories.** Every component must lie in `components/<category>/<name>`. Its design entries
   must lie in `designs/<design>/<category>/<name>.ts`. The categories are:
   - **controls** enter or show one datum, or trigger one action. Clause 6 lists them.
   - **views** show many data and select in them: list, tree, data table.
   - **widgets** do a task of their own: breadcrumbs, entry list, menu, tooltip, snackbar, theme
     editor. A search form would join them.
   - **containers** are complex components that organize several areas: tabs, dialog.
   - **layouts** arrange the children of a container: the anchor layout, the column layout, and the
     row. A layout has no entry in a design.

   There is no category others. A new component must go into one of the five.
2. **Base classes.** The base classes of the bindings must lie in `components/shared`. They
   follow the behavior, not the category or the group.
   - `FacetElement` is the root of all of them: the internals, the events of the reactions, value
     and validity in the form. Every binding must build on it.
   - `ControlElement` adds the form and `disabled`. The controls that trigger an action or take a
     value build on it, but for those of clause 3. Progress, badge, and tag only show, and build on
     `FacetElement`.
   - `FieldElement` adds label, supporting text, error, and `required`. The fields, the select, and
     the areas but the radio area build on it, as
     [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) details.
   - `ViewElement` has the label and the selection, `value` and `values`. Every view must build on
     it.
3. **Behavior wins.** The class follows the behavior, and the folder follows the category. Where
   they differ, the behavior wins. The tabs are a container, the segmented button is a choice, and
   the radio area is an area. They share the choice of one option (`ChoiceElement`).
4. **Containers.** The containers have no base class of their own while tabs and dialog share no
   behavior. One follows once containers share behavior.
5. **Not in the package.** Neither the category nor the group is part of the package.
   - The entry points stay `@hivevm/facet/<name>`, so a component can change its category or its
     group without breaking an application.
   - A move to a category or a group must change no tag, property, event, or markup.
   - An import between components in different categories has one level more.
6. **Groups of the controls.** Every control must stand in exactly one group, by what it does for
   the user. There is no group others. The groups are, in this order:

   | Group | What its controls do | Controls |
   |---|---|---|
   | **Actions** | trigger something | button, icon button, chip |
   | **Fields** | take one value in one line | text, number, option, date, date range, time, color, and file field |
   | **Areas** | take a value that needs more room than one line | text, file, chip, checkbox, and radio area |
   | **Choices** | set a value from what is given, without typing | checkbox, switch, segmented button, select, slider, range slider |
   | **Indicators** | only show | progress, badge, tag |

   - A control that fits two groups goes where its plain form belongs, without further properties.
     So the chip is an action: only `selectable` or `removable` makes more of it.
   - The checkbox area and the radio area stay areas. They have the label, the supporting text, and
     the error of an area, and grow with their options.
   - A group changes no name. Only fields and areas carry their group in their name, as
     [CMP-field-and-area-names](CMP-field-and-area-names.md) decides. The controls of the other
     groups have names without one.
7. **Groups only in the catalog.** The groups are the list `GROUPS` in `catalog/generate.ts`, the
   one list beside the folders.
   - The folders stay `components/controls/<name>`, so a control can change its group without
     moving.
   - Each group is described in `components/controls/<group>.md`, with what its controls have in
     common. It has a page in the catalog, which the navigation and the page of the controls link.
   - The catalog must fail when a group names a component that is no control. It must also fail when
     a control stands in no group or in two.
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
- what a layout does and how it is written, which the ADRs of the layouts decide;
- groups in the other categories;
- what the breadcrumbs and the entry list do, which
  [CMP-entry-list-and-breadcrumbs](CMP-entry-list-and-breadcrumbs.md) decides.

## Latitude

None.

## Alternatives considered

**For the groups:**

- **Only fields and areas as groups, the other controls beside them**, as
  CMP-categories-by-purpose had it. Twelve controls of three kinds stood under "Other controls".
- **Areas as a part of the fields.** An area is a field that needs more than one line, and most of
  them share the base class. But thirteen of the 25 controls would stand in one group. The names
  `h5-area-*` would then no longer tell their group.
- **The checkbox area and the radio area among the choices**, next to checkbox and segmented
  button. Their names say area, and they stand in a form as areas do.
- **The select among the fields**, as it looks like one and has the same base class. Nothing can be
  typed into it, and its name does not start with `field-`. The option field is the one for typing.
- **The chip among the choices or the areas**, as it can be selected or removed. Without these
  properties it is a small button.
- **Groups as categories**, such as `components/actions/`. An earlier cut had actions and values
  apart: two buttons stood in a category of their own beside nineteen values.
- **A folder per group**, such as `components/controls/fields/<name>`. A group could then not
  change without moving its components, their imports, and their tests.

**For the categories:**

- **Six categories by what a component holds** — actions, values, views, containers, navigation,
  and others. Others held seven components of four kinds, navigation held two for one task, and the
  layouts of G-9 had no category.
- **One category `controls` only in the catalog**, with the folders as they were, or a list of
  categories beside the folders. Either would drift from the folders.
- **A category named components** for the components with a task of their own. "Component" is the
  word for every visual object, so every sentence would have to say which one it means.
- **A category named patterns** for them, as the patterns of Carbon. A pattern there is a
  recurring solution built from components, not a component with a tag of its own.
- **A category overlays** for menu, tooltip, snackbar, and dialog. What they share is how they
  appear, not their purpose.
- **The menu among the controls**, as it triggers actions. It holds several actions and opens and
  closes itself, a task of its own.
- **The category in the entry point**, such as `@hivevm/facet/controls/<name>`. A move between
  categories would break every application.
- **A base class for the containers now.** Tabs and dialog share no behavior, so it would hold
  nothing.

## Sources / Prior art

- The classes the bindings extend, read in `components/` on 2027-01-02.
- The categories of Material 3: actions, communication, containment, navigation, selection, and
  text inputs. Actions, choices, and fields follow three of them.
- The component index of Carbon, and its separate section of patterns.
- The native form controls of HTML, which the controls that take a value follow in `name`,
  `disabled`, validity, and reset.
- What this ADR says of Material 3 and of Carbon is recalled, not verified.

## Consequences

- Positive:
  - a component's folder tells its purpose on a page (Q-4);
  - the catalog shows whether a control triggers, takes a value, or only shows;
  - a new control cannot be left without a group, as the catalog then fails;
  - the form code lives once, in the base classes (G-2);
  - an application sees neither a category nor a group, so nothing changes for it.
- Negative / trade-offs:
  - an import across categories is one level longer;
  - the groups are a second list, held true only by the catalog;
  - a control that fits two groups is found in one of them only;
  - the navigation of the catalog gets three more headings.
- Follow-ups:
  - whether the base classes become entry points of the package, for projects that build their
    own components on them.

## Enforcement

- `test/architecture.test.ts`, "every component is in a category", checks clause 1: every
  binding lies in a folder of one of the five categories.
- `test/architecture.test.ts`, "every binding builds on FacetElement, every view on ViewElement",
  checks the root and the views of clause 2.
- `test/spec.test.ts`, "the start page of each design and headless shows every component under
  its name …", checks the order of clause 8.
- A new test in `test/spec.test.ts` will check clauses 6 and 7. In each design and without one, the
  navigation shows the five groups in their order, every control in exactly one, and no control
  beside them.
- `catalog/generate.ts` fails a build that breaks the last item of clause 7.

**Not mechanically decidable:** into which category a new component goes, and into which group a
new control, by its purpose. The maintainer must decide it in review.
