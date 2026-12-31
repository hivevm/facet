# CMP-menu-shortcuts: A menu item takes a key of its own that chooses it while the menu is open

- **Status:** 🟡 proposed
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/others/menu/`, `designs/*/others/menu.*`, `test/menu.test.ts`, `test/menu-items.browser.test.ts`, the shortcut of an item of `h5-menu`

## Context

Brood's chat offers the model, the effort, the mode, and the conversations in menus opened from
buttons under the prompt (issue #41). In a menu of up to nine choices, each item shows its digit at
the end of its line, and the digit chooses it, as a terminal's menus do. `h5-menu` has submenus,
checkable items, and icons
([CMP-menu-nests-and-hovers](CMP-menu-nests-and-hovers.md)), but a typed character only searches
the items by their first letters.

The maintainer chose the name `data-shortcut`, and that a shortcut wins over the search by letters.
The check of a checked item stays where every design draws it, before the label. This serves G-1
and Q-2: the same properties, events, and keys in every design. It serves G-3 and Q-1 too: the
shortcut is announced as the item's.

## Decision

We will let an item of `h5-menu` take a shortcut of one character, which its key chooses while the
menu is open.

1. **The attribute.** `data-shortcut` on an `<option>`, or `shortcut` on a submenu `<h5-menu>`,
   names one character, such as `1`. A longer value, an empty one, or a space is none, since
   Space chooses.
2. **Chosen.** The key of a shortcut chooses its item, as Enter does, in the menu or submenu that
   has the keyboard. An item with a submenu opens it. Letters match in either
   case. A disabled item is not chosen; its key does nothing.
3. **The search.** A key that is no shortcut of the list with the keyboard still searches by
   letters. Two items with one shortcut: the first one wins, also when it is disabled.
4. **Shown.** The shortcut stands at the end of the line, before the arrow of a submenu, in the
   design's color of the supporting text. A checked item keeps its check before the label and its
   shortcut at the end.
5. **Read.** The item carries `aria-keyshortcuts` with the character. The shortcut itself is hidden
   from assistive technology, so the name stays the label.

**Out of scope:** numbers the menu gives its items itself; keys with a modifier; a shortcut that
works while the menu is closed.

## Latitude

None.

## Alternatives considered

- **The check replaces the digit at the end, as in Brood.** The check would move in every design,
  and the digit of the checked item would no longer show.
- **No search in a menu with shortcuts.** A long menu with a few shortcuts would lose its search.
- **Digits the menu numbers itself.** The page knows which items are worth a key, and in which
  order.

## Sources / Prior art

- Issue #41, and Brood's menus.
- [WAI-ARIA 1.2, `aria-keyshortcuts`](https://www.w3.org/TR/wai-aria-1.2/#aria-keyshortcuts).
- [ARIA Authoring Practices, menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/),
  keyboard: "typing a character moves focus to the next item that starts with it".

## Consequences

- Positive: Brood's menus take `h5-menu` with their digits, the same in every design.
- Negative: an item whose shortcut is a letter can no longer be found by that letter's search.
- Follow-ups: shortcuts with a modifier, should a project need them.

## Enforcement

`test/menu-items.browser.test.ts` cites this ADR. It checks in every design and headless:

- clauses 1, 2, and 4: the shortcut at the end of its line. Its key chooses the item and fires
  `action`, or opens its submenu, also in a submenu. A disabled item's key does nothing;
- clause 3: a key that is no shortcut still searches;
- clause 5: `aria-keyshortcuts` on the item, and its name the label alone.

`test/menu.test.ts` cites it too: the item of a shortcut, by level, case, and the first of two.
