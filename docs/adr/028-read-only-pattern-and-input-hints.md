# ADR 028: Read-only, a pattern and the input hints
Status: accepted (2026-12-28)

A page that replaced a native `<input>` with a field lost attributes that forms rely on (issue #22): `readonly` for a value that is shown and sent
but not changed, `pattern` for a format the browser checks, and the hints `spellcheck`, `autocapitalize`, `autocomplete` and `inputmode`.
`disabled` is no substitute for `readonly`: it dims the field, takes it out of the tab order and out of the form.

## Decisions
- **`readOnly` (attribute `readonly`)** on the fields that type text: text, number, date, date range, time and color field, and the text area.
  As with a native readonly input, the value is shown, can be selected and copied, and is sent with the form; it is not changed, and it is not
  checked, so neither `required` nor another problem keeps the form from being sent. The field stays in the tab order, and its input is read-only for
  screen readers. It has no clear button and no picker; the keys that change the value or open the picker do nothing.
- **In the behavior.** `readOnly` is part of the state of `CheckedBehavior` (`components/shared/field.ts`), as `disabled`: a field that is `locked`, disabled or
  read-only, takes no input, offers nothing to clear, opens no picker and shows no problem. The date range field has the same in its own behavior.
- **Not on option field, select and file field**, as their native counterparts have no `readonly`. A page shows such a value as text.
- **A look of its own in each design**, distinct from `disabled`: the text keeps its color, the frame has no container, and its line is the subtle one
  (Material `outline-variant`, Compact `outline`, Carbon `border-subtle`, as Carbon's own read-only state). The focus stays visible.
- **`pattern`** on the text field, with the meaning of the native attribute: the whole value matches the regular expression, read with the flag `v`;
  an empty value is not checked, and a pattern that is no valid expression is none. A value that does not match is the problem `pattern`, with the
  message "Match the requested format", followed by the `title` of the field, which explains the format, as browsers do with a native input. Other
  languages give the text with `defineMessages`. The text area has no `pattern`, as a native `<textarea>`.
- **Input hints are attributes.** `spellcheck`, `autocapitalize`, `autocomplete` and `inputmode` on the element reach the input of every typed field and
  of the text area, and change it when they change. They are not properties: `spellcheck`, `autocapitalize` and `inputMode` are properties of every element
  already, which write these attributes, so a script may use them as well. Where a field sets a hint itself, such as the `inputmode` of the number
  field or `autocomplete="off"` of the fields with a picker, the attribute of the element replaces it.
- **No `placeholder`.** It disappears as soon as something is typed, is often too faint to read, and in Material it would sit where the label is.
  An example belongs in the supporting text; date and time fields show their format themselves.

## Tests
Behavior tests: read-only text, number, date and date range field, and `pattern`. In Chromium, Firefox and WebKit (`test/forms.browser.test.ts`): in every design, a
read-only field is focusable, read-only in the accessibility tree (Chromium), sent and valid, also when required and empty, and has no buttons; a value that does
not match `pattern` keeps the form from being sent, and the field shows why; the input hints reach the input.

## Consequences
- The documentation of each field lists the attributes it takes.
- The specifications of the fields name `readOnly`, and the text field `pattern`, in their state.
