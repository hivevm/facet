# CMP-text-completions-and-suggestion: A text field or area offers the page's completions and its suggestion

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/text-element.ts`, `components/shared/completions.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/shared/pickers/option-list/frame.ts`, `components/controls/field-text/`, `components/controls/area-text/`, `designs/*/controls/field-text.*`, `designs/*/controls/area-text.*`, `designs/*/option-list.ts`, `test/text-completions.browser.test.ts`, `test/completions.test.ts`, `test/text-suggestion.browser.test.ts`, the completions and the suggestion of `h5-field-text` and `h5-area-text`

## Context

Brood's chat has a composer: a text area under the conversation that grows with the prompt
(issue #44). It helps in two ways, and a page cannot build either across Facet's shadow root.

- **Completions.** A `/` at the start of the prompt offers the commands that match what follows.
  They stand in a list under the field. The arrows move through the list while the focus stays in
  the text, and Enter or Tab takes the one marked. The list is a listbox, and the text points at
  the option marked with `aria-activedescendant`. The text is in the shadow root, and the options
  are not.
- **A suggestion.** Where the prompt is empty, Claude Code suggests the next one. The composer
  shows it in the empty field, muted, and Tab or the right arrow takes it as the text.

The option field, `h5-field-option`, is a combobox already. Its options come from `<option>`
children, and its list is the option list that each design draws. Its options are its values,
though, and it filters them itself. A completion is no value: what it does to the text is the
page's.

[CMP-read-only-and-hints §7](CMP-read-only-and-hints.md) gives the fields no `placeholder`. A
placeholder is faint, goes as one types, and stands where the label stands. A suggestion is no
placeholder: it is a value offered, with a key that takes it. A reader who sees the native
`placeholder` on the input could take it for a breach of that clause. The input only draws the
offered value with it, and the page does not set it.

This serves G-1 and Q-2: the same properties, events, and keys whichever design is installed. It
serves G-3 and Q-1 too: every action is reachable by the keyboard, with roles after the ARIA
Authoring Practices. The maintainer chose:

- the `<option>` children as the completions;
- an event that the page may cancel;
- Tab as a key that takes a completion or the suggestion, as in Claude Code.

## Decision

We will let `h5-field-text` and `h5-area-text` offer the page's completions in a list and the
page's suggestion in the empty input, each taken by a key.

1. **The options.** With `completions`, the field must read its `<option>` children, also in
   `<optgroup>`, as the option field does. The page sets them as the text changes. The field must
   not filter them. Without `completions`, the field ignores them.
2. **The list.** The list shows under the field once the input has an input, such as a typed
   character, while it has the focus.
   - It needs an option, and an enabled field that is not read-only.
   - Taking the focus alone must not show it. Tab and Enter so keep their meaning for one who only
     passes through.
   - Its look is the design's option list.
3. **The marked option.** When the list shows or its options change, the field marks the first
   option that is not disabled.
   - Arrow down and arrow up move the mark, Page down and Page up by ten, and the focus stays in
     the text.
   - Home, End, and the other keys stay with the text.
   - The option marked is selected for a screen reader. It is no value chosen, so no design must
     draw a check mark on it.
4. **Taken.** Enter or Tab, without a modifier, takes the option marked, and so does a press on
   an option.
   - The field fires `completion`, which bubbles and can be canceled, with the option's value in
     `detail.value`.
   - Unless the page cancels it, the text becomes the value, the caret stands at its end, and the
     field fires `input`.
   - Tab does not move the focus then. Enter neither makes a new line nor sends the form.
   - The list closes until the next input, so that the next Enter is the field's again.
5. **Closed.** Escape closes the list until the next input, and so does leaving the field.
   - That Escape must not reach the page, so a dialog around the field stays open.
   - A closed list leaves Enter and Tab to the field.
6. **ARIA of the completions.**
   - The text field's input is a `combobox` with `aria-autocomplete="list"`. Its `aria-expanded`
     is the list's state, and its `aria-controls` the list.
   - The text area's input stays a `textbox`, as HTML allows a `<textarea>` no other role. It has
     the same `aria-autocomplete` and `aria-controls`.
   - Both point at the option marked by `aria-activedescendant`.
   - The list is a `listbox`, named by the field's label.
7. **The suggestion.** `suggestion`, a property with an attribute of the same name, is a text the
   page offers as the value. It shows while the field is empty, enabled, and not read-only.
8. **The suggestion taken.** Tab or the right arrow, without a modifier, in the empty input takes
   the suggestion as the text.
   - The text then is the suggestion, the caret stands at its end, and the field fires `input`, as
     when one types.
   - Tab does not move the focus then; the next Tab does.
   - Where the list of completions shows as well, Tab takes its option (clause 4), and the right
     arrow the suggestion.
9. **The suggestion dropped.** An input, such as a typed character, drops the suggestion, and so
   does a text the page sets.
   - It must not come back when the field is emptied again.
   - It shows again when the page sets a suggestion anew, even the same text.
10. **The suggestion drawn.** The input draws the suggestion as its native `placeholder`, in the
    design's color of the supporting text.
    - The field counts as filled while the suggestion shows, so a label stands above it, not on
      it.
    - Without a design, the color is that of the browser's placeholder.
11. **The suggestion read.** The suggestion describes the input, after its other descriptions, as
    the message `suggestion` gives it: "Suggestion: <text>. Tab takes it."

**Out of scope:**
- completions that the field filters itself;
- a completion that inserts its value at the caret;
- several values;
- a suggestion that completes a text already typed;
- a suggestion on other fields.

In a text from right to left, the left arrow ends the line; it takes no suggestion.

## Latitude

- The wording of the message `suggestion` is the language's, by `defineMessages`. It needs no ADR.

## Alternatives considered

- **A property `completions` with an array of options.** A second way of giving options, beside
  the `<option>` children of the select and the option field.
- **The event only, the page always sets the text.** Every page would write the same line.
- **The value inserted at the caret.** Facet would decide what the word before the caret is.
- **The options read without the attribute.** The text field's input would be a combobox whenever
  options happen to be there, and change its role as the page adds them.
- **`h5-field-option` with `free` for the text field.** Its options are values and it filters
  them; it has no text area.
- **A `placeholder` of the page for the suggestion.** It is no value one can take, and
  [CMP-read-only-and-hints §7](CMP-read-only-and-hints.md) keeps it out for good reasons.
- **The suggestion in a layer over the input.** It would have to follow the padding, the scroll,
  and the wrap of each design's input. The native placeholder follows them already.
- **Only the right arrow takes the suggestion.** Tab keeps its meaning then, but Claude Code and
  the issue take it with Tab. The second Tab still leaves the field, so the keyboard is not
  trapped.
- **The suggestion back whenever the field is empty.** One who typed and deleted has chosen
  otherwise. The page offers it again by setting it anew.

## Sources / Prior art

- Issue #44, and Brood's composer.
- [ARIA Authoring Practices, combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).
- [WAI-ARIA 1.2, `textbox`](https://www.w3.org/TR/wai-aria-1.2/#textbox), which supports
  `aria-activedescendant` and `aria-autocomplete`.
- [ARIA in HTML, `textarea`](https://www.w3.org/TR/html-aria/#el-textarea), which takes no role.
- [WAI-ARIA 1.2, `aria-describedby`](https://www.w3.org/TR/wai-aria-1.2/#aria-describedby).
- HTML, the placeholder attribute:
  <https://html.spec.whatwg.org/multipage/input.html#the-placeholder-attribute>.
- [WCAG 2.2, 2.1.2 No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap)
  and [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).
- [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md): the option field and its option list.

## Consequences

- Positive: Brood's composer takes `h5-area-text` with its commands and its suggestion, in the
  design's look, the same in every design.
- Negative:
  - Tab and Enter take an option while the list shows. Escape first, then Tab or Enter, gives the
    field's own meaning.
  - Any input opens a closed list again, a deletion or a paste too.
  - The text area's listbox is not announced as a combobox's. A screen reader hears the option
    marked through `aria-activedescendant`. The check by hand of the screen readers hears it.
  - A screen reader may read the placeholder besides the description. The check by hand of the
    screen readers hears it.
  - In an empty field with a suggestion, the first Tab stays in the field and sets the text. One
    who only passes through clears it again, or leaves by the second Tab.
- Follow-ups:
  - completions that the field filters itself, should a project need them;
  - a suggestion that completes a typed text, should a project need it.

## Enforcement

`test/text-completions.browser.test.ts` checks the completions in every design and headless, for
the text field and the text area:

- "with completions, the field shows its options in a list under it once one types …" checks
  clauses 1 to 3. The list shows once one types. It shows none without the attribute, on the
  focus alone, or once read-only. The first option is marked, without a check mark;
- "the arrows move the mark with the focus in the text; Enter, Tab and a press take …" checks
  clauses 3 to 5. Escape closes the list and stays in the field, and a typed character opens it
  again;
- "a canceled completion leaves the text as it was; a closed list leaves Enter to the field"
  checks clauses 4 and 5;
- "the text field is a combobox, the text area a textbox …" checks clause 6 in Chromium's
  accessibility tree;
- "Enter that takes a completion does not send the form …" checks clauses 4 and 5 in every
  engine.

`test/completions.test.ts` checks `CompletionsBehavior`: when the list shows, the mark, and what
closes it (clauses 2 to 5).

`test/forced-colors.browser.test.ts`, "in forced colors, the option marked in a list of
completions is ringed …", checks clause 3: the mark is no value chosen.

`test/text-suggestion.browser.test.ts` checks the suggestion in every design and headless, for
the text field and the text area:

- "an empty field shows its suggestion in the color of its supporting text …" checks clauses 7
  and 10. Its label stands above it. A disabled or read-only field shows none;
- "Tab and the right arrow take the suggestion and fire input …" checks clause 8: the focus
  stays, and the next Tab moves it on;
- "a typed character drops the suggestion …" checks clause 9. It does not come back when the
  field is emptied. Setting it anew shows it again;
- "the input is described by the suggestion after its supporting text, in Chromium" checks
  clause 11.
