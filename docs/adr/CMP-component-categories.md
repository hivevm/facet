# CMP-component-categories: Every component is in one category, its folder

- **Status:** ⚪ superseded by CMP-categories-by-purpose
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/<category>/<name>/`, `components/<category>/<category>.md`, `components/values/fields.md`, `components/values/areas.md`, `components/shared/facet-element.ts`, `components/shared/control-element.ts`, `components/shared/view-element.ts`, `components/shared/choice-element.ts`, `catalog/generate.ts`, a new component, a move between categories

## Context

With more than thirty components, a flat `components/<name>` no longer showed which of them belong
together. Components that behave alike also had the same code several times, above all for the
form: `formAssociated`, `attachInternals`, `disabled`, value and validity. A reader and an agent
must find a component's parts by its folder (Q-4), and a component in a form must behave as a
native control (G-2).

A first cut put buttons, fields, sliders, checkboxes, progress, and badge into one category,
`controls`. With the fields of [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) it held 22
components of two kinds: those that trigger an action, and those that show or change a value. They
differ in what matters most to someone who uses them: whether there is a value, the events `input`
and `change`, an entry in the form, validation, and `required`.

## Decision

We will put every component into exactly one category, which is its folder, and give the
categories shared base classes by behavior, not by folder.

1. **Categories.** Every component lies in `components/<category>/<name>`, in one of these
   categories:
   - **actions** trigger exactly one action and have no value: button, icon button.
   - **values** show one value or let people change it: segmented button, checkbox, switch,
     slider, range slider, select, progress, which only shows its value, and the fields and areas
     of clause 6.
   - **views** show a set of data and select in it: list, tree, data table.
   - **containers** organize other components: tabs, dialog.
   - **navigation** lead to another place: breadcrumbs, entry list. What belongs there is decided
     in [CMP-navigation-category](CMP-navigation-category.md).
   - **others** take what is in no category yet: menu, tooltip, snackbar, tag, theme editor, and
     two components that are neither an action nor a value alone: the chip, which is an action, a
     filter, or an entered value by its properties, and the badge, which marks another component
     and is not a value of its own.

   There is no category `controls`.
2. **Base classes.** The base classes of the bindings lie in `components/shared`.
   - `FacetElement` is the root of all of them: the internals, the events of the reactions, value
     and validity in the form. Every binding builds on it, also one that had no internals before.
   - `ControlElement` adds the form and `disabled`. Actions and values build on it, except progress,
     which only shows its value and builds on `FacetElement`.
   - `FieldElement` adds label, supporting text, error, and `required`. The fields and areas build
     on it, as [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) details.
   - `ViewElement` has the label and the selection, `value` and `values`. Every view builds on it.
3. **Behavior wins.** The class follows the behavior, the folder follows the category. Where they
   differ, the behavior wins: the tabs are a container, but share the choice of one option with
   the segmented button and the radio area (`ChoiceElement`). The date field, the date range
   field, and the time field are fields (`FieldElement`) wherever their folder is.
4. **Containers.** The containers have no base class of their own while tabs and dialog share no
   behavior. One follows once containers share behavior.
5. **Not in the package.** The category is not part of the package: the entry points stay
   `@hivevm/facet/<name>`, so a component can change its category without breaking an
   application. A move to a category changes no tag, property, event, or markup. An import between
   components in different categories has one level more.
6. **Groups among the values.** The catalog shows the values in two groups:
   - **Fields**: text field, number field, option field, date field, date range field, time field,
     color field, file field.
   - **Areas**: text area, file area, chip area, checkbox area, radio area. The file area takes as
     much room as a text area, not one line, and holds several files; it lies in
     `components/values/area-file`.

   The other values, select among them, stand beside the groups. Each group is described in
   `components/values/<group>.md`, `fields.md` and `areas.md`, with what its components have in
   common, and has a page in the catalog, linked from the navigation and from the page of the
   values. How fields and areas are named is decided in
   [CMP-field-and-area-names](CMP-field-and-area-names.md).
7. **Groups only in the catalog.** The groups are the list `GROUPS` in `catalog/generate.ts`, the
   one list beside the folders. The folders stay `components/values/<name>`, so a group can change
   without moving a component. The catalog fails when a component named in a group is not in that
   category.
8. **Catalog.** The catalog groups its navigation by category and takes the category from the
   folder; there is no second list of categories. Each category has a page, from
   `components/<category>/<category>.md`, with what its components have in common. The categories
   appear in the order actions, values, views, containers, navigation, others.

**Out of scope:** the layers inside a component, which
[ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md) decides; what a field shares
with the other fields, which [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) decides.

## Latitude

None.

## Alternatives considered

- **One category `controls`** for every simple component that takes an action, an input, or shows
  a value. It was the first cut. With the fields it held 22 components of two kinds, and the
  difference between an action and a value is what matters most to someone who uses them.
- **The date, date range, and time field in `others`** — they were there at first, as components
  not yet placed. They are fields, on the same base as the others, and moved to the values.
- **A folder per group** — `components/values/fields/<name>`. A group could then not change
  without moving its components, their imports, and their tests.
- **The category in the entry point** — `@hivevm/facet/values/<name>`. A move between categories
  would break every application.
- **A list of categories beside the folders** — it would drift from the folders. Only the groups,
  which have no folder, need a list.
- **A base class for the containers now** — tabs and dialog share no behavior, so it would hold
  nothing.

## Sources / Prior art

- The categories of Material 3 (actions, communication, containment, navigation, selection, text
  inputs) and of Carbon's component index.
- The native form controls of HTML, which the values follow in `name`, `disabled`, validity, and
  reset.

## Consequences

- Positive: a component's folder tells what kind it is (Q-4); the form code lives once, in the
  base classes (G-2); an application never sees a category.
- Negative / trade-offs: imports across categories are one level longer; the groups are a second
  list, held true only by the catalog.
- Follow-ups:
  - whether the base classes become entry points of the package, for projects that build their
    own components on them;
  - where the components in others belong for good: menu, tooltip, and snackbar could form a
    category for overlays; the chip could be split by its use, the badge could become a part of
    the components it marks.

## Enforcement

`test/architecture.test.ts` holds the decision: the test that every component is in a category,
whose folder is one of the categories, and the test that every binding builds on `FacetElement`
and every view on `ViewElement`. `catalog/generate.ts` fails a build whose groups name a component
outside its category.

**Not mechanically decidable:** into which category and group a new component goes, and whether
two categories differ in what matters to their users; the maintainer decides it in review.
