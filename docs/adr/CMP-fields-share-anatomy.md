# CMP-fields-share-anatomy: The fields share one behavior, one binding per group, and one anatomy

- **Status:** 🟢 accepted
- **Date:** 2026-12-26
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/values/field-*/`, `components/values/area-text/`, `components/values/area-file/`, `components/shared/field.ts`, `components/shared/text.ts`, `components/shared/picker.ts`, `components/shared/file.ts`, `components/shared/control-element.ts`, `components/shared/field-element.ts`, `components/shared/text-element.ts`, `components/shared/date-time-element.ts`, `components/shared/options-field-element.ts`, `components/shared/field-parts.ts`, `components/shared/<design>/field.ts`, `components/shared/<design>/picker-field.ts`, a new field

## Context

Text field, text area, number field, date field, date range field, time field, color field,
option field, select, and file field are all the same thing: an input for one or more values,
often with a picker that opens beside it. Their looks were shared early
(`shared/<design>/field.ts`, `picker-field.ts`). Their behaviors were not: the state, typing,
completing, resetting, and when an error is shown were written up to five times, and where they
differed there was mostly no reason for it. Their markup was written once per field too, and
where it was written twice it differed: `aria-required` in some fields only, `autocomplete="off"`
in some, a color field that rebuilt the opening and closing of a picker. Beside the input, each
field had what it happened to need: an optional icon, an icon or button of the application, a
button that clears, the button of a picker placed in three ways, or nothing.

A field in a form must behave as a native control (G-2), its keys and ARIA must follow the
Authoring Practices (G-3), and it must be the same in every design (Q-2).

## Decision

We will build every field on one field behavior and, within each group of fields, one binding
that writes the markup once, with the same parts beside the input in every field.

1. **Separate tags on one base.** Every field keeps its own tag; there is no single
   `<h5-field type="…">`.
2. **One field behavior.** `CheckedBehavior` in `components/shared/field.ts` holds the checks of
   every field and when a problem is shown. `FieldBehavior` builds on it for every field whose
   value is typed as text; `FileBehavior` builds on it for the file field and the file area.
   - `FieldBehavior` holds `value`, `text` (what is in the input), `required`, `disabled`,
     `touched`, `customError`, and `error`. It provides `input(text)`, which reports `input` when
     the value changes; `commit()`, when the field is left, which writes the text anew, reports
     `change`, and sets `touched`; `reset(value)`; and `problem`.
   - The order of the checks is the same in every field: own error, format, required, then the
     checks of the type.
   - An error is shown once the field was left; an own error at once.
   - Select, option field, date range field, and checkbox area keep behaviors of their own, as
     they have values of their own.
3. **Types.** What differs between the fields on `FieldBehavior` is their type, without Lit and
   without the DOM: it reads a text as a value (`parse`), writes a value as text (`format`),
   checks a value (`check`, for example limits, step, or length), and gives an example of the
   format for the message (`hint`). The types are text, number, date, time, and color. A type
   knows nothing of pickers. `shared/text.ts` is the type text, with `maxlength`; `step` belongs
   to the number field.
4. **One field binding.** `TypedFieldElement` in `components/shared/field-element.ts`, on
   `FieldElement` ([CMP-component-categories §2](CMP-component-categories.md)), does what every
   field on `FieldBehavior` does in its binding: `value`, the exchange with the behavior, form
   value and validity, reset, completing with Enter, label, and supporting text.
   - `PickerFieldElement` adds opening and closing a picker, and completing when the focus leaves
     the field.
   - What is left to the type stays beside it: `TextElement` in `shared/text-element.ts` holds
     `maxlength` and its counter; `DateTimeElement` in `shared/date-time-element.ts` holds `min`,
     `max`, `locale`, and the hint of the format.
   - `FieldElement` stays the base of the fields not on `FieldBehavior`: select, option field,
     date range field, file field, file area, checkbox area. It gives every field its supporting
     text (`supportText`).
5. **A field is base, type, and picker.** Each tag is small:

   | Tag | Type | Picker | Value |
   |---|---|---|---|
   | `h5-field-text` | text | – | `value` |
   | `h5-area-text` | text, several lines | – | `value` |
   | `h5-field-number` | number | – | `value`, `1234.5` |
   | `h5-field-date` | date | calendar | `value`, `2025-05-14` |
   | `h5-field-date-range` | date, twice | calendar with a range | `start`, `end` |
   | `h5-field-time` | time | time picker | `value`, `14:30` |
   | `h5-field-color` | color | color picker | `value`, `#rrggbb` |
   | `h5-field-option` | text | option list | `value`, `values` |
   | `h5-select` | text, not typed | option list | `value`, `values` |
   | `h5-field-file` | a file, not typed | the choice of files of the system | one file |

   The option field is a text field with an option list. The pickers are parts of the fields, as
   [ARCH-views-render-into-host](ARCH-views-render-into-host.md) decides.
