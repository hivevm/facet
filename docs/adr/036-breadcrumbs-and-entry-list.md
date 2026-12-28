# ADR 036: Breadcrumbs and an entry list, in a category navigation
Status: accepted (2026-12-28)

Brood shows a path of folders above the files of a workspace and in its dialog that chooses a folder (issue #48), and lists of things
to open: workspaces with a state, figures and actions, containers by project, the headings of a document (issue #47). facet had neither:
`h5-tabs` chooses among views, `h5-tree` shows every level at once, and `h5-list` is a listbox that chooses a value for a form, whose
options hold text only.

## Decisions
- **A category `navigation`** (ADR 010): components that lead to another place. Breadcrumbs and the entry list are its first two; a
  navigation of sections (issue #39) would join them. They build on `FacetElement` and are not part of a form.
- **`h5-breadcrumbs`**, a `nav` named by `label`, by the page, or "Breadcrumbs", with a list of its parts.
  - An `<a href>` child is a link, an `<option value>` child an action; the order of the children is the path. The last part is the
    current one: `aria-current="page"`, no link and no action.
  - Every other part fires `action` with `value` (of the option, or the `href`) and `index`. It can be cancelled: then a link is not
    followed, for a router that shows the page itself.
  - The separator is the design's and hidden from screen readers: a chevron in Material and Compact, a slash in Carbon, as its breadcrumb.
  - **Folding.** A path that does not fit its row folds the parts after the first into an `h5-menu` behind an `h5-icon-button` with three
    dots, named "Show more of the path". The fewest parts are folded: the first and the last stay, and those nearest the last. The parts
    are measured once at their full width, then folded, before the browser paints. It folds again when its width or its parts change.
    One that does not fit even then cuts the current part with an ellipsis.
- **`h5-entry-list`, with `h5-entry` and `h5-entry-group`**: a list, not a listbox. An entry is a place to open, not a value to choose.
  - The entries are elements of the page, so that they hold elements of the page: the text of `h5-entry` is its title, the slots `tag`,
    `supporting`, `figures` and `actions` take an `h5-tag`, a second line, a line of figures and buttons. The design lays them out. An empty
    slot takes no room and is not read.
  - An entry with `href` is a link, one without a button. Its name is its title and tag, the only content inside it, so that the name
    holds what it shows (WCAG 2.5.3); the second line and the figures describe it. A layer over the entry takes a click anywhere but
    on the actions, and the focus ring is drawn around the entry.
  - `current` marks the entry that is shown: `aria-current`, `page` for a link. The page sets it. Material shows it in
    `secondary-container`, as the active indicator of its navigation drawer; Compact on the fill with a bar in the accent; Carbon in
    `layer-accent` with a bar in the interactive color, as its side navigation.
  - The actions are buttons of the page, beside the link or button, reached by Tab. The arrow keys, Home and End move between the
    entries only, across groups.
  - A group is an item of the list with a list of its own, named by its heading. A list has either entries or groups.
  - **The page draws the list again.** When the entry with the focus is replaced, the focus goes to the new entry with the same `value`,
    else to the one now in its place, unless the focus went elsewhere.
- **Checked.** `test/breadcrumbs.browser.test.ts` and `test/entry-list.browser.test.ts`: the roles and names, the current part, links and
  actions by click and keyboard, the folding, the focus when the list is drawn again; the folding and the keyboard in Chromium, Firefox and
  WebKit. Both are on the page that axe checks (ADR 033). `test/breadcrumbs.test.ts` and `test/entry-list.test.ts` check folding and
  keyboard without a browser.

## Consequences
- Brood's path of folders and its lists of workspaces, containers, launch configurations and headings can be facet's.
- A list of things to open and a list of values to choose are two components; `h5-list` stays the listbox of a form.
- The entry list has no virtual scrolling: it draws every entry, which is right for the dozens of entries of a sidebar, not for thousands.
