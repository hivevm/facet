# ADR 012: Pickers are parts of the fields
Status: accepted (2026-12-26). Replaces the part "Pickers" of [ADR 011](011-fields-and-pickers.md).

ADR 011 made the pickers components of their own: `h5-calendar`, `h5-time-picker`, `h5-color-picker` and `h5-option-list`, in a category
`components/pickers`, each with a tag, a page in the catalog and an entry point in the package. In use, they are not needed on their own:
the fields bring them, and only the fields. As elements they cost more than they give:
- the option list has to render in its light DOM, so that `aria-activedescendant` of the input reaches its options, and needs a mode
  (`controlled`) in which the field moves and chooses for it;
- every picker sets its own container, which the field has to make transparent again (`::part(container)`);
- tag, properties, events and package entry point for what is a part of four fields.

## Decision
- **A picker is code that the fields use, not an element.** There are no tags `h5-calendar`, `h5-time-picker`, `h5-color-picker`
  and `h5-option-list`, no category `pickers` and no package entries for them. `PickerElement` is gone.
- **Where:** `components/shared/pickers/<picker>/`, a folder like that of a component. Each picker has
  - a behavior without Lit and without DOM (`behavior.ts`), as before (ADR 001);
  - a view, the binding (`view.ts`): it renders into the shadow root of the field,
    with keyboard and ARIA, and reports to the field with callbacks instead of events. Calendar and time picker are controllers
    (`ReactiveController`) of the field, for the focus after an update. `open()` begins anew at the value of the field, every time it opens.
  - The options of select and combobox are only markup: `optionList()` in `option-list/view.ts` renders them,
    the field keeps the active option and the choice, as before ADR 011. It has no behavior of its own. Each option has its text in
    `part="text"`, so that the check mark of a selected option does not cover it.
- **Documented once, as a component is:** each picker has its description (`<picker>.md`, `<picker>.compact.md` where the usage differs)
  and its specification: `spec/behavior.json` (state, actions, reactions to the field, keyboard, rules) and `spec/design.json`,
  `spec/design.compact.json` (sizes, colors, anatomy, measurements, states). The catalog has a chapter "Pickers" with a page for each one,
  drawn in the fields that open it, and an overview from `pickers.md`. A field only refers to its picker: `"picker"` in its design specification
  names it, its pages link to it, and its specification keeps only what belongs to the field. Anatomy, colors, measurements and states of the picker,
  also of the panel or dialog around it, are only in the specification of the picker.
- **The look:** `shared/<design>/calendar.ts`, `date-range.ts`, `time-picker.ts`, `color-picker.ts` and `option-list.ts`.
  A look takes its sizes and colors from the specification of the picker, and gives what the design adds: icons, the
  buttons (Cancel and OK), whether it confirms and whether it is modal. Its styles also draw the panel or dialog around the picker.
  The renderer of the field passes the look to the binding, for example `protected readonly calendar = compactCalendar`, and adds its styles.
- **Date range:** the calendar with `range` is a picker of its own for the documentation, with its own description and specification
  (`pickers/date-range/`: no `behavior.ts` and no `view.ts`, it is `CalendarView`) and its own look.
- **Markup:** the root of a picker is `<div part="picker">`. Its parts (`day`, `dial`, `slider`, `option`, …) are parts of the field.

## Consequences
- The fields look and behave as with the elements. The behaviors and their tests stay, only their place changes.
- `aria-activedescendant` reaches the options without a trick, they are in the same shadow root as the input.
- A picker cannot be placed on a page on its own any more. If that is needed later, an element can be put around the view.
- Both designs have the time picker: Material in a modal dialog, compact in a panel beside the field. The compact time field
  suggests no times in a list any more, and has no `step`.
- Select and combobox show the options alike: in compact a check mark after the text marks a chosen option.
