# ADR 011: Fields and pickers
Status: accepted (2026-12-26). The part "Pickers", the pickers as components of their own, is replaced by [ADR 012](012-internal-pickers.md).

Text field, text area, number field, date field, date range field, time field, color field, combobox, select and file field are all the same thing:
an input for one or more values, often with a picker that opens beside it. Their looks are shared already (`shared/<design>/field.ts`,
`picker-field.ts`). Their behaviors are not: the state, typing, completing, resetting and when an error is shown are written up to five times
(`shared/text.ts`, `shared/picker.ts`, number field, color field, date range field). Where they differ, there is mostly no reason for it.
The pickers are part of the fields today: calendar, dial and color area exist only inside a field.

This ADR has two parts: the fields, and the pickers as components of their own.

## Fields

- **Separate tags on one base.** Every field keeps its own tag. `<h5-field type="…">`, one element for all, was considered and rejected:
  - the types have different values: one string, a start and an end, a list with `multiple`, files;
  - most properties would only apply to some types, which TypeScript and the props of frameworks could no longer check;
  - each type needs its own ARIA pattern: text box, combobox with listbox, select-only combobox, dialog, two inputs, a button with a list of files;
  - every application would load every picker;
  - native `<input type>` shows the cost: `file`, `color` and `range` share attributes and events with text in name only.

  A facade `<h5-field type>` for the types with one string value can still be added later on the same parts.
- **One field behavior.** `FieldBehavior` holds what every field does: `value` and `text` (what is in the input), `required`, `disabled`,
  `touched`, `customError` and `error`. It provides `input(text)` (event `input` when the value changes), `commit()` (when the field is left:
  the text is written anew, event `change`, `touched`), `reset(value)` and `problem`. The order of checks is the same for every field:
  own error, format, required, then the checks of the type. An error is shown once the field was left, an own error at once.
  It replaces `shared/text.ts` and `shared/picker.ts` (`PickerBehavior`).
- **Types.** What differs between fields is a type: an object without Lit and without DOM that reads a text as a value (`parse`),
  writes a value as text (`format`) and checks a value (`check`, for example limits, step or length). It also gives an example of the format for
  the message (`hint`). Types: text, number, date, time, color. A type knows nothing of pickers.
- **One field binding.** `TypedFieldElement` in `shared/field-element.ts`, on `FieldElement` (ADR 010), does what all fields on `FieldBehavior`
  do in their binding as well: `value`, the exchange with the behavior, form value and validity, reset, completing with Enter, label and
  supporting text. `PickerFieldElement` adds opening and closing a picker, and completing when the focus leaves the field. `FieldElement`
  stays the base of the fields that are not on `FieldBehavior` yet (select, combobox, date range field, file field, checkbox group).
  What is left of `TextElement` (`maxlength` and its counter) and of `shared/picker-element.ts` (now `shared/date-time-element.ts`:
  `min`, `max`, `locale`, the input with its button) belongs to the type, as `step` to the number field.
- **A field is base + type + picker.** The pickers are described under "Pickers". Each tag is small:

  | Tag | Type | Picker | Value |
  |---|---|---|---|
  | `h5-text-field` | text | – | `value` |
  | `h5-text-area` | text, several lines | – | `value` |
  | `h5-number-field` | number | – | `value`, `1234.5` |
  | `h5-date-field` | date | `h5-calendar` | `value`, `2025-05-14` |
  | `h5-date-range-field` | date, twice | `h5-calendar` with `range` | `start`, `end` |
  | `h5-time-field` | time | `h5-time-picker` | `value`, `14:30` |
  | `h5-color-field` | color | `h5-color-picker` | `value`, `#rrggbb` |
  | `h5-combobox` | text | `h5-option-list` | `value`, `values` |
  | `h5-select` | text, not typed | `h5-option-list` | `value`, `values` |
  | `h5-file-field` | files, not typed | the dialog of the system, a list of files | `files` |

  The combobox is a text field with an option list. Because the base knows a picker in general, `<option>` children can later also give
  suggestions to other fields, a number field for example.
- **Select, date range field and file field** use the base and the pickers, but keep the values and the ARIA that fit them:
  - select: nothing is typed;
  - date range field: two inputs, each with its own label;
  - file field: a button and a list of files instead of an input.
