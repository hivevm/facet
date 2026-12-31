## Purpose
An entry list shows things to open, such as workspaces, containers or the headings of a document.
Each entry has a title and may have a tag, a second line, a line of figures and actions of its own.
One entry may be the current one.

## Usage
- Each entry is an `<h5-entry>`. Its text is the title; the slots `icon`, `tag`, `supporting`,
  `figures` and `actions` take the rest. The design lays them out: the icon before the lines, the
  tag beside the title, the second line and the figures below, the actions at the end.
- An icon in the slot `icon`, such as an `<svg>`, is sized and colored by the design and not read:
  the title and the tag name the entry. Say in them what the icon means.
- An entry with `href` is a link, one without a button. Either fires `action` with its `value`;
  cancelled, a link is not followed.
- `current` marks the entry that is shown. It is announced as the current page or item. The page
  sets it, one at a time. A token of `aria-current` as its value says what kind of current it is:
  `current="location"` for the heading in view of a document.
- `level`, 1 to 6, sets an entry in by the step of the design and is read as its level, as for the
  headings of a document.
- Actions are buttons of the page, such as `h5-icon-button`, in the slot `actions`. Tab reaches them
  apart from the entry. Name each with the entry it acts on, as "Stop brood".
- With `roving` the list is one stop of Tab, as a long list of headings beside a document wants it.
  Tab reaches the entry focused last; where none was focused, or the page has since marked another
  entry as current with the focus outside the list, the current entry; else the first. Tab again
  leaves the list, past the actions of that entry only. The arrow keys, Home and End move the stop.
  A folded group with the current entry in it is the stop by its heading. Give each entry a
  `value` of its own, as the stop follows it when the list is drawn again.
- `<h5-entry-group label>` groups entries under a heading. A list has either entries or groups. The
  slot `count` holds a short text at the end of the heading, as "2/3 running".
- With `foldable` the heading folds and unfolds the group, by a click, Enter or Space. `open` says
  whether it is unfolded; the event `toggle` reports a change, for the page to remember it. Folded
  with the current entry in it, the heading is marked as current.
- Give the list a `label`, or `aria-label` from the page. Wrap it in a `<nav>` where it is the
  navigation of the page.
- To choose a value for a form, take a list (`h5-list`) instead: an entry is a place to open, not a
  value.

```html
<h5-entry-list label="Workspaces">
  <h5-entry value="brood" current>
    <svg slot="icon" viewBox="0 0 24 24">…</svg>
    brood
    <h5-tag slot="tag" tone="success" active>Running</h5-tag>
    <span slot="supporting">~/dev/brood</span>
    <span slot="figures">CPU 3 % · 412 MB</span>
    <h5-icon-button slot="actions" aria-label="Stop brood"><svg>…</svg></h5-icon-button>
  </h5-entry>
</h5-entry-list>
```

```js
list.addEventListener('action', (e) => show(e.detail.value));
```

```html
<h5-entry-list label="Containers">
  <h5-entry-group label="brood" foldable open>
    <span slot="count">2/3 running</span>
    <h5-entry value="db">db</h5-entry>
  </h5-entry-group>
</h5-entry-list>
<h5-entry-list label="Contents" roving>
  <h5-entry value="usage" href="#usage" level="1">Usage</h5-entry>
  <h5-entry value="install" href="#install" level="2" current="location">Install</h5-entry>
</h5-entry-list>
```

```js
list.addEventListener('toggle', (e) => remember(e.target.label, e.target.open));
```

The page may add, remove and change entries at any time, also by drawing the whole list again. When
the entry with the focus is replaced, the focus goes to the new entry with the same `value`, or to
the entry now in its place.
