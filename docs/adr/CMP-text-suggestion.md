# CMP-text-suggestion: An empty text field or area shows a suggested text that Tab takes

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/text-element.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/values/field-text/`, `components/values/area-text/`, `designs/*/values/field-text.*`, `designs/*/values/area-text.*`, `test/text-suggestion.browser.test.ts`, the suggestion of `h5-field-text` and `h5-area-text`

## Context

Brood's chat has a composer: a text area under the conversation that grows with the prompt
(issue #44). Where the prompt is empty, Claude Code suggests the next one. The composer shows it in
the empty field, muted, and Tab or the right arrow takes it as the text. `h5-area-text` grows
already, but it has no such suggestion, so the composer stays Brood's own.

[CMP-read-only-and-hints §7](CMP-read-only-and-hints.md) gives the fields no `placeholder`. A
placeholder is faint, goes as one types, and stands where the label stands. A suggestion is not a
placeholder. It is a value offered, with a key that takes it, and it goes as soon as one types.
A reader who sees the native `placeholder` on the input could take this for a breach of that
clause. Here it only draws the offered value. The page does not set it.

This serves G-1 and Q-2: the same properties, events, and keys whichever design is installed. It
serves G-3 and Q-1 too: every action is reachable by the keyboard. The maintainer chose that Tab
takes the suggestion, as in Claude Code.

## Decision

We will add a property `suggestion` to `h5-field-text` and `h5-area-text`. The field shows it in
its empty input, muted, Tab or the right arrow takes it as the text, and typing drops it.

1. **The property.** `suggestion`, an attribute of the same name, is a text the page offers as the
   value. It shows while the field is empty, enabled, and not read-only.
2. **Taken.** Tab or the right arrow, without a modifier, in the empty input takes the suggestion
   as the text. The text then is the suggestion, the caret stands at its end, and the field fires
   `input`, as when one types. Tab does not move the focus then; the next Tab does. Where a list
   of completions shows as well, Tab takes its option
   ([CMP-text-completions](CMP-text-completions.md)), and the right arrow the suggestion.
3. **Dropped.** An input, such as a typed character, drops the suggestion, and so does a text the
   page sets. It does
   not come back when the field is emptied again. It shows again when the page sets a suggestion
   anew, even the same text.
4. **Drawn.** The input draws the suggestion as its native `placeholder`, in the design's color of
   the supporting text. The field counts as filled while it shows, so a label stands above it, not
   on it. Without a design, the color is that of the browser's placeholder.
5. **Read.** The input is described by the suggestion, after its other descriptions, as the
   message `suggestion` gives it: "Suggestion: <text>. Tab takes it."

**Out of scope:** a suggestion that completes a text already typed; a suggestion on other fields.
In a text from right to left, the left arrow ends the line; it takes no suggestion.

## Latitude

The wording of the message is the language's, by `defineMessages`.

## Alternatives considered

- **A `placeholder` of the page.** It is no value one can take, and
  [CMP-read-only-and-hints §7](CMP-read-only-and-hints.md) keeps it out for good reasons.
- **The suggestion in a layer over the input.** It would have to follow the padding, the scroll,
  and the wrap of each design's input. The native placeholder follows them already.
- **Only the right arrow takes it.** Tab keeps its meaning then, but Claude Code and the issue
  take it with Tab; the second Tab still leaves the field, so the keyboard is not trapped.
- **The suggestion back whenever the field is empty.** One who typed and deleted has chosen
  otherwise; the page offers it again by setting it anew.

## Sources / Prior art

- Issue #44, and Brood's composer.
- [WAI-ARIA 1.2, `aria-describedby`](https://www.w3.org/TR/wai-aria-1.2/#aria-describedby), and
  [HTML, the placeholder attribute](https://html.spec.whatwg.org/multipage/input.html#the-placeholder-attribute).
- [WCAG 2.2, 2.1.2 No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap)
  and [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).

## Consequences

- Positive: Brood's composer takes `h5-area-text` with its suggestion, the same in every design.
- Negative: a screen reader may read the placeholder besides the description. The check by hand
  of the screen readers hears it.
- Negative: in an empty field with a suggestion, the first Tab stays in the field and sets the
  text. One who only passes through clears it again, or leaves by the second Tab.
- Follow-ups: a suggestion that completes a typed text, should a project need it.

## Enforcement

`test/text-suggestion.browser.test.ts` cites this ADR. It checks, in every design and headless,
for the text field and the text area:

- clauses 1 and 4: the empty field shows the suggestion in the color of its supporting text. Its
  label stands above it, and a disabled or read-only field shows none;
- clause 2: Tab and the right arrow take it and fire `input`; the focus stays, and the next Tab
  moves it on;
- clause 3: a typed character drops it, and it does not come back when the field is emptied;
  setting it anew shows it again;
- clause 5: the description of the input in Chromium's accessibility tree holds the message.
