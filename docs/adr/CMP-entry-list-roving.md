# CMP-entry-list-roving: With roving, an entry list is one stop of the Tab key

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/navigation/entry-list/`, `test/entry-list.browser.test.ts`, `test/entry-list.test.ts`, the order of Tab in `h5-entry-list`

## Context

`h5-entry-list` moves between its entries with the arrow keys, Home, and End. Each entry's link or
button is also a stop of the Tab key, and so is each of its actions
([CMP-navigation-category §8](CMP-navigation-category.md)). A long list beside a document, such as
the headings of a file with `level` and `current="location"`, then costs a press of Tab per
heading before the keyboard reaches what follows the list (issue #56). The arrows already move
within it, so the stops of Tab add nothing there.

A composite widget is one stop of the Tab key in the WAI-ARIA Authoring Practices: a roving
`tabindex`. Tab reaches it at one item, the arrows move within it, and Tab again leaves it. A list
whose entries have actions needs those actions reachable by Tab, so the default stays as it is.
The maintainer decided the attribute and its rules in the reply to issue #56. This ADR departs
from the reply twice, for the reasons under *Alternatives considered*. The place focused last is
the stop before the current entry, as the reply also says the stop moves with the focus. The
actions leave the order of Tab with their entry, not by a `tabindex` of their own. This serves G-3
(every action by the keyboard, after the ARIA Authoring Practices) and Q-1 (accessibility).

## Decision

We will add an attribute `roving` to `h5-entry-list` that makes one place of the list the only
stop of the Tab key.

1. **The default.** Without `roving`, the order of Tab is as
   [CMP-navigation-category §8](CMP-navigation-category.md) decides.
2. **The stop.** With `roving`, one place of the arrow keys is the stop: an entry, or the heading of
   a group that folds. Every other entry has `tabindex="-1"` on itself, which leaves its link or
   button and its actions out of the order of Tab. The heading of every other group that folds has
   `tabindex="-1"`.
3. **Where the stop starts.** The stop is the current entry. A folded group's heading is the stop
   when the current entry is inside the group. Where none is current, it is the first place.
4. **The stop moves with the focus.** A place that takes the focus, by the arrows, Home, End, or a
   click, becomes the stop. It stays the stop after the focus leaves the list, so Shift+Tab comes
   back to it.
5. **A new current entry.** When the page marks another entry as current while the focus is outside
   the list, the stop goes to it. Folded away, it goes to the heading of the group that holds it.
   While the focus is in the list, the stop stays with the focus.
6. **The list drawn again.** When the stop is replaced, the new stop is the entry with the same
   `value`, or the group with the same `label`. Where none has it, or the stop had neither, the
   stop starts again by clause 3.
7. **Folded away.** When the group that holds the stop folds, its heading becomes the stop.
8. **Actions.** The actions of the stop keep their place in the order of Tab. Tab goes from the stop
   to its actions, then out of the list. The list does not change the `tabindex` of an action, as
   clause 2 leaves the actions of every other entry out with their entry.
9. **What stays.** The name of the list, the roles, the arrow keys, Home, and End do not change.

**Out of scope:** the order of Tab among the actions of an entry, which stay buttons of the page.
Also moving the focus by typing the first letters of an entry.

## Latitude

None.

## Alternatives considered

- **Roving by default.** A list whose entries have actions would lose them from the order of Tab
  for every entry but one. The default stays as CMP-navigation-category decided, and a page opts in.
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

- WAI-ARIA Authoring Practices, developing a keyboard interface, managing focus within composite
  widgets:
  [practices/keyboard-interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_roving_tabindex).
- HTML, sequential focus navigation: an element with a negative `tabindex` and its shadow tree are
  left out of it
  ([interaction.html#sequential-focus-navigation](https://html.spec.whatwg.org/multipage/interaction.html#sequential-focus-navigation)).
- Issues #53 and #56.

## Consequences

- Positive: a list of headings beside a document is one press of Tab, not one per heading.
- Positive: a page that kept its own list for this reason, as the preview of Markdown in issue #53,
  takes `h5-entry-list`.
- Negative: with `roving`, the list sets the `tabindex` of its entries. A page that gives an entry
  a `tabindex` of its own sees it replaced, and removed once the entry is the stop again or
  `roving` is off.
- Follow-ups: a roving stop for other composites of the framework, should a project need it.

## Enforcement

`test/entry-list.browser.test.ts` cites this ADR. It checks in Chromium, Firefox, and WebKit:

- that with `roving`, Tab reaches the current entry, Tab again leaves the list, and Shift+Tab comes
  back to it (clauses 2, 3, and 4);
- that without a current entry Tab reaches the first, then the one focused last (clauses 3 and 4);
- that the arrows and a click move the stop (clause 4);
- that a new current entry takes the stop with the focus outside the list, and not with the focus
  inside (clause 5);
- that a folded group holding the current entry is the stop, and keeps it as it unfolds by its
  heading (clauses 3 and 4);
- that the stop keeps its `value` when the list is drawn again (clause 6);
- that a group folded over the stop gives it to its heading (clause 7);
- that the actions of the stop follow it, and those of other entries stay out, also an
  `h5-icon-button` that updates (clauses 2 and 8);
- that without `roving`, also once it is switched off, the order of Tab is unchanged (clause 1).

`test/entry-list.test.ts` checks the choice of the stop without a browser.
