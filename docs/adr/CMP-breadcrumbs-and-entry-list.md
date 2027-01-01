# CMP-breadcrumbs-and-entry-list: Breadcrumbs and an entry list lead to other places, as widgets

- **Status:** 🟢 accepted
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/widgets/breadcrumbs/`, `components/widgets/entry-list/`, `components/navigation/`, `h5-breadcrumbs`, `h5-entry-list`, `h5-entry`, `h5-entry-group`, new components that lead to another place
- **Supersedes:** [CMP-navigation-category](CMP-navigation-category.md)

## Context

Brood shows a path of folders above the files of a workspace and in its dialog that chooses a
folder (issue #48), and lists of things to open: workspaces with a state, figures, and actions,
containers by project, the headings of a document (issue #47). Facet had neither. `h5-tabs`
chooses among views, `h5-tree` shows every level at once, and `h5-list` is a listbox that chooses a
value for a form, whose options hold text only.

CMP-navigation-category decided these two components in a category navigation of their own.
[CMP-categories-by-purpose](CMP-categories-by-purpose.md) sorts the components by their purpose
on a page into five categories. Finding one's way is a task of its own, so both are widgets. This
ADR restates CMP-navigation-category with that category. Clauses 2 to 13 carry over unchanged.

A place to open is not a value to choose. It has a link or an action, a current state, and
content of the page. This serves Q-1 (landmarks,
names, `aria-current`, keyboard), Q-2 (the same in every design), and G-3 (every action by the
keyboard).

## Decision

We will give Facet `h5-breadcrumbs` and `h5-entry-list`, widgets that lead to another place.

1. **Widgets.** Breadcrumbs and the entry list lead to another place. They lie in
   `components/widgets/`, the category of
   [CMP-categories-by-purpose](CMP-categories-by-purpose.md). A navigation of sections (issue #39)
   would join them. They build on `FacetElement` and are not part of a form.
2. **`h5-breadcrumbs`.** A `nav` named by `label`, by the page, or "Breadcrumbs", with a list of its
   parts.
   - An `<a href>` child is a link, an `<option value>` child an action; the order of the children
     is the path. The last part is the current one: `aria-current="page"`, no link, and no action.
   - Every other part fires `action` with `value` (of the option, or the `href`) and `index`. It
     can be cancelled; then a link is not followed, for a router that shows the page itself.
   - The separator is the design's and hidden from screen readers: a chevron in Material and
     Compact, a slash in Carbon, as its breadcrumb.
3. **Folding of the breadcrumbs.** A path that does not fit its row folds parts after the first
   into an `h5-menu`. An `h5-icon-button` with three dots opens it, named "Show more of the path".
   - The fewest parts are folded: the first and the last stay, and those nearest the last.
   - The parts are measured once at their full width, then folded, before the browser paints. The
     path folds again when its width or its parts change.
   - A path that does not fit even then cuts the current part with an ellipsis.
   - The button with the folded parts is an element of its own that draws itself after the
     breadcrumbs. It is measured once it is drawn, not before, when it was only its separator
     (issue #51).
4. **`h5-entry-list`, with `h5-entry` and `h5-entry-group`.** A list, not a listbox: an entry is a
   place to open, not a value to choose.
5. **Content of an entry.** The entries are elements of the page, so that they hold elements of the
   page. The text of `h5-entry` is its title; the slots `tag`, `supporting`, `figures`, and
   `actions` take an `h5-tag`, a second line, a line of figures, and buttons. The design lays them
   out. An empty slot takes no room and is not read.
6. **Link or button.** An entry with `href` is a link, one without a button. Its name is its title
   and tag, the only content inside it. So the name holds what it shows (WCAG 2.5.3). The second
   line and the figures describe it. A layer over the entry takes a click anywhere but on the
   actions. The focus ring is drawn around the entry.
7. **Current entry.** `current` marks the entry that is shown: `aria-current`, `page` for a link,
   `true` otherwise. A token as its value is given as it is, such as `current="location"` for the
   heading in view of a document (issue #53). The page sets it. Material shows it in
   `secondary-container`, as the active indicator of its navigation drawer. Compact shows it on the
   fill with a bar in the accent. Carbon shows it in `layer-accent` with a bar in the interactive
   color, as its side navigation.
8. **Actions and keys.** The actions are buttons of the page, beside the link or button, reached by
   Tab. The arrow keys, Home, and End move between the entries, across groups, and to the heading of
   a group that folds.
9. **Levels** (issue #53). `level`, 1 to 6, sets an entry in by one step per level below the
   first. The step is the design's: Material and Carbon 16 px, Compact 12 px. It gives the entry
   `aria-level`. It serves the headings of a document, which are entries at every level. A group
   is one level with a heading that is no entry, so it does not serve for them.
10. **Groups.** A group is an item of the list with a list of its own, named by its heading. A list
    has either entries or groups. The slot `count` holds a short text at the end of the heading,
    such as "2/3 running".
11. **Folding groups** (issue #52). With `foldable`, the heading is a button with `aria-expanded`
    and a chevron. `open` says whether the group is unfolded, as of `<details>`. `toggle` reports
    a change by the user, so that the page remembers it.
    - The entries of a folded group are hidden and skipped by the arrow keys. Folded while the
      focus is in it, the focus goes to its heading.
    - Folded with the current entry in it, the heading is drawn as the current entry. It gets
      `aria-current="true"`, so the entry shown is not lost from sight.
12. **The page draws the list again.** The entry with the focus may be replaced. Then the focus
    goes to the new entry with the same `value`, else to the one now in its place. It stays where
    it went when it went elsewhere.
13. **Checked.** A browser test covers these:
    - the roles and names, the current part, links and actions by click and keyboard;
    - the folding, and the focus when the list is drawn again;
    - folding groups, levels, and the tokens of `current`.

    The folding and the keyboard are tested in Chromium, Firefox, and WebKit. Both components are
    on the page that axe checks ([ACC-checked-by-machines](ACC-checked-by-machines.md)). The
    folding and the keyboard are also tested without a browser.

**Out of scope:**
- virtual scrolling of the entry list. It draws every entry, right for the dozens of entries of a
  sidebar, not for thousands;
- a navigation of sections (issue #39).

## Latitude

None.

## Alternatives considered

- **A category `navigation` of their own**, as CMP-navigation-category had it. It held two
  components for one task; finding one's way is a task like those of the other widgets.
- **`h5-list` for things to open.** It is a listbox that chooses a value for a form, and its options
  hold text only. A list of places and a list of values stay two components; `h5-list` stays the
  listbox of a form.
- **`h5-tabs` or `h5-tree` for a path or a list.** Tabs choose among views of one place; a tree
  shows every level at once, where a path shows one line through them.
- **`<details>` around several lists for folding groups.** The arrow keys would stop at each list;
  one list with folding groups keeps them across the groups.
- **A group for each level of a document's headings.** A group's heading is no entry, so a heading
  that is itself a place to open could not be one.
- **Measuring the button with the folded parts before it is drawn.** It was only its separator then,
  and the path still did not fit (issue #51).

## Sources / Prior art

- WAI-ARIA Authoring Practices, breadcrumb pattern:
  [patterns/breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/).
- [Material 3, navigation drawer](https://m3.material.io/components/navigation-drawer/specs).
- [Carbon, breadcrumb](https://carbondesignsystem.com/components/breadcrumb/usage/) and
  [UI shell, side navigation](https://carbondesignsystem.com/components/UI-shell-left-panel/usage/).
- [WCAG 2.2, 2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name).
- Issues #47, #48, #51, #52, #53.

## Consequences

- Positive: Brood's path of folders and its lists of workspaces, containers, launch
  configurations, and headings can be Facet's.
- Negative / trade-offs: the entry list draws every entry; a list of thousands needs something
  else. The breadcrumbs measure their parts in the browser, which a test without one cannot show.
- Follow-ups: a navigation of sections; virtual scrolling, should a list grow past a sidebar.

## Enforcement

`test/breadcrumbs.browser.test.ts` verifies, in every design and browser:
- the landmark, the name, the current part, and the hidden separators;
- the action and the links;
- the folding, with the button measured as drawn.

`test/entry-list.browser.test.ts` verifies:
- the roles and names, the current entry, and the keys across groups;
- the action, and the focus when the list is drawn again;
- empty slots, folding groups, and levels with the tokens of `current`.

 `test/breadcrumbs.test.ts` and
`test/entry-list.test.ts` verify the folding and the keyboard without a browser.
`test/architecture.test.ts`, "every component is in a category", verifies the category.
`test/axe.browser.test.ts` checks the page with both.