6. **Own values and ARIA.** Select, date range field, and file field use the base and the
   pickers, but keep the values and the ARIA that fit them: in the select nothing is typed; the
   date range field has two inputs, each with its own label; the file field has no input to type
   in.
7. **The field opens, the picker chooses.** The field decides where its picker appears: in a
   popover beside it, or in narrow windows in a modal dialog (`modalBelow` in the specification).
   What is chosen, and whether it needs to be confirmed, is up to the picker.
8. **Alike in every field.**
   - A text that is not a value empties the value. The field shows the error of the format.
   - A reset of the form returns to the attribute `value`, as a native `<input>` does.
   - Every field has `required`, and a text of spaces only counts as empty.
   - Completing writes the text anew as the type writes it, `format(parse(text))`: number, date,
     and time in the format of the locale, color as the hex value in small letters, text not at
     all. A text field keeps spaces at the start and the end, as a native `<input>`; whether they
     count is up to the application.
   - Enter sends the form after the update, in every field.
   - The color field is a field like the others, a `FieldElement` with `label`, `supporting`,
     `error`, and `required`. It may be empty, no color; without the attribute `value` it is
     empty, not `#000000`. Its picker opens at black while there is no color. Escape in it closes
     no dialog around it.
9. **Three groups.** Within a group, the binding writes the markup once; a field gives only what
   is its own.

   | Group | Fields | Shared | Own |
   |---|---|---|---|
   | **A: one input** | text field, number field; date, time, and color field | `TypedFieldElement.render()`: frame, input, label, supporting text | attributes of the input, what is before and after it, keyboard |
   | **B: one input with a picker** | date field, time field, color field | `PickerFieldElement`: the button that opens and the popup; `PickerBehavior`: opening, closing, choosing | the content of the button, the picker; date and time: limits and locale (`DateTimeElement`, `DateTimeBehavior`) |
   | **C: a choice of options** | select, option field | `OptionsFieldElement`: `value`, `values`, `multiple`, the options, form, reset, and the menu with the option list | select: no input; option field: filter, `free`, chips |

   The text area, the date range field, and the file field stay on their own: a `<textarea>`, two
   inputs, no input to type in. The text area keeps the frame of the text field in its look.
10. **Group A, one input.** `TypedFieldElement.render()` writes `<div part="field">`, the input,
    the label, and what is below. A field gives:
    - `inputAttributes()`: `role`, `inputmode`, `autocomplete`, `spellcheck`, `autocapitalize`,
      `placeholder`, `maxlength`, `aria-value*`, `aria-describedby`. Lit binds no spread of
      attributes, so these are named one by one; one not given is not set.
    - `beforeInput()` and `afterInput()`: what stands before and after the input in the field,
      such as the affixes of the text field or the button of a picker.
    - `below()`: supporting text and error, in the text field also its counter; `popup()`: what
      opens beside the field.
    - `onKey()`: Enter completes and sends the form; a field adds its keys.

    An input without a picker completes when it is left (`blur`). One with a picker completes on
    `change` and when the focus leaves the whole field, not when it moves into the picker. Every
    field sets `required` on the input and no `aria-required` beside it, since the native
    attribute is announced, and `aria-invalid` and `aria-describedby="support"`.
