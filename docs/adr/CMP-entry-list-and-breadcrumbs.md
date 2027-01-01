# CMP-entry-list-and-breadcrumbs: Breadcrumbs and an entry list lead to other places, as widgets

- **Status:** 🟢 accepted
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/widgets/breadcrumbs/`, `components/widgets/entry-list/`, `designs/*/widgets/breadcrumbs.*`, `designs/*/widgets/entry-list.*`, `test/entry-list.browser.test.ts`, `test/entry-list.test.ts`, `test/breadcrumbs.browser.test.ts`, `test/breadcrumbs.test.ts`, `h5-breadcrumbs`, `h5-entry-list`, `h5-entry`, `h5-entry-group`, the icon of an entry, the order of Tab in an entry list, new components that lead to another place

## Context

Brood shows a path of folders above the files of a workspace and in its dialog that chooses a
folder (issue #48). It shows lists of things to open: workspaces with a state, figures, and
actions, containers by project, the headings of a document (issue #47). `h5-tabs` chooses among
views, `h5-tree` shows every level at once, and `h5-list` is a listbox that chooses a value for a
form, whose options hold text only.

A place to open is not a value to choose. It has a link or an action, a current state, and content
of the page. [CMP-categories-by-purpose](CMP-categories-by-purpose.md) sorts the components by
their purpose on a page into five categories. Finding one's way is a task like those of the other
widgets, so both components are widgets.

An entry that stands for a section, such as a section of a settings dialog, shows an icon before
its name (issue #57). In the title, the default slot, the design neither sizes nor aligns an icon,
and it becomes part of the entry's name. The designs already size an icon of the page in other
places, such as a segment or an icon button. Material 3 sets a leading icon of 24 dp, 16 dp before
the text of a list item, centered on it. Carbon sets an icon of 16 px, 24 px before the name of an
item of its side navigation.

Each entry's link or button is a stop of the Tab key, and so is each of its actions. A long list
beside a document, such as the headings of a file with `level` and `current="location"`, then costs
a press of Tab per heading before the keyboard reaches what follows the list (issue #56). The
arrows already move within it. A composite widget is one stop of the Tab key in the WAI-ARIA
Authoring Practices: a roving `tabindex`. Tab reaches it at one item, the arrows move within it,
and Tab again leaves it. A list whose entries have actions needs those actions reachable by Tab, so
the default stays. The maintainer decided the attribute and its rules in the reply to issue #56.
The stop moves with the focus, as that reply says. The actions leave the order of Tab with their
entry, not by a `tabindex` of their own.

This serves G-1 (the same properties and events whichever design is installed), G-3 (every action
by the keyboard), Q-1 (landmarks, names, `aria-current`, keyboard), and Q-2 (the same in every
design).

## Decision

We will give Facet `h5-breadcrumbs` and `h5-entry-list`, widgets that lead to another place,
with icons and an opt-in roving stop.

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
   page. The text of `h5-entry` is its title. The slots `tag`, `supporting`, `figures`, and
   `actions` take an `h5-tag`, a second line, a line of figures, and buttons. The design lays them
   out. An empty slot takes no room and is not read.
6. **The icon slot.** `<h5-entry>` takes an element in the slot `icon`, such as an `<svg>`. It
   stands before the title, at the start of the entry, after the step of its `level`.
7. **A decorative icon.** The icon is hidden from assistive technology. The name of the entry stays
   its title and tag.
8. **Alignment of the icon.** The icon stands beside all the lines of the entry and is centered on
   them. The title, the second line, and the figures start after it, one below the other.
9. **Size and color of the icon.** The design gives the size of the icon and its gap to the lines.
   It colors the icon as an icon of its lists. On the current entry the icon takes the color of the
   text of the current entry. An `<svg>` fills the size in the current color.
   - Material: 24 px, 16 px to the lines, `on-surface-variant`.
   - Compact: 16 px, 8 px to the lines, `on-surface-muted`.
   - Carbon: 16 px, 24 px to the lines, `text-secondary`, which stands for Carbon's
     `icon-secondary` in this theme.
   - Without a design: 20 px, 8 px to the lines, the color of the text.
10. **No icon.** Without an icon the slot takes no room, as every other slot of the entry.
11. **Link or button.** An entry with `href` is a link, one without a button. Its name is its title
    and tag, the only content inside it. So the name holds what it shows (WCAG 2.5.3). The second
    line and the figures describe it. A layer over the entry takes a click anywhere but on the
    actions. The focus ring is drawn around the entry.
12. **Current entry.** `current` marks the entry that is shown: `aria-current`, `page` for a link,
    `true` otherwise. A token as its value is given as it is, such as `current="location"` for the
    heading in view of a document (issue #53). The page sets it.
    - Material shows it in `secondary-container`, as the active indicator of its navigation drawer.
    - Compact shows it on the fill with a bar in the accent.
    - Carbon shows it in `layer-accent` with a bar in the interactive color, as its side
      navigation.
13. **Actions and keys.** The actions are buttons of the page, beside the link or button, reached by
    Tab. The arrow keys, Home, and End move between the entries, across groups, and to the heading
    of a group that folds.
14. **Levels** (issue #53). `level`, 1 to 6, sets an entry in by one step per level below the
    first. The step is the design's: Material and Carbon 16 px, Compact 12 px. It gives the entry
    `aria-level`. It serves the headings of a document, which are entries at every level. A group
    is one level with a heading that is no entry, so it does not serve for them.
15. **Groups.** A group is an item of the list with a list of its own, named by its heading. A list
    has either entries or groups. The slot `count` holds a short text at the end of the heading,
    such as "2/3 running".
16. **Folding groups** (issue #52). With `foldable`, the heading is a button with `aria-expanded`
    and a chevron. `open` says whether the group is unfolded, as of `<details>`. `toggle` reports
    a change by the user, so that the page remembers it.
    - The entries of a folded group are hidden and skipped by the arrow keys. Folded while the
      focus is in it, the focus goes to its heading.
    - Folded with the current entry in it, the heading is drawn as the current entry. It gets
      `aria-current="true"`, so the entry shown is not lost from sight.
17. **The page draws the list again.** The entry with the focus may be replaced. Then the focus
    goes to the new entry with the same `value`, else to the one now in its place. It stays where
    it went when it went elsewhere.
18. **The default order of Tab.** Without `roving`, the order of Tab is as clause 13 decides.
19. **The stop.** With `roving`, one place of the arrow keys is the only stop of the Tab key: an
    entry, or the heading of a group that folds.
    - Every other entry has `tabindex="-1"` on itself, which leaves its link or button and its
      actions out of the order of Tab.
    - The heading of every other group that folds has `tabindex="-1"`.
20. **Where the stop starts.** The stop is the current entry. A folded group's heading is the stop
    when the current entry is inside the group. Where none is current, it is the first place.
21. **The stop moves with the focus.** A place that takes the focus, by the arrows, Home, End, or a
    click, becomes the stop. It stays the stop after the focus leaves the list, so Shift+Tab comes
    back to it.
22. **A new current entry.** The page may mark another entry as current while the focus is outside
    the list. Then the stop goes to it. Folded away, it goes to the heading of the group that holds
    it. While the focus is in the list, the stop stays with the focus.
23. **The stop when the list is drawn again.** When the stop is replaced, the new stop is the entry
    with the same `value`, or the group with the same `label`. Where none has it, or the stop had
    neither, the stop starts again by clause 20.
24. **Folded away.** When the group that holds the stop folds, its heading becomes the stop.
25. **Actions of the stop.** The actions of the stop keep their place in the order of Tab. Tab goes
    from the stop to its actions, then out of the list. The list does not change the `tabindex` of
    an action, as clause 19 leaves the actions of every other entry out with their entry.
26. **What stays with roving.** The name of the list, the roles, the arrow keys, Home, and End do
    not change.
27. **Checked.** A browser test covers these:
    - the roles and names, the current part, links and actions by click and keyboard;
    - the folding, and the focus when the list is drawn again;
    - folding groups, levels, and the tokens of `current`.

    The folding and the keyboard are tested in Chromium, Firefox, and WebKit. Both components are
    on the page that axe checks ([ACC-checked-by-tools](ACC-checked-by-tools.md)). The folding and
    the keyboard are also tested without a browser.

**Out of scope:**

- virtual scrolling of the entry list. It draws every entry, right for the dozens of entries of a
  sidebar, not for thousands;
- a navigation of sections (issue #39);
- an icon on the heading of a group, and an icon of the design chosen by a name;
- the order of Tab among the actions of an entry, which stay buttons of the page;
- moving the focus by typing the first letters of an entry.

## Latitude

None.

## Alternatives considered

- **A category `navigation` of their own**, as the earlier decision had it. It held two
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
- **Measuring the button with the folded parts before it is drawn.** It was only its separator
  then, and the path still did not fit (issue #51).
- **The icon in the title.** The design does not size it, and a screen reader reads it with the
  name, or the page has to hide it itself.
- **The icon in the first line only, beside the title.** The second line and the figures would
  start under the icon, not under the title, unlike the leading icon of a list in Material 3.
- **An attribute that names an icon of the design.** The entry list stands for things of the page,
  and the icons of a design are those of its own controls, such as a chevron.
- **Roving by default.** A list whose entries have actions would lose them from the order of Tab
  for every entry but one. The default stays, and a page opts in.
- **`aria-activedescendant` on the list.** The focus would stay on the list and point at an entry.
  The link or button of an entry is in the entry's shadow root, and an ID of the list cannot reach
  into it.
- **The stop always at the current entry.** The arrows would move the focus, but Shift+Tab after
  leaving would go back to the current entry, not to where the user was. The reply to issue #56
  says the stop moves with the focus.
- **`tabindex="-1"` on each action of the entries that are not the stop.** An action that sets its
  own `tabindex` as it updates, such as `h5-icon-button`, would come back into the order of Tab.
  The `tabindex` on the entry leaves out whatever it holds.
- **`inert` on the entries that are not the stop.** It takes them from the order of Tab, but also
  from the pointer and from screen readers.

## Sources / Prior art

- WAI-ARIA Authoring Practices, breadcrumb pattern:
  [patterns/breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/).
- WAI-ARIA Authoring Practices, developing a keyboard interface, managing focus within composite
  widgets:
  [practices/keyboard-interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_roving_tabindex).
- HTML, sequential focus navigation: an element with a negative `tabindex` and its shadow tree are
  left out of it
  ([interaction.html#sequential-focus-navigation](https://html.spec.whatwg.org/multipage/interaction.html#sequential-focus-navigation)).
- [Material 3, navigation drawer](https://m3.material.io/components/navigation-drawer/specs) and
  [lists, specs](https://m3.material.io/components/lists/specs). material-web: the token
  `list-item-leading-icon-size` of 24 px and `list-item-leading-space` of 16 px in
  [_md-comp-list.scss](https://github.com/material-components/material-web/blob/main/tokens/versions/v0_192/_md-comp-list.scss),
  and an item centered with a gap of 16 px in
  [_item.scss](https://github.com/material-components/material-web/blob/main/labs/item/internal/_item.scss).
- [Carbon, breadcrumb](https://carbondesignsystem.com/components/breadcrumb/usage/) and
  [UI shell, side navigation](https://carbondesignsystem.com/components/UI-shell-left-panel/usage/).
  Its styles: an icon of `mini-units(2)` with `margin-inline-end: mini-units(3)`, filled with
  `icon-secondary`, in
  [_side-nav.scss](https://github.com/carbon-design-system/carbon/blob/main/packages/styles/scss/components/ui-shell/side-nav/_side-nav.scss).
- [WCAG 2.2, 2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name).
- Issues #39, #47, #48, #51, #52, #53, #56, and #57.

## Consequences

- Positive: Brood's path of folders and its lists of workspaces, containers, launch
  configurations, and headings can be Facet's.
- Positive: a list of sections with icons, as in a settings dialog, takes `h5-entry-list`, its
  icons sized and named the same in every design.
- Positive: with `roving`, a list of headings beside a document is one press of Tab, not one per
  heading. A page that kept its own list for this reason, as the preview of Markdown in issue #53,
  takes `h5-entry-list`.
- Negative / trade-offs: the entry list draws every entry; a list of thousands needs something
  else. The breadcrumbs measure their parts in the browser, which a test without one cannot show.
- Negative / trade-offs: an icon that carries a meaning of its own, not said by the title, is not
  read. The page says that meaning in the title or the tag.
- Negative / trade-offs: with `roving`, the list sets the `tabindex` of its entries. A page that
  gives an entry a `tabindex` of its own sees it replaced. The list removes it once the entry is
  the stop again or `roving` is off.
- Follow-ups: a navigation of sections; virtual scrolling, should a list grow past a sidebar; an
  icon on the heading of a group; a roving stop for other composites of the framework, should a
  project need them.

## Enforcement

`test/breadcrumbs.browser.test.ts` verifies, in every design and browser:

- clause 2: the landmark, the name, the current part, and the hidden separators, the action, and the
  links;
- clause 3: the folding, with the button measured as drawn.

`test/entry-list.browser.test.ts` verifies:

- clauses 11, 12, and clause 13: the roles and names, the current entry, and the keys across groups,
  in every design and headless;
- clauses 5, 14, 16, and clause 17: empty slots, folding groups, the focus when the list is drawn
  again, and levels with the tokens of `current`. A folded heading with the current entry keeps
  its look on hover;
- clause 18: without `roving`, Tab reaches every entry and each of its actions, in every browser,
  also once `roving` is switched off;
- clauses 19 to 21: with `roving`, Tab reaches the current entry, or without one the first and then
  the one focused last. Tab again leaves the list, and Shift+Tab comes back. The arrows and a click
  move the stop;
- clause 22: a new current entry takes the stop with the focus outside the list, and not with the
  focus inside;
- clauses 20, 21, and clause 24: a folded group that holds the current entry is the stop by its
  heading. It keeps the stop as it unfolds, and takes the stop of an entry folded away;
- clause 23: the stop keeps its `value` when the list is drawn again;
- clauses 19 and 25: the actions of the stop follow it, and those of other entries stay out, also an
  `h5-icon-button` that updates;
- clause 7: an icon with a name of its own is not in the accessibility tree. The name of the entry
  is its title and tag;
- clauses 6, 8, and clause 9: the icon has the size of the design and stands after the step of a
  level. It is centered on the lines, with the design's gap before them. A slotted `<svg>` fills
  that size in the color of an icon of the design, and on the current entry in the color of the
  text;
- clause 10: an entry without an icon starts its title where it would without the slot.

`test/breadcrumbs.test.ts` and `test/entry-list.test.ts` verify the folding and the keyboard
without a browser (clauses 3 and 13); `test/entry-list.test.ts` also checks the choice of the stop
(clauses 20 to 22). `test/architecture.test.ts`, "every component is in a category", verifies clause
1. `test/axe.browser.test.ts` checks the page with both components (clause 27).
