## Purpose
Choices set a value from what is given, without typing: checkbox, switch, segmented button, select,
slider and range slider.

| To choose | Take |
|---|---|
| yes or no, in effect once the form is saved | checkbox |
| on or off, in effect at once | switch |
| one of two to five options, all visible | segmented button |
| one or several of a fixed list | select |
| a number, by its effect | slider |
| a range of two numbers, by its effect | range slider |

Where the options need a label, a supporting text and an error around them, take the
[checkbox area or the radio area](areas.md). To find an option by typing, take the
[option field](field-option/field-option.md), and for an exact number the
[number field](field-number/field-number.md).

## In common
- **Value.** Checkbox and switch hold a state, `checked`. Segmented button, select and slider hold
  `value`, a select with `multiple` also `values`. The range slider holds `start` and `end`.
- **Events.** `input` on every change by the user, `change` once it is completed: for the sliders
  when the handle is released or a key is pressed, in the range slider also on a press on the track.
  For the others, it comes right after `input`.
- **Name.** A checkbox and a switch stand in a `<label>` with their text. The others take `label`: a
  select shows it, while segmented button and sliders only have it read.
- **Required.** Checkbox and select have `required`, the others have none.
- **Form.** Each is sent under its `name`, a checkbox and a switch only while they are on. The range
  slider sends two entries, first the start, and a select with `multiple` one for every chosen
  option.

## Builds on
Checkbox and switch on `ToggleElement`, the sliders on `ControlElement`, the select on
`OptionsFieldElement`, as the option field. The segmented button shares `ChoiceFieldElement` with
the radio area, and the choice of one option, `ChoiceElement`, also with the tabs. The class follows
the behavior, not the group, see [CMP-control-groups](../../docs/adr/CMP-control-groups.md).
