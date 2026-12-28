# ADR 031: The tooltip inside a component
Status: accepted (2026-12-28)

h5-tooltip surrounds one element of the page. A part of a component, such as a segment that shows an icon alone (ADR 029), had only the `title`
of the browser: it shows on pointing only, after a long pause, in the look of the system, and never on keyboard focus (issue #28).

## Decisions
- **A view, not an element.** `components/others/tooltip/view.ts` is a controller, as the pickers are (ADR 012): it renders the tooltip into the
  shadow root of its component, with the behavior of h5-tooltip, `TooltipBehavior`. It shows after a pause on pointing and at once on keyboard
  focus (`:focus-visible`), stays while the pointer is on it, moves at once from one part to the next while it is open, and closes on Escape,
  on a press and when the pointer or the focus leaves. It does not appear on touch.
- **A part opts in with `data-tooltip`**, its text. The component renders `tooltip.render()` once in its template. While the tooltip shows,
  its part carries `data-tooltip-anchor`, which is its anchor (`anchor-name: --tooltip`): one box serves all parts, and the parts need no
  anchor names of their own.
- **One look.** `tooltipBox` in `frame.ts` is the box of h5-tooltip and of the view, above its part, below where there is no room.
  `tooltipLook` in `shared/<design>/tooltip.ts` adds the colors and font of the design. h5-tooltip and every component with the view use it,
  so that a tooltip looks the same wherever it is.
- **Not announced.** The text is the name of its part, which the part has already as `aria-label`. The box is `aria-hidden="true"`, so that a
  screen reader does not read the name twice.
- **Not over a popup.** A part that has opened a popup, `aria-expanded="true"`, shows no tooltip: the popup is in its place.
- **Where.** The parts that show an icon alone:
  - the segments of a segmented button with an icon alone, instead of `title`;
  - the clear button of every field, and the button that opens a picker or chooses a file (`FieldElement` has the view, `trailing` in
    `shared/field-parts.ts` renders it with the buttons, `sideStyles` of each design adds the look);
  - the buttons to the previous and next month or year of the calendar;
  - the button that removes a chip.

  Not the dropdown arrow of the option field, which is a part of the field for the pointer only, and not the button between input and clock of
  the time picker, which is an h5-icon-button and can be surrounded by h5-tooltip. The chip of the file field (its size), the chips of the
  option field and the color suggestions of the theme editor keep `title` for now: they are not buttons with an icon alone.

## Tests
`test/aria.browser.test.ts`, in Chromium, Firefox and WebKit and every design: a segment with an icon alone shows its label on keyboard focus
and on pointing, Escape closes it, and leaving hides it; it is announced once, without a tooltip. The clear button of a text field, the button
of a date field and the remove button of a chip show their names on focus; the button of the date field shows none while its picker is open.

## Consequences
- The picker fields find their popup by `#popup`, no longer by `[popover]`: the tooltip is a popover too.
- A component that wants a tooltip for a part adds `TooltipView`, `data-tooltip` on the part, `tooltip.render()` and `tooltipLook`.