11. **Group B, one input with a picker.**
    - `PickerBehavior` in `components/shared/picker.ts` has `open`, `close`, `toggle`, `reset`,
      and `confirmChoice()`: a value of the picker, completed, and the picker closes.
      `DateTimeBehavior` adds `min`, `max`, the hint of the format, and the checks of the limits.
      The color field builds on `PickerBehavior`, date and time field on `DateTimeBehavior`. There
      is no hook `opening()`. The actions of the specifications stay: `pick` of the date field,
      `confirm` of the time and the color field.
    - `PickerFieldElement` writes the button after the input, whose content `trigger()` gives (an
      icon, or the swatch of the color), and the popup, `popup()`, with `id="popup"` for
      `aria-controls`.
    - In every picker field, ArrowDown opens and Escape closes. After Escape in the picker the
      focus goes back to the button; after Escape in the input it stays there.
    - `DateTimeElement` keeps `min`, `max`, `locale`, and the hint of the format, and has no kind
      `listbox`.
12. **Group C, a choice of options.** `OptionsFieldElement` in
    `components/shared/options-field-element.ts` has `variant`, `value`, `values`, and `multiple`,
    reads the options from `<option>` and `<optgroup>`, gives form value and validity, resets to
    the initial values, and opens the menu with the option list. The behaviors of select and
    option field stay on `ListBehavior`; the element names what it needs of them in an interface.
    Select and option field write their field themselves: the select has a `<div role="combobox">`
    instead of an input, the option field its chips.
13. **Parts beside the input.** Every field has the same parts beside its input, written by
    `components/shared/field-parts.ts`:
    - before it, an optional icon, `<svg slot="leading-icon">`, in every field;
    - after it, none, one, or two buttons, in this order:
      - **clear** (`part="clear"`) empties the value. It appears when the field has a value and is
        not `required`. A press does not take the focus from the input. Its icon comes from the
        design (`clearIcon`), its name is the text `clear`.
      - **picker** (`part="button"`) opens the picker of the field. The option field shows it
        without a focus of its own.
14. **Clearing.** `canClear` and `clear()` in `FieldBehavior` serve every field typed as text.
    The option field has `empty()`: no text and no value, reported as a choice with `input` and
    `change`. The date range field empties both inputs.
15. **No action inside.** The text field has no attribute `clearable` and no slot
    `trailing-icon`. An action of the application belongs beside the field, not in it.
16. **Look.** `sideStyles`, `compactSideStyles`, and `carbonSideStyles` in
    `components/shared/<design>/field.ts` are the same for every field. The field is a row: icon,
    input, buttons.
    - `--leading` and `--end` are the room before and after the input, which the label keeps to;
      `--buttons` on the field tells the label how many buttons to leave room for.
    - With `multiple`, the option field places icon and buttons in the middle of its growing
      field.
    - Every field specification has `icon`, `iconTarget`, and `iconGap`, and the color `icon`.
    - The picker styles (`picker-field.ts`) keep only the anchor of the picker and the hint of the
      format.
17. **The file field.** The fields have an eighth member, the file field, `<h5-field-file>`: one
    file, shown as a chip in the place of the input.
    - The button after it opens the choice of files of the system; the clear button removes the
      file. It is a field like the others: label, variants, supporting text, and the same parts
      beside the value. After clearing, the focus goes to its button.
    - For several files and a large area to drop them onto, there is the file area. A file field
      with `multiple` takes one file only.
    - Choosing, checking, and removing files is `FileBehavior` in `components/shared/file.ts`,
      which file field and file area share. The file field has no typed text, so it builds on
      `FieldElement` and writes its field itself, with the parts of `field-parts.ts`.
18. **The areas.** Of the areas, only the text area has the clear button, beside its first line:
    it holds one value like a field. The chip area, an option field with several values, has
    none; every chip removes its own value. Nor have the file area, the checkbox area, and the
    radio area.

