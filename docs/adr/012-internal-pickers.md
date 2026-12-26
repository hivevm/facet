# ADR 012: Pickers are parts of the fields
Status: accepted (2026-12-26). Replaces the part "Pickers" of [ADR 011](011-fields-and-pickers.md).

ADR 011 made the pickers components of their own: `h5-calendar`, `h5-time-picker`, `h5-color-picker` and `h5-option-list`, in a category
`components/pickers`, each with a tag, a page in the catalog and an entry point in the package. In use, they are not needed on their own:
the fields bring them, and only the fields. As elements they cost more than they give:
- the option list has to render in its light DOM, so that `aria-activedescendant` of the input reaches its options, and needs a mode
  (`controlled`) in which the field moves and chooses for it;
- every picker sets its own container, which the field has to make transparent again (`::part(container)`), and its sizes come from a
  specification of its own, separate from the field it is shown in;
- tag, properties, events, specification, description, catalog page and package entry point for what is a part of four fields.

## Decision
- **A picker is code that the fields use, not an element.** There are no tags `h5-calendar`, `h5-time-picker`, `h5-color-picker`
  and `h5-option-list`, no category `pickers`, no catalog pages and no package entries for them. `PickerElement` is gone.
- **Where:** `components/shared/pickers/`. Each picker has
  - a behavior without Lit and without DOM (`calendar.ts`, `time-picker.ts`, `color-picker.ts`), as before (ADR 001);
  - a view, the binding (`calendar-view.ts`, `time-picker-view.ts`, `color-picker-view.ts`): it renders into the shadow root of the field,
    with keyboard and ARIA, and reports to the field with callbacks instead of events. Calendar and time picker are controllers
    (`ReactiveController`) of the field, for the focus after an update. `open()` begins anew at the value of the field, every time it opens.
  - The options of select, combobox and the compact time field are only markup: `optionList()` in `option-list.ts` renders them,
    the field keeps the active option and the choice, as before ADR 011. Each option has its text in `part="text"`, so that the check mark
    of a selected option does not cover it.
- **The look belongs to the design of the field:** `shared/<design>/calendar.ts`, `color-picker.ts` and, for Material, `time-picker.ts`.
  A look takes its sizes and colors from the specification of the field, which has them again, and gives what the design adds: icons, the
  buttons (Cancel and OK) and whether it confirms. The renderer of the field passes the look to the binding, for example
  `protected readonly calendar = compactCalendar`. The picker draws no container: the panel or dialog of the field does.
- **Markup:** the root of a picker is `<div part="picker">`. Its parts (`day`, `dial`, `slider`, `option`, …) are parts of the field.

## Consequences
- The fields look and behave as with the elements. The behaviors and their tests stay, only their place changes.
- `aria-activedescendant` reaches the options without a trick, they are in the same shadow root as the input.
- A picker cannot be placed on a page on its own any more. If that is needed later, an element can be put around the view.
- The compact time picker is gone: the compact time field suggests times in a list.
