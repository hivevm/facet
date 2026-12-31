# CMP-menu-lines: A menu shows lines of text and separators between its items, and keeps its place

- **Status:** 🟡 proposed
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/others/menu/`, `designs/*/others/menu.*`, `test/menu.test.ts`, `test/menu-items.browser.test.ts`, the lines, separators, and changing items of `h5-menu`

## Context

While Brood reads the conversations, its menu says "Reading the conversations…". Where there are
none, it says so, and where it shows the latest 30 of more, it says that (issue #41). Such a line
is no item: it is not focused, not chosen, and read as text. The items also come and go while the
menu is open, as the names of the conversations are read. `h5-menu` ignores every child that is no
item, and after a change it keeps the keyboard on the same position, not on the same item.

ARIA allows only items, groups, and separators in a `menu`. A screen reader that moves through the
items does not read text between them. The maintainer chose that the lines describe the menu, and
that a change of them while it is open is announced. This serves G-1, G-3, Q-1, and Q-2.

## Decision

We will show a `<p>` in `h5-menu` as a line of text and an `<hr>` as a separator, and keep the
keyboard on its item.

1. **A line.** A `<p>` in the menu, a submenu, or a group is a line of its text, in its place. It
   has the height of an item, the design's padding, and the color of the supporting text.
2. **A separator.** An `<hr>` is a separator in its place, a line in the design's color of a
   divider, with role `separator`.
3. **Skipped.** The arrows, Home, End, the search, and the shortcuts pass over lines and
   separators. The pointer does not mark them, and a press on them leaves the menu open.
4. **Read.** The lines of a menu or a submenu describe it, so a screen reader reads them when it
   opens. A line that changes, comes, or goes while its menu stays open is announced politely,
   with the lines left. When no line is left, nothing is said.
5. **The place kept.** When the items change while the menu is open, the keyboard stays on the
   item it was on, wherever it moved. Where that item is gone, it goes to the first item.

**Out of scope:** a line that the pointer or the keyboard can reach, such as a link; a heading,
which a group's label is already. A submenu of lines alone does not open, as one without items
does not.

## Latitude

The design's sizes of the separator's margin.

## Alternatives considered

- **A line as a disabled item.** The keyboard would stop on it, and a screen reader read it as an
  item that cannot be chosen.
- **The lines read only when the menu opens.** "None found", which comes after, would not be heard.
- **A line as a live region only.** It would not be read by one who opens the menu after it came.

## Sources / Prior art

- Issue #41, and Brood's menus.
- [WAI-ARIA 1.2, `menu`](https://www.w3.org/TR/wai-aria-1.2/#menu): its allowed children, and
  [`separator`](https://www.w3.org/TR/wai-aria-1.2/#separator).
- HTML, `<hr>` in `<select>`, which the menu's `<option>` items follow:
  [the select element](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element).

## Consequences

- Positive: Brood's menus say what they are doing in the menu itself, in the design's look.
- Negative: a screen reader reads the lines as the menu's description, before its first item, not
  where they stand. The check by hand of the screen readers hears it.

## Enforcement

`test/menu-items.browser.test.ts` cites this ADR. It checks in every design and headless:

- clauses 1 and 2: a line in the color of the supporting text and a separator with its role, in
  their places;
- clause 3: the arrows and End pass over them, and a press leaves the menu open;
- clause 4: the menu described by its lines in Chromium's accessibility tree, and a changed line in
  its live region;
- clause 5: an item added before the one with the keyboard leaves the keyboard on it.

`test/menu.test.ts` cites it too: the place kept by the key of the item, also in a submenu.