**Out of scope:** the pickers themselves, their keys, ARIA, and where they render, which
[ARCH-views-render-into-host](ARCH-views-render-into-host.md) decides; `readonly`, `pattern`, and
the input hints, which [CMP-read-only-and-hints](CMP-read-only-and-hints.md) decides; the names of
the tags, which [CMP-field-and-area-names](CMP-field-and-area-names.md) decides.

## Latitude

None.

## Alternatives considered

- **One element for all, `<h5-field type="…">`** — as the native `<input type>`. Rejected:
  - the types have different values: one string, a start and an end, a list with `multiple`, a
    file;
  - most properties would apply to some types only, which TypeScript and the props of frameworks
    could no longer check;
  - each type needs its own ARIA pattern: text box, combobox with listbox, select-only combobox,
    dialog, two inputs, a button with a file;
  - every application would load every picker;
  - the native `<input type>` shows the cost: `file`, `color`, and `range` share attributes and
    events with text in name only.
- **Each field with its own behavior and markup** — the state before. The same rules were written
  up to five times and differed without reason: the color field kept its last valid color, so a
  form could send a color the field did not show; text field and text area returned to empty on a
  reset, a fault; only some fields set `aria-required` or `autocomplete="off"`.
- **The kind `listbox` of a time list in `DateTimeElement`, and a hook `opening()`** — left from
  the time list and the pickers before they were parts of the fields; both were empty.
- **The attribute `clearable` and the slot `trailing-icon` of the text field** — the clear button
  of one field only, and an action of the application inside the field. Every field now clears the
  same way, and an action stands beside the field.
- **The file field for several files** — the file field took several files and a drop area. That
  component is now the file area; the file field takes one file, like the other fields one value.

## Sources / Prior art

- The native `<input>` and `<textarea>` of HTML: reset to the attribute `value`, `required`,
  completing on `change`.
- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/): combobox, listbox,
  dialog.
- The text fields of Material 3, with leading icon and trailing icon, and the text input of
  Carbon.

## Consequences

- Positive:
  - A field of group A or B is its properties, its attributes of the input, and its keys; markup,
    ARIA, and completing are in one place (Q-2).
  - A field without `required` and with a value can always be emptied with one press, also a date,
    a time, a color, or a number.
  - The looks did not change with the groups; the parts and classes stayed. The color field shows
    its swatch in a button like that of the other pickers, with a state layer in Material.
  - The behavior tests stay per field; those of the color field test the shared `PickerBehavior`
    as well.
- Negative / trade-offs:
  - Breaking for the text field: `clearable` and `slot="trailing-icon"` have no effect. The popup
    of the color field has the id `popup` instead of `panel`.
  - Breaking for a file field with `multiple`: it gets one file only.
- Follow-ups:
  - whether projects can add their own types (amount, IBAN, duration), and whether the types
    become entry points of the package;
  - a facade `<h5-field type>` for the types with one string value, on the same parts;
  - `<option>` children giving suggestions to other fields, a number field for example, since
    the base knows a picker in general;
  - select, option field, date range field, and checkbox area on `CheckedBehavior`;
  - how the option list relates to the list of the views: both are listboxes, the list always
    visible with the focus, the option list opening and following the input;
  - whether the text area belongs to the field base at all: it has no picker and grows with its
    text.

## Enforcement

The behavior tests of the fields verify the shared rules: in `test/field-text.test.ts` the test
that a reset returns to the given value; in `test/field-color.test.ts` the tests that the field is
empty at first and that a text that is not a color empties the value; in
`test/field-number.test.ts`, `test/field-option.test.ts`, and `test/field-date-range.test.ts` the
tests of the clear button; in `test/field-file.test.ts` the test that a file field never takes
several files. `test/forms.browser.test.ts` verifies the fields in a form in Chromium, Firefox,
and WebKit.

**Not mechanically decidable:** that a group writes its markup once and a field adds only what is
its own; the review reads each new field against its group.
