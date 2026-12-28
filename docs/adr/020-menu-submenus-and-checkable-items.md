# ADR 020: Submenus, checkable items and icons in the menu
Status: accepted (2026-12-28). Issue #11.

`h5-menu` reported an action chosen from `<option>` items, optionally in `<optgroup>`. Menus of dense interfaces also need submenus,
items that are on or off, and icons: a menu that picks a model and, beside each one, the effort it supports, or a view menu whose items
switch something on and off.

## Decision
- **The same component.** `h5-menu` gets all three; there is no new tag. The menu stays in `others` (ADR 015), with its behavior,
  binding and looks. It is the same in every design, and each design gives it its sizes and colors.
- **Markup.** Items stay in the light DOM, in HTML that a page can write by hand or change at any time:
  - **Submenu: an `<h5-menu>` inside the menu**, with `label`, optionally `supporting`, `disabled` and an icon in the slot `icon`.
    It is an item of the menu around it, which reads its items and renders them; the inner one renders nothing (`isSubmenu`).
    The menu recognizes it by its tag, since it may not be upgraded yet when the menu reads it.
    - Not `<optgroup data-submenu>`: `<optgroup>` cannot contain an `<optgroup>` by the content model of HTML, and parsers that treat
      it as in a `<select>` close the outer one. It would also give `<optgroup>` two meanings, a group and an item.
  - **Checkable items: `data-check="single"` or `"multiple"` on an `<optgroup>`**, `<option selected>` for those that are checked.
    The group is the unit, as with radio buttons: a group of one item is a single checkbox item.
    `data-keep-open` on the group leaves the menu open on a choice. It is up to the group, as the issue suggests.
  - **Icon: the elements inside the `<option>`**, as the customizable `<select>` of HTML allows: `<option><svg>…</svg>Cut</option>`.
    `option.label` stays the text. The menu shows copies of them, kept until the items change.
    - Not a named slot per item, which needs a name for each, nor an attribute that names an icon, which needs a registry of icons.
  - **Second line: `data-supporting`**, as for `h5-list`. It describes the item (`aria-describedby`), its name is the label.
- **The menu keeps no value.** The page sets which items are checked, the menu reports the chosen item with `action`, as before.
  The menu does not check the item itself: the page knows whether a choice is allowed, and the state stays in one place.
- **Behavior.** `MenuBehavior` keeps the menu as a list of `ListBehavior` (shared/list.ts), and every open submenu as one more, in
  `state.submenus`. Moving, Home, End and searching act on the innermost one. New actions: `expand`, `collapse`, `focus` (an item of a
  level, for a click). `choose` opens the submenu of an item that has one. When the items change, open submenus stay as long as their
  item still has one, so that checking an item in a menu that stays open does not close it.
- **Keyboard and ARIA**, as the menu pattern of the ARIA Authoring Practices:
  - An item with a submenu has `aria-haspopup="menu"` and `aria-expanded`, the submenu `role="menu"` named by its item.
  - The arrow to the end of the line, Enter, Space and a click open it at its first item. The arrow to the start of the line and Escape
    close it and return the focus to its item; Escape again closes the menu. In right-to-left, left and right change places
    (the `direction` of the menu).
  - Checkable items are `menuitemradio` or `menuitemcheckbox` with `aria-checked`, and show a check mark of the design.
  - A pointer over an item does not open its submenu: a click does, as the issue asks. Whether hovering should open it, with a delay, is open. Decided in ADR 024: it does.
- **Placement.** Each submenu is a popover beside its item, by anchor positioning (ADR 004): `position-area` at the end of the line of
  the item, with its first item at the height of it, and the fallbacks `flip-inline` and `flip-block`. The position uses the writing mode
  of the menu (`self-inline-end`), so that it opens to the left in right-to-left.
- **Looks.** Items lay out the check mark, the icon, label and second line, and the arrow in a row: `menu/frame.ts`, the same in every
  design. The design gives the size of icons, the gap and the size of the second line (`iconSize`, `gap`, `supportingSize`), the color of
  the second line (`supporting`), the icons `check` and `submenu` (`MenuIcons`), and shows an item whose submenu is open as focused.

## Consequences
- Menus without the new markup look and behave as before. The ids of the items in the shadow root change from `option-<n>` to `item-<path>`.
- Items are read from the children of the menu and of its groups, no longer from every `<option>` below it.
- The anatomy of the catalog shows icon, second line, check mark and arrow, the demo a submenu with checkable groups.
- Open: opening a submenu on hover, and a delay for it. Decided in ADR 024.