- **The field opens, the picker chooses.** The field decides where the picker appears: in a popover beside it, or in narrow windows
  in a modal dialog (today `modalBelow` in the specification). What is chosen, and whether it needs to be confirmed, is up to the picker.
- **Categories.** The fields are controls (ADR 010): date field, date range field and time field move from `others` to `controls`.

## Pickers

> Replaced by [ADR 012](012-internal-pickers.md): the pickers are parts of the fields, in `components/shared/pickers/`, not elements.
> What follows is kept as it was decided; behavior, keyboard and ARIA of each picker still hold.

A picker shows the values of one kind and lets choose one of them. It is a component of its own, in a new category `components/pickers`
with its own chapter in the catalog and its own entry point in the package (`@hivevm/facet/calendar`). It can stand on its own in a page,
a calendar for example, and every field that needs it uses the same one.

### Common to all
- **Base class `PickerElement`** in `components/shared`, on `FacetElement`. Until step 4 this name was the binding of date and time field,
  now `DateTimeElement`. Properties: `value`, `min`, `max`, `locale`, `disabled`.
- **Events:** `input` when something is chosen, `change` when it is final, `cancel` when the choice is given up (Escape, Cancel).
  Without confirming, `input` and `change` come together.
- **Confirming:** with `confirm`, a choice is a draft until OK, as Material does for date and time. Compact takes a choice over at once.
  The buttons belong to the picker, so it confirms the same way on its own and in a field. This replaces `date-field/dialog.ts` (done),
  `time-field/dialog.ts` (done) and `shared/material/picker-dialog.ts`.
- **Focus:** either the picker has it (calendar, time picker, color picker), or it stays in the input of the field and the picker follows the keys
  that the field passes on, with `aria-activedescendant` (option list, ARIA combobox pattern). The base supports both.
- **Behavior without the DOM**, taken out of the fields, as every behavior (ADR 001).
- **Tags in tags.** The binding of a field writes the tag of its picker in its markup, the renderer of the field imports the picker of its own design.
  So a field brings its picker, and nothing else. Only renderers register tags, as before.

### `h5-calendar`
- **Value:** a day, `yyyy-mm-dd`. With `range`: `start` and `end`, the second day chosen ends the range, the day under the pointer shows it.
- **Shows:** the days of a month as a grid, and a view of the months and the years to jump.
- **Keyboard and ARIA:** grid of days; arrows by day and week, Page Up and Page Down by month, Home and End to the start and end of the week.
- **Designs:** Material with `confirm`: menus for month and year, confirmed with OK, as the date field has it; without, plain, as the date
  range field has it. Compact always plain, taken over at once. `modal` is set by the field when it shows the calendar as a modal dialog:
  a headline, the years in a grid. The dialog is named by the field with `aria-label`: `aria-labelledby` cannot reach the shadow root of the calendar.
- **Comes from:** `date-field/behavior.ts` (days, weeks, views), `date-range-field/behavior.ts` (anchor, preview), the markup of both bindings.
- **Used by:** date field, date range field.

### `h5-time-picker`
- **Value:** a time, `hh:mm`. `min`, `max`, 12 or 24 hours by the locale. Every minute; a step belongs to the list of times.
- **Shows:** a dial for hours and minutes, which can switch to typing (`mode`), confirmed with OK. In both designs, compact with
  smaller sizes. `modal` is set by the field when it shows the picker as a modal dialog: in low windows the dial stands beside the time.
- **Keyboard and ARIA:** the dial as one slider, for the hours and then the minutes; two inputs with their names.
- **Comes from:** `time-field/clock.ts` (`ClockBehavior`, now `TimePickerBehavior`) and `time-field/dialog.ts` (done).
- **Used by:** the time field of Material. The list of times of compact is not a mode of the time picker but a case of `h5-option-list`
  (decided): the focus stays in the input, and `aria-activedescendant` cannot reach into the shadow root of a picker. Until the option list
  exists, the list stays in the time field. The option list has to solve this for combobox and select anyway, for example with the options
  in the light DOM of the field.

### `h5-color-picker`
- **Value:** a color, `#rrggbb`.
- **Shows:** for now three sliders, hue, saturation and brightness, as the panel of the color field did; an area of saturation and
  brightness with a slider for the hue is a later change of its look. Nothing to confirm, so no `cancel`: Escape closes the field around it.
