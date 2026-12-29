# CMP-menu-nests-and-hovers: The menu holds submenus, checkable items, and icons, and opens a submenu on hover

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/others/menu/`, the markup, keyboard, pointer, and placement of `h5-menu` and its submenus

## Context

`h5-menu` reported an action chosen from `<option>` items, optionally in `<optgroup>`. Menus of
dense interfaces also need submenus, items that are on or off, and icons: a menu that picks a model
and, beside each, the effort it supports, or a view menu whose items switch something on and off
(issue #11). A menu that is driven mostly by the mouse also benefits from submenus that open on
hover, as most desktop menus do; the menu pattern of the ARIA Authoring Practices allows it beside
the keyboard (comment on issue #11).

The items stay HTML of the page, which a page writes by hand or changes at any time. The menu is in
`others` ([CMP-component-categories](CMP-component-categories.md)), and its behavior and binding are
the same in every design ([DSGN-same-tags-every-design](DSGN-same-tags-every-design.md)). This
serves Q-1 (keyboard and screen reader), Q-2 (one behavior in every design), and Q-3 (anchor
positioning of current browsers, [OPS-current-browsers](OPS-current-browsers.md)).

## Decision

We will give `h5-menu` submenus, checkable items, icons, and a second line in the markup of the
page, and open a submenu when the pointer rests on its item, the same in every design.

1. **The same component.** `h5-menu` gets all of it; there is no new tag. It stays in `others`,
   with its behavior, binding, and looks; each design gives it its sizes and colors.
2. **Submenu.** An `<h5-menu>` inside the menu, with `label`, optionally `supporting`, `disabled`,
   and an icon in the slot `icon`, is an item of the menu around it. The outer menu reads its items
   and renders them; the inner one renders nothing (`isSubmenu`). The menu recognizes it by its
   tag, since it may not be upgraded yet when the menu reads it.
3. **Checkable items.** `data-check="single"` or `"multiple"` on an `<optgroup>` makes its options
   checkable; `<option selected>` marks those that are checked. The group is the unit, as with
   radio buttons: a group of one item is a single checkbox item. `data-keep-open` on the group
   leaves the menu open on a choice.
4. **Icon.** The elements inside an `<option>` are its icon, as the customizable `<select>` of HTML
   allows: `<option><svg>…</svg>Cut</option>`. `option.label` stays the text. The menu shows copies
   of them, kept until the items change.
5. **Second line.** `data-supporting` on an item, as for `h5-list`. It describes the item
   (`aria-describedby`); its name is the label.
6. **No value.** The page sets which items are checked; the menu reports the chosen item with
   `action`, as before, and does not check it itself. The page knows whether a choice is allowed,
   and the state stays in one place.
7. **Items.** Items are read from the children of the menu and of its groups, not from every
   `<option>` below it. The ids of the items in the shadow root are `item-<path>`.
8. **Behavior.** `MenuBehavior` keeps the menu as a list of `ListBehavior`
   (`components/shared/list.ts`), and every open submenu as one more, in `state.submenus`.
   - Moving, Home, End, and searching act on the innermost open level.
   - Actions `expand`, `collapse`, and `focus` (an item of a level, for a click); `choose` opens
     the submenu of an item that has one.
   - When the items change, an open submenu stays as long as its item still has one, so that
     checking an item in a menu that stays open does not close it.
9. **Keyboard and ARIA**, as the menu pattern of the ARIA Authoring Practices.
   - An item with a submenu has `aria-haspopup="menu"` and `aria-expanded`; the submenu is
     `role="menu"`, named by its item.
   - The arrow to the end of the line, Enter, Space, and a click open a submenu at its first item.
     The arrow to the start of the line and Escape close it and return the focus to its item;
     Escape again closes the menu. In right-to-left, left and right change places (the `direction`
     of the menu).
   - Checkable items are `menuitemradio` or `menuitemcheckbox` with `aria-checked`, and show a
     check mark of the design.
10. **Placement.** Each submenu is a popover beside its item, by anchor positioning:
    `position-area` at the end of the line of the item, its first item at the height of it, with
    the fallbacks `flip-inline` and `flip-block`. The position uses the writing mode of the menu
    (`self-inline-end`), so that it opens to the left in right-to-left.
11. **Looks.** `menu/frame.ts` lays out the check mark, the icon, the label and second line, and the
    arrow in a row, the same in every design. The design gives the size of icons, the gap, and the
    size of the second line (`iconSize`, `gap`, `supportingSize`), the color of the second line
    (`supporting`), and the icons `check` and `submenu` (`MenuIcons`), and shows an item whose
    submenu is open as focused.
12. **Hover in every design.** Hover is part of the behavior and the binding, not of a look. On
    touch nothing changes, so it does not stand in the way of a design on a phone.
13. **One current item.** The pointer on an item makes it active and moves the focus to it, as the
    arrow keys do: keyboard and pointer share one current item (`point` of `MenuBehavior`).
14. **A delay.** A submenu opens when the pointer has rested on its item for 150 ms
    (`HOVER_DELAY`). A pointer that only crosses the item, or moves on to another item of its level
    within that time, opens nothing.
15. **Shown, not entered.** A submenu opened by hover is shown; the focus stays on its item
    (`peek`), and the submenu has no active item: `submenus` ends with one whose `active` is -1.
    A click, Enter, Space, or the arrow to the end of the line moves the focus into it. The arrows
    up and down, Home, End, and typing move on in the level of the item and close the shown
    submenu; the arrow to the start of the line and Escape close it.
16. **The way to the submenu.** When the pointer leaves an item with an open submenu, the triangle
    from that point to the near edge of the submenu is the way to it (`towards`). Other items of the
    level that the pointer crosses inside the triangle wait for 300 ms (`GRACE`): when the pointer
    is still on one after that, it becomes active. Leaving the triangle, or reaching the submenu,
    ends the wait. The near edge is the one on the side of the pointer, so the same holds in
    right-to-left.
17. **Coming back.** The pointer on the item of an open submenu, back from the submenu, takes the
    focus to the item; the submenu stays shown.
18. **Touch.** Pointer events of `pointerType` touch are ignored: a tap opens a submenu as a click
    does.

**Out of scope:** the tone of a menu item ([DSGN-tones-by-meaning](DSGN-tones-by-meaning.md)); the
name of a menu from the page ([ACC-names-from-page](ACC-names-from-page.md)).

## Latitude

None.

## Alternatives considered

- **`<optgroup data-submenu>` for a submenu.** By the content model of HTML, `<optgroup>` cannot
  contain an `<optgroup>`, and parsers that treat it as inside a `<select>` close the outer one. It
  would also give `<optgroup>` two meanings, a group and an item.
- **A named slot per item for its icon.** It needs a name for each item.
- **An attribute that names an icon.** It needs a registry of icons.
- **A menu that keeps the checked items as its value and checks them itself.** The page knows
  whether a choice is allowed; two places for one state drift apart.
- **A click alone opens a submenu**, as issue #11 first asked. The first decision left hover open;
  a menu driven by the mouse wants it, and the ARIA pattern allows it beside the keyboard.
- **Hover without a delay or a way to the submenu.** A pointer that crosses an item on its way to
  another, or cuts a corner toward an open submenu, would open and close submenus it never meant.
- **Hover in a look of one design.** The behavior is one in every design; on touch nothing changes,
  so no design needs it off.

## Sources / Prior art

- WAI-ARIA Authoring Practices, menu and menubar pattern:
  [patterns/menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/).
- HTML, the `<optgroup>` element and its content model:
  [optgroup](https://html.spec.whatwg.org/multipage/form-elements.html#the-optgroup-element);
  the customizable `<select>`, whose options hold elements.
- [CSS anchor positioning](https://www.w3.org/TR/css-anchor-position-1/): `position-area`,
  `position-try-fallbacks`.
- The menus of desktop systems, which open submenus on hover.
- Issue #11 and its comments.

## Consequences

- Positive: menus without the new markup look and behave as before. Dense menus get submenus,
  checkable groups, and icons in plain HTML of the page; keyboard and pointer share one current
  item.
- Negative / trade-offs: the ids of the items in the shadow root changed from `option-<n>` to
  `item-<path>`. A shown submenu is a state of its own in `MenuBehavior`. The delay, the triangle,
  and the anchor positions of the submenus meet only in a browser, where no test checks them yet.
- Follow-ups: the anatomy of the catalog shows icon, second line, check mark, and arrow, and the
  demo a submenu with checkable groups; a test of hover and placement in a browser.

## Enforcement

`test/menu.test.ts` verifies the behavior: submenus that open at their first item and close back
to it, moving and searching in the open submenu, groups that keep the menu open, new items that
keep an open submenu, the pointer that makes an item active and shows its submenu, the keys on a
shown submenu, and the triangle toward a submenu. `test/aria.browser.test.ts` verifies the name of
an open menu in the accessibility tree, and `test/axe.browser.test.ts` a page with a menu open.

**Not mechanically decidable:** the 150 ms and 300 ms in a real browser, and the placement of a
submenu beside its item in both writing directions, are not tested in a browser; the review
checks them in the catalog.
