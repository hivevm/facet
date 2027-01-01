# CMP-read-only-and-hints: Fields take readonly, a pattern, and the input hints, but no placeholder

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/controls/field-*/`, `components/controls/area-text/`, `designs/<design>/field.ts`, the specifications and descriptions of the fields

## Context

A page that replaces a native `<input>` with a field must not lose the attributes that forms
rely on (issue #22):

- `readonly`, for a value that is shown and sent but not changed;
- `pattern`, for a format the browser checks;
- the hints `spellcheck`, `autocapitalize`, `autocomplete`, and `inputmode`.

`disabled` is no substitute for `readonly`. It dims the field and takes it out of the tab order
and out of the form. A field in a form must behave as a native control (G-2), stay reachable by
the keyboard (G-3), and meet WCAG 2.2 AA in every design (Q-1).

## Decision

We will give the fields that type text the native `readonly`, the text field `pattern`, and every
typed field the input hints, each with the meaning of the native attribute, and no `placeholder`.

1. **Read-only.** The fields that type text must take the property `readOnly`, attribute
   `readonly`: text, number, date, date range, time, and color field, and the text area. As with
   a native read-only input:
   - the field shows the value, which can be selected and copied, and sends it with the form;
   - the value is not changed and not checked, so neither `required` nor another problem keeps
     the form from being sent;
   - the field stays in the tab order, and its input is read-only for screen readers;
   - it has no clear button and no picker; the keys that change the value or open the picker do
     nothing.
2. **In the behavior.** `readOnly` is part of the state of `CheckedBehavior` in
   `components/shared/field.ts`, as `disabled` is. A locked field, disabled or read-only:
   - takes no input;
   - offers nothing to clear;
   - opens no picker;
   - shows no problem.

   The date range field does the same in its own behavior.
3. **Not everywhere.** The option field, the select, and the file field must have no `readonly`,
   as their native counterparts have none. A page shows such a value as text.
4. **A look of its own.** Each design must show a read-only field distinct from `disabled`:
   - the text keeps its color;
   - the frame has no container;
   - its line is the subtle one: Material `outline-variant`, Compact `outline`, Carbon
     `border-subtle`, as Carbon's own read-only state.

   The focus stays visible.
5. **Pattern.** The text field takes `pattern`, with the meaning of the native attribute.
   - The whole value must match the regular expression, read with the flag `v`. An empty value is
     not checked, and a pattern that is no valid expression counts as none.
   - A value that does not match is the problem `pattern`, with the message "Match the requested
     format". The `title` of the field follows it and explains the format, as browsers do with a
     native input. Other languages give the text with `defineMessages`.
   - The text area has no `pattern`, as a native `<textarea>` has none.
6. **Input hints are attributes.** `spellcheck`, `autocapitalize`, `autocomplete`, and
   `inputmode` on the element must reach the input of every typed field and of the text area. They
   change it when they change.
   - They are not properties of their own. `spellcheck`, `autocapitalize`, and `inputMode` are
     properties of every element already, which write these attributes, so a script may use them
     as well.
   - Where a field sets a hint itself, the attribute of the element replaces it. Examples are the
     `inputmode` of the number field and `autocomplete="off"` of the fields with a picker.
7. **No placeholder.** The fields must take no `placeholder`. An example belongs in the supporting
   text. Date and time fields show their format themselves.
8. **Documented.** The documentation of each field must list the attributes it takes. The
   specifications of the fields name `readOnly` in their state, and that of the text field
   `pattern`.

**Out of scope:**
- the parts and the behavior every field shares, which
  [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) decides;
- the name and description from the page, which
  [ACC-names-from-page](ACC-names-from-page.md) decides;
- a suggestion the page offers in an empty text field or area, which
  [CMP-text-completions-and-suggestion](CMP-text-completions-and-suggestion.md) decides.

## Latitude

None.

## Alternatives considered

- **`disabled` for a value that is only shown** — what a page had to use. It dims the field and
  takes it out of the tab order and out of the form.
- **`readonly` on option field, select, and file field too** — their native counterparts have
  none, and a page shows such a value as text.
- **The input hints as properties of the fields** — `spellcheck`, `autocapitalize`, and
  `inputMode` are properties of every element already, which write the attributes.
- **A `placeholder`** — it disappears as soon as something is typed, is often too faint to read,
  and in Material it would sit where the label is.

## Sources / Prior art

- HTML, the attributes `readonly` and `pattern`:
  [`readonly`](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute),
  [`pattern`](https://html.spec.whatwg.org/multipage/input.html#the-pattern-attribute).
- [Carbon, read-only states](https://carbondesignsystem.com/patterns/read-only-states-pattern/).
- Issue #22.

## Consequences

- Positive: a page can replace a native input with a field without losing `readonly`, `pattern`,
  or the hints (G-2). A read-only value stays reachable and readable (G-3, Q-1).
- Negative / trade-offs: option field, select, and file field have no read-only form. A page
  shows their value as text.
- Follow-ups: none.

## Enforcement

`test/forms.browser.test.ts` runs in Chromium, Firefox, and WebKit:

- "read-only: focusable, read-only for screen readers, sent, and not checked …" checks clauses 1
  and 2 in every design. The field is focusable and read-only in Chromium's accessibility tree.
  It is sent, valid also when required and empty, and without buttons;
- "pattern: a value that does not match keeps the form from being sent …" checks clauses 5 and
  6. The form is not sent, and the field says why. The input hints reach the input.

The behavior tests check clauses 2 and 5:

- `test/field-text.test.ts`, "read-only: no typing, no clearing, no problem shown …" and
  "pattern: the whole text matches, as the native attribute …";
- `test/field-number.test.ts`, "a read-only field keeps its number …";
- `test/field-date.test.ts`, "read-only: the calendar does not open …";
- `test/field-date-range.test.ts`, "read-only: keeps both dates …".

**Not mechanically decidable:** that each design's read-only look differs from `disabled` in the
way clause 4 names. The review must compare them in the catalog.
