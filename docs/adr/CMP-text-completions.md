# CMP-text-completions: A text field or area offers the completions the page gives as options

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/text-element.ts`, `components/shared/completions.ts`, `components/shared/field-element.ts`, `components/shared/pickers/option-list/frame.ts`, `components/values/field-text/`, `components/values/area-text/`, `designs/*/values/field-text.*`, `designs/*/values/area-text.*`, `designs/*/option-list.ts`, `test/text-completions.browser.test.ts`, `test/completions.test.ts`, the completions of `h5-field-text` and `h5-area-text`

## Context

In Brood's composer, a `/` at the start of the prompt offers the commands that match what follows
(issue #44). They stand in a list under the field. The arrows move through the list while the
focus stays in the text, and Enter or Tab takes the one marked. The list is a listbox, and the text
points at the option marked with `aria-activedescendant`. The page cannot do that across Facet's
shadow root: the text is in it, and the options are not.

The option field, `h5-field-option`, is such a combobox already. Its options come from `<option>`
children, and its list is the option list that each design draws. Its options are its values,
though, and it filters them itself. A completion is no value: what it does to the text is the
page's.

This serves G-1 and Q-2: the same properties, events, and keys whichever design is installed. It
serves G-3 and Q-1 too: every action is reachable by the keyboard, with roles after the ARIA
Authoring Practices. The maintainer chose the `<option>` children, the event that the
page may cancel, and Tab as a key that takes.

## Decision

We will let `h5-field-text` and `h5-area-text` take the attribute `completions`. With it, the field
offers its `<option>` children in a list under it, and taking one fires an event `completion`.

1. **The options.** With `completions`, the field reads its `<option>` children, also in
   `<optgroup>`, as the option field does. The page sets them as the text changes; the field does
   not filter them. Without `completions`, the field ignores them.
2. **The list.** The list shows under the field once the input has an input, such as a typed
   character, while it has the focus. It needs an option, and an enabled field that is not
   read-only. Taking the focus alone does not show it, so Tab and Enter keep their meaning for
   one who only passes through. Its look is the design's option list.
3. **The marked option.** When the list shows or its options change, the first option that is not
   disabled is marked. Arrow down and arrow up move the mark, Page down and Page up by ten, and the
   focus stays in the text. Home, End, and the other keys stay with the text. The option marked is
   selected for a screen reader, but it is no value chosen, so no design draws a check mark on it.
4. **Taken.** Enter or Tab, without a modifier, takes the option marked, and so does a press on an
   option. The field fires `completion`, which bubbles and can be canceled, with the option's value
   in `detail.value`. Unless the page cancels it, the text becomes the value, the caret at its end,
   and the field fires `input`. Tab does not move the focus then, and Enter neither makes a new line
   nor sends the form. The list closes until the next input, so that the next Enter is the field's
   again.
5. **Closed.** Escape closes the list until the next input, and so does leaving the field. That
   Escape does not reach the page, so a dialog around the field stays open. A closed list leaves
   Enter and Tab to the field.
6. **ARIA.** The text field's input is a `combobox` with `aria-autocomplete="list"`, its
   `aria-expanded` the list's state, and `aria-controls` the list. The text area's input stays a
   `textbox`, as HTML allows a `<textarea>` no other role, with the same `aria-autocomplete` and
   `aria-controls`. Both point at the option marked by `aria-activedescendant`. The list is a
   `listbox`, named by the field's label.

**Out of scope:** completions that the field filters itself; a completion that inserts its value
at the caret; several values.

## Latitude

None.

## Alternatives considered

- **A property `completions` with an array of options.** A second way of giving options, beside
  the `<option>` children of the select and the option field.
- **The event only, the page always sets the text.** Every page would write the same line.
- **The value inserted at the caret.** Facet would decide what the word before the caret is.
- **The options read without the attribute.** The text field's input would be a combobox whenever
  options happen to be there, and change its role as the page adds them.
- **`h5-field-option` with `free` for the text field.** Its options are values and it filters
  them; it has no text area.

## Sources / Prior art

- Issue #44, and Brood's composer.
- [ARIA Authoring Practices, combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/),
  [WAI-ARIA 1.2, `textbox`](https://www.w3.org/TR/wai-aria-1.2/#textbox), which supports
  `aria-activedescendant` and `aria-autocomplete`, and
  [ARIA in HTML, `textarea`](https://www.w3.org/TR/html-aria/#el-textarea), which takes no role.
- [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md): the option field and its option list.

## Consequences

- Positive: Brood's composer takes `h5-area-text` with its commands, the list in the design's look.
- Negative: Tab and Enter take an option while the list shows. Escape first, then Tab or Enter,
  for the field's own meaning.
- Negative: any input opens a closed list again, a deletion or a paste too.
- Negative: the text area's listbox is not announced as a combobox's; a screen reader hears the
  option marked through `aria-activedescendant`. The check by hand of the screen readers hears it.
- Follow-ups: completions that the field filters itself, should a project need them.

## Enforcement

`test/text-completions.browser.test.ts` cites this ADR. It checks, in every design and headless,
for the text field and the text area:

- clauses 1 and 2: with `completions` and options, the field shows the list under it once one
  types. Without the attribute, on the focus alone, or once read-only, it shows none;
- clause 3: the first option is marked; the arrows move the mark while the focus stays;
- clause 4: Enter, Tab, and a press take the option marked and fire `completion` with its value.
  The text becomes the value, unless the page cancels the event, and the list closes;
- clause 5: Escape closes the list, and a typed character opens it again. The Escape stays in the
  field;
- clause 6: the roles and the `aria-*` attributes of the input and the list, and the option marked
  in Chromium's accessibility tree.

`test/completions.test.ts` cites it too: when the list shows, the mark, and what closes it.
