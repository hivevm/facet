## Purpose
Pickers show the values of one kind and let choose one of them: a day or a range of days, a time, a
color, options. They are parts of the fields that open them, not elements of their own
([ARCH-views-render-into-host](../../../docs/adr/ARCH-views-render-into-host.md)): the date field
has the calendar, the date range field the date range, the time field the time picker, the color
field the color picker, select and option field the option list.

## In common
- **Documented once.** Behavior and keyboard of a picker are described on its page of the
  framework, anatomy, colors and measurements on its page in each design. The pages of the fields
  only refer to them.
- **In the shadow root of the field.** A view renders the picker into the shadow root of its field.
  Its parts are parts of the field, its root is `part="picker"`, for the option list the menu of the
  field.
- **Callbacks, no events.** The field passes value, limits and locale with every render and gets the
  choice with a callback. Only the field reports `input` and `change`.
- **A new one every time.** The field opens a picker anew at its value whenever it opens.
- **Focus.** Calendar, date range, time picker and color picker take the focus. The option list does
  not: the focus stays in the input of the field.
- **Look.** Each design has its looks in `designs/<design>/`. Sizes and colors come from the
  specification of the picker, also those of the panel or dialog around it. The field only places
  it.

## Files
`components/shared/pickers/<picker>/`: `behavior.ts` without Lit and without DOM, `view.ts` the
binding, `spec/` behavior and design, and the description.
