# Ticket: The pickers show disabled parts in GrayText at full opacity in forced colors

## What to build

Forced colors draw a disabled part in GrayText at full opacity in every component
(ACC-wcag-in-the-framework). The calendar, the time picker and the color picker still dim their
disabled parts by the opacity of each design (.38 or .45) there, so GrayText is dimmed further.
Their frames' forced-colors styles (`calendarForced`, `timePickerForced`, `colorPickerForced`)
give these parts GrayText at full opacity, as `optionListForced` does.

Evidence: left over from ticket 02 of this revision.

## Acceptance criteria

- [ ] Given a disabled day, dial, number, button or color picker, when forced colors are active,
      then it is drawn in GrayText with opacity 1, in every design.
- [ ] Given the catalog outside forced colors, when it is compared before and after, then no
      page differs.

## Read first

- Touches: `components/shared/pickers/*/frame.ts`, `designs/*/calendar.ts`,
  `designs/*/time-picker.ts`, `designs/*/color-picker.ts`, `test/forced-colors.browser.test.ts`

## Blocked by

- None (can start immediately)

## Mode

with the human: a change of what is drawn, compared by screenshots, which run alone.
