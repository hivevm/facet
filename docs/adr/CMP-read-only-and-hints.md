# CMP-read-only-and-hints: Fields take readonly, a pattern, and the input hints, but no placeholder

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/field-element.ts`, `components/shared/messages.ts`, `components/values/field-*/`, `components/values/area-text/`, the specifications and descriptions of the fields

## Context

A page that replaced a native `<input>` with a field lost attributes that forms rely on
(issue #22): `readonly` for a value that is shown and sent but not changed, `pattern` for a format
the browser checks, and the hints `spellcheck`, `autocapitalize`, `autocomplete`, and `inputmode`.
`disabled` is no substitute for `readonly`: it dims the field and takes it out of the tab order
and out of the form. A field in a form must behave as a native control (G-2), stay reachable by
the keyboard (G-3), and meet WCAG 2.2 AA in every design (Q-1).

## Decision

We will give the fields that type text the native `readonly`, the text field `pattern`, and every
typed field the input hints, each with the meaning of the native attribute, and no `placeholder`.

1. **Read-only.** The property `readOnly`, attribute `readonly`, is on the fields that type text:
   text, number, date, date range, time, and color field, and the text area. As with a native
   read-only input:
   - the value is shown, can be selected and copied, and is sent with the form;
   - it is not changed, and it is not checked, so neither `required` nor another problem keeps
     the form from being sent;
   - the field stays in the tab order, and its input is read-only for screen readers;
   - it has no clear button and no picker; the keys that change the value or open the picker do
     nothing.
2. **In the behavior.** `readOnly` is part of the state of `CheckedBehavior`
   (`components/shared/field.ts`), as `disabled` is. A field that is locked, disabled or
   read-only, takes no input, offers nothing to clear, opens no picker, and shows no problem. The
   date range field does the same in its own behavior.
3. **Not everywhere.** The option field, the select, and the file field have no `readonly`, as
   their native counterparts have none. A page shows such a value as text.
4. **A look of its own.** Each design shows a read-only field distinct from `disabled`: the text
   keeps its color, the frame has no container, and its line is the subtle one (Material
   `outline-variant`, Compact `outline`, Carbon `border-subtle`, as Carbon's own read-only state).
   The focus stays visible.
5. **Pattern.** The text field takes `pattern`, with the meaning of the native attribute.
   - The whole value matches the regular expression, read with the flag `v`. An empty value is not
     checked, and a pattern that is no valid expression is none.
   - A value that does not match is the problem `pattern`, with the message "Match the requested
     format", followed by the `title` of the field, which explains the format, as browsers do with
     a native input. Other languages give the text with `defineMessages`.
   - The text area has no `pattern`, as a native `<textarea>`.
6. **Input hints are attributes.** `spellcheck`, `autocapitalize`, `autocomplete`, and
   `inputmode` on the element reach the input of every typed field and of the text area, and
   change it when they change. They are not properties of their own: `spellcheck`,
   `autocapitalize`, and `inputMode` are properties of every element already, which write these
   attributes, so a script may use them as well. Where a field sets a hint itself, such as the
   `inputmode` of the number field or `autocomplete="off"` of the fields with a picker, the
   attribute of the element replaces it.
7. **No placeholder.** The fields take no `placeholder`. An example belongs in the supporting
   text; date and time fields show their format themselves.
8. **Documented.** The documentation of each field lists the attributes it takes. The
   specifications of the fields name `readOnly`, and that of the text field `pattern`, in their
   state.

**Out of scope:** the parts and the behavior every field shares, which
[CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) decides; the name and description from
the page, which [ACC-names-from-page](ACC-names-from-page.md) decides.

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

## Consequences

- Positive: a page can replace a native input with a field without losing `readonly`, `pattern`,
  or the hints (G-2); a read-only value stays reachable and readable (G-3, Q-1).
- Negative / trade-offs: option field, select, and file field still have no read-only form; a page
  shows their value as text.
- Follow-ups: none.

## Enforcement

`test/forms.browser.test.ts`, in Chromium, Firefox, and WebKit: the test that a read-only field is
focusable, read-only in the accessibility tree (Chromium), sent, and valid also when required and
empty, and has no buttons, in every design; the test that a value that does not match `pattern`
keeps the form from being sent, the field says why, and the input hints reach the input. The
behavior tests verify read-only and `pattern`: `test/field-text.test.ts`,
`test/field-number.test.ts`, `test/field-date.test.ts`, `test/field-date-range.test.ts`.

**Not mechanically decidable:** that each design's read-only look differs from `disabled` in the
way clause 4 names; the review compares them in the catalog.
