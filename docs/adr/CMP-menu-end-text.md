# CMP-menu-end-text: A menu item shows a short text at the end of its line, read as its description

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/others/menu/`, `designs/*/others/menu.*`, `test/menu-items.browser.test.ts`, the end text of an item of `h5-menu`

## Context

In Brood's menus, an item that opens a submenu shows the value chosen in it at the end of its line,
such as "Effort … High". An item of the conversations shows how long ago it changed, or "running"
(issue #41). `data-supporting` puts such a text on a second line
([CMP-menu-nests-and-hovers](CMP-menu-nests-and-hovers.md)), which makes a long menu twice as tall.

The maintainer chose the name `data-end`. This serves G-1 and Q-2: the same attributes in every
design. It serves Q-1 too: what the line shows, a screen reader reads.

## Decision

We will let an item of `h5-menu` take a text at the end of its line, in the muted color, read as
part of its description.

1. **The attribute.** `data-end` on an `<option>`, or `end` on a submenu `<h5-menu>`, is a short
   text. Empty: none.
2. **Shown.** The text stands at the end of the first line, after the label, in the design's color
   of the supporting text. A shortcut and the arrow of a submenu follow it. It keeps its width;
   the label is cut first.
3. **Read.** The item is described by the end text after its second line, if it has one. Its name
   stays the label.

**Out of scope:** an icon or a badge at the end; a text the menu computes itself, such as the value
checked in a submenu.

## Latitude

None.

## Alternatives considered

- **A second line, `data-supporting`.** It is there, and stays, but doubles the height of the item.
- **The text in the label.** It would be part of the name and cut with it.
- **The value checked in the submenu, read by the menu.** Brood's conversations show a time, not a
  value; the page writes the text either way.

## Sources / Prior art

- Issue #41, and Brood's menus.
- [Material 3, menus](https://m3.material.io/components/menus/specs): the trailing supporting text
  of a menu item.

## Consequences

- Positive: a submenu shows its value in its item, and a list of conversations their times, in one
  line each.
- Negative: a long end text leaves less room for the label in a narrow menu.

## Enforcement

`test/menu-items.browser.test.ts` cites this ADR. It checks in every design and headless:

- clauses 1 and 2: the end text after the label, on its line, in the color of the supporting text.
  A submenu's item shows it too;
- clause 3: the description of the item in Chromium's accessibility tree ends with it, after the
  second line, and its name is the label.
