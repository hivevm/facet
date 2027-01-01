# CMP-menu-items-and-submenus: A menu holds submenus, checkable items, icons, end texts, shortcuts, and lines, and opens a submenu on hover

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/widgets/menu/`, `designs/*/widgets/menu.*`, `designs/*/menu.ts`, `test/menu.test.ts`, `test/menu-items.browser.test.ts`, the markup, items, lines, keyboard, pointer, and placement of `h5-menu` and its submenus

## Context

`h5-menu` reports an action chosen from `<option>` items, optionally in `<optgroup>`. Menus of
dense interfaces need more than that.

- A menu picks a model and, beside each, the effort it supports. A view menu switches things on
  and off. Both need submenus, items that are on or off, and icons (issue #11).
- A menu driven mostly by the mouse opens its submenus on hover, as most desktop menus do. The
  menu pattern of the ARIA Authoring Practices allows it beside the keyboard (issue #11).
- Brood's chat offers the model, the effort, the mode, and the conversations in menus opened from
  buttons under the prompt (issue #41). An item that opens a submenu shows the value chosen in it
  at the end of its line, such as "Effort … High". An item of the conversations shows how long
  ago it changed, or "running". A second line would make a long menu twice as tall.
- In a menu of up to nine choices, each item shows its digit at the end of its line, and the digit
  chooses it, as a terminal's menus do. A typed character otherwise only searches the items by
  their first letters.
- While Brood reads the conversations, its menu says "Reading the conversations…". Where there are
  none, it says so. Where it shows the latest 30 of more, it says that. Such a line is no item: it
  is not focused, not chosen, and read as text. The items also come and go while the menu is open.

ARIA allows only items, groups, and separators in a `menu`. A screen reader that moves through the
items does not read text between them. The maintainer chose that the lines describe the menu, and
that a change of them while it is open is announced. The maintainer chose the names `data-end`
and `data-shortcut`, and that a shortcut wins over the search by letters. The check of a checked
item stays where every design draws it, before the label.

The items stay HTML of the page, which a page writes by hand or changes at any time. The menu is
a widget ([CMP-categories-by-purpose](CMP-categories-by-purpose.md)). Its behavior and binding are
the same in every design ([DSGN-designs-share-one-interface](DSGN-designs-share-one-interface.md)).
This serves G-1 and Q-2 (the same attributes, events, and keys in every design), G-3 and Q-1
(keyboard and screen reader), and Q-3 (anchor positioning of current browsers,
[OPS-current-browsers](OPS-current-browsers.md)).

## Decision

We will let `h5-menu` take submenus, checkable groups, icons, texts, shortcuts, and lines from the
page, and open a submenu on hover, in every design.

1. **The same component.** `h5-menu` gets all of it; there is no new tag. It stays a widget, with
   its behavior, binding, and looks. Each design gives it its sizes and colors.
2. **Submenu.** An `<h5-menu>` inside the menu is an item of the menu around it. It takes `label`,
   optionally `supporting`, `disabled`, and an icon in the slot `icon`. The outer menu reads its
   items and renders them; the inner one renders nothing (`isSubmenu`). The menu recognizes it by
   its tag, since it may not be upgraded yet when the menu reads it.
3. **Checkable items.** `data-check="single"` or `"multiple"` on an `<optgroup>` makes its options
   checkable. `<option selected>` marks those that are checked. The group is the unit, as with
   radio buttons: a group of one item is a single checkbox item. `data-keep-open` on the group
   leaves the menu open on a choice.
4. **Icon.** The elements inside an `<option>` are its icon, as the customizable `<select>` of HTML
   allows: `<option><svg>…</svg>Cut</option>`. `option.label` stays the text. The menu shows
   copies of them, kept until the items change.
5. **Second line.** `data-supporting` on an item is its second line, as for `h5-list`. It describes
   the item (`aria-describedby`); its name is the label.
6. **End text.** `data-end` on an `<option>`, or `end` on a submenu `<h5-menu>`, is a short text at
   the end of the line. Empty means none.
7. **Shortcut.** `data-shortcut` on an `<option>`, or `shortcut` on a submenu `<h5-menu>`, names
   one character, such as `1`. A longer value, an empty one, or a space is none, since Space
   chooses.
8. **A line.** A `<p>` in the menu, a submenu, or a group is a line of its text, in its place. It
   has the height of an item, the design's padding, and the color of the supporting text.
9. **A separator.** An `<hr>` is a separator in its place. It is a line in the design's color of a
   divider, with role `separator`.
10. **Items.** The menu reads its items from its children and from those of its groups, not from
    every `<option>` below it. The ids of the items in the shadow root are `item-<path>`.
11. **No value.** The page sets which items are checked. The menu reports the chosen item with
    `action` and does not check it itself. The page knows whether a choice is allowed, and the
    state stays in one place.
12. **Looks.** `menu/frame.ts` lays out the parts of an item in a row, the same in every design.
    The parts are the check mark, the icon, the label and second line, the end text, the
    shortcut, and the arrow.
    - The design gives the size of icons, the gap, and the size of the second line (`iconSize`,
      `gap`, `supportingSize`).
    - The design gives the color of the second line (`supporting`) and the icons `check` and
      `submenu`.
    - The design shows an item whose submenu is open as focused.
13. **The end text shown.** The end text stands at the end of the first line, after the label, in
    the design's color of the supporting text. A shortcut and the arrow of a submenu follow it. It
    keeps its width; the label is cut first.
14. **The shortcut shown.** The shortcut stands at the end of the line, before the arrow of a
    submenu, in the design's color of the supporting text. A checked item keeps its check before
    the label and its shortcut at the end.
15. **The end text read.** The end text describes the item, after its second line if it has one.
    The item's name stays the label.
16. **The shortcut read.** The item carries `aria-keyshortcuts` with the character. The shortcut
    itself is hidden from assistive technology, so the name stays the label.
17. **The lines read.** The lines of a menu or a submenu describe it, so a screen reader reads them
    when it opens. A line that changes, comes, or goes while its menu stays open is announced
    politely, with the lines left. When no line is left, the menu says nothing.
18. **Behavior.** `MenuBehavior` keeps the menu as a list of `ListBehavior`
    (`components/shared/list.ts`), and every open submenu as one more, in `state.submenus`.
    - Moving, Home, End, and searching act on the innermost open level.
    - The actions `expand`, `collapse`, and `focus` (an item of a level, for a click) act on the
      levels. `choose` opens the submenu of an item that has one.
    - When the items change, an open submenu stays as long as its item still has one. So checking
      an item in a menu that stays open does not close it.
19. **Keyboard and ARIA**, as the menu pattern of the ARIA Authoring Practices.
    - An item with a submenu has `aria-haspopup="menu"` and `aria-expanded`. The submenu is
      `role="menu"`, named by its item.
    - The arrow to the end of the line, Enter, Space, and a click open a submenu at its first item.
      The arrow to the start of the line and Escape close it and return the focus to its item.
      Escape again closes the menu. In right-to-left, left and right change places (the
      `direction` of the menu).
    - Checkable items are `menuitemradio` or `menuitemcheckbox` with `aria-checked`. They show a
      check mark of the design.
20. **A shortcut chooses.** The key of a shortcut chooses its item, as Enter does, in the menu or
    submenu that has the keyboard. An item with a submenu opens it. Letters match in either case.
    A disabled item is not chosen; its key does nothing.
21. **The search.** A key that is no shortcut of the list with the keyboard still searches by
    letters. Of two items with one shortcut, the first one wins, also when it is disabled.
22. **Lines skipped.** The arrows, Home, End, the search, and the shortcuts pass over lines and
    separators. The pointer does not mark them, and a press on them leaves the menu open.
23. **The place kept.** When the items change while the menu is open, the keyboard stays on the
    item it was on, wherever it moved. Where that item is gone, the keyboard goes to the first
    item.
24. **Placement.** Each submenu is a popover beside its item, by anchor positioning.
    - `position-area` puts it at the end of the line of the item, its first item at the height of
      it, with the fallbacks `flip-inline` and `flip-block`.
    - The position uses the writing mode of the menu (`self-inline-end`), so that it opens to the
      left in right-to-left.
25. **Hover in every design.** Hover is part of the behavior and the binding, not of a look. On
    touch nothing changes, so it does not stand in the way of a design on a phone.
26. **One current item.** The pointer on an item makes it active and moves the focus to it, as the
    arrow keys do. Keyboard and pointer share one current item (`point` of `MenuBehavior`).
27. **A delay.** A submenu opens when the pointer has rested on its item for 150 ms
    (`HOVER_DELAY`). A pointer that only crosses the item, or moves on to another item of its level
    within that time, opens nothing.
28. **Shown, not entered.** A submenu opened by hover is shown; the focus stays on its item
    (`peek`). The submenu has no active item: `submenus` ends with one whose `active` is -1.
    - A click, Enter, Space, or the arrow to the end of the line moves the focus into it.
    - The arrows up and down, Home, End, and typing move on in the level of the item and close the
      shown submenu.
    - The arrow to the start of the line and Escape close it.
29. **The way to the submenu.** The pointer may leave an item with an open submenu. Then the
    triangle from that point to the near edge of the submenu is the way to it (`towards`).
    - Other items of the level that the pointer crosses inside the triangle wait for 300 ms
      (`GRACE`). When the pointer is still on one after that, it becomes active.
    - Leaving the triangle, or reaching the submenu, ends the wait.
    - The near edge is the one on the side of the pointer, so the same holds in right-to-left.
30. **Coming back.** The pointer on the item of an open submenu, back from the submenu, takes the
    focus to the item. The submenu stays shown.
31. **Touch.** The menu ignores pointer events of `pointerType` touch. A tap opens a submenu as a
    click does.

**Out of scope:**

- the tone of a menu item ([DSGN-tones-by-meaning](DSGN-tones-by-meaning.md));
- the name of a menu from the page ([ACC-names-from-page](ACC-names-from-page.md));
- a line that the pointer or the keyboard can reach, such as a link;
- a heading, which a group's label is already. A submenu of lines alone does not open, as one
  without items does not;
- an icon or a badge at the end of an item;
- a text the menu computes itself, such as the value checked in a submenu;
- numbers the menu gives its items itself, keys with a modifier, and a shortcut that works while
  the menu is closed.

## Latitude

- The margin of a separator, which each design sets; it needs no ADR.

## Alternatives considered

- **`<optgroup data-submenu>` for a submenu.** By the content model of HTML, `<optgroup>` cannot
  contain an `<optgroup>`, and parsers that treat it as inside a `<select>` close the outer one. It
  would also give `<optgroup>` two meanings, a group and an item.
- **A named slot per item for its icon.** It needs a name for each item.
- **An attribute that names an icon.** It needs a registry of icons.
- **A menu that keeps the checked items as its value and checks them itself.** The page knows
  whether a choice is allowed; two places for one state drift apart.
- **A click alone opens a submenu**, as issue #11 first asked. A menu driven by the mouse wants
  hover, and the ARIA pattern allows it beside the keyboard.
- **Hover without a delay or a way to the submenu.** A pointer that crosses an item on its way to
  another, or cuts a corner toward an open submenu, would open and close submenus it never meant.
- **Hover in a look of one design.** The behavior is one in every design. On touch nothing
  changes, so no design needs it off.
- **The end text on a second line, `data-supporting`.** The second line stays, but doubles the
  height of the item.
- **The end text in the label.** It would be part of the name and cut with it.
- **The value checked in the submenu, read by the menu.** Brood's conversations show a time, not a
  value; the page writes the text either way.
- **The check replaces the digit at the end, as in Brood.** The check would move in every design,
  and the digit of the checked item would no longer show.
- **No search in a menu with shortcuts.** A long menu with a few shortcuts would lose its search.
- **Digits the menu numbers itself.** The page knows which items are worth a key, and in which
  order.
- **A line as a disabled item.** The keyboard would stop on it, and a screen reader read it as an
  item that cannot be chosen.
- **The lines read only when the menu opens.** "None found", which comes after, would not be heard.
- **A line as a live region only.** One who opens the menu after it came would not hear it.

## Sources / Prior art

- WAI-ARIA Authoring Practices, menu and menubar pattern:
  [patterns/menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/). Its keyboard: "typing a
  character moves focus to the next item that starts with it".
- [WAI-ARIA 1.2, `menu`](https://www.w3.org/TR/wai-aria-1.2/#menu): its allowed children;
  [`separator`](https://www.w3.org/TR/wai-aria-1.2/#separator);
  [`aria-keyshortcuts`](https://www.w3.org/TR/wai-aria-1.2/#aria-keyshortcuts).
- HTML, the `<optgroup>` element and its content model:
  [optgroup](https://html.spec.whatwg.org/multipage/form-elements.html#the-optgroup-element); the
  customizable `<select>`, whose options hold elements; `<hr>` in
  [the select element](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element).
- [CSS anchor positioning](https://www.w3.org/TR/css-anchor-position-1/): `position-area`,
  `position-try-fallbacks`.
- [Material 3, menus](https://m3.material.io/components/menus/specs): the trailing supporting text
  of a menu item.
- The menus of desktop systems, which open submenus on hover.
- Issue #11 and its comments; issue #41 and Brood's menus.

## Consequences

- Positive: a menu without the new markup looks and behaves as a plain list of options. Dense
  menus get submenus, checkable groups, and icons in plain HTML of the page. Keyboard and pointer
  share one current item.
- Positive: Brood's menus take `h5-menu` with their digits, their end texts, and their lines, the
  same in every design. A submenu shows its value in its item, and a list of conversations their
  times, in one line each.
- Negative / trade-offs: a shown submenu is a state of its own in `MenuBehavior`. The delay, the
  triangle, and the anchor positions of the submenus meet only in a browser, where no test checks
  them yet.
- Negative / trade-offs: a long end text leaves less room for the label in a narrow menu. An item
  whose shortcut is a letter can no longer be found by that letter's search.
- Negative / trade-offs: a screen reader reads the lines as the menu's description, before its
  first item, not where they stand. The check by hand of the screen readers hears it.
- Follow-ups: a test of hover and placement in a browser; shortcuts with a modifier, should a
  project need them.

## Enforcement

`test/menu.test.ts` verifies the behavior without a browser:

- clauses 2, 18, and clause 19: submenus open at their first item and close back to it. Moving and
  searching act in the open submenu. Groups keep the menu open, and new items keep an open submenu;
- clauses 26 to 29: the pointer makes an item active and shows its submenu. The keys act on a shown
  submenu, and the triangle leads toward a submenu;
- clauses 20 and 21: the item of a shortcut, by level, case, and the first of two;
- clause 23: the place kept by the key of the item, also in a submenu;
- clause 8, with its out of scope: a menu of lines alone opens without an item that has the
  keyboard.

`test/menu-items.browser.test.ts` checks in every design and headless:

- clauses 8 and 9: a line in the color of the supporting text and a separator with its role, in
  their places;
- clauses 6, 7, 13, and clause 14: the end text follows the label, and the shortcut follows it, on
  the first line. Both are in the color of the supporting text, also on a submenu's item;
- clauses 20 and 21: a shortcut's key chooses the item and fires `action`, or opens its submenu,
  also in a submenu. A disabled item's key does nothing. A key that is no shortcut still searches;
- clause 22: the arrows and End pass over lines and separators, and a press leaves the menu open;
- clauses 15 and 16: the item is named by its label alone, with `aria-keyshortcuts`. Its second line
  and then its end text describe it;
- clause 17: the lines describe the menu in Chromium's accessibility tree. Its live region says a
  changed line;
- clause 23: an item added before the one with the keyboard leaves the keyboard on it.

`test/aria.browser.test.ts` verifies the name of an open menu in the accessibility tree.
`test/axe.browser.test.ts` checks a page with a menu open.

**Not mechanically decidable:** no browser test checks the 150 ms of clause 27 and the 300 ms of
clause 29 in a real browser. None checks the placement of clause 24 in both writing directions. The
review checks them in the catalog.