- **Keyboard and ARIA:** three native sliders, each with its name and its value with the unit.
- **Comes from:** `color-field/behavior.ts` (`Hsv`, `toHex`, `toHsv`) and the panel in its binding.
- **Used by:** color field. The theme editor may use it later.

### `h5-option-list`
- **Value:** `value` and `values` with `multiple`, from `<option>` and `<optgroup>` children.
- **Shows:** the options, filtered by a text if the field gives one.
- **Keyboard and ARIA:** listbox; moving, typing to search, the active option (`shared/list.ts`).
- **Comes from:** `shared/list.ts`, the menus of select and combobox (`shared/<design>/menu.ts`), the filter of the combobox (now `matching()` in `shared/option.ts`).
- **Used by:** combobox, select, the time field of compact (its list of times), and later other fields with suggestions.
- **Focus:** stays in the input of the field, which names the active option with `aria-activedescendant`. That reference cannot reach into
  the shadow root of the option list, so its options must lie in the tree of the field. Decided: the option list renders in its light DOM,
  and the field sets `controlled`: then the field moves the active option and chooses on a press, as before, and the list only shows them.
  On its own, the list takes the focus and names the active option itself. Its renderer adds its styles to the root it is in, with selectors
  that begin with its tag; in a field, the field gives the options their look, so the fields look as before.

## Decided
Today the fields differ in these points. With one base they behave alike (decided 2026-12-26):
1. **Text that is not a value empties the value, in every field.** Number, date and time do so already. Color kept the last valid color:
   the form could send a color that the field did not show. Now `value` is empty and the field shows the error of the format.
2. **A reset of the form returns to the attribute `value`, in every field**, as a native `<input>` does. Number, date, time and color do so already.
   Text field and text area returned to empty, because `TextBehavior.initial` was never set: a fault, which this fixes.
3. **Every field has `required`**, and text of spaces only counts as empty. Number, date and time already checked the trimmed text,
   text the trimmed value, so this only adds `required` to the color field.
4. **Completing writes the text anew, as the type writes it**: `format(parse(text))`. For number, date and time in the format of the locale,
   for color the hex value in small letters, for text nothing: a text field keeps spaces at the start and the end, as a native `<input>`.
   Whether they count is up to the application.
5. **The color field is a field like the others**, a `FieldElement` with `label`, `supporting`, `error` and `required`, and it may be empty:
   no color. Without the attribute `value` it is empty, not `#000000`. Its picker opens at black while there is no color.

## Steps
Each step on its own, checked by the tests of the behaviors and by comparing the elements before and after (as for ADR 010):
1. Move date field, date range field and time field to `controls`.
2. `FieldBehavior` out of `shared/picker.ts`; number field on it.
3. Text field, text area and color field on it. The color field takes decisions 1, 3 and 5 with it: as a `FieldElement` it is a field like
   the others.
4. One field binding instead of `TextElement`, `shared/picker-element.ts` and those of number and color field. Enter now sends the form
   after the update in every field, as number, date and time did; Escape in the color field no longer closes a dialog around it.
5. The category `pickers` with `PickerElement`, then one picker after the other (done: color picker, calendar, time picker, option list), each with behavior, specification, renderers, catalog page,
   description and tests, and its field on it: calendar (date field, date range field), time picker, color picker, option list (combobox, select).
   Taken back by ADR 012: the pickers are parts of the fields, without tags and category, but documented as before, each on its own page.
6. File field on the base (done): `CheckedBehavior` in `shared/field.ts` holds the checks of every field and when a problem is shown;
   `FieldBehavior` and the file field build on it. The file field keeps its files and its ARIA. `FieldElement` gives every field its supporting
   text (`supportText`). Select, combobox, date range field and checkbox group can follow on `CheckedBehavior`; they have their own values.
7. The other points under "Decided" (done). Points 1, 3, 4 and 5 came with steps 3 and 4; this step adds point 2: text field and text area
   return to the attribute `value` on a reset of the form. The README describes it.

## Open
- Whether projects can add their own types (amount, IBAN, duration), and whether the types become entry points of the package.
- How `h5-option-list` relates to `h5-list` (views): both are listboxes. The list is always visible and has the focus, the option list opens
  and usually follows the input. Perhaps one is the other.
- Whether text area belongs to the base at all: it has no picker and grows with its text.
