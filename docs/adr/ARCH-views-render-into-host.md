# ARCH-views-render-into-host: Pickers and tooltips of a part are views in the component's shadow root

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/pickers/`, `components/widgets/tooltip/view.ts`, `components/widgets/tooltip/frame.ts`, `designs/*/pickers/`, `designs/*/calendar.ts`, `designs/*/date-range.ts`, `designs/*/time-picker.ts`, `designs/*/color-picker.ts`, `designs/*/option-list.ts`, `designs/*/tooltip.ts`, `components/shared/control-element.ts`, `components/shared/field-parts.ts`, every part of a component drawn by code it shares with others

## Context

Calendar, time picker, color picker, and option list exist only inside the fields that open them.
The tooltip `h5-tooltip` surrounds one element of the page. A part of a component, such as a
segment that shows an icon alone ([CMP-segment-icons](CMP-segment-icons.md)), had only the
browser's `title`. It shows on pointing only, after a long pause, in the look of the system, and
never on keyboard focus (issue #28).

Both are parts of another component. As elements of their own they cost more than they give:

- `aria-activedescendant` of an input cannot reach into another shadow root (G-3, Q-1);
- every element sets its own container, which its host has to undo;
- each brings a tag, properties, events, and an entry point for what is a part of a few
  components.

A view that renders into the shadow root of its host avoids all of this. It keeps the behavior
apart from the looks ([ARCH-framework-and-designs §1](ARCH-framework-and-designs.md)), as a view
that renders into a component. It is an internal component in the sense of
[ARCH-framework-and-designs §14](ARCH-framework-and-designs.md).

## Decision

We will draw the pickers of the fields and the tooltip of a part as views that render into the
shadow root of the component that uses them, not as elements.

1. **A picker is code the fields use, not an element.** There must be no tags `h5-calendar`,
   `h5-time-picker`, `h5-color-picker`, and `h5-option-list`, no category `pickers`, no entry
   point of an element for them, such as `@hivevm/facet/calendar`, and no `PickerElement`.
2. **Where a picker lives.** Each picker has a folder `components/shared/pickers/<picker>/`, like
   that of a component, with:
   - a behavior without Lit and without DOM, `behavior.ts`;
   - a view, the binding, `view.ts`. It renders into the shadow root of the field, with keyboard
     and ARIA, and reports to the field with callbacks instead of events.
   - The views of calendar and time picker are controllers (`ReactiveController`) of the field,
     for the focus after an update.
   - `open()` begins anew at the value of the field every time the picker opens.
3. **The options are markup only.** `optionList()` in `option-list/view.ts` renders the options
   of select and option field, and of the chip area.
   - The field keeps the active option and the choice; the option list has no behavior of its own.
   - Each option has its text in `part="text"`, so that the check mark of a selected option does
     not cover it.
4. **Documented once, as a component is.** Each picker has its description, `<picker>.md`, and
   its behavior specification, `spec/behavior.json`: state, actions, reactions to the field,
   keyboard, and rules. Each design adds, in `designs/<design>/pickers/`, the design
   specification of the picker, `<picker>.json` (sizes, colors, anatomy, measurements, states).
   It adds `<picker>.md` where the usage differs.
   - The catalog has a chapter "Pickers" with a page for each picker, drawn in the fields that
     open it, and an overview from `pickers.md`.
   - A field only refers to its picker: `"picker"` in its design specification names it, its
     pages link to it, and its specification keeps only what belongs to the field.
   - Anatomy, colors, measurements, and states of a picker, also of the panel or dialog around it,
     must stand only in the specification of the picker.
5. **The look of a picker.** `designs/<design>/calendar.ts`, `date-range.ts`, `time-picker.ts`,
   `color-picker.ts`, and `option-list.ts` are the looks.
   - A look must take its sizes and colors from the specification of the picker. It adds what
     the design gives: icons, the look of the buttons Cancel and OK, whether it confirms, and
     whether it is modal.
   - The color picker and the time picker confirm in every design.
   - Its styles also draw the panel or dialog around the picker.
   - The entry of the field takes the look's styles and icons, and its options choose the flow
     and the buttons. The binding of the field passes them to the view.
6. **Date range.** The calendar with `range` is a picker of its own for the documentation, with
   its own description, specification, and look, in `pickers/date-range/`. It has no `behavior.ts`
   and no `view.ts`: its view is `CalendarView`.
7. **Markup.** The root of a picker is `<div part="picker">`. Its parts (`day`, `dial`, `slider`,
   `option`, …) are parts of the field.
8. **Each picker.** Behavior, keyboard, and ARIA of each picker stand in its `spec/behavior.json`.
   In short:
   - Calendar: a day, `yyyy-mm-dd`, or with `range` a `start` and an `end`. The second day chosen
     ends the range, and the day under the pointer previews it. A grid of days: arrows move by day
     and week, and Page Up and Page Down by month. Home and End go to the start and end of the
     week. The
     months and years can be shown to jump. Where a look confirms, a chosen day is a draft until
     OK, with menus for month and year. Shown as a modal dialog, it has a headline and the years
     in a grid; the field names that dialog with `aria-label`.
   - Time picker: a time, `hh:mm`, within `min` and `max`, 12 or 24 hours by the locale, every
     minute. A dial, one slider for the hours and then the minutes, which can switch to typing in
     two named inputs; confirmed with OK.
   - Color picker: a color, `#rrggbb`, in one of the models HSV, RGB, HSL, and CMYK. Each value
     has a native slider and a number, with its name and unit. The color is a draft until OK, and
     Cancel keeps the color of the field.
   - Option list: `value`, and `values` with `multiple`, from `<option>` and `<optgroup>`
     children, filtered by the text of the field where it gives one. A listbox with moving and
     typing to search. The focus stays in the input, which names the active option with
     `aria-activedescendant`.
   - Every picker reports a choice, its final value, and a cancel (Escape, Cancel) to its field.
     Either the picker takes the focus (calendar, time picker, color picker), or it stays in the
     input and the picker follows the keys the field passes on (option list).
9. **The pickers in the designs.** Every design has the time picker: Material in a modal dialog,
   Compact and Carbon in a panel beside the field. The time field of Compact suggests no times in
   a list and has no `step`. Select and option field show their options alike; in Compact a check
   mark after the text marks a chosen option.
10. **The tooltip of a part is a view.** `components/widgets/tooltip/view.ts`, `TooltipView`, is a
    controller, as the views of calendar and time picker are. It renders the tooltip into the
    shadow root of its component, with the behavior of `h5-tooltip`, `TooltipBehavior`.
    - It shows after a pause on pointing, and at once on keyboard focus (`:focus-visible`).
    - It stays while the pointer is on it, and moves at once from one part to the next while open.
    - It closes on Escape, on a press, and when the pointer or the focus leaves.
    - It does not appear on touch.
11. **A part opts in with `data-tooltip`,** its text. The component renders `tooltip.render()`
    once in its template.
    - While the tooltip shows, its part carries `data-tooltip-anchor`, which is its anchor
      (`anchor-name: --tooltip`).
    - One box serves all parts, and the parts need no anchor names of their own.
12. **One look.** `tooltipBox` in `components/widgets/tooltip/frame.ts` is the box of `h5-tooltip`
    and of the view: above its part, below where there is no room.
    - `tooltipLook` in `designs/<design>/tooltip.ts` adds the colors and font of the design.
    - `h5-tooltip` and every component with the view must use it, so that a tooltip looks the
      same wherever it is.
13. **Not announced.** The text is the name of its part, which the part already has as
    `aria-label`. The box must be `aria-hidden="true"`, so that a screen reader does not read the
    name twice.
14. **Not over a popup.** A part that has opened a popup, `aria-expanded="true"`, must show no
    tooltip: the popup is in its place.
15. **Which parts.** The parts that show an icon alone have the tooltip:
    - the segments of a segmented button with an icon alone, instead of `title`;
    - the clear button of every field, and the button that opens a picker or chooses a file.
      `ControlElement` has the view, `trailing` in `components/shared/field-parts.ts` renders it
      with the buttons, and `sideStyles` in `designs/<design>/field.ts` adds the look;
    - the buttons to the previous and next month or year of the calendar;
    - the button that removes a chip.

    These parts have no tooltip view:
    - the dropdown arrow of the option field, a part for the pointer only;
    - the button between input and clock of the time picker, which is an `h5-icon-button` and
      can be surrounded by `h5-tooltip`;
    - the chip of the file field (its size), the chips of the option field, and the color
      suggestions of the theme editor. They keep `title`: they are not buttons with an icon
      alone.
16. **Adding a tooltip.** A component that wants a tooltip for a part must add `TooltipView`,
    `data-tooltip` on the part, `tooltip.render()`, and `tooltipLook`. The tooltip is a popover
    too, so a picker field must find its popup by `#popup`, not by `[popover]`.

**Out of scope:**

- what the fields share besides their pickers, which
  [CMP-fields-share-anatomy](CMP-fields-share-anatomy.md) decides;
- a tooltip for the chips and suggestions that keep `title`;
- the entry points of the parts of a picker for designs, which
  [OPS-framework-and-design-packages §1](OPS-framework-and-design-packages.md) decides.

## Latitude

None.

## Alternatives considered

- **The pickers as elements of their own,** the first form of the pickers: `h5-calendar`,
  `h5-time-picker`, `h5-color-picker`, and `h5-option-list` in a category `components/pickers`.
  Each had a tag, a catalog page, and a package entry point (`@hivevm/facet/calendar`), on a base
  `PickerElement` with `value`, `min`, `max`, `locale`, and `disabled`, and the events `input`,
  `change`, and `cancel`. A picker could stand on its own in a page. In use no picker was needed
  on its own, and the elements cost more than they gave:
  - the option list had to render in its light DOM, so that `aria-activedescendant` of the input
    reached its options, with selectors that began with its tag. It needed a mode `controlled` in
    which the field moved and chose for it;
  - every picker set its own container, which the field had to make transparent again
    (`::part(container)`);
  - tag, properties, events, and an entry point for what is a part of a few fields.
- **A list of times as a mode of the time picker,** for Compact. The focus stays in the input,
  which cannot name an option in another shadow root. Compact uses the time picker in a panel
  instead.
- **The browser's `title` for a part.** No work. It shows on pointing only, late, in the look of
  the system, and never on keyboard focus (issue #28).
- **`h5-tooltip` around each part.** It surrounds an element of the page and cannot reach a part
  inside a shadow root.

## Sources / Prior art

- WAI-ARIA Authoring Practices, the
  [combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/):
  `aria-activedescendant` must name an element in the same tree.
- WAI-ARIA Authoring Practices, the
  [tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/).
- WCAG 2.2, 1.4.13 Content on Hover or Focus:
  [Understanding](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).
- [Lit, reactive controllers](https://lit.dev/docs/composition/controllers/).
- [CSS anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning).

## Consequences

- Positive: `aria-activedescendant` reaches the options without a trick, as they are in the same
  shadow root as the input (G-3, Q-1). A tooltip shows on keyboard focus and looks the same
  everywhere.
- Negative / trade-offs: a picker cannot be placed on a page on its own; if that is needed, an
  element can be put around its view. Each component with a tooltip adds four things by hand.
- Follow-ups: a tooltip for the chips and color suggestions that keep `title`; an element around a
  picker's view, should a page need one on its own.

## Enforcement

`test/aria.browser.test.ts`, in Chromium, Firefox, and WebKit and every design:

- `the tooltip of a segment with an icon alone shows on focus and on pointing, Escape closes it`:
  it also checks that leaving hides it, and that the segment is named once without the tooltip
  being announced (clauses 10, 13, and 15);
- `the buttons with an icon alone in fields and chips show their name as a tooltip on focus, not
  while their popup is open` (clauses 14 and 15).

`test/tooltip.test.ts`, the test `focus shows it at once, the pointer does not close it then`,
tests `TooltipBehavior` (clause 10).

Two tests carry this ADR without citing it:

- `test/spec.test.ts` validates the specifications of the pickers (clause 4); it cites
  ARCH-spec-beside-its-code;
- `test/architecture.test.ts`, the test `every component is in a category`, admits no category
  `pickers` (clause 1); it cites CMP-categories-by-purpose.

**Not mechanically decidable:** the review must read two things:

- that a picker's look takes its sizes and colors only from the picker's specification (clause 5);
- that the catalog documents each picker once (clause 4).
