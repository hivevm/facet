# ADR 024: Submenus open on hover
Status: accepted (2026-12-28)

ADR 020 left open whether resting the pointer on an item opens its submenu. A menu that is driven mostly by the mouse benefits from it:
most desktop menus behave so, and the menu pattern of the ARIA Authoring Practices allows it beside the keyboard (comment on issue #11).

## Decisions
- **In every design.** Hover is part of the behavior and the binding, which are the same in every design (ADR 006), not of a look.
  On touch nothing changes, so it does not stand in the way of Material or Carbon on a phone.
- **One current item.** The pointer on an item makes it active and moves the focus to it, as the arrow keys do: keyboard and pointer
  share one current item (`point` of `MenuBehavior`).
- **A delay.** The submenu opens when the pointer has rested on its item for 150 ms (`HOVER_DELAY`). A pointer that only crosses the item,
  or moves on to another item of its level within that time, opens nothing.
- **Shown, not entered.** A submenu opened by hover is shown, the focus stays on its item (`peek`): the submenu has no active item (-1).
  A click, Enter, Space or the arrow to the end of the line moves the focus into it, as before. The arrow keys up and down, Home, End
  and typing move on in the level of the item and close the shown submenu; the arrow to the start of the line and Escape close it.
- **The way to the submenu.** When the pointer leaves an item with an open submenu, the triangle from that point to the near edge of the
  submenu is the way to it (`towards`). Other items of the level that the pointer crosses inside the triangle wait for 300 ms (`GRACE`):
  when the pointer is still on one after that, it becomes active. Leaving the triangle, or reaching the submenu, ends the wait.
  The near edge is the one on the side of the pointer, so the same holds in right-to-left.
- **Coming back.** The pointer on the item of an open submenu, back from the submenu, takes the focus to the item; the submenu stays shown.
- **Touch.** Pointer events of `pointerType` touch are ignored: a tap opens the submenu as a click does.

## Consequences
- `MenuBehavior` has the actions `point` and `peek`, and `towards` for the triangle; the times are in `menu/element.ts`.
- A shown submenu is a state of its own: `submenus` ends with one whose `active` is -1.
- Only checked in tests and happy-dom: not in a browser, where the delay, the triangle and the anchor positions of the submenus meet.
